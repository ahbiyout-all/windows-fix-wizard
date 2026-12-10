import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import {
  ALL_EXTERNAL_PROVIDER_IDS,
  KEYLESS_PROVIDER_IDS,
  buildExternalFallbackPrompt,
  callExternalFreeProvider,
  callUnifiedKeylessPool,
  classifyAiError,
  getHealthyGeminiCandidates,
  loadAiModelRegistry,
  recordRegistryUsage,
  resolveProviderCredentials,
  sanitizePromptForKeylessEndpoint,
  tripCircuitBreaker,
  type AiModelRegistry,
  type ProviderId
} from './ai-resilience-router';
import { parseAiJson } from '../src/utils/safeFetch';
import type {
  LinkAutoRepairConfig,
  LinkAutoRepairReport,
  LinkRepairProposal
} from '../src/types';

export const OFFICIAL_MICROSOFT_DOMAINS = [
  'learn.microsoft.com',
  'support.microsoft.com',
  'answers.microsoft.com',
  'techcommunity.microsoft.com',
  'docs.microsoft.com',
  'microsoft.com'
];

export function getKSTISOStringEngine(ts: number = Date.now()): string {
  const kst = new Date(ts + 9 * 3600000);
  const pad = (n: number) => n.toString().padStart(2, '0');
  const msPad = (n: number) => n.toString().padStart(3, '0');
  return `${kst.getUTCFullYear()}-${pad(kst.getUTCMonth() + 1)}-${pad(kst.getUTCDate())}T${pad(kst.getUTCHours())}:${pad(kst.getUTCMinutes())}:${pad(kst.getUTCSeconds())}.${msPad(kst.getUTCMilliseconds())}+09:00`;
}

