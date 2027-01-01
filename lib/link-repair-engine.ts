import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import {
  ALL_EXTERNAL_PROVIDER_IDS,
  KEYLESS_PROVIDER_IDS,
  assertPublicHostnameResolves,
  buildExternalFallbackPrompt,
  callExternalFreeProvider,
  callUnifiedKeylessPool,
  classifyAiError,
  getHealthyGeminiCandidates,
  isPublicHostnameLiteral,
  isValidGeminiKeyFormat,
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

function getLinkRepairAppVersion(): string {
  try {
    const pkgPath = path.join(process.cwd(), 'package.json');
    if (fs.existsSync(pkgPath)) {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      if (typeof pkg?.version === 'string' && pkg.version.trim()) return pkg.version.trim();
    }
  } catch {}
  return '3.127.10';
}
const LINK_REPAIR_APP_VERSION = getLinkRepairAppVersion();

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
    if (parsed.username || parsed.password) return false;
    return isPublicHostnameLiteral(parsed.hostname);
  } catch {
    return false;
  }
}

export function extractCanonicalErrorCodes(rawCode: unknown): string[] {
  const clean = String(rawCode || '').trim();
  if (!clean || clean.toUpperCase() === 'N/A') return [];
  const keys = new Set<string>();
  const lower = clean.toLowerCase();
  keys.add(lower);

  const hexMatches = lower.match(/0x[0-9a-f]{1,8}/g) || [];
  for (const hex of hexMatches) {
    keys.add(hex);
    const body = hex.slice(2);
    if (body.length > 0 && body.length <= 4) {
      keys.add(`0x${body.padStart(8, '0')}`);
    }
  }

  const symbolMatches = clean.match(/\b[A-Z][A-Z0-9]{1,}(?:_[A-Z0-9]{2,})+\b/g) || [];
  for (const sym of symbolMatches) {
    keys.add(sym.toLowerCase());
  }

  const win32CodeMatch = lower.match(/\b(?:code|error)\s*[:#-]?\s*(\d{1,5})\b/i);
  if (win32CodeMatch) {
    keys.add(`code_${win32CodeMatch[1]}`);
  }

  return Array.from(keys);
}

export function isInvalidOrRefusalIssue(raw: any): boolean {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return true;
  const id = String(raw.id || '').trim().toLowerCase();
  const code = String(raw.code || '').trim().toLowerCase();
  const title = String(raw.title || '').trim().toLowerCase();
  const titleEn = String(raw.title_en || '').trim().toLowerCase();
  const symptoms = String(raw.symptoms || '').trim().toLowerCase();
  const symptomsEn = String(raw.symptoms_en || '').trim().toLowerCase();
  const script = String(raw.script || '').trim().toLowerCase();
  const stepsText = [
    ...(Array.isArray(raw.manualSteps) ? raw.manualSteps : []),
    ...(Array.isArray(raw.manualSteps_en) ? raw.manualSteps_en : [])
  ]
    .map((s) => String(s || '').toLowerCase())
    .join(' ');

  if (!title || title.length < 3 || !code || !symptoms || symptoms.length < 4) {
    return true;
  }
  if (
    id.includes('--excluded--') ||
    id.includes('--prohibited') ||
    id.includes('--omitted') ||
    id.includes('--unavailable') ||
    /\((?:excluded|prohibited|omitted|unavailable)\)/i.test(code) ||
    /(?:—|--|-)\s*(?:excluded|prohibited|omitted|unavailable)\b/i.test(code) ||
    /제공\s*불가|금지\s*목록/i.test(code)
  ) {
    return true;
  }
  const placeholderTitles = new Set([
    'reserved',
    'excluded',
    'prohibited',
    'omitted',
    'unavailable',
    'n/a',
    'none',
    'skip',
    'placeholder',
    'invalid',
    '제공 불가',
    '제공불가',
    '사용 불가',
    '금지됨',
    '생략됨'
  ]);
  if (placeholderTitles.has(title) || (titleEn && placeholderTitles.has(titleEn))) {
    return true;
  }
  const combinedNarrative = `${symptoms} ${symptomsEn} ${stepsText}`;
  if (
    /제외\s*목록|금지\s*목록|제외.*포함되어.*사용할 수 없|금지.*포함되어.*사용할 수 없|유효한 항목으로 사용할 수 없|제공할\s*수\s*없|제공\s*불가|prohibited list|exclusion list|excluded code|explicitly prohibited|prohibited by the request|cannot be used|cannot serve as a valid|not used as a troubleshooting|unable to fulfill|cannot generate.*excluded/i.test(
      combinedNarrative
    )
  ) {
    return true;
  }
  if (/no repair action performed|no action performed|no valid item supplied/i.test(script)) {
    return true;
  }
  return false;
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

export function hasMalformedSupportMicrosoftUrl(rawUrl: string): boolean {
  try {
    const u = new URL(rawUrl);
    const host = u.hostname.toLowerCase();
    if (host !== 'support.microsoft.com' && !host.endsWith('.support.microsoft.com')) {
      return false;
    }
    const p = u.pathname.replace(/\/+$/, '');
    const lowerPath = p.toLowerCase();
    const noLocale = lowerPath.replace(/^\/[a-z]{2}-[a-z]{2}(?=\/|$)/, '') || '/';

    // 1. Truncated trailing hyphen in slug or partial GUID (e.g., "...-9d3e-")
    if (/-$/.test(lowerPath)) {
      return true;
    }

    // 2. Known fabricated namespaces or garbled slugs
    if (/^\/symptom(?:s|\/|$|-)/.test(noLocale) || decodeURIComponent(lowerPath).includes('세운')) {
      return true;
    }

    // 2b. Microsoft Support modern structured taxonomy paths (return HTTP 200 without GUIDs)
    if (
      /^\/windows\/(?:activation|apps|deployment|devices|experience|files-folders|gaming|hardware|networking|privacy|recovery|security|storage|troubleshooting|update|updates)\/[a-z0-9-]+(?:\/[a-z0-9-]+)*$/i.test(
        noLocale
      )
    ) {
      return false;
    }

    // 3. Check GUID validity if URL ends with a hyphenated 5-part ID-like suffix
    const lastSeg = noLocale.split('/').filter(Boolean).pop() || '';
    const fivePartTail = lastSeg.match(/([0-9a-z]+-[0-9a-z]+-[0-9a-z]+-[0-9a-z]+-[0-9a-z]+)$/i);
    if (fivePartTail) {
      const candidateId = fivePartTail[1].toLowerCase();
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(candidateId)) {
        return true;
      }
      // Reject obvious sequential-hex AI hallucinated UUIDs and near-clone mutations of canonical Support GUIDs
      if (
        /(?:1a2b3c4d|3a1b2c4d|1e2f3a4b5c6d|1d2e3f4a5b6c|1a2b3c4d5e6f|6e2d4c3a1b2c|1c9e0f2b4d3e|5d9a1b2c3d4e|2f3d4e5f6a7b|01234567|12345678|abcdef01|fedcba98|893f1d5e|795e5682|19bc41eb|2f7a1e3b|5c4e2b4d|6e5b1c3e|5c8d6e4b|4f2e1a3d|7b6d8d1e|9a0d5b5f|9426eef8|1fa90056|8610eb3f|c470661a|a33a5b0b|19544158|f0e54451|10b4104d|3d29aeb1|09096754|5c62b728|15642510|09cd354a|12a84e62|09d05e45|5c62bfe8|2365b210c4d9|a4342371b010|37d6dae777a2|e2b2fb98|09d90571|79aa868f|7302370e|166580f4|4718100b|08da0ce5|79452b48|126a875d|4b4574d1|c39005d4|b3b3ef5b|6e0da656|5c622672|927978e8|671752b5|6a78-3370b1fd0259|2d767185|5c62726c|88167f65|6dda-92e5d041fe09|7f0ba4a8|1b771343|ec62f46c|70362f6d|4b55700f|93ed1bcf|ef3800e0|1748541c|3ac80b08)/.test(
          candidateId
        )
      ) {
        return true;
      }
      if (/^188c(?:2b0f|2b3f|8b0f)-10(?:a7|95)-/i.test(candidateId) && candidateId !== '188c2b0f-10a7-d72f-65b8-32d177eb136c') {
        return true;
      }
      if (/^7302(?:5246|3700)-/i.test(candidateId) && candidateId !== '73025246-b61c-40fb-671a-2535c7cd56c8') {
        return true;
      }
      return false;
    }

    // 4. Legacy flat Support article paths (/windows/*, /topic/*, /account-billing/*, /surface/*) without /help/<id>, /kb/<id>, or GUID
    if (
      /^\/(?:windows|topic|account-billing|surface|edge)\//.test(noLocale) &&
      !/^\/(?:help|kb)\/\d+/.test(noLocale)
    ) {
      return true;
    }

    // 5. Support article missing locale AND missing GUID/help ID (common AI hallucination pattern)
    const hasLocalePrefix = /^\/[a-z]{2}-[a-z]{2}\//.test(lowerPath);
    if (!hasLocalePrefix && /^\/windows\//.test(lowerPath)) {
      return true;
    }

    return false;
  } catch {
    return true;
  }
}

export function hasInvalidMicrosoftLearnPattern(rawUrl: string): boolean {
  try {
    const u = new URL(rawUrl);
    const host = u.hostname.toLowerCase();
    if (host !== 'learn.microsoft.com' && !host.endsWith('.learn.microsoft.com')) {
      return false;
    }
    const lowerPath = u.pathname.replace(/\/+$/, '').toLowerCase();
    const hasLocalePrefix = /^\/[a-z]{2}-[a-z]{2}\//.test(lowerPath);
    // AI-hallucinated Learn URLs frequently drop the required /en-us/ or /ko-kr/ locale segment
    if (!hasLocalePrefix && /^\/(?:windows|troubleshoot|windows-server|windows-hardware|defender)\//.test(lowerPath)) {
      return true;
    }
    // Known repeated typo/fabricated slug patterns observed in autonomous collections
    if (/servicing-aktivate|\/windows\/develop\/app-installer\/troubleshoot/.test(lowerPath)) {
      return true;
    }
    return false;
  } catch {
    return true;
  }
}

export interface BlockedLinkSourceEntry {
  pattern: string;
  failCount: number;
  blocked: boolean;
  lastFailedAt: string;
  sampleUrl: string;
  reason: string;
}

export function getBlockedLinkSourcesPath(dataDir: string = resolveDefaultDataDir()): string {
  return path.join(dataDir, 'blocked_link_sources.json');
}

export function getUrlSourcePatternKey(rawUrl: string): string | null {
  try {
    const u = new URL(rawUrl.trim());
    const host = u.hostname.toLowerCase();
    const rawSegs = u.pathname.toLowerCase().split('/').filter(Boolean);
    // Keep missing-locale Learn/Support paths distinctly identifiable
    const hasLocale = rawSegs.length > 0 && /^[a-z]{2}-[a-z]{2}$/.test(rawSegs[0]);
    const segs = hasLocale ? rawSegs.slice(1) : rawSegs;
    const prefix = segs.slice(0, 2).join('/');
    if (!host) return null;
    if (!hasLocale && (host === 'learn.microsoft.com' || host === 'support.microsoft.com')) {
      return `${host} (no-locale)/${prefix || ''}`.replace(/\/$/, '');
    }
    return `${host}/${prefix || ''}`.replace(/\/$/, '');
  } catch {
    return null;
  }
}

export function readBlockedLinkSources(dataDir: string = resolveDefaultDataDir()): BlockedLinkSourceEntry[] {
  const filePath = getBlockedLinkSourcesPath(dataDir);
  try {
    if (!fs.existsSync(filePath)) return [];
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (!Array.isArray(raw)) return [];
    return raw.filter(
      (item): item is BlockedLinkSourceEntry =>
        Boolean(item && typeof item === 'object' && typeof item.pattern === 'string' && typeof item.failCount === 'number')
    );
  } catch {
    return [];
  }
}

export function writeBlockedLinkSources(
  entries: BlockedLinkSourceEntry[],
  dataDir: string = resolveDefaultDataDir()
): void {
  const filePath = getBlockedLinkSourcesPath(dataDir);
  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    const sorted = [...entries]
      .sort((a, b) => Number(b.blocked) - Number(a.blocked) || b.failCount - a.failCount)
      .slice(0, 120);
    fs.writeFileSync(filePath, JSON.stringify(sorted, null, 2), 'utf8');
  } catch {
    // Non-fatal persistence guard
  }
}

export function recordLinkSourceFailures(
  failures: Array<{ url: string; reason?: string }>,
  dataDir: string = resolveDefaultDataDir(),
  blockThreshold: number = 2
): BlockedLinkSourceEntry[] {
  const current = readBlockedLinkSources(dataDir);
  const byPattern = new Map<string, BlockedLinkSourceEntry>();
  for (const entry of current) {
    byPattern.set(entry.pattern, { ...entry });
  }
  const nowIso = getKSTISOStringEngine();
  // Safe official prefixes that hold thousands of valid pages must never be globally blocked by prefix alone
  const protectedBroadPrefixes = new Set([
    'learn.microsoft.com/troubleshoot/windows-client',
    'learn.microsoft.com/troubleshoot/windows-server',
    'learn.microsoft.com/windows/win32',
    'learn.microsoft.com/windows/msix',
    'learn.microsoft.com/windows/release-health',
    'learn.microsoft.com/windows/activation',
    'learn.microsoft.com/windows-hardware/drivers',
    'learn.microsoft.com/windows/apps',
    'support.microsoft.com/topic',
    'support.microsoft.com/windows/activation',
    'support.microsoft.com/windows/experience',
    'support.microsoft.com/windows/deployment',
    'support.microsoft.com/windows/hardware',
    'support.microsoft.com/windows/security'
  ]);

  let dirty = false;
  for (const f of failures) {
    if (!f?.url) continue;
    const pattern = getUrlSourcePatternKey(f.url);
    if (!pattern) continue;
    const isMalformedExact =
      hasMalformedSupportMicrosoftUrl(f.url) ||
      hasInvalidMicrosoftLearnPattern(f.url) ||
      isGenericMicrosoftLandingUrl(f.url);
    // For broad official docs prefixes or generic landing URLs, only store exact URL path; never block an entire healthy docs prefix
    const effectivePattern =
      protectedBroadPrefixes.has(pattern) || isGenericMicrosoftLandingUrl(f.url)
        ? (() => {
            try {
              const u = new URL(f.url);
              return `${u.hostname.toLowerCase()}${u.pathname.toLowerCase().replace(/\/+$/, '')}`;
            } catch {
              return pattern;
            }
          })()
        : pattern;

    const existing = byPattern.get(effectivePattern);
    const nextFailCount = (existing?.failCount || 0) + 1;
    const shouldBlock = isMalformedExact || nextFailCount >= blockThreshold;
    byPattern.set(effectivePattern, {
      pattern: effectivePattern,
      failCount: Math.min(999, nextFailCount),
      blocked: Boolean(existing?.blocked || shouldBlock),
      lastFailedAt: nowIso,
      sampleUrl: f.url.slice(0, 240),
      reason: f.reason || (isMalformedExact ? 'malformed-or-generic-pattern' : 'repeated-link-failure')
    });
    dirty = true;
  }

  const nextList = Array.from(byPattern.values());
  if (dirty) {
    writeBlockedLinkSources(nextList, dataDir);
  }
  return nextList;
}

export function isBlockedLinkSourceUrl(rawUrl: string, dataDir: string = resolveDefaultDataDir()): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return true;
  if (hasMalformedSupportMicrosoftUrl(rawUrl) || hasInvalidMicrosoftLearnPattern(rawUrl) || isGenericMicrosoftLandingUrl(rawUrl)) {
    return true;
  }
  const blockedList = readBlockedLinkSources(dataDir).filter((e) => e.blocked);
  if (blockedList.length === 0) return false;
  const pattern = getUrlSourcePatternKey(rawUrl);
  let exactPath = '';
  try {
    const u = new URL(rawUrl.trim());
    exactPath = `${u.hostname.toLowerCase()}${u.pathname.toLowerCase().replace(/\/+$/, '')}`;
  } catch {
    return true;
  }
  return blockedList.some((entry) => entry.pattern === exactPath || (pattern !== null && entry.pattern === pattern));
}

export function updateBlockedLinkSource(
  pattern: string,
  action: 'unblock' | 'block' | 'delete',
  dataDir: string = resolveDefaultDataDir()
): BlockedLinkSourceEntry[] {
  const normalized = String(pattern || '').trim();
  if (!normalized) {
    return readBlockedLinkSources(dataDir);
  }
  const current = readBlockedLinkSources(dataDir);
  let next: BlockedLinkSourceEntry[];
  if (action === 'delete') {
    next = current.filter((e) => e.pattern !== normalized);
  } else {
    let found = false;
    next = current.map((e) => {
      if (e.pattern !== normalized) return e;
      found = true;
      return {
        ...e,
        blocked: action === 'block',
        ...(action === 'unblock' ? { reason: 'manual-unblock' } : { reason: 'manual-block' })
      };
    });
    if (!found && action === 'block') {
      next.push({
        pattern: normalized,
        failCount: 1,
        blocked: true,
        lastFailedAt: getKSTISOStringEngine(),
        sampleUrl: normalized.startsWith('http') ? normalized : `https://${normalized.replace(/\s*\(no-locale\)/g, '')}`,
        reason: 'manual-block'
      });
    }
  }
  writeBlockedLinkSources(next, dataDir);
  return next;
}

export async function fetchWithValidatedRedirects(
  rawUrl: string,
  method: 'HEAD' | 'GET',
  extraHeaders: Record<string, string> = {}
): Promise<{ status: number; finalUrl: string; ok: boolean; azureWafBlocked?: boolean }> {
  let currentUrl = rawUrl;
  for (let hop = 0; hop < 6; hop++) {
    if (!isSafeExternalHttpUrl(currentUrl) || !(await assertPublicHostnameResolves(currentUrl))) {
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
    const hasAzureRef = Boolean(resp.headers.get('x-azure-ref'));
    let wafTextHit = false;
    if (resp.status === 403 && method === 'GET' && !hasAzureRef) {
      try {
        const preview = (await resp.text()).slice(0, 512);
        wafTextHit = /request is blocked|azure front door/i.test(preview);
      } catch {}
    } else {
      try {
        await resp.body?.cancel();
      } catch {}
    }
    return {
      status: resp.status,
      finalUrl: currentUrl,
      ok: resp.ok || resp.status === 206,
      azureWafBlocked: resp.status === 403 && (hasAzureRef || wafTextHit)
    };
  }
  return { status: 310, finalUrl: currentUrl, ok: false };
}

export async function verifyUrlWithStatus(
  rawUrl: string,
  options: { strict2xx?: boolean; allowSupportWafSoftPass?: boolean } = {}
): Promise<{ reachable: boolean; status: number | null; finalUrl?: string; wafBlocked?: boolean }> {
  const strict2xx = Boolean(options.strict2xx);
  const allowSupportWafSoftPass = !strict2xx && options.allowSupportWafSoftPass !== false;

  if (!isSafeExternalHttpUrl(rawUrl)) {
    return { reachable: false, status: null };
  }
  if (hasMalformedSupportMicrosoftUrl(rawUrl)) {
    return { reachable: false, status: 400, finalUrl: rawUrl };
  }
  const isOfficialMs = isOfficialMicrosoftDomain(rawUrl);
  const isSupportHost = (() => {
    try {
      const h = new URL(rawUrl).hostname.toLowerCase();
      return h === 'support.microsoft.com' || h.endsWith('.support.microsoft.com');
    } catch {
      return false;
    }
  })();

  try {
    const headResp = await fetchWithValidatedRedirects(rawUrl, 'HEAD');
    if (headResp.ok) {
      if (hasMalformedSupportMicrosoftUrl(headResp.finalUrl)) {
        return { reachable: false, status: 400, finalUrl: headResp.finalUrl };
      }
      return { reachable: true, status: headResp.status, finalUrl: headResp.finalUrl };
    }

    // Do NOT retry 429 with both Range GET + Plain GET (prevents 3x Akamai rate-limit amplification)
    if (headResp.status === 429) {
      await new Promise((r) => setTimeout(r, 900));
      const plainGet429 = await fetchWithValidatedRedirects(rawUrl, 'GET');
      if (plainGet429.ok) {
        return { reachable: true, status: plainGet429.status, finalUrl: plainGet429.finalUrl };
      }
      if (!strict2xx && isOfficialMs && plainGet429.status === 429) {
        return { reachable: true, status: 429, finalUrl: plainGet429.finalUrl };
      }
      return { reachable: false, status: plainGet429.status, finalUrl: plainGet429.finalUrl };
    }

    // Azure Front Door WAF on support.microsoft.com: single GET confirms 200 vs 404 vs WAF 403 (skip Range GET)
    if (headResp.status === 403 && isSupportHost) {
      const getSupport = await fetchWithValidatedRedirects(rawUrl, 'GET');
      if (getSupport.ok) {
        if (hasMalformedSupportMicrosoftUrl(getSupport.finalUrl)) {
          return { reachable: false, status: 400, finalUrl: getSupport.finalUrl };
        }
        return { reachable: true, status: getSupport.status, finalUrl: getSupport.finalUrl };
      }
      if (getSupport.status === 403 && getSupport.azureWafBlocked) {
        if (allowSupportWafSoftPass && !isGenericMicrosoftLandingUrl(getSupport.finalUrl)) {
          return { reachable: true, status: 403, finalUrl: getSupport.finalUrl, wafBlocked: true };
        }
        return { reachable: false, status: 403, finalUrl: getSupport.finalUrl, wafBlocked: true };
      }
      return { reachable: false, status: getSupport.status, finalUrl: getSupport.finalUrl };
    }

    if (headResp.status === 405 || headResp.status === 403 || headResp.status === 400 || headResp.status === 406 || headResp.status >= 500) {
      const rangeResp = await fetchWithValidatedRedirects(rawUrl, 'GET', { Range: 'bytes=0-0' });
      if (rangeResp.ok) {
        return { reachable: true, status: rangeResp.status, finalUrl: rangeResp.finalUrl };
      }
      if (rangeResp.status === 429) {
        if (!strict2xx && isOfficialMs) {
          return { reachable: true, status: 429, finalUrl: rangeResp.finalUrl };
        }
        return { reachable: false, status: 429, finalUrl: rangeResp.finalUrl };
      }
      if (rangeResp.status === 400 || rangeResp.status === 403 || rangeResp.status === 405 || rangeResp.status === 406 || rangeResp.status === 416) {
        const plainGetResp = await fetchWithValidatedRedirects(rawUrl, 'GET');
        if (plainGetResp.ok) {
          return { reachable: true, status: plainGetResp.status, finalUrl: plainGetResp.finalUrl };
        }
        if (!strict2xx && isOfficialMs && plainGetResp.status === 429) {
          return { reachable: true, status: 429, finalUrl: plainGetResp.finalUrl };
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

export async function verifySingleUrlReachable(
  rawUrl: string,
  options?: { strict2xx?: boolean; allowSupportWafSoftPass?: boolean }
): Promise<boolean> {
  const res = await verifyUrlWithStatus(rawUrl, options);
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

export function sanitizeAndDeduplicateLinkProposals(
  proposals: LinkRepairProposal[]
): LinkRepairProposal[] {
  if (!Array.isArray(proposals)) return [];
  const getTime = (p: any): number => {
    const t = new Date(p?.resolvedAt || p?.updatedAt || p?.checkedAt || p?.createdAt || 0).getTime();
    return Number.isFinite(t) ? t : 0;
  };
  const sorted = [...proposals]
    .filter((p) => {
      if (!p || typeof p !== 'object' || !p.id || !p.issueId || !p.proposedUrl) return false;
      const origUrl = typeof p.originalUrl === 'string' ? p.originalUrl.trim() : '';
      const propUrl = String(p.proposedUrl).trim();
      if (origUrl && origUrl.replace(/\/+$/, '').toLowerCase() === propUrl.replace(/\/+$/, '').toLowerCase()) {
        return false;
      }
      if (!isSafeExternalHttpUrl(propUrl) || !isOfficialMicrosoftDomain(propUrl)) return false;
      if (hasMalformedSupportMicrosoftUrl(propUrl)) return false;
      if (isGenericMicrosoftLandingUrl(propUrl)) return false;
      if (
        isOffTopicMicrosoftUrl(propUrl, {
          code: p.issueCode,
          title: p.issueTitle
        })
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => getTime(b) - getTime(a));

  const seenPair = new Set<string>();
  const seenOriginalPair = new Set<string>();
  const deduped: LinkRepairProposal[] = [];
  for (const p of sorted) {
    const normProp = String(p.proposedUrl || '').trim().replace(/\/+$/, '').toLowerCase();
    const normOrig = String(p.originalUrl || (p as any).brokenUrl || '').trim().replace(/\/+$/, '').toLowerCase();
    const pairKey = `${String(p.issueId)}::${normProp}`;
    const origKey = normOrig ? `${String(p.issueId)}::orig::${normOrig}` : '';
    if (seenPair.has(pairKey)) continue;
    if (origKey && seenOriginalPair.has(origKey)) continue;
    seenPair.add(pairKey);
    if (origKey) seenOriginalPair.add(origKey);
    deduped.push(p);
  }
  return deduped.slice(0, 500);
}

export function writeLinkRepairProposals(
  proposals: LinkRepairProposal[],
  dataDir: string = resolveDefaultDataDir()
): void {
  writeJsonAtomicSafe(
    getLinkRepairProposalsPath(dataDir),
    sanitizeAndDeduplicateLinkProposals(Array.isArray(proposals) ? proposals : [])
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
    if (isGenericMicrosoftLandingUrl(cleanUrl)) continue;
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
  tier: 'keyless' | 'free-key' | 'gemini-search',
  issue?: {
    code?: string;
    title?: string;
    title_en?: string;
    category?: string;
  },
  options?: {
    existingSourceUrls?: string[];
    allowVertexGroundingRedirect?: boolean;
    allowQna?: boolean;
  }
): Promise<DiscoveredMicrosoftUrlResult | null> {
  const brokenNorm = brokenUrl.trim().replace(/\/+$/, '').toLowerCase();
  const allowQna = options?.allowQna !== false;
  const existingOtherNorms = new Set(
    (Array.isArray(options?.existingSourceUrls) ? options.existingSourceUrls : [])
      .map((u) => String(u || '').trim().replace(/\/+$/, '').toLowerCase())
      .filter((u) => Boolean(u) && u !== brokenNorm)
  );
  let duplicateFallbackResult: DiscoveredMicrosoftUrlResult | null = null;
  let qnaFallbackResult: DiscoveredMicrosoftUrlResult | null = null;

  for (const cand of candidates.slice(0, 10)) {
    if (!cand?.url) continue;
    const rawCand = cand.url.trim();
    if (!isSafeExternalHttpUrl(rawCand)) continue;

    const isVertexGrounding =
      Boolean(options?.allowVertexGroundingRedirect) &&
      /^https:\/\/vertexaisearch\.cloud\.google\.com\/grounding-api-redirect\//i.test(rawCand);

    if (!isVertexGrounding) {
      if (
        !isOfficialMicrosoftDomain(rawCand) ||
        hasMalformedSupportMicrosoftUrl(rawCand) ||
        isGenericMicrosoftLandingUrl(rawCand) ||
        isOffTopicMicrosoftUrl(rawCand, issue)
      ) {
        continue;
      }
      if (!allowQna && /\/answers\/(?:questions|comments)\//i.test(rawCand)) {
        continue;
      }
    }

    // Strict HTTP 2xx only for replacement candidates (never soft-pass 429 or WAF 403 as a repaired link)
    const check = await verifyUrlWithStatus(rawCand, { strict2xx: true, allowSupportWafSoftPass: false });
    const resolvedUrl = (check.finalUrl || rawCand).trim();
    const resolvedNorm = resolvedUrl.replace(/\/+$/, '').toLowerCase();
    const isQnaResolved = /\/answers\/(?:questions|comments)\//i.test(resolvedNorm);
    if (
      check.reachable &&
      check.status !== null &&
      check.status >= 200 &&
      check.status < 300 &&
      resolvedNorm !== brokenNorm &&
      isSafeExternalHttpUrl(resolvedUrl) &&
      isOfficialMicrosoftDomain(resolvedUrl) &&
      !hasMalformedSupportMicrosoftUrl(resolvedUrl) &&
      !hasInvalidMicrosoftLearnPattern(resolvedUrl) &&
      !isGenericMicrosoftLandingUrl(resolvedUrl) &&
      !isOffTopicMicrosoftUrl(resolvedUrl, issue) &&
      (allowQna || !isQnaResolved)
    ) {
      const candidateResult: DiscoveredMicrosoftUrlResult = {
        url: resolvedUrl,
        title: String(cand.title || 'Microsoft Official Support').slice(0, 140),
        status: check.status,
        reason: String(
          cand.reason ||
            `${tier === 'gemini-search' ? 'Gemini Search Grounding 폴백' : `무료 AI (${providerLabel})`} + HTTP ${check.status} 검증 통과`
        ).slice(0, 240),
        aiProviderUsed: providerLabel,
        aiModelUsed: modelLabel,
        aiTier: tier
      };
      if (!existingOtherNorms.has(resolvedNorm)) {
        if (!isQnaResolved) {
          return candidateResult;
        }
        if (!qnaFallbackResult) {
          qnaFallbackResult = candidateResult;
        }
        continue;
      }
      if (!duplicateFallbackResult) {
        duplicateFallbackResult = candidateResult;
      }
    }
  }
  return qnaFallbackResult || duplicateFallbackResult;
}

export function isGenericMicrosoftLandingUrl(rawUrl: string): boolean {
  try {
    const u = new URL(rawUrl);
    const p = u.pathname.replace(/\/+$/, '').toLowerCase();
    const noLocale = p.replace(/^\/[a-z]{2}-[a-z]{2}(?=\/|$)/, '') || '/';
    const genericPaths = new Set([
      '',
      '/',
      '/windows',
      '/windows/resources',
      '/windows/deployment',
      '/windows/release-health',
      '/windows/activation',
      '/windows/develop',
      '/windows/experience',
      '/windows-update',
      '/windows-hardware',
      '/windows-hardware/drivers',
      '/windows-server',
      '/docs',
      '/search',
      '/troubleshoot',
      '/troubleshoot/windows',
      '/troubleshoot/windows-client',
      '/troubleshoot/windows-client/welcome-windows-client',
      '/troubleshoot/windows-server',
      '/sysinternals',
      '/support',
      '/support/windows',
      '/help',
      '/answers'
    ]);
    if (genericPaths.has(p) || genericPaths.has(noLocale) || /^\/answers\/tags(?:\/|$)/.test(noLocale)) {
      return true;
    }
    return false;
  } catch {
    return true;
  }
}

export function isOffTopicMicrosoftUrl(
  rawUrl: string,
  issue?: {
    code?: string;
    title?: string;
    title_en?: string;
    category?: string;
  }
): boolean {
  try {
    const u = new URL(rawUrl);
    const p = u.pathname.toLowerCase();
    const noLocale = p.replace(/^\/[a-z]{2}-[a-z]{2}(?=\/|$)/, '') || '/';
    const contextText = `${issue?.code || ''} ${issue?.title || ''} ${issue?.title_en || ''} ${issue?.category || ''}`.toLowerCase();

    // Block non-Windows enterprise product troubleshooting paths (SQL, Azure, Exchange, M365, Intune, Defender O365, Purview, Sentinel, etc.)
    const nonWindowsRules: Array<{ pathRe: RegExp; allowIfRe: RegExp }> = [
      { pathRe: /^\/(?:troubleshoot\/)?sql(?:\/|$)/, allowIfRe: /\bsql\b|database engine/ },
      { pathRe: /^\/(?:troubleshoot\/)?azure(?:-monitor)?(?:\/|$)/, allowIfRe: /\bazure\b/ },
      { pathRe: /^\/(?:troubleshoot\/)?exchange(?:\/|$)/, allowIfRe: /\bexchange\b/ },
      { pathRe: /^\/(?:troubleshoot\/)?dynamics/, allowIfRe: /\bdynamics\b/ },
      { pathRe: /^\/(?:troubleshoot\/)?(?:power-(?:bi|apps|automate)|power-platform)(?:\/|$)/, allowIfRe: /power\s?(?:bi|apps|automate|platform)/ },
      { pathRe: /^\/(?:troubleshoot\/)?(?:microsoft-365|microsoft-365-apps|m365|sharepoint|teams|microsoftteams|onedrive|office|officeupdates)(?:\/|$)/, allowIfRe: /office|microsoft\s?365|teams|sharepoint|onedrive|outlook|excel|word/ },
      { pathRe: /^\/(?:troubleshoot\/)?(?:defender-office-365|microsoft-defender-office-365|purview|sentinel|windows-365)(?:\/|$)/, allowIfRe: /office\s?365|exchange|purview|sentinel|windows\s?365|cloud\s?pc/ },
      { pathRe: /^\/(?:troubleshoot\/)?(?:intune|mem|configmgr)(?:\/|$)/, allowIfRe: /\bintune\b|\bsccm\b|configmgr/ },
      { pathRe: /^\/(?:troubleshoot\/)?(?:developer\/)?(?:dotnet|cpp|visualstudio|vs|copilot|developer)(?:\/|$)/, allowIfRe: /\.net|dotnet|c\+\+|visual studio|copilot/ },
      { pathRe: /^\/(?:fabric|partner-center|clarity|credentials|training|devops)(?:\/|$)/, allowIfRe: /fabric|partner|clarity|credential|devops/ }
    ];
    for (const rule of nonWindowsRules) {
      if (rule.pathRe.test(noLocale) && !rule.allowIfRe.test(contextText)) {
        return true;
      }
    }

    // Prevent Windows Update generic fixers from being attached to non-Update issues (e.g. Activation, Network Share, Audio, BSOD, Store App Updates, Hardware Drivers)
    if (issue && (issue.category || issue.title || issue.title_en || issue.code)) {
      const isUpdateArticle =
        /fix-windows-update-errors|windows-update-issues-troubleshooting|additional-resources-for-windows-update|troubleshoot-windows-update|troubleshoot-problems-updating-windows|common-windows-update-errors|windows-update-fails|windows-update-logs/.test(
          noLocale
        );
      if (isUpdateArticle) {
        const isStoreOrAppxContext =
          /0x80073d|0x80073cf|microsoft\s*store|스토어|appx|msix|auinstallagent/i.test(contextText) &&
          !/업데이트/.test(String(issue.category || ''));
        const hasWindowsOsUpdateContext =
          /windows\s*update|윈도우\s*업데이트|누적\s*업데이트|보안\s*업데이트|wuauserv|\bbits\b|\bwsus\b|\bkb\d{6,}\b|0x8024|0x800f0|0xc1900101|0x80072ee2|0x80072efe|0x80070002|0x80070003|0x80070020|0x80070422|0x800705b4|winre/i.test(
            contextText
          ) || /업데이트/.test(String(issue.category || ''));
        if (isStoreOrAppxContext || !hasWindowsOsUpdateContext) {
          return true;
        }
      }

      // Prevent Windows boot troubleshooting pages from being attached to unrelated app-launch/device-manager issues
      if (
        /windows-boot-issues-troubleshooting|advanced-troubleshooting-boot-problems/i.test(noLocale) &&
        !/boot|startup|winre|bcd|ntldr|bootmgr|bitlocker|0xc000021a|0xc000000f|0xc0000098|0x0000007b|0x000000ed|inaccessible_boot|부팅|시동|시작\s*복구|블루스크린|bsod/i.test(
          contextText
        )
      ) {
        return true;
      }

      // Prevent unrelated subsystem docs (Windows Search, Windows Sandbox, USMT, generic Release Health status hubs) from matching unrelated errors
      if (/fix-problems-in-windows-search|\/shell-experience\/.*search/i.test(noLocale) && !/\bsearch\b|indexing|cortana|wsearch|검색|색인/i.test(contextText)) {
        return true;
      }
      if (/\/windows-sandbox(?:\/|$)/i.test(noLocale) && !/sandbox|샌드박스/i.test(contextText)) {
        return true;
      }
      if (/\/windows\/deployment\/usmt(?:\/|$)/i.test(noLocale) && !/\busmt\b|user state migration|scanstate|loadstate/i.test(contextText)) {
        return true;
      }
      if (
        /\/windows-server\/remote\/|remote-desktop/i.test(noLocale) &&
        !/remote\s*desktop|\brdp\b|\brdweb\b|terminal\s*services|원격\s*데스크톱|원격\s*접속|0x80072efd/i.test(contextText)
      ) {
        return true;
      }
      if (
        /x64-windows-not-support-16-bit-programs/i.test(noLocale) &&
        !/16-?bit|16비트|wow64|ntvdm/i.test(contextText)
      ) {
        return true;
      }
      if (
        /read-small-memory-dump-file/i.test(noLocale) &&
        !/minidump|memory\s*dump|crash\s*dump|windbg|덤프|블루스크린|\bbsod\b|bug\s*check/i.test(contextText)
      ) {
        return true;
      }
      if (
        /\/windows-server\/administration\/windows-commands\/powershell\/?$/i.test(noLocale) &&
        /credssp|kerberos|double\s*hop|이중\s*홉|0x80090350|winrm/i.test(contextText)
      ) {
        return true;
      }
      if (
        /cannot-access-shared-folder-file-explorer|detect-enable-and-disable-smbv1-v2-v3/i.test(noLocale) &&
        /directaccess|\bvpn\b|always\s*on\s*vpn|kb5044284/i.test(contextText) &&
        !/\bsmb\b|shared\s*folder|공유\s*폴더|네트워크\s*공유|file\s*explorer/i.test(contextText)
      ) {
        return true;
      }
      if (
        /windows-based-computer-freeze-troubleshooting/i.test(noLocale) &&
        !/프리징|freez|멈춤|\bhang\b|응답\s*없음|unresponsive/i.test(contextText)
      ) {
        return true;
      }
      if (
        /\/usbcon\/supported-usb-classes/i.test(noLocale) &&
        /코어\s*격리|core\s*isolation|메모리\s*무결성|memory\s*integrity|lvbflt64|driver\s*block|호환되지\s*않는\s*드라이버/i.test(contextText)
      ) {
        return true;
      }
      if (
        /access-computer-after-administrator-disabled/i.test(noLocale) &&
        !/administrator.*disabled|관리자\s*계정.*비활성화|빌트인\s*관리자/i.test(contextText)
      ) {
        return true;
      }
      const pathHexMatch = noLocale.match(/\b0x[0-9a-f]{4,8}\b/i);
      if (pathHexMatch && issue?.code && /0x[0-9a-f]{4,8}/i.test(issue.code)) {
        const pathHex = pathHexMatch[0].toLowerCase();
        if (!contextText.includes(pathHex)) {
          return true;
        }
      }
      const hasSpecificAdvisoryFragment = /^#\d+msgdesc$/i.test(u.hash || '');
      if (
        /\/release-health\/status-/i.test(noLocale) &&
        !hasSpecificAdvisoryFragment &&
        !/release\s*health|22h2|23h2|24h2|25h2|26h2/i.test(contextText)
      ) {
        return true;
      }
    }

    // Prevent mismatched Win32/HRESULT numeric ranges on Learn system-error-codes--A-B- pages (e.g. 0x8007000E -> 14 belongs in 0-499, not 1700-3999)
    const errRangeMatch = noLocale.match(/\/windows\/win32\/debug\/system-error-codes--(\d+)-(\d+)-/);
    if (errRangeMatch && issue?.code) {
      const low = Number(errRangeMatch[1]);
      const high = Number(errRangeMatch[2]);
      const codeStr = String(issue.code);
      const hrMatch = codeStr.match(/0x8007([0-9a-f]{4})/i);
      const decMatch = /\bcode\s*\d+/i.test(codeStr)
        ? null
        : codeStr.match(/\bERROR[_\s-]+(\d+)\b|\bError\s+(\d+)\b/i);
      const win32Code = hrMatch
        ? parseInt(hrMatch[1], 16)
        : (decMatch ? Number(decMatch[1] || decMatch[2]) : null);
      if (win32Code !== null && Number.isFinite(low) && Number.isFinite(high) && (win32Code < low || win32Code > high)) {
        return true;
      }
    }

    return false;
  } catch {
    return false;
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
      .replace(/\b(?:windows|troubleshoot|troubleshooting|en|us|ko|kr|overview|resources|index)\b/gi, ' ')
      .replace(/\baktivate\b/gi, 'activate')
      .replace(/\s+/g, ' ')
      .trim();
  } catch {}

  const semanticBlob = `${issue.category || ''} ${titleEn} ${titleKo} ${rawCode} ${urlSlugTokens}`.toLowerCase();
  const categoryHintMap: Array<{ re: RegExp; hint: string }> = [
    { re: /slmgr|kms|0xc004f012|0xc004f069|0xc004fc03/, hint: 'slmgr kms activation error codes' },
    { re: /정품인증|정품\s*인증|activation|product\s?key|0xc004/, hint: 'troubleshoot activation error codes' },
    { re: /network\s*share|공유|smb|0x80072efd|0x80070035|원격\s*접속/, hint: 'network share smb troubleshoot' },
    { re: /네트워크|network|dns|tcp|winsock|0x800704cf/, hint: 'windows networking troubleshoot' },
    { re: /app-?installer|msix|appx|0x80073cf|0x80073d|스토어|microsoft\s*store/, hint: 'appx app-installer troubleshooting' },
    { re: /업데이트|update|wuauserv|bits|0x8024|0x800f0/, hint: 'windows update troubleshoot' },
    { re: /compatib|호환성|프리징|freez|성능|0x8007001e|0x800706fd/, hint: 'windows freeze troubleshooting' },
    { re: /driver.*sign|서명|0x80070672/, hint: 'driver signing requirements' },
    { re: /보안|백신|defender|smartscreen|tpm|bitlocker/, hint: 'microsoft defender windows security' },
    { re: /오디오|사운드|audio|sound|wasapi/, hint: 'windows audio sound troubleshoot' },
    { re: /디스플레이|그래픽|display|graphics|dxgi|wddm/, hint: 'windows display graphics driver' },
    { re: /블루스크린|bsod|bugcheck|kernel|system/, hint: 'windows bug check stop error' },
    { re: /저장소|디스크|파일|ntfs|storage|disk|vss/, hint: 'windows storage ntfs disk' }
  ];
  const matchedHints = categoryHintMap.filter((m) => m.re.test(semanticBlob)).map((m) => m.hint);
  const matchedHint = matchedHints[0] || '';

  const cleanedTitleEnForQuery = titleEn
    .replace(/\bWindows\s*(?:10|11)(?:\s*(?:\/|and)\s*(?:10|11))?\b/gi, '')
    .replace(/\b0x[0-9a-f]+\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  const symbolIdent = `${rawCode} ${titleEn}`.match(/\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+){1,}\b/)?.[0] || '';

  const normalizedCodeLower = rawCode.toLowerCase();
  const shortHexCode = normalizedCodeLower.replace(/^0x0+/, '0x');
  const symbolIdentLower = symbolIdent.toLowerCase();
  const genericStopwords = new Set([
    'windows', 'error', 'errors', 'issue', 'issues', 'problem', 'problems',
    'failed', 'failure', 'unable', 'cannot', 'fix', 'fixes', 'fixed',
    'resolve', 'resolving', 'troubleshoot', 'troubleshooting', 'microsoft',
    'client', 'server', 'using', 'guide', 'support', 'help', 'learn',
    'articles', 'documentation', 'overview', 'resources', 'caused', 'causing',
    'modern', 'legacy', 'during', 'missing', 'corrupted', 'corrupt', 'conflict', 'conflicts',
    'file', 'files', 'component', 'components', 'system', 'data', 'service', 'services',
    'process', 'application', 'applications', 'program', 'programs', 'version', 'versions',
    'after', 'when', 'from', 'with', 'that', 'this', 'into', 'over', 'under', 'does',
    'fail', 'fails', 'loop', 'infinite', 'invalid', 'broken', 'unknown', 'unexpected',
    'default', 'high', 'slow', 'crash', 'crashes', 'freeze', 'hang', 'mode', 'state',
    'status', 'check', 'scan', 'tool', 'command', 'setting', 'settings', 'option', 'options',
    'feature', 'features', 'access', 'open', 'start', 'stop', 'running', 'load', 'loading',
    'work', 'working', 'show', 'showing', 'shows', 'report', 'reported', 'cause', 'causes',
    'affect', 'affected', 'related', 'based', 'supported', 'unsupported', 'name', 'type',
    'code', 'codes', 'event', 'events', 'number', 'time', 'date', 'user', 'users', 'local',
    'computer', 'device', 'devices', 'machine', 'every'
  ]);
  const rawTokenSource = `${cleanedTitleEnForQuery} ${urlSlugTokens} ${matchedHints.join(' ')}`.trim();
  const techTokens = Array.from(
    new Set(
      rawTokenSource
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((t) => t.length >= 4 && !genericStopwords.has(t))
    )
  ).slice(0, 14);

  const queries: Array<{ q: string; locale: string; scope?: string }> = [];
  const pushedQ = new Set<string>();
  const addQuery = (q: string, locale: string, scope?: string) => {
    const cleanQ = q.replace(/\s+/g, ' ').trim().slice(0, 90);
    if (!cleanQ) return;
    const key = `${locale}|${scope || ''}|${cleanQ.toLowerCase()}`;
    if (pushedQ.has(key)) return;
    pushedQ.add(key);
    queries.push({ q: cleanQ, locale, scope });
  };

  if (hasSpecificCode) {
    // 1. Clean exact error code search (finds official docs & Q&A mentioning the exact hex/stop code)
    addQuery(rawCode, 'en-us', 'Windows');
    if (symbolIdent && symbolIdent.toLowerCase() !== normalizedCodeLower) {
      addQuery(`${symbolIdent} ${rawCode}`, 'en-us', 'Windows');
    }
  }
  // 2. Clean broken-URL slug query (e.g., "slmgr", "network share connections", "app installer")
  if (urlSlugTokens && urlSlugTokens.length >= 4) {
    addQuery(urlSlugTokens, 'en-us', 'Windows');
  }
  // 3. Clean domain hint query (without cramming hex code so curated docs appear in top results)
  if (matchedHint) {
    addQuery(matchedHint, 'en-us', 'Windows');
  }
  // 4. Concise core English keywords (top 4 non-stopword tokens without noisy error code/filler)
  if (techTokens.length >= 2) {
    addQuery(techTokens.slice(0, 4).join(' '), 'en-us', 'Windows');
  } else if (cleanedTitleEnForQuery) {
    addQuery(cleanedTitleEnForQuery, 'en-us', 'Windows');
  }
  // 5. Korean fallback
  if (hasSpecificCode) {
    addQuery(`windows ${rawCode}`, 'ko-kr');
  } else if (titleKo) {
    addQuery(titleKo.slice(0, 80), 'ko-kr');
  }

  const stemWord = (w: string): string => {
    let s = w.toLowerCase();
    if (s.length >= 8) {
      s = s.replace(/(?:ational|ization|ibility|fulness|lessness|troubles|troubleshoot)$/i, '') || s;
    }
    if (s.length >= 6) {
      s = s.replace(/(?:ation|ities|ments|ings|ness|ers|ing|ies|ied|ed|es|s)$/i, '') || s;
    }
    return s;
  };

  const matchTokenWithStem = (target: string, tok: string): boolean => {
    if (target.includes(tok)) return true;
    const tokStem = stemWord(tok);
    if (tokStem.length >= 4 && target.includes(tokStem)) return true;
    if (tok.length >= 6) {
      const prefix = tok.slice(0, Math.min(6, tok.length - 1));
      const words = target.split(/[^a-z0-9]+/);
      if (words.some((w) => w.length >= 5 && (w.startsWith(prefix) || prefix.startsWith(stemWord(w))))) {
        return true;
      }
    }
    return false;
  };

  const scoredResults: Array<{ url: string; title?: string; reason?: string; score: number }> = [];
  const seen = new Set<string>();
  const brokenNorm = brokenUrl.trim().replace(/\/+$/, '').toLowerCase();

  for (const { q, locale, scope } of queries.slice(0, 6)) {
    try {
      const scopeParam = scope ? `&scope=${encodeURIComponent(scope)}` : '';
      const apiUrl = `https://learn.microsoft.com/api/search?search=${encodeURIComponent(q)}&locale=${locale}${scopeParam}&$top=10`;
      const resp = await fetch(apiUrl, {
        headers: {
          'User-Agent': `WindowsFixWizard-LinkRepair/${LINK_REPAIR_APP_VERSION}`,
          Accept: 'application/json'
        },
        signal: (AbortSignal as any).timeout(7000)
      });
      if (!resp.ok) continue;
      const data: any = await resp.json();
      const hits = Array.isArray(data?.results) ? data.results : [];
      for (let hitIdx = 0; hitIdx < hits.length; hitIdx++) {
        const hit = hits[hitIdx];
        const hitUrl = typeof hit?.url === 'string' ? hit.url.trim() : '';
        if (!hitUrl || !isSafeExternalHttpUrl(hitUrl) || !isOfficialMicrosoftDomain(hitUrl)) continue;
        if (isGenericMicrosoftLandingUrl(hitUrl) || isOffTopicMicrosoftUrl(hitUrl, issue)) continue;
        const norm = hitUrl.replace(/\/+$/, '').toLowerCase();
        if (norm === brokenNorm || seen.has(norm)) continue;
        seen.add(norm);
        const cleanTitle = String(hit?.title || 'Microsoft Learn Official Documentation')
          .replace(/<[^>]+>/g, '')
          .trim()
          .slice(0, 140);
        const cleanDesc = String(hit?.description || '')
          .replace(/<[^>]+>/g, '')
          .trim()
          .toLowerCase();
        const lastSlug = (norm.split('/').filter(Boolean).pop() || '').replace(/[-_]+/g, ' ');
        const hay = `${lastSlug} ${cleanTitle.toLowerCase()}`;
        const primaryHay = `${norm} ${cleanTitle.toLowerCase()}`;
        const isQnaForum = /\/answers\/(questions|comments)\//.test(norm);
        const isCuratedDoc =
          /\/(troubleshoot\/windows-|windows-client|windows-server\/get-started|windows-server\/storage|windows-hardware\/drivers|defender-endpoint|windows\/win32\/appxpkg|windows\/msix|windows\/deployment|windows\/release-health|support\/)/.test(
            norm
          );
        const isApiMethodRef = /\/windows\/win32\/api\/[^/]+\/nf-/.test(norm);
        let score = 0;
        const primaryCodeMatched =
          (hasSpecificCode && (primaryHay.includes(normalizedCodeLower) || (shortHexCode.length >= 4 && primaryHay.includes(shortHexCode)))) ||
          (symbolIdentLower.length >= 6 && primaryHay.includes(symbolIdentLower));
        const descCodeMatched =
          !primaryCodeMatched &&
          Boolean(cleanDesc) &&
          ((hasSpecificCode && (cleanDesc.includes(normalizedCodeLower) || (shortHexCode.length >= 4 && cleanDesc.includes(shortHexCode)))) ||
            (symbolIdentLower.length >= 6 && cleanDesc.includes(symbolIdentLower)));
        const codeMatched = primaryCodeMatched || descCodeMatched;
        if (primaryCodeMatched) {
          score += 100;
        } else if (descCodeMatched) {
          score += 60;
        }
        let tokenMatches = 0;
        let descTokenMatches = 0;
        for (const tok of techTokens) {
          if (matchTokenWithStem(hay, tok)) {
            score += 16;
            tokenMatches++;
          } else if (cleanDesc && matchTokenWithStem(cleanDesc, tok)) {
            score += 6;
            descTokenMatches++;
          }
        }
        if (hitIdx <= 2 && (primaryCodeMatched || tokenMatches >= 2)) {
          score += 18;
        }
        if ((codeMatched || tokenMatches >= 1) && /\/(troubleshoot|debugger|bug-check|support)\/|error-|resolve-|recovering-from-/.test(norm)) {
          score += 35;
        }
        if (isCuratedDoc && (codeMatched || tokenMatches >= 1 || descTokenMatches >= 2)) {
          score += 30;
        }
        if (isApiMethodRef) {
          score -= 35;
        }
        if (/\/windows-client\//.test(norm)) {
          score += 10;
        } else if (/\/windows-server\//.test(norm) && !/windows\s*server/i.test(`${titleEn} ${titleKo}`) && !/activation|kms|slmgr|smb/.test(norm)) {
          score -= 8;
        }
        if (isQnaForum) {
          // Strongly deprioritize Q&A forum threads behind curated official documentation
          score -= 55;
        }
        if (/\/resources\/?$|overview\/?$/i.test(norm)) {
          score -= 40;
        }
        if (locale === 'ko-kr' && score > 0 && !isQnaForum) {
          score += 5;
        }
        // Accept high-confidence code matches, curated official docs with topic overlap, or Q&A only when exact error code matches strongly
        const passes =
          (primaryCodeMatched && score >= 45) ||
          (descCodeMatched && !isApiMethodRef && score >= 45) ||
          (isCuratedDoc && !isQnaForum && !isApiMethodRef && tokenMatches >= 2 && score >= 55) ||
          (!isQnaForum && tokenMatches >= 2 && score >= 55);
        if (passes) {
          scoredResults.push({
            url: hitUrl,
            title: cleanTitle || 'Microsoft Learn Official Documentation',
            reason: `Microsoft Learn 공식 검색(${locale}) 기반 대체 문서 검증 통과`,
            score
          });
        }
      }
    } catch {
      // non-fatal, continue fallback queries
    }
  }
  scoredResults.sort((a, b) => b.score - a.score);
  return scoredResults.slice(0, 10).map(({ score: _score, ...rest }) => rest);
}

/**
 * Curated canonical official Microsoft Learn / Support candidates by Windows error topic.
 * Always passes through live strict HTTP 200 verification before any candidate can be accepted.
 */
function getCuratedMicrosoftFallbackCandidates(
  issue: {
    code?: string;
    title?: string;
    title_en?: string;
    category?: string;
    symptoms?: string;
  },
  brokenUrl: string
): Array<{ url: string; title: string; reason: string }> {
  const blob = `${issue.code || ''} ${issue.title || ''} ${issue.title_en || ''} ${issue.category || ''} ${issue.symptoms || ''} ${brokenUrl}`.toLowerCase();
  const list: Array<{ url: string; title: string; reason: string }> = [];

  if (/slmgr|kms|0xc004f012|0xc004f069|0xc004fc03|volume\s*licens/.test(blob)) {
    list.push(
      {
        url: 'https://learn.microsoft.com/en-us/windows-server/get-started/activation-slmgr-vbs-options',
        title: 'Slmgr.vbs Options for Obtaining Volume Activation Information',
        reason: '볼륨 라이선스 및 slmgr.vbs 정품 인증 명령 공식 Microsoft Learn 가이드'
      },
      {
        url: 'https://learn.microsoft.com/en-us/troubleshoot/windows-server/licensing-and-activation/troubleshoot-activation-error-codes',
        title: 'Troubleshoot Windows activation error codes',
        reason: 'Windows KMS/볼륨 정품 인증 오류 코드 공식 Microsoft Learn 문제 해결 문서'
      },
      {
        url: 'https://learn.microsoft.com/en-us/windows-server/get-started/kms-client-activation-keys',
        title: 'Key Management Services (KMS) client activation and product keys',
        reason: 'KMS 클라이언트 제품 키 및 활성화 구성 공식 Microsoft Learn 문서'
      },
      {
        url: 'https://learn.microsoft.com/en-us/windows/deployment/volume-activation/activate-using-key-management-service-vamt',
        title: 'Activate using Key Management Service',
        reason: 'KMS 볼륨 정품 인증 구성 공식 Microsoft Learn 문서'
      },
      {
        url: 'https://support.microsoft.com/en-us/windows/activation/get-help-with-windows-activation-errors',
        title: 'Get help with Windows activation errors',
        reason: 'Windows 정품 인증 오류 공식 Microsoft 지원 가이드'
      }
    );
  } else if (/정품\s*인증|정품인증|activation|0xc004/.test(blob)) {
    list.push(
      {
        url: 'https://learn.microsoft.com/en-us/troubleshoot/windows-server/licensing-and-activation/troubleshoot-activation-error-codes',
        title: 'Troubleshoot Windows activation error codes',
        reason: 'Windows 정품 인증 오류 코드 공식 Microsoft Learn 문제 해결 문서'
      },
      {
        url: 'https://support.microsoft.com/en-us/windows/activation/get-help-with-windows-activation-errors',
        title: 'Get help with Windows activation errors',
        reason: 'Windows 정품 인증 오류 공식 Microsoft 지원 가이드'
      },
      {
        url: 'https://learn.microsoft.com/en-us/windows-server/get-started/kms-activation-planning',
        title: 'Key Management Services (KMS) activation planning',
        reason: 'KMS 정품 인증 서버/클라이언트 구성 공식 Microsoft Learn 문서'
      },
      {
        url: 'https://learn.microsoft.com/en-us/windows-server/get-started/activation-slmgr-vbs-options',
        title: 'Slmgr.vbs Options for Obtaining Volume Activation Information',
        reason: 'slmgr.vbs 정품 인증 진단 옵션 공식 Microsoft Learn 문서'
      }
    );
  }

  if (/directaccess|\bvpn\b|always\s*on\s*vpn/.test(blob)) {
    list.push(
      {
        url: 'https://learn.microsoft.com/en-us/windows-server/remote/remote-access/directaccess/directaccess',
        title: 'DirectAccess Overview and Guidance',
        reason: 'Windows DirectAccess 원격 연결 구성 및 문제 해결 공식 Microsoft Learn 문서'
      },
      {
        url: 'https://learn.microsoft.com/en-us/windows/release-health/status-windows-11-24h2',
        title: 'Windows 11, version 24H2 known issues and notifications',
        reason: 'Windows 11 24H2 업데이트 이후 원격 접속/VPN 알려진 문제 공식 릴리스 상태 문서'
      }
    );
  }

  if (
    /network\s*share|네트워크\s*공유|공유\s*폴더|\bsmb\b|0x80072efd|0x80070035/.test(blob) &&
    !/directaccess|\bvpn\b|always\s*on\s*vpn|kb5044284/.test(blob)
  ) {
    list.push(
      {
        url: 'https://learn.microsoft.com/en-us/troubleshoot/windows-client/networking/cannot-access-shared-folder-file-explorer',
        title: "Can't access shared folders from File Explorer - Windows Client",
        reason: 'Windows 네트워크 공유 폴더 연결 실패 공식 Microsoft Learn 문제 해결 문서'
      },
      {
        url: 'https://learn.microsoft.com/en-us/windows-server/storage/file-server/troubleshoot/detect-enable-and-disable-smbv1-v2-v3',
        title: 'Detect, enable, and disable SMBv1, SMBv2, and SMBv3 in Windows',
        reason: 'Windows SMB 네트워크 공유 연결 진단 및 구성 공식 Microsoft Learn 문서'
      },
      {
        url: 'https://learn.microsoft.com/en-us/troubleshoot/windows-server/remote/remote-desktop-cannot-connect-remote-computer',
        title: "Remote Desktop Can't Connect to the Remote Computer",
        reason: '원격 연결 실패 및 네트워크 시간 초과 진단 공식 Microsoft Learn 문서'
      }
    );
  }

  if (/intel\s*sst|스마트\s*사운드|intcdaud|0xc1900223/.test(blob)) {
    list.push(
      {
        url: 'https://learn.microsoft.com/en-us/windows/release-health/resolved-issues-windows-11-21h2',
        title: 'Resolved issues in Windows 11, version 21H2',
        reason: 'Intel Smart Sound Technology(SST) 업그레이드 제한 및 해결 이력 공식 문서'
      },
      {
        url: 'https://learn.microsoft.com/en-us/windows-hardware/drivers/audio/',
        title: 'Windows Audio Drivers documentation',
        reason: 'Windows 오디오 드라이버 호환성 및 진단 공식 Microsoft Learn 문서'
      },
      {
        url: 'https://learn.microsoft.com/en-us/windows/deployment/upgrade/resolve-windows-10-upgrade-errors',
        title: 'Resolve Windows upgrade errors',
        reason: '드라이버 호환성으로 인한 Windows 업그레이드 차단 오류 해결 공식 문서'
      }
    );
  }

  if (/코어\s*격리|core\s*isolation|메모리\s*무결성|memory\s*integrity|lvbflt64|vulnerable\s*driver|driver\s*block/.test(blob)) {
    list.push(
      {
        url: 'https://learn.microsoft.com/en-us/windows/security/hardware-security/enable-virtualization-based-protection-of-code-integrity',
        title: 'Enable virtualization-based protection of code integrity',
        reason: '코어 격리(메모리 무결성) 및 호환되지 않는 드라이버 차단 해결 공식 문서'
      },
      {
        url: 'https://learn.microsoft.com/en-us/windows/security/application-security/application-control/app-control-for-business/design/microsoft-recommended-driver-block-rules',
        title: 'Microsoft recommended driver block rules',
        reason: '취약/레거시 드라이버 차단 목록 및 예외/제거 안내 공식 문서'
      }
    );
  }

  if (/security\s*center|보안\s*센터|windowssecuritycenter|실시간\s*보호/.test(blob)) {
    list.push(
      {
        url: 'https://learn.microsoft.com/en-us/defender-endpoint/microsoft-defender-security-center-antivirus',
        title: 'Microsoft Defender Antivirus in the Windows Security app',
        reason: 'Windows 보안 센터 및 Defender 바이러스 백신 서비스 상태 공식 문서'
      },
      {
        url: 'https://learn.microsoft.com/en-us/windows/security/operating-system-security/virus-and-threat-protection/microsoft-defender-antivirus/',
        title: 'Microsoft Defender Antivirus in Windows',
        reason: 'Microsoft Defender 실시간 보호 및 서비스 구성 공식 문서'
      }
    );
  }

  if (/0x80070700/.test(blob)) {
    list.push(
      {
        url: 'https://learn.microsoft.com/en-us/windows/win32/debug/system-error-codes--1700-3999-',
        title: 'System Error Codes (1700-3999)',
        reason: 'ERROR_DISK_RESOURCES(1792 / 0x80070700) 공식 시스템 오류 코드 문서'
      },
      {
        url: 'https://support.microsoft.com/en-us/windows/free-up-drive-space-in-windows-85529ccb-c365-490d-b548-831022bc9b32',
        title: 'Free up drive space in Windows',
        reason: 'Windows 저장 공간 부족 해결 및 디스크 공간 확보 공식 지원 가이드'
      }
    );
  }

  if (/0x000000c4|spectre|스펙터|마이크로코드|microcode/.test(blob)) {
    list.push(
      {
        url: 'https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0xc4--driver-verifier-detected-violation',
        title: 'Bug Check 0xC4: DRIVER_VERIFIER_DETECTED_VIOLATION',
        reason: '버그 검사 0xC4 진단 및 해결 공식 Microsoft Learn 문서'
      },
      {
        url: 'https://support.microsoft.com/en-us/topic/kb4073119-windows-client-guidance-for-it-pros-to-protect-against-silicon-based-microarchitectural-and-speculative-execution-side-channel-vulnerabilities-35820a8a-ae13-1299-88cc-357f104f5b11',
        title: 'KB4073119: Windows client guidance for speculative execution side-channel vulnerabilities',
        reason: 'CPU 마이크로코드/스펙터 완화 설정 공식 Microsoft 지원 가이드'
      }
    );
  }

  if (/app-?installer|msix|appx|microsoft\s*store|스토어|0x80073cf|0x80073d|0x800706fd/.test(blob)) {
    list.push(
      {
        url: 'https://learn.microsoft.com/en-us/windows/msix/app-installer/troubleshoot-appinstaller-issues',
        title: 'Troubleshoot installation issues with the App Installer file',
        reason: 'App Installer / MSIX 앱 패키지 설치 오류 공식 Microsoft Learn 문서'
      },
      {
        url: 'https://learn.microsoft.com/en-us/windows/win32/appxpkg/troubleshooting',
        title: 'Troubleshooting packaging, deployment, and query of Windows apps',
        reason: 'AppX / Microsoft Store 앱 패키지 배포 오류 공식 Microsoft Learn 문서'
      },
      {
        url: 'https://learn.microsoft.com/en-us/troubleshoot/windows-client/shell-experience/microsoft-store-apps-fail-to-start',
        title: 'Microsoft Store Apps fail to start if default registry or file permissions modified',
        reason: 'Microsoft Store 앱 실행 및 패키지 등록 문제 해결 공식 문서'
      }
    );
  }

  if (/프리징|freez|멈춤|\bhang\b|응답\s*없음|unresponsive/.test(blob)) {
    list.push({
      url: 'https://learn.microsoft.com/en-us/troubleshoot/windows-client/performance/windows-based-computer-freeze-troubleshooting',
      title: 'Windows-based computer freeze troubleshooting',
      reason: 'Windows 성능 저하 및 프리징 원인 진단 공식 Microsoft Learn 문서'
    });
  }

  if (/compatib|호환성|troubleshooter|0x8007001e|0x800706fd/.test(blob) && !/intel\s*sst|스마트\s*사운드|0xc1900223/.test(blob)) {
    list.push(
      {
        url: 'https://learn.microsoft.com/en-us/troubleshoot/windows-client/windows-troubleshooters/active-and-retired-troubleshooters-windows-10',
        title: 'Active and retired troubleshooters for Windows 10 and Windows 11',
        reason: 'Windows 호환성 및 시스템 문제 해결사 공식 Microsoft Learn 안내'
      },
      {
        url: 'https://learn.microsoft.com/en-us/windows/compatibility/',
        title: 'Windows application compatibility',
        reason: '레거시 앱 호환성 해결 공식 Microsoft Learn 문서'
      }
    );
  }

  if (/driver.*sign|서명|0x80070672/.test(blob)) {
    list.push(
      {
        url: 'https://learn.microsoft.com/en-us/windows-hardware/drivers/install/driver-signing',
        title: 'Driver signing - Windows drivers',
        reason: 'Windows 드라이버 서명 요구사항 공식 Microsoft Learn 문서'
      },
      {
        url: 'https://learn.microsoft.com/en-us/windows-hardware/drivers/install/trusted-root-certification-authorities-certificate-store',
        title: 'Trusted Root Certification Authorities Certificate Store',
        reason: '신뢰할 수 있는 드라이버/패키지 서명 인증서 공식 Microsoft Learn 문서'
      },
      {
        url: 'https://learn.microsoft.com/en-us/windows/win32/appxpkg/troubleshooting',
        title: 'Troubleshooting packaging, deployment, and query of Windows apps',
        reason: '패키지 서명 및 등록 충돌 문제 해결 공식 Microsoft Learn 문서'
      }
    );
  }

  if (/release-health/.test(blob)) {
    list.push(
      {
        url: 'https://learn.microsoft.com/en-us/windows/release-health/windows11-release-information',
        title: 'Windows 11 release information',
        reason: 'Windows 11 릴리스 상태 및 업데이트 정보 공식 Microsoft Learn 문서'
      },
      {
        url: 'https://learn.microsoft.com/en-us/windows/release-health/resolved-issues-windows-11-24h2',
        title: 'Resolved issues in Windows 11, version 24H2',
        reason: 'Windows 11 알려진 문제 및 해결 현황 공식 Microsoft Learn 문서'
      }
    );
  }

  if (/\bvss\b|volume\s*shadow\s*copy|0x80042302|시스템\s*복원|볼륨\s*섀도/.test(blob)) {
    list.push({
      url: 'https://learn.microsoft.com/en-us/windows-server/storage/file-server/volume-shadow-copy-service',
      title: 'Volume Shadow Copy Service',
      reason: 'VSS(볼륨 섀도 복사본 서비스) 구성 및 백업·복원 진단 공식 Microsoft Learn 문서'
    });
  }

  if (/\bsfc\b|system\s*file\s*checker|scannow|\bdism\b/.test(blob)) {
    list.push(
      {
        url: 'https://support.microsoft.com/en-us/topic/use-the-system-file-checker-tool-to-repair-missing-or-corrupted-system-files-79aa86cb-ca52-166a-92a3-966e85d4094e',
        title: 'Use the System File Checker tool to repair missing or corrupted system files',
        reason: 'SFC /scannow 및 DISM 시스템 파일 손상 복구 공식 Microsoft 지원 문서'
      },
      {
        url: 'https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/repair-a-windows-image',
        title: 'Repair a Windows Image',
        reason: 'DISM을 이용한 Windows 이미지 및 구성 요소 저장소 복구 공식 Microsoft Learn 문서'
      }
    );
  }

  if (/credssp|0x80090350|kerberos.*(?:double|이중)|double[\s-]*hop/.test(blob)) {
    list.push(
      {
        url: 'https://learn.microsoft.com/en-us/windows/win32/secauthn/credential-security-support-provider',
        title: 'Credential Security Support Provider (CredSSP)',
        reason: 'CredSSP 인증 공급자 동작 및 보안 구성 공식 Microsoft Learn 문서'
      },
      {
        url: 'https://learn.microsoft.com/en-us/powershell/scripting/security/remoting/ps-remoting-second-hop',
        title: 'Making the second hop in PowerShell Remoting',
        reason: 'Kerberos 이중 홉 및 CredSSP 원격 인증 구성 공식 Microsoft Learn 문서'
      }
    );
  }

  return list;
}

/**
 * Free-AI-First Discovery Cascade with Official Microsoft Learn Search Grounding:
 * 0. Query live Microsoft Learn Search API for real canonical HTTP 200 URLs
 * 1. Keyless AI providers (Pollinations, OVHcloud, Duck.ai, Custom Public HTTPS Keyless) rank/supplement candidates
 * 2. Keyed Free-Tier AI providers (Groq, Mistral, NVIDIA, Cohere, OpenRouter :free, Cloudflare, HF, Cerebras, DeepInfra)
 * 3. Direct verified Microsoft Learn Search API + Curated Official Topic Catalog candidates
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
  existingSourceUrls?: string[];
  geminiApiKey?: string;
  registry?: AiModelRegistry;
}): Promise<DiscoveredMicrosoftUrlResult | null> {
  const { issue, brokenUrl, existingSourceUrls } = params;
  const registry = params.registry || loadAiModelRegistry();
  const verifyOpts = { existingSourceUrls };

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

  // Tier 1: Unified Keyless / Zero-Signup AI Pool + non-Q&A MS Learn Search candidates
  if (registry.keylessFallbackEnabled !== false) {
    try {
      const keylessRes = await callUnifiedKeylessPool(safeExternalPrompt, {
        registry,
        timeoutMs: 18000,
        maxTokens: 900,
        requireJson: true
      });
      if (keylessRes?.text) {
        recordRegistryUsage(keylessRes.provider, keylessRes.modelUsed, false);
        const candidates = extractCandidateUrlsFromAiResponse(keylessRes.text);
        const verified = await verifyCandidateList(
          candidates,
          brokenUrl,
          keylessRes.provider,
          keylessRes.modelUsed,
          'keyless',
          issue,
          { ...verifyOpts, allowQna: false }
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
        maxTokens: 900,
        requireJson: true
      });
      if (res?.text) {
        recordRegistryUsage(pid, res.modelUsed, false);
        const candidates = extractCandidateUrlsFromAiResponse(res.text);
        const verified = await verifyCandidateList(
          candidates,
          brokenUrl,
          pid,
          res.modelUsed,
          'free-key',
          issue,
          { ...verifyOpts, allowQna: false }
        );
        if (verified) return verified;
      }
    } catch {
      // advance to next keyed provider
    }
  }

  // Tier 3: Direct Microsoft Learn Official Search API fallback (non-Q&A docs first)
  if (msLearnCandidates.length > 0) {
    const directVerified = await verifyCandidateList(
      msLearnCandidates,
      brokenUrl,
      'microsoft-learn-search',
      'learn.microsoft.com/api/search',
      'keyless',
      issue,
      { ...verifyOpts, allowQna: false }
    );
    if (directVerified) return directVerified;
  }

  // Tier 3b: Curated Official Microsoft Topic Catalog fallback (still requires live strict HTTP 200 verification)
  const curatedCandidates = getCuratedMicrosoftFallbackCandidates(issue, brokenUrl);
  if (curatedCandidates.length > 0) {
    const curatedVerified = await verifyCandidateList(
      curatedCandidates,
      brokenUrl,
      'microsoft-official-catalog',
      'curated-ms-docs-http200',
      'keyless',
      issue,
      { ...verifyOpts, allowQna: false }
    );
    if (curatedVerified) return curatedVerified;
  }

  // Tier 3c: Microsoft Q&A verified HTTP 200 fallback (only if zero non-Q&A official docs matched)
  if (msLearnCandidates.length > 0) {
    const qnaVerified = await verifyCandidateList(
      msLearnCandidates,
      brokenUrl,
      'microsoft-learn-search',
      'learn.microsoft.com/api/search',
      'keyless',
      issue,
      { ...verifyOpts, allowQna: true }
    );
    if (qnaVerified) return qnaVerified;
  }

  // Tier 4: Gemini Search Grounding Fallback (runs ONLY if Free/Keyless/MS-Learn tiers yielded no verified HTTP 200 MS URL)
  const effectiveGeminiKey = (
    params.geminiApiKey ||
    process.env.GEMINI_API_KEY ||
    process.env.CUSTOM_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    ''
  ).trim();
  if (isValidGeminiKeyFormat(effectiveGeminiKey)) {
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
          'gemini-search',
          issue,
          { ...verifyOpts, allowVertexGroundingRedirect: true }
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
  scannedCountHint?: number;
  targetIssueId?: string;
  priorityIssueIds?: string[];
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
  let scannedIssuesCount = options.skipScan ? Math.max(0, Number(options.scannedCountHint || 0)) : 0;

  const failedSourceRecords: Array<{ url: string; reason: string }> = [];

  // Phase A: Rotating scan of stale / previously-flagged issues (unless skipped)
  if (!options.skipScan) {
    const scanTargets = workingIssues
      .filter((issue) => !isInvalidOrRefusalIssue(issue) && Array.isArray(issue?.sourceUrls) && issue.sourceUrls.length > 0)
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

    for (let i = 0; i < scanTargets.length; i += 2) {
      const chunk = scanTargets.slice(i, i + 2);
      await Promise.all(
        chunk.map(async (item) => {
          const urls: string[] = Array.isArray(item.sourceUrls) ? item.sourceUrls : [];
          if (urls.length === 0) return;
          scannedIssuesCount++;
          const brokenLinks: string[] = [];
          for (const url of urls) {
            if (
              hasMalformedSupportMicrosoftUrl(url) ||
              hasInvalidMicrosoftLearnPattern(url) ||
              isGenericMicrosoftLandingUrl(url) ||
              isOffTopicMicrosoftUrl(url, item)
            ) {
              brokenLinks.push(url);
              failedSourceRecords.push({ url, reason: 'invalid-or-generic-source-pattern' });
              continue;
            }
            const check = await verifyUrlWithStatus(url);
            const targetCheckUrl = (check.finalUrl || url).trim();
            if (
              !check.reachable ||
              hasMalformedSupportMicrosoftUrl(targetCheckUrl) ||
              hasInvalidMicrosoftLearnPattern(targetCheckUrl) ||
              isGenericMicrosoftLandingUrl(targetCheckUrl) ||
              isOffTopicMicrosoftUrl(targetCheckUrl, item)
            ) {
              brokenLinks.push(url);
              failedSourceRecords.push({
                url,
                reason: !check.reachable ? `http-${check.status || 'unreachable'}` : 'redirect-invalid-pattern'
              });
            }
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
      if (i + 2 < scanTargets.length) {
        await new Promise((r) => setTimeout(r, 250));
      }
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

  if (Array.isArray(options.priorityIssueIds) && options.priorityIssueIds.length > 0) {
    const prioritySet = new Set(options.priorityIssueIds.map((id) => String(id)));
    brokenPairs.sort((a, b) => {
      const aPri = prioritySet.has(String(workingIssues[a.issueIdx]?.id || '')) ? 0 : 1;
      const bPri = prioritySet.has(String(workingIssues[b.issueIdx]?.id || '')) ? 0 : 1;
      return aPri - bPri;
    });
  }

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
      const origUrlBad =
        hasMalformedSupportMicrosoftUrl(brokenUrl) ||
        hasInvalidMicrosoftLearnPattern(brokenUrl) ||
        isGenericMicrosoftLandingUrl(brokenUrl) ||
        isOffTopicMicrosoftUrl(brokenUrl, issue);
      const origCheck = origUrlBad
        ? { reachable: false, status: 400, finalUrl: brokenUrl }
        : await verifyUrlWithStatus(brokenUrl);
      const resolvedOrig = (origCheck.finalUrl || brokenUrl).trim();
      const isTrulyHealthy =
        origCheck.reachable &&
        !hasMalformedSupportMicrosoftUrl(resolvedOrig) &&
        !hasInvalidMicrosoftLearnPattern(resolvedOrig) &&
        !isGenericMicrosoftLandingUrl(resolvedOrig) &&
        !isOffTopicMicrosoftUrl(resolvedOrig, issue);
      if (isTrulyHealthy) {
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
        existingSourceUrls: Array.isArray(issue.sourceUrls) ? issue.sourceUrls : undefined,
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
            ? curIssue.brokenLinks.filter((u: string) => u !== brokenUrl && nextSourceUrls.includes(u))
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

  // Reconcile stale brokenLinks flags across all workingIssues (never keep URLs absent from sourceUrls)
  for (let idx = 0; idx < workingIssues.length; idx++) {
    const it = workingIssues[idx];
    const srcs: string[] = Array.isArray(it?.sourceUrls) ? it.sourceUrls : [];
    const curBroken: string[] = Array.isArray(it?.brokenLinks) ? it.brokenLinks : [];
    const reconciledBroken = curBroken.filter((u) => srcs.includes(u));
    const nextHasBroken = reconciledBroken.length > 0;
    if (reconciledBroken.length !== curBroken.length || Boolean(it?.hasBrokenLinks) !== nextHasBroken) {
      workingIssues[idx] = {
        ...it,
        brokenLinks: reconciledBroken,
        hasBrokenLinks: nextHasBroken
      };
      changedIssues = true;
    }
  }

  if (failedSourceRecords.length > 0) {
    recordLinkSourceFailures(failedSourceRecords, dataDir, 2);
  }

  const mergedProposals = sanitizeAndDeduplicateLinkProposals([...newlyCreated, ...existingProposals]);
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