export function isSafeExternalHttpUrl(rawUrl: unknown): boolean {
  if (typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
    if (
      !host ||
      host === 'localhost' ||
      host === '0.0.0.0' ||
      host === '::' ||
      host === '::1' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      host.endsWith('.localhost') ||
      /^0\./.test(host) ||
      /^127\./.test(host) ||
      /^10\./.test(host) ||
      /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(host) ||
      /^169\.254\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
      /^(fc|fd)[0-9a-f]{2}:/i.test(host) ||
      /^fe[89ab][0-9a-f]:/i.test(host) ||
      /^::ffff:(127\.|10\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|0\.)/i.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function isOfficialMicrosoftDomain(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return OFFICIAL_MICROSOFT_DOMAINS.some((domain) => host === domain || host.endsWith(`.${domain}`));
  } catch {
    return false;
  }
}

export async function fetchWithValidatedRedirects(
  rawUrl: string,
  method: 'HEAD' | 'GET',
  extraHeaders: Record<string, string> = {}
): Promise<{ status: number; finalUrl: string; ok: boolean }> {
  let currentUrl = rawUrl;
  for (let hop = 0; hop < 6; hop++) {
    if (!isSafeExternalHttpUrl(currentUrl)) {
      throw new Error('Blocked unsafe redirect destination');
    }
    const resp = await fetch(currentUrl, {
      method,
      redirect: 'manual',
      signal: (AbortSignal as any).timeout(9500),
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7',
        'Sec-Fetch-Dest': 'document',
        'Sec-Fetch-Mode': 'navigate',
        'Sec-Fetch-Site': 'none',
        ...extraHeaders
      }
    });
    if (resp.status >= 300 && resp.status < 400) {
      try {
        await resp.body?.cancel();
      } catch {}
      const location = resp.headers.get('location');
      if (!location) {
        return { status: resp.status, finalUrl: currentUrl, ok: false };
      }
      currentUrl = new URL(location, currentUrl).href;
      continue;
    }
    try {
      await resp.body?.cancel();
    } catch {}
    return { status: resp.status, finalUrl: currentUrl, ok: resp.ok || resp.status === 206 };
  }
  return { status: 310, finalUrl: currentUrl, ok: false };
}

export async function verifyUrlWithStatus(
  rawUrl: string
): Promise<{ reachable: boolean; status: number | null; finalUrl?: string }> {
  if (!isSafeExternalHttpUrl(rawUrl)) {
    return { reachable: false, status: null };
  }
  const isOfficialMs = isOfficialMicrosoftDomain(rawUrl);
  try {
    const headResp = await fetchWithValidatedRedirects(rawUrl, 'HEAD');
    if (headResp.ok) {
      return { reachable: true, status: headResp.status, finalUrl: headResp.finalUrl };
    }
    if (headResp.status === 405 || headResp.status === 403 || headResp.status === 400 || headResp.status === 406 || headResp.status === 429 || headResp.status >= 500) {
      const rangeResp = await fetchWithValidatedRedirects(rawUrl, 'GET', { Range: 'bytes=0-0' });
      if (rangeResp.ok) {
        return { reachable: true, status: rangeResp.status, finalUrl: rangeResp.finalUrl };
      }
      if (rangeResp.status === 400 || rangeResp.status === 403 || rangeResp.status === 405 || rangeResp.status === 406 || rangeResp.status === 416 || rangeResp.status === 429) {
        if (rangeResp.status === 429) {
          await new Promise((r) => setTimeout(r, 700));
        }
        const plainGetResp = await fetchWithValidatedRedirects(rawUrl, 'GET');
        if (plainGetResp.ok) {
          return { reachable: true, status: plainGetResp.status, finalUrl: plainGetResp.finalUrl };
        }
        // Only soft-pass 429 rate-limiting on official Microsoft hosts; 404/410 remain strictly broken
        if (isOfficialMs && plainGetResp.status === 429) {
          return { reachable: true, status: plainGetResp.status, finalUrl: plainGetResp.finalUrl };
        }
        return { reachable: false, status: plainGetResp.status, finalUrl: plainGetResp.finalUrl };
      }
      return { reachable: false, status: rangeResp.status, finalUrl: rangeResp.finalUrl };
    }
    return { reachable: false, status: headResp.status, finalUrl: headResp.finalUrl };
  } catch {
    return { reachable: false, status: null };
  }
}

export async function verifySingleUrlReachable(rawUrl: string): Promise<boolean> {
  const res = await verifyUrlWithStatus(rawUrl);
  return res.reachable;
}

function resolveDefaultDataDir(): string {
  const envDir = process.env.DATA_DIR?.trim();
  if (envDir) return path.resolve(envDir);
  return path.resolve(process.cwd(), 'data');
}

function writeJsonAtomicSafe(targetPath: string, data: unknown): void {
  const dir = path.dirname(targetPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const tmpPath = `${targetPath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, targetPath);
}

export function getLinkRepairProposalsPath(dataDir: string = resolveDefaultDataDir()): string {
  return path.join(dataDir, 'link_repair_proposals.json');
}

export function readLinkRepairProposals(dataDir: string = resolveDefaultDataDir()): LinkRepairProposal[] {
  const p = getLinkRepairProposalsPath(dataDir);
  if (!fs.existsSync(p)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(p, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeLinkRepairProposals(
  proposals: LinkRepairProposal[],
  dataDir: string = resolveDefaultDataDir()
): void {
  writeJsonAtomicSafe(
    getLinkRepairProposalsPath(dataDir),
    Array.isArray(proposals) ? proposals.slice(0, 500) : []
  );
}

export function getLinkAutoRepairConfigPath(dataDir: string = resolveDefaultDataDir()): string {
  return path.join(dataDir, 'link_auto_repair_config.json');
}

export function getDefaultLinkAutoRepairConfig(): LinkAutoRepairConfig {
  return {
    enabled: true,
    autoApplyVerified: true,
    autoSyncGithub: true,
    intervalHours: 6,
    scanBatchSize: 30,
    maxRepairsPerRun: 6,
    failedUrlCooldowns: {},
    lastAutoRepairAt: null,
    nextAutoRepairAt: null,
    lastReport: null
  };
}

export function readLinkAutoRepairConfig(dataDir: string = resolveDefaultDataDir()): LinkAutoRepairConfig {
  const defaults = getDefaultLinkAutoRepairConfig();
  const p = getLinkAutoRepairConfigPath(dataDir);
  if (!fs.existsSync(p)) return defaults;
  try {
    const parsed = JSON.parse(fs.readFileSync(p, 'utf8'));
    if (!parsed || typeof parsed !== 'object') return defaults;
    return {
      ...defaults,
      ...parsed,
      enabled: parsed.enabled !== false,
      autoApplyVerified: parsed.autoApplyVerified !== false,
      autoSyncGithub: parsed.autoSyncGithub !== false,
      intervalHours: Math.min(24, Math.max(1, Number(parsed.intervalHours) || 6)),
      scanBatchSize: Math.min(80, Math.max(5, Number(parsed.scanBatchSize) || 30)),
      maxRepairsPerRun: Math.min(15, Math.max(1, Number(parsed.maxRepairsPerRun) || 6)),
      failedUrlCooldowns:
        parsed.failedUrlCooldowns && typeof parsed.failedUrlCooldowns === 'object'
          ? parsed.failedUrlCooldowns
          : {}
    };
  } catch {
    return defaults;
  }
}

export function writeLinkAutoRepairConfig(
  cfg: LinkAutoRepairConfig,
  dataDir: string = resolveDefaultDataDir()
): LinkAutoRepairConfig {
  const normalized: LinkAutoRepairConfig = {
    ...getDefaultLinkAutoRepairConfig(),
    ...cfg,
    updatedAt: getKSTISOStringEngine()
  };
  writeJsonAtomicSafe(getLinkAutoRepairConfigPath(dataDir), normalized);
  return normalized;
}

export interface DiscoveredMicrosoftUrlResult {
  url: string;
  title: string;
  status: number | null;
  reason: string;
  aiProviderUsed: string;
  aiModelUsed: string;
  aiTier: 'keyless' | 'free-key' | 'gemini-search';
}

function extractCandidateUrlsFromAiResponse(
  rawText: string,
  extraUrls: Array<{ url: string; title?: string; reason?: string }> = []
): Array<{ url: string; title?: string; reason?: string }> {
  const candidates: Array<{ url: string; title?: string; reason?: string }> = [];
  if (rawText && rawText.trim()) {
    try {
      const parsed = parseAiJson<any>(rawText);
      if (Array.isArray(parsed?.candidates)) {
        for (const item of parsed.candidates) {
          if (item && typeof item.url === 'string') {
            candidates.push({
              url: item.url.trim(),
              title: typeof item.title === 'string' ? item.title.trim() : undefined,
              reason: typeof item.reason === 'string' ? item.reason.trim() : undefined
            });
          }
        }
      } else if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (item && typeof item.url === 'string') {
            candidates.push({
              url: item.url.trim(),
              title: typeof item.title === 'string' ? item.title.trim() : undefined,
              reason: typeof item.reason === 'string' ? item.reason.trim() : undefined
            });
          }
        }
      } else if (parsed && typeof parsed.url === 'string') {
        candidates.push({
          url: parsed.url.trim(),
          title: typeof parsed.title === 'string' ? parsed.title.trim() : undefined,
          reason: typeof parsed.reason === 'string' ? parsed.reason.trim() : undefined
        });
      }
    } catch {
      // Fall through to regex extraction
    }

    const urlMatches =
      rawText.match(/https:\/\/(?:learn|support|answers|techcommunity|docs)\.microsoft\.com\/[^\s"'<>)\]]+/gi) || [];
    for (const u of urlMatches) {
      candidates.push({
        url: u.replace(/[.,;:'"]+$/, ''),
        title: 'Microsoft Official Documentation'
      });
    }
  }

  for (const extra of extraUrls) {
    if (extra?.url) candidates.push(extra);
  }

  const seen = new Set<string>();
  const deduped: Array<{ url: string; title?: string; reason?: string }> = [];
  for (const c of candidates) {
    const cleanUrl = String(c.url || '').trim();
    if (!cleanUrl || seen.has(cleanUrl)) continue;
    seen.add(cleanUrl);
    deduped.push({ ...c, url: cleanUrl });
  }
  return deduped;
}

async function verifyCandidateList(
  candidates: Array<{ url: string; title?: string; reason?: string }>,
  brokenUrl: string,
  providerLabel: string,
  modelLabel: string,
  tier: 'keyless' | 'free-key' | 'gemini-search'
): Promise<DiscoveredMicrosoftUrlResult | null> {
  const brokenNorm = brokenUrl.trim().replace(/\/+$/, '').toLowerCase();
  for (const cand of candidates.slice(0, 6)) {
    if (!cand?.url) continue;
    const rawCand = cand.url.trim();
    if (!isSafeExternalHttpUrl(rawCand) || !isOfficialMicrosoftDomain(rawCand)) continue;

    const check = await verifyUrlWithStatus(rawCand);
    const resolvedUrl = (check.finalUrl || rawCand).trim();
    const resolvedNorm = resolvedUrl.replace(/\/+$/, '').toLowerCase();
    if (
      check.reachable &&
      resolvedNorm !== brokenNorm &&
      isSafeExternalHttpUrl(resolvedUrl) &&
      isOfficialMicrosoftDomain(resolvedUrl)
    ) {
      return {
        url: resolvedUrl,
        title: String(cand.title || 'Microsoft Official Support').slice(0, 140),
        status: check.status,
        reason: String(
          cand.reason ||
            `${tier === 'gemini-search' ? 'Gemini Search Grounding 폴백' : `무료 AI (${providerLabel})`} + HTTP ${check.status || 200} 검증 통과`
        ).slice(0, 240),
        aiProviderUsed: providerLabel,
        aiModelUsed: modelLabel,
        aiTier: tier
      };
    }
  }
  return null;
}

function isGenericMicrosoftLandingUrl(rawUrl: string): boolean {
  try {
    const u = new URL(rawUrl);
    const p = u.pathname.replace(/\/+$/, '').toLowerCase();
    return (
      p === '' ||
      p === '/ko-kr' ||
      p === '/en-us' ||
      p === '/ko-kr/windows' ||
      p === '/en-us/windows' ||
      p === '/ko-kr/docs' ||
      p === '/en-us/docs' ||
      p === '/ko-kr/search' ||
      p === '/en-us/search'
    );
  } catch {
    return true;
  }
}

export async function searchMicrosoftLearnOfficialDocs(params: {
  issue: {
    code?: string;
    title?: string;
    title_en?: string;
    category?: string;
  };
  brokenUrl: string;
}): Promise<Array<{ url: string; title?: string; reason?: string }>> {
  const { issue, brokenUrl } = params;
  const rawCode = String(issue.code || '').trim();
  const hasSpecificCode = rawCode.length >= 3 && rawCode.toUpperCase() !== 'N/A';

  // Extract meaningful technical tokens from English title or broken URL slug when error code alone is ambiguous
  const titleEn = String(issue.title_en || '').replace(/[^\w\s.-]/g, ' ').trim();
  const titleKo = String(issue.title || '').replace(/[^\uAC00-\uD7A3a-zA-Z0-9\s.-]/g, ' ').trim();
  let urlSlugTokens = '';
  try {
    const parsedBroken = new URL(brokenUrl);
    const lastSeg = parsedBroken.pathname.split('/').filter(Boolean).pop() || '';
    urlSlugTokens = decodeURIComponent(lastSeg)
      .replace(/-[0-9a-f]{8}-[0-9a-f-]{10,}$/i, '')
      .replace(/[-_]+/g, ' ')
      .trim();
  } catch {}

  const queries: Array<{ q: string; locale: string }> = [];
  if (hasSpecificCode) {
    queries.push({ q: `windows ${rawCode}`, locale: 'ko-kr' });
    queries.push({ q: `windows ${rawCode}`, locale: 'en-us' });
  }
  const combinedEn = [hasSpecificCode ? rawCode : '', titleEn || urlSlugTokens]
    .filter(Boolean)
    .join(' ')
    .trim()
    .slice(0, 90);
  if (combinedEn && (!hasSpecificCode || combinedEn !== rawCode)) {
    queries.push({ q: combinedEn, locale: 'en-us' });
  }
  if (!hasSpecificCode && titleKo) {
    queries.push({ q: titleKo.slice(0, 80), locale: 'ko-kr' });
  }

  const results: Array<{ url: string; title?: string; reason?: string }> = [];
  const seen = new Set<string>();
  const brokenNorm = brokenUrl.trim().replace(/\/+$/, '').toLowerCase();

  for (const { q, locale } of queries.slice(0, 3)) {
    try {
      const apiUrl = `https://learn.microsoft.com/api/search?search=${encodeURIComponent(q)}&locale=${locale}&$top=6`;
      const resp = await fetch(apiUrl, {
        headers: {
          'User-Agent': 'WindowsFixWizard-LinkRepair/3.123.9',
          Accept: 'application/json'
        },
        signal: (AbortSignal as any).timeout(7000)
      });
      if (!resp.ok) continue;
      const data: any = await resp.json();
      const hits = Array.isArray(data?.results) ? data.results : [];
      for (const hit of hits) {
        const hitUrl = typeof hit?.url === 'string' ? hit.url.trim() : '';
        if (!hitUrl || !isSafeExternalHttpUrl(hitUrl) || !isOfficialMicrosoftDomain(hitUrl)) continue;
        if (isGenericMicrosoftLandingUrl(hitUrl)) continue;
        const norm = hitUrl.replace(/\/+$/, '').toLowerCase();
        if (norm === brokenNorm || seen.has(norm)) continue;
        seen.add(norm);
        const cleanTitle = String(hit?.title || 'Microsoft Learn Official Documentation')
          .replace(/<[^>]+>/g, '')
          .trim()
          .slice(0, 140);
        results.push({
          url: hitUrl,
          title: cleanTitle || 'Microsoft Learn Official Documentation',
          reason: `Microsoft Learn 공식 검색(${locale}) 기반 대체 문서 검증 통과`
        });
        if (results.length >= 8) break;
      }
      if (results.length >= 4) break;
    } catch {
      // non-fatal, continue fallback queries
    }
  }
  return results;
}

/**
 * Free-AI-First Discovery Cascade with Official Microsoft Learn Search Grounding:
 * 0. Query live Microsoft Learn Search API for real canonical HTTP 200 URLs
 * 1. Keyless AI providers (Pollinations, OVHcloud, Duck.ai, Custom Public HTTPS Keyless) rank/supplement candidates
 * 2. Keyed Free-Tier AI providers (Groq, Mistral, NVIDIA, Cohere, OpenRouter :free, Cloudflare, HF, Cerebras, DeepInfra)
 * 3. Direct verified Microsoft Learn Search API candidates if LLM candidates fail HTTP verification
 * 4. Gemini Search Grounding Fallback (`gemini-4-hydrogen` + googleSearch tool)
 */
export async function discoverOfficialMicrosoftReplacement(params: {
  issue: {
    id?: string;
    code?: string;
    title?: string;
    title_en?: string;
    category?: string;
    symptoms?: string;
  };
  brokenUrl: string;
  geminiApiKey?: string;
  registry?: AiModelRegistry;
}): Promise<DiscoveredMicrosoftUrlResult | null> {
  const { issue, brokenUrl } = params;
  const registry = params.registry || loadAiModelRegistry();

  // Step 0: Fetch live canonical URLs from Microsoft Learn Official Search API
  const msLearnCandidates = await searchMicrosoftLearnOfficialDocs({ issue, brokenUrl }).catch(() => []);
  const msLearnBlock =
    msLearnCandidates.length > 0
      ? [
          `Verified Official Microsoft Learn Search Hits (prefer selecting the best match from these real URLs if relevant):`,
          ...msLearnCandidates.slice(0, 5).map((c, idx) => `${idx + 1}. ${c.title || 'MS Learn Doc'} -> ${c.url}`)
        ].join('\n')
      : '';

  const rawPrompt = [
    `Select or provide 1-3 currently active official Microsoft Learn or Microsoft Support documentation URLs (https://learn.microsoft.com/... or https://support.microsoft.com/...) that replace a broken Windows troubleshooting reference link.`,
    `Issue Code: ${issue.code || 'N/A'}`,
    `Issue Title: ${issue.title || issue.title_en || ''}`,
    `Category: ${issue.category || ''}`,
    `Symptoms: ${String(issue.symptoms || '').slice(0, 260)}`,
    `Broken URL: ${brokenUrl}`,
    msLearnBlock,
    `Rules: Return ONLY canonical active https://learn.microsoft.com or https://support.microsoft.com URLs. Do NOT invent non-existent paths.`,
    `Return strict JSON ONLY: { "candidates": [ { "url": "https://learn.microsoft.com/...", "title": "Official Page Title", "reason": "Korean 1-sentence reason" } ] }`
  ]
    .filter(Boolean)
    .join('\n');

  const safeExternalPrompt = sanitizePromptForKeylessEndpoint(
    buildExternalFallbackPrompt(rawPrompt, { responseMimeType: 'application/json' })
  );
  const orderList = registry.providerOrder || [
    'pollinations',
    'ovh',
    'duckai',
    'groq',
    'mistral',
    'nvidia',
    'cohere',
    'openrouter',
    'cloudflare',
    'huggingface',
    'cerebras',
    'deepinfra'
  ];

  // Tier 1: Unified Keyless / Zero-Signup AI Pool + MS Learn Search candidates
  if (registry.keylessFallbackEnabled !== false) {
    try {
      const keylessRes = await callUnifiedKeylessPool(safeExternalPrompt, {
        registry,
        timeoutMs: 18000,
        maxTokens: 900
      });
      if (keylessRes?.text) {
        recordRegistryUsage(keylessRes.provider, keylessRes.modelUsed, false);
        const candidates = extractCandidateUrlsFromAiResponse(keylessRes.text, msLearnCandidates);
        const verified = await verifyCandidateList(
          candidates,
          brokenUrl,
          keylessRes.provider,
          keylessRes.modelUsed,
          'keyless'
        );
        if (verified) return verified;
      }
    } catch {
      // advance to Tier 2
    }
  }

  // Tier 2: Configured Keyed Free-Tier AI Pool (Groq -> Mistral -> NVIDIA -> Cohere -> OpenRouter -> Cloudflare -> HF -> Cerebras -> DeepInfra)
  const keyedProviders = orderList.filter(
    (p): p is Exclude<ProviderId, 'gemini'> =>
      p !== 'gemini' && !KEYLESS_PROVIDER_IDS.includes(p) && ALL_EXTERNAL_PROVIDER_IDS.includes(p)
  );
  for (const pid of keyedProviders) {
    const creds = resolveProviderCredentials(pid);
    if (!creds.key || (pid === 'cloudflare' && !creds.cloudflareAccountId)) continue;
    try {
      const res = await callExternalFreeProvider(pid, safeExternalPrompt, {
        registry,
        timeoutMs: 16000,
        maxTokens: 900
      });
      if (res?.text) {
        recordRegistryUsage(pid, res.modelUsed, false);
        const candidates = extractCandidateUrlsFromAiResponse(res.text, msLearnCandidates);
        const verified = await verifyCandidateList(candidates, brokenUrl, pid, res.modelUsed, 'free-key');
        if (verified) return verified;
      }
    } catch {
      // advance to next keyed provider
    }
  }

  // Tier 3: Direct Microsoft Learn Official Search API fallback (works even if all LLMs failed or returned 404 guesses)
  if (msLearnCandidates.length > 0) {
    const directVerified = await verifyCandidateList(
      msLearnCandidates,
      brokenUrl,
      'microsoft-learn-search',
      'learn.microsoft.com/api/search',
      'keyless'
    );
    if (directVerified) return directVerified;
  }

  // Tier 4: Gemini Search Grounding Fallback (runs ONLY if Free/Keyless/MS-Learn tiers yielded no verified HTTP 200 MS URL)
  const effectiveGeminiKey = (
    params.geminiApiKey ||
    process.env.GEMINI_API_KEY ||
    process.env.CUSTOM_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    ''
  ).trim();
  if (effectiveGeminiKey.startsWith('AIza') && effectiveGeminiKey.length >= 30) {
    const ai = new GoogleGenAI({
      apiKey: effectiveGeminiKey,
      httpOptions: { timeout: 14000, headers: { 'User-Agent': 'aistudio-build' } }
    });
    const geminiModels = getHealthyGeminiCandidates('gemini-4-hydrogen', registry).slice(0, 2);
    for (const modelName of geminiModels) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: rawPrompt,
          config: {
            tools: [{ googleSearch: {} }]
          }
        });
        const responseText = response?.text || '';
        const groundingChunks =
          (response as any)?.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        const groundingUrls: Array<{ url: string; title?: string; reason?: string }> = [];
        if (Array.isArray(groundingChunks)) {
          for (const chunk of groundingChunks) {
            const webUri = chunk?.web?.uri;
            if (typeof webUri === 'string' && webUri.startsWith('http')) {
              groundingUrls.push({
                url: webUri,
                title: typeof chunk?.web?.title === 'string' ? chunk.web.title : 'Microsoft Official Support',
                reason: 'Gemini Search Grounding 실검색 + HTTP 200 검증 통과'
              });
            }
          }
        }
        recordRegistryUsage('gemini', modelName, true);
        const candidates = extractCandidateUrlsFromAiResponse(responseText, groundingUrls);
        const verified = await verifyCandidateList(
          candidates,
          brokenUrl,
          'gemini-search',
          modelName,
          'gemini-search'
        );
        if (verified) return verified;
      } catch (err: any) {
        const classified = classifyAiError(err);
        if (classified.type === 'MODEL_NOT_FOUND_404') {
          tripCircuitBreaker(registry, modelName, 'gemini', 404, classified.message);
          continue;
        }
        if (classified.type === 'INVALID_KEY' || classified.type === 'QUOTA_EXHAUSTED_429') {
          break;
        }
      }
    }
  }

  return null;
}

export async function runAutonomousLinkRepairCycle(options: {
  issues: any[];
  dataDir?: string;
  triggerSource: 'scheduler-6h' | 'maintenance' | 'github-actions' | 'manual';
  geminiApiKey?: string;
  scanLimit?: number;
  maxRepairs?: number;
  autoApply?: boolean;
  skipScan?: boolean;
  targetIssueId?: string;
  forceRetryCooldown?: boolean;
}): Promise<{
  changedIssues: boolean;
  issues: any[];
  proposals: LinkRepairProposal[];
  newlyCreated: LinkRepairProposal[];
  skipped: Array<{ issueId: string; brokenUrl: string; reason: string }>;
  report: LinkAutoRepairReport;
  config: LinkAutoRepairConfig;
}> {
  const startedMs = Date.now();
  const dataDir = options.dataDir || resolveDefaultDataDir();
  const config = readLinkAutoRepairConfig(dataDir);
  const autoApply = options.autoApply ?? config.autoApplyVerified !== false;
  const scanLimit = Math.min(80, Math.max(5, options.scanLimit || config.scanBatchSize || 30));
  const maxRepairs = Math.min(15, Math.max(1, options.maxRepairs || config.maxRepairsPerRun || 6));
  const nowIso = getKSTISOStringEngine();
  const nowMs = Date.now();
  const registry = loadAiModelRegistry();

  const workingIssues = Array.isArray(options.issues) ? options.issues.map((i) => ({ ...i })) : [];
  const issueIndexById = new Map<string, number>();
  workingIssues.forEach((item, idx) => {
    if (item?.id) issueIndexById.set(String(item.id), idx);
  });

  let changedIssues = false;
  let scannedIssuesCount = 0;

  // Phase A: Rotating scan of stale / previously-flagged issues (unless skipped)
  if (!options.skipScan) {
    const scanTargets = workingIssues
      .filter((issue) => Array.isArray(issue?.sourceUrls) && issue.sourceUrls.length > 0)
      .filter((issue) => !options.targetIssueId || issue.id === options.targetIssueId)
      .sort((a, b) => {
        // Prioritize already-broken issues first, then never-checked / oldest checks
        if (Boolean(a.hasBrokenLinks) !== Boolean(b.hasBrokenLinks)) {
          return a.hasBrokenLinks ? -1 : 1;
        }
        const aTime = a.lastLinkCheckAt ? new Date(a.lastLinkCheckAt).getTime() : 0;
        const bTime = b.lastLinkCheckAt ? new Date(b.lastLinkCheckAt).getTime() : 0;
        return aTime - bTime;
      })
      .slice(0, scanLimit);

    for (let i = 0; i < scanTargets.length; i += 5) {
      const chunk = scanTargets.slice(i, i + 5);
      await Promise.all(
        chunk.map(async (item) => {
          const urls: string[] = Array.isArray(item.sourceUrls) ? item.sourceUrls : [];
          if (urls.length === 0) return;
          scannedIssuesCount++;
          const brokenLinks: string[] = [];
          for (const url of urls) {
            const check = await verifyUrlWithStatus(url);
            if (!check.reachable) brokenLinks.push(url);
          }
          const idx = issueIndexById.get(String(item.id));
          if (idx !== undefined) {
            const prevBroken = JSON.stringify(workingIssues[idx].brokenLinks || []);
            const nextBroken = JSON.stringify(brokenLinks);
            if (prevBroken !== nextBroken || Boolean(workingIssues[idx].hasBrokenLinks) !== (brokenLinks.length > 0)) {
              changedIssues = true;
            }
            workingIssues[idx] = {
              ...workingIssues[idx],
              hasBrokenLinks: brokenLinks.length > 0,
              brokenLinks,
              lastLinkCheckAt: nowIso
            };
          }
        })
      );
    }
  }

  // Prune expired URL cooldowns (>24h)
  const cooldowns: Record<string, string> = {};
  for (const [u, untilIso] of Object.entries(config.failedUrlCooldowns || {})) {
    const untilMs = new Date(untilIso).getTime();
    if (!isNaN(untilMs) && untilMs > nowMs) {
      cooldowns[u] = untilIso;
    }
  }

  const existingProposals = readLinkRepairProposals(dataDir);
  const brokenPairs: Array<{ issueIdx: number; brokenUrl: string }> = [];
  workingIssues.forEach((issue, idx) => {
    if (options.targetIssueId && issue.id !== options.targetIssueId) return;
    if (!issue?.hasBrokenLinks || !Array.isArray(issue.brokenLinks)) return;
    for (const brokenUrl of issue.brokenLinks) {
      const hasActivePending =
        !autoApply &&
        existingProposals.some(
          (p) => p.issueId === issue.id && p.originalUrl === brokenUrl && p.status === 'pending'
        );
      if (hasActivePending) continue;

      if (!options.forceRetryCooldown && !options.targetIssueId && cooldowns[brokenUrl]) {
        continue;
      }
      brokenPairs.push({ issueIdx: idx, brokenUrl });
    }
  });

  const brokenDetectedCount = workingIssues.filter(
    (i) => Boolean(i?.hasBrokenLinks) && Array.isArray(i?.brokenLinks) && i.brokenLinks.length > 0
  ).length;

  const workItems = brokenPairs.slice(0, maxRepairs);
  const newlyCreated: LinkRepairProposal[] = [];
  const skipped: Array<{ issueId: string; brokenUrl: string; reason: string }> = [];
  let selfHealedCount = 0;
  let autoAppliedCount = 0;
  let queuedPendingCount = 0;
  let freeAiRepairedCount = 0;
  let geminiFallbackRepairedCount = 0;

  for (const { issueIdx, brokenUrl } of workItems) {
    const issue = workingIssues[issueIdx];
    try {
      const origCheck = await verifyUrlWithStatus(brokenUrl);
      if (origCheck.reachable) {
        const remainingBroken = Array.isArray(issue.brokenLinks)
          ? issue.brokenLinks.filter((u: string) => u !== brokenUrl)
          : [];
        workingIssues[issueIdx] = {
          ...issue,
          brokenLinks: remainingBroken,
          hasBrokenLinks: remainingBroken.length > 0,
          lastLinkCheckAt: nowIso
        };
        delete cooldowns[brokenUrl];
        changedIssues = true;
        selfHealedCount++;
        skipped.push({
          issueId: String(issue.id),
          brokenUrl,
          reason: `원본 URL이 현재 HTTP ${origCheck.status || 200}로 정상 복구되어 자동 해제되었습니다.`
        });
        continue;
      }

      const verified = await discoverOfficialMicrosoftReplacement({
        issue,
        brokenUrl,
        geminiApiKey: options.geminiApiKey,
        registry
      });

      if (verified) {
        delete cooldowns[brokenUrl];
        const hostname = new URL(verified.url).hostname;
        const proposal: LinkRepairProposal = {
          id: `lrp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          issueId: String(issue.id),
          issueCode: String(issue.code || ''),
          issueTitle: String(issue.title || ''),
          originalUrl: brokenUrl,
          originalHttpStatus: origCheck.status,
          proposedUrl: verified.url,
          proposedTitle: verified.title,
          verifiedHttpStatus: verified.status,
          groundingDomain: hostname,
          reason: verified.reason,
          status: autoApply ? 'approved' : 'pending',
          autoApplied: autoApply,
          aiProviderUsed: verified.aiProviderUsed,
          aiModelUsed: verified.aiModelUsed,
          aiTier: verified.aiTier,
          triggerSource: options.triggerSource,
          githubSynced: false,
          checkedAt: nowIso,
          ...(autoApply ? { resolvedAt: nowIso } : {})
        };

        if (autoApply) {
          const curIssue = workingIssues[issueIdx];
          const nextSourceUrls = Array.isArray(curIssue.sourceUrls)
            ? Array.from(
                new Set(
                  curIssue.sourceUrls.map((u: string) => (u === brokenUrl ? verified.url : u))
                )
              )
            : [verified.url];
          const nextBrokenLinks = Array.isArray(curIssue.brokenLinks)
            ? curIssue.brokenLinks.filter((u: string) => u !== brokenUrl)
            : [];
          workingIssues[issueIdx] = {
            ...curIssue,
            sourceUrls: nextSourceUrls,
            brokenLinks: nextBrokenLinks,
            hasBrokenLinks: nextBrokenLinks.length > 0,
            lastLinkCheckAt: nowIso,
            updatedAt: nowIso
          };
          changedIssues = true;
          autoAppliedCount++;
        } else {
          queuedPendingCount++;
        }

        if (verified.aiTier === 'gemini-search') {
          geminiFallbackRepairedCount++;
        } else {
          freeAiRepairedCount++;
        }
        newlyCreated.push(proposal);
      } else {
        // Put unresolvable broken URL on 24h retry cooldown
        cooldowns[brokenUrl] = getKSTISOStringEngine(nowMs + 24 * 3600 * 1000);
        skipped.push({
          issueId: String(issue.id),
          brokenUrl,
          reason: '무료 AI 및 Gemini Search Grounding에서 HTTP 200 검증을 통과한 공식 Microsoft URL을 찾지 못했습니다 (24시간 재시도 대기).'
        });
      }
    } catch (itemErr: any) {
      skipped.push({
        issueId: String(issue.id),
        brokenUrl,
        reason: itemErr?.message || '공식 URL 탐색 중 오류 발생'
      });
    }
  }

  const mergedProposals = [...newlyCreated, ...existingProposals].slice(0, 500);
  writeLinkRepairProposals(mergedProposals, dataDir);

  const durationMs = Date.now() - startedMs;
  const report: LinkAutoRepairReport = {
    timestamp: nowIso,
    triggerSource: options.triggerSource,
    scannedIssuesCount,
    brokenDetectedCount,
    selfHealedCount,
    processedBrokenUrlsCount: workItems.length,
    repairedCount: newlyCreated.length,
    autoAppliedCount,
    queuedPendingCount,
    freeAiRepairedCount,
    geminiFallbackRepairedCount,
    skippedCount: skipped.length,
    githubSynced: false,
    durationMs
  };

  const intervalHours = config.intervalHours || 6;
  const savedConfig = writeLinkAutoRepairConfig(
    {
      ...config,
      failedUrlCooldowns: cooldowns,
      lastAutoRepairAt: nowIso,
      nextAutoRepairAt: getKSTISOStringEngine(Date.now() + intervalHours * 3600 * 1000),
      lastReport: report
    },
    dataDir
  );

  return {
    changedIssues,
    issues: workingIssues,
    proposals: mergedProposals,
    newlyCreated,
    skipped,
    report,
    config: savedConfig
  };
}
