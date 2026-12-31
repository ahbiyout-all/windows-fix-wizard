/**
 * Windows Fix Wizard - Autonomous GitHub Actions Data Collector
 * 
 * Runs in GitHub Actions on schedule or dispatch.
 * 1. Collects fresh Windows 10/11 known issues & fixes via Google Gemini AI.
 * 2. Formats & deduplicates into `data/issues.json`.
 * 3. Notifies the live web app via webhook (/api/github/sync) if configured.
 * 4. Generates step summaries for GitHub Actions UI.
 */

import "dotenv/config";
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import { GoogleGenAI } from '@google/genai';
import {
  loadAiModelRegistry,
  getHealthyGeminiCandidates,
  classifyAiError,
  tripCircuitBreaker,
  discoverLiveModels,
  discoverAndRotateModels,
  callExternalFreeProvider,
  callUnifiedKeylessPool,
  buildExternalFallbackPrompt,
  isValidGeminiKeyFormat,
  KEYLESS_PROVIDER_IDS,
  type ProviderId
} from '../lib/ai-resilience-router';
import {
  discoverOfficialMicrosoftReplacement,
  extractCanonicalErrorCodes,
  hasMalformedSupportMicrosoftUrl,
  hasInvalidMicrosoftLearnPattern,
  isBlockedLinkSourceUrl,
  isGenericMicrosoftLandingUrl,
  isInvalidOrRefusalIssue,
  isOfficialMicrosoftDomain,
  isOffTopicMicrosoftUrl,
  readLinkAutoRepairConfig,
  recordLinkSourceFailures,
  runAutonomousLinkRepairCycle,
  verifyUrlWithStatus,
  writeLinkAutoRepairConfig,
  writeLinkRepairProposals
} from '../lib/link-repair-engine';
import { formatKnownIssuesTsModule, writeIssuesShardsAtomic } from '../lib/issues-shard-engine';
import { parseAiJson } from '../src/utils/safeFetch';

interface KnownIssue {
  id: string;
  category: string;
  code: string;
  title: string;
  title_en?: string;
  symptoms: string;
  symptoms_en?: string;
  script?: string;
  manualSteps: string[];
  manualSteps_en?: string[];
  sourceUrls: string[];
  brokenLinks?: string[];
  hasBrokenLinks?: boolean;
  lastLinkCheckAt?: string;
  source?: string;
  windowsVersions?: string[];
  searchKeywords?: string[];
  upvoteCount?: number;
  upvotedBy?: string[];
  downvotedBy?: string[];
  isLatest?: boolean;
  createdAt?: string;
  updatedAt?: string;
  verifiedAt?: string;
  verificationStatus?: 'pending' | 'verified' | 'needs_update' | 'obsolete';
}

const CATEGORIES = [
  '업데이트',
  '네트워크',
  '시스템/블루스크린',
  '스토어/앱',
  '정품인증',
  '보안/백신',
  '오디오/사운드',
  '디스플레이/그래픽',
  '하드웨어/드라이버',
  '성능/프리징',
  '파일 시스템/저장소',
  '계정/로그인'
];

async function runCollector() {
  console.log('====================================================');
  console.log('🚀 Windows Fix Wizard - GitHub Actions Data Collector');
  console.log(`⏰ Execution Time: ${new Date().toISOString()}`);
  console.log('====================================================\n');

  let registry = loadAiModelRegistry();
  const apiKey = (process.env.GEMINI_API_KEY || process.env.CUSTOM_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
  const hasGeminiKey = isValidGeminiKeyFormat(apiKey);
  const hasAnyKeyedExternal = Boolean(
    process.env.GROQ_API_KEY?.trim() ||
    process.env.MISTRAL_API_KEY?.trim() ||
    process.env.NVIDIA_API_KEY?.trim() ||
    process.env.COHERE_API_KEY?.trim() ||
    process.env.OPENROUTER_API_KEY?.trim() ||
    process.env.HF_TOKEN?.trim() ||
    process.env.HUGGINGFACE_API_KEY?.trim() ||
    process.env.CEREBRAS_API_KEY?.trim() ||
    process.env.DEEPINFRA_API_KEY?.trim() ||
    (process.env.CLOUDFLARE_ACCOUNT_ID?.trim() && process.env.CLOUDFLARE_API_TOKEN?.trim())
  );
  const canUseKeylessFallback = registry.keylessFallbackEnabled !== false;

  if (!hasGeminiKey && !hasAnyKeyedExternal && !canUseKeylessFallback) {
    console.warn('⚠️ Warning: No GEMINI_API_KEY or external AI keys configured and keyless fallback is disabled.');
    const summaryFile = process.env.GITHUB_STEP_SUMMARY;
    if (summaryFile && fs.existsSync(summaryFile)) {
      const md = `## ⚠️ Autonomous Data Collection Notice\n\n- **Status**: No active AI credentials found and keyless fallback is disabled.\n- **Action**: Collection cycle skipped safely.\n`;
      fs.appendFileSync(summaryFile, md, 'utf-8');
    }
    return;
  }

  // Periodic 6-Hour Keyless Model Auto-Discovery & Korean JSON Benchmark Rotation
  // Refresh lightweight model catalogs (GET-only, 0 completion quota) before collection,
  // and defer completion benchmark probes until AFTER issue collection so fresh keyless burst
  // capacity is reserved for generating the full batchSize first.
  const intervalHours = registry.rotationIntervalHours || 6;
  const lastRotMs = registry.lastRotationAt ? new Date(registry.lastRotationAt).getTime() : 0;
  const isRotationDue = !lastRotMs || isNaN(lastRotMs) || (Date.now() - lastRotMs) >= intervalHours * 0.9 * 3600 * 1000;
  const shouldRunRotationBenchmark = registry.autoRotateEnabled !== false && isRotationDue;
  if (shouldRunRotationBenchmark) {
    try {
      console.log(`🔎 [6h Auto-Discovery] Syncing live model catalogs (GET-only, preserving completion quota)...`);
      const discRes = await discoverLiveModels({
        geminiApiKey: hasGeminiKey ? apiKey : undefined,
        verifyNewKeylessCandidates: false
      });
      registry = discRes.registry;
    } catch (discErr: any) {
      console.warn(`⚠️ [6h Auto-Discovery] Skipped due to transient error: ${discErr?.message || discErr}`);
    }
  }

  if (!hasGeminiKey) {
    console.log('ℹ️ GEMINI_API_KEY not configured; routing directly to external free-tier / keyless auto-rotated pool.');
  }

  const dataDir = path.resolve(process.cwd(), 'data');
  const issuesFilePath = path.join(dataDir, 'issues.json');
  const feedFilePath = path.join(dataDir, 'github-feed.json');

  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  // Load existing issues
  let existingIssues: KnownIssue[] = [];
  if (fs.existsSync(issuesFilePath)) {
    try {
      const raw = fs.readFileSync(issuesFilePath, 'utf-8');
      existingIssues = JSON.parse(raw);
      console.log(`📂 Loaded ${existingIssues.length} existing issues from ${issuesFilePath}`);
    } catch (e: any) {
      console.warn(`⚠️ Failed to parse existing issues.json, starting fresh:`, e.message);
      existingIssues = [];
    }
  }

  // Build complete avoidance list (all unique canonical error codes + per-category counts)
  const avoidCodes = new Set<string>();
  for (const item of existingIssues) {
    const rawCode = String(item.code || '').trim().toLowerCase();
    if (rawCode) avoidCodes.add(rawCode);
    for (const canonicalKey of extractCanonicalErrorCodes(item.code)) {
      avoidCodes.add(canonicalKey);
    }
  }
  const allUniqueCodesDisplay = Array.from(new Set(existingIssues.map(i => (i.code || '').trim()).filter(Boolean)));
  const categoryCounts = new Map<string, number>();
  for (const cat of CATEGORIES) categoryCounts.set(cat, 0);
  for (const issue of existingIssues) {
    if (issue.category) {
      categoryCounts.set(issue.category, (categoryCounts.get(issue.category) || 0) + 1);
    }
  }

  // Load system config & GitHub collector options if present
  const sysConfigPath = path.join(dataDir, 'system_config.json');
  const collectorOptionsPath = path.join(dataDir, 'github-collector-options.json');
  let configEngineBatchSize: number | undefined;
  if (fs.existsSync(sysConfigPath)) {
    try {
      const cfgRaw = fs.readFileSync(sysConfigPath, 'utf-8');
      const cfg = JSON.parse(cfgRaw);
      if (cfg.engineBatchSize && typeof cfg.engineBatchSize === 'number') {
        configEngineBatchSize = cfg.engineBatchSize;
      }
    } catch (e: any) {
      console.warn(`⚠️ Could not read system_config.json:`, e.message);
    }
  }

  let collectorOpts: any = {};
  if (fs.existsSync(collectorOptionsPath)) {
    try {
      collectorOpts = JSON.parse(fs.readFileSync(collectorOptionsPath, 'utf-8'));
      console.log(`⚙️ Loaded collector options from ${collectorOptionsPath}`);
    } catch (e: any) {
      console.warn(`⚠️ Could not parse github-collector-options.json:`, e.message);
    }
  }

  // Respect pause state on scheduled runs (manual workflow_dispatch can still run explicitly)
  const eventName = process.env.GITHUB_EVENT_NAME || '';
  if (collectorOpts.enabled === false && eventName === 'schedule') {
    console.log('⏸️ GitHub Auto-Collection is currently PAUSED in data/github-collector-options.json. Skipping scheduled run.');
    const summaryFile = process.env.GITHUB_STEP_SUMMARY;
    if (summaryFile && fs.existsSync(summaryFile)) {
      fs.appendFileSync(summaryFile, `## ⏸️ Autonomous Collection Paused\n\n- Scheduled collection was skipped because \`enabled: false\` is set in \`data/github-collector-options.json\`.\n`, 'utf-8');
    }
    return;
  }

  // Select target category using INPUT_TOPIC > fixed/rotate options > weighted pool favoring underrepresented categories
  const envTopic = (process.env.INPUT_TOPIC || '').trim();
  const preferredPool: string[] = Array.isArray(collectorOpts.preferredTopics) && collectorOpts.preferredTopics.length > 0
    ? collectorOpts.preferredTopics.filter((c: string) => CATEGORIES.includes(c))
    : CATEGORIES;
  const activePool = preferredPool.length > 0 ? preferredPool : CATEGORIES;

  const sortedByCoverage = [...activePool].sort(
    (a, b) => (categoryCounts.get(a) || 0) - (categoryCounts.get(b) || 0)
  );
  const avgCoverage =
    activePool.length > 0
      ? activePool.reduce((sum, cat) => sum + (categoryCounts.get(cat) || 0), 0) / activePool.length
      : 0;
  let targetCategory = '';
  const isPinnedCategory = Boolean((envTopic && envTopic !== 'all' && CATEGORIES.includes(envTopic)) || (collectorOpts.topicMode === 'fixed' && collectorOpts.fixedTopic && collectorOpts.fixedTopic !== 'all' && CATEGORIES.includes(collectorOpts.fixedTopic)));
  if (envTopic && envTopic !== 'all' && CATEGORIES.includes(envTopic)) {
    targetCategory = envTopic;
  } else if (collectorOpts.topicMode === 'fixed' && collectorOpts.fixedTopic && collectorOpts.fixedTopic !== 'all' && CATEGORIES.includes(collectorOpts.fixedTopic)) {
    targetCategory = collectorOpts.fixedTopic;
  } else if (collectorOpts.topicMode === 'rotate') {
    const hourSlot = new Date().getUTCHours();
    targetCategory = activePool[hourSlot % activePool.length];
  } else {
    // Deficit-squared weighted selection so thin categories (e.g. 파일 시스템/저장소, 성능/프리징) get strongly prioritized
    const maxCount = Math.max(1, ...sortedByCoverage.map((c) => categoryCounts.get(c) || 0));
    const weighted = sortedByCoverage.slice(0, Math.min(5, sortedByCoverage.length)).map((cat) => {
      const cnt = categoryCounts.get(cat) || 0;
      const deficit = Math.max(0.5, maxCount - cnt + 1);
      return { cat, weight: deficit * deficit };
    });
    const totalWeight = weighted.reduce((acc, w) => acc + w.weight, 0);
    let r = Math.random() * totalWeight;
    targetCategory = weighted[0]?.cat || sortedByCoverage[0];
    for (const w of weighted) {
      r -= w.weight;
      if (r <= 0) {
        targetCategory = w.cat;
        break;
      }
    }
  }

  console.log(`🎯 Primary Target Category: [${targetCategory}] (Existing: ${categoryCounts.get(targetCategory) || 0}, Mode: ${collectorOpts.topicMode || 'all'})`);

  const rawBatchSize = (process.env.INPUT_BATCH_SIZE || process.env.BATCH_SIZE || '').trim()
    || (collectorOpts.batchSize ? String(collectorOpts.batchSize) : '')
    || (configEngineBatchSize ? String(configEngineBatchSize) : '2');
  const parsedBatch = parseInt(rawBatchSize, 10);
  const batchSize = Math.min(Math.max(isNaN(parsedBatch) ? 2 : parsedBatch, 1), 10);
  console.log(`📦 Batch Size: ${batchSize}`);

  const envTargetWindows = (process.env.INPUT_TARGET_WINDOWS || '').split(',').map(s => s.trim()).filter(Boolean);
  const targetWindowsVersions: string[] = envTargetWindows.length > 0
    ? envTargetWindows
    : (Array.isArray(collectorOpts.targetWindowsVersions) && collectorOpts.targetWindowsVersions.length > 0
      ? collectorOpts.targetWindowsVersions
      : ['Windows 11', 'Windows 10']);
  console.log(`🪟 Target OS Versions: ${targetWindowsVersions.join(', ')}`);

  const dedupStrictness: 'strict' | 'balanced' = collectorOpts.dedupStrictness === 'balanced' ? 'balanced' : 'strict';
  const autoIntegrateSeed: boolean = collectorOpts.autoIntegrateSeed !== false;

  const ai = hasGeminiKey
    ? new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
      })
    : null;
  const preferredModel = (process.env.INPUT_MODEL_PREFERENCE || collectorOpts.modelPreference || 'auto').trim();
  const modelsToTry = getHealthyGeminiCandidates(preferredModel, registry);
  console.log(`🤖 AI Model Priority (Registry-Backed): ${modelsToTry.join(' -> ')}`);

function generateDefaultPowerShellScript(code: string = '', category: string = '', title: string = ''): string {
  const codeUpper = (code || '').toUpperCase();
  const cat = (category || '').trim();
  const titleLower = (title || '').toLowerCase();

  if (cat.includes('네트워크') || cat.includes('Network') || codeUpper.includes('0X80072EFE') || codeUpper.includes('0X80072F78') || titleLower.includes('network') || titleLower.includes('인터넷')) {
    return `# Windows ${codeUpper || 'Network'} Automatic Recovery Script\n# Target: Reset TCP/IP Stack, DNS Cache & Winsock Catalog\n\nWrite-Host "[1/4] Flushing DNS Resolver Cache..." -ForegroundColor Cyan\nipconfig /flushdns\n\nWrite-Host "[2/4] Resetting Winsock & IP Interfaces..." -ForegroundColor Cyan\nnetsh winsock reset\nnetsh int ip reset\n\nWrite-Host "[3/4] Releasing & Renewing IPv4 Leases..." -ForegroundColor Cyan\nipconfig /release\nipconfig /renew\n\nWrite-Host "[4/4] Restarting Network Location Awareness Service..." -ForegroundColor Cyan\nRestart-Service -Name "NlaSvc" -Force -ErrorAction SilentlyContinue\n\nWrite-Host "[+] Network stack reset complete. Please restart your PC." -ForegroundColor Green`;
  }

  if (cat.includes('업데이트') || cat.includes('Update') || codeUpper.startsWith('0X8024') || codeUpper.startsWith('0X80070') || titleLower.includes('update') || titleLower.includes('업데이트')) {
    return `# Windows Update ${codeUpper || 'Error'} Automated Repair Script\n# Target: Reset Windows Update Components & SoftwareDistribution Cache\n\nWrite-Host "[1/5] Stopping Windows Update & BITS Services..." -ForegroundColor Cyan\nStop-Service -Name "wuauserv" -Force -ErrorAction SilentlyContinue\nStop-Service -Name "bits" -Force -ErrorAction SilentlyContinue\nStop-Service -Name "cryptsvc" -Force -ErrorAction SilentlyContinue\n\nWrite-Host "[2/5] Purging Update Cache Directories..." -ForegroundColor Cyan\nRemove-Item -Path "$env:SystemRoot\\SoftwareDistribution\\Download\\*" -Recurse -Force -ErrorAction SilentlyContinue\nRemove-Item -Path "$env:SystemRoot\\System32\\catroot2\\*" -Recurse -Force -ErrorAction SilentlyContinue\n\nWrite-Host "[3/5] Re-registering Update DLL Libraries..." -ForegroundColor Cyan\nregsvr32.exe /s wuaueng.dll\nregsvr32.exe /s qmgr.dll\n\nWrite-Host "[4/5] Restarting Core Update Services..." -ForegroundColor Cyan\nStart-Service -Name "cryptsvc" -ErrorAction SilentlyContinue\nStart-Service -Name "bits" -ErrorAction SilentlyContinue\nStart-Service -Name "wuauserv" -ErrorAction SilentlyContinue\n\nWrite-Host "[5/5] Triggering Windows Update Detection Cycle..." -ForegroundColor Cyan\nusoclient StartScan\n\nWrite-Host "[+] Windows Update repair complete. Retry updating now." -ForegroundColor Green`;
  }

  if (cat.includes('스토어') || cat.includes('Store') || cat.includes('앱') || codeUpper.startsWith('0X80073') || titleLower.includes('store') || titleLower.includes('스토어')) {
    return `# Windows Store & AppX Package Repair Script\n# Target: Re-register Microsoft Store & Repair System Apps\n\nWrite-Host "[1/3] Resetting Microsoft Store Cache..." -ForegroundColor Cyan\nwsreset.exe\n\nWrite-Host "[2/3] Re-registering all AppX Packages for Current User..." -ForegroundColor Cyan\nGet-AppXPackage -AllUsers | Foreach {Add-AppxPackage -DisableDevelopmentMode -Register "$($_.InstallLocation)\\AppXManifest.xml" -ErrorAction SilentlyContinue}\n\nWrite-Host "[3/3] Checking AppX Deployment Service Status..." -ForegroundColor Cyan\nGet-Service -Name "AppXSvc" | Start-Service -ErrorAction SilentlyContinue\n\nWrite-Host "[+] Microsoft Store repair completed." -ForegroundColor Green`;
  }

  if (cat.includes('정품인증') || cat.includes('Activation') || codeUpper.startsWith('0XC004') || titleLower.includes('activation') || titleLower.includes('정품')) {
    return `# Windows Licensing & Software Protection Service Diagnostic Script\n# Target: Clear License Cache & Restart Software Protection Service (sppsvc)\n\nWrite-Host "[1/3] Restarting Software Protection Service..." -ForegroundColor Cyan\nRestart-Service -Name "sppsvc" -Force -ErrorAction SilentlyContinue\n\nWrite-Host "[2/3] Querying Current Licensing Status..." -ForegroundColor Cyan\ncscript.exe //NoLogo "$env:SystemRoot\\System32\\slmgr.vbs" /dli\n\nWrite-Host "[3/3] Re-arm License State..." -ForegroundColor Cyan\ncscript.exe //NoLogo "$env:SystemRoot\\System32\\slmgr.vbs" /ato\n\nWrite-Host "[+] Windows activation diagnostic complete." -ForegroundColor Green`;
  }

  if (cat.includes('보안') || cat.includes('Security') || cat.includes('백신') || titleLower.includes('defender') || titleLower.includes('security')) {
    return `# Windows Security & Defender Repair Script\n# Target: Update Defender Signatures & Reset Security Platform\n\nWrite-Host "[1/3] Updating Microsoft Defender Intelligence Signatures..." -ForegroundColor Cyan\n& "$env:ProgramFiles\\Windows Defender\\MpCmdRun.exe" -SignatureUpdate\n\nWrite-Host "[2/3] Triggering Defender Quick Scan..." -ForegroundColor Cyan\n& "$env:ProgramFiles\\Windows Defender\\MpCmdRun.exe" -Scan -ScanType 1\n\nWrite-Host "[3/3] Resetting Windows Security Service..." -ForegroundColor Cyan\nRestart-Service -Name "SecurityHealthService" -Force -ErrorAction SilentlyContinue\n\nWrite-Host "[+] Windows Security diagnostic complete." -ForegroundColor Green`;
  }

  return `# Windows System Integrity Repair Script (${codeUpper || 'System Fix'})\n# Target: SFC System File Checker & DISM Image Servicing\n\nWrite-Host "[1/3] Running System File Checker (SFC)..." -ForegroundColor Cyan\nsfc /scannow\n\nWrite-Host "[2/3] Checking Component Store Health via DISM..." -ForegroundColor Cyan\ndism /Online /Cleanup-Image /CheckHealth\n\nWrite-Host "[3/3] Restoring Component Store Corruption via DISM..." -ForegroundColor Cyan\ndism /Online /Cleanup-Image /RestoreHealth\n\nWrite-Host "[+] System file integrity repair complete. Please restart your system." -ForegroundColor Green`;
}

  const newIssues: KnownIssue[] = [];
  const batchNormalizedTitles = new Set<string>();
  const rejectedCodesThisRun: string[] = [];
  let successfulModel = '';
  let generatedAtLeastOnce = false;
  const nowIso = new Date().toISOString();

  const buildCategoryPrompt = (categoryForAttempt: string, attemptNum: number, requestedCount: number) => {
    const categoryCodes = existingIssues
      .filter((i) => i.category === categoryForAttempt)
      .map((i) => (i.code || '').trim())
      .filter(Boolean);
    const categoryTitles = existingIssues
      .filter((i) => i.category === categoryForAttempt)
      .map((i) => i.title)
      .slice(-25)
      .join(', ');
    const recentGlobalTitles = existingIssues
      .slice(-15)
      .map((i) => i.title)
      .join(', ');
    const conciseCodesList = Array.from(
      new Set([
        ...categoryCodes,
        ...allUniqueCodesDisplay,
        ...rejectedCodesThisRun,
        ...newIssues.map((i) => i.code)
      ])
    ).join(', ');
    const catExistingCount = categoryCounts.get(categoryForAttempt) || 0;
    const catDeficitHint =
      catExistingCount < avgCoverage - 1
        ? `\nPRIORITY DEFICIT FOCUS: "${categoryForAttempt}" is underrepresented (${catExistingCount} vs avg ${avgCoverage.toFixed(1)}). Prioritize concrete sub-topics such as ${
            categoryForAttempt === '파일 시스템/저장소'
              ? 'NTFS/ReFS, VSS shadow copy, BitLocker/TPM, NVMe/Storage Spaces, chkdsk'
              : categoryForAttempt === '성능/프리징'
                ? 'DPC latency, handle/memory leaks, CPU throttling, Standby Memory, WMI/Explorer hangs'
                : categoryForAttempt === '하드웨어/드라이버'
                  ? 'PnP drivers, Kernel-Power 41, USB4/Thunderbolt, ACPI/PCIe power states'
                  : categoryForAttempt === '계정/로그인'
                    ? 'Windows Hello, Entra ID/Azure AD, Kerberos, temporary user profile, credential manager, domain join'
                    : 'specific non-generic Windows 11/10 error codes'
          }.`
        : '';
    return `Identify EXACTLY ${requestedCount} verified, SPECIFIC and LESS-COMMON (2024-2026) ${targetWindowsVersions.join(' / ')} troubleshooting guide(s) or error code(s).
Category focus: "${categoryForAttempt}".
Target OS focus: ${JSON.stringify(targetWindowsVersions)}.${catDeficitHint}
CRITICAL ANTI-DUPLICATE & EXACT COUNT REQUIREMENT (Attempt #${attemptNum}):
- You MUST return a JSON array of EXACTLY ${requestedCount} distinct items (array length === ${requestedCount}). Do NOT return only 1 item when ${requestedCount} are requested!
- NEVER generate ANY of these already-registered error codes: [${conciseCodesList}].
- NEVER return a placeholder, refusal, or "prohibited / omitted / 제공 불가" entry for a forbidden code — always skip that code and choose a completely DIFFERENT valid Windows error code.
- Do NOT generate issues similar to existing titles in this category: [${categoryTitles || 'none'}].
- Also avoid these recent titles: [${recentGlobalTitles}].
- Do NOT use generic cliché codes like 0x80070002, 0x80070005, 0x8024402f, 0x800f081f, or 0x80070422 if listed above. Pick genuine, specific error codes (e.g., driver/BSOD bugcheck codes, BitLocker/TPM/WinRE codes, audio/WASAPI/bluetooth codes, Storage/NTFS/VSS codes, Windows Update/Defender/AppX specific codes) NOT in the forbidden list!

Requirements for each item:
1. Specific Windows error code (e.g., 0x80070490, 0x8024001e, DRIVER_POWER_STATE_FAILURE, 0x88890008, 0x80070070) NOT present in the forbidden list above.
2. Accurate Korean title & symptoms explaining why it occurs in Windows 10/11.
3. English title and English symptoms.
4. A MANDATORY, working, non-destructive PowerShell repair or diagnostic script specifically tailored for this error (e.g. sfc /scannow, DISM, Get-AppxPackage, netsh, Get-PnpDevice, etc.). Do NOT leave script empty or null!
5. 3-5 structured step-by-step recovery instructions in Korean (manualSteps) and English (manualSteps_en).
6. 1-2 legitimate Microsoft URLs WITH explicit locale (/en-us/ or /ko-kr/) on support.microsoft.com or learn.microsoft.com. Never output generic root index URLs or fabricated slugs without GUID/taxonomy.
7. Applicable Windows versions (${JSON.stringify(targetWindowsVersions)}).
8. 4-6 search keywords in Korean & English.

IMPORTANT JSON FORMATTING RULES:
- Return ONLY a valid JSON array of EXACTLY ${requestedCount} objects.
- Double-escape backslashes in Windows file paths (e.g. C:\\\\Windows\\\\System32).
- Do not use markdown wrappers or trailing comments.

JSON Schema:
[
  {
    "category": "${categoryForAttempt}",
    "code": "string",
    "title": "Korean Title",
    "title_en": "English Title",
    "symptoms": "Korean Symptoms",
    "symptoms_en": "English Symptoms",
    "script": "PowerShell Script for this error",
    "manualSteps": ["Step 1", "Step 2", "Step 3"],
    "manualSteps_en": ["Step 1", "Step 2", "Step 3"],
    "sourceUrls": ["https://learn.microsoft.com/..."],
    "windowsVersions": ${JSON.stringify(targetWindowsVersions)},
    "searchKeywords": ["Keyword1", "Keyword2"]
  }
]`;
  };

  let ranEmergencyReplenish = false;

  const runAiGenerationOnce = async (
    promptText: string,
    preferAlternateAfter?: string | null
  ): Promise<{ text: string; model: string; provider: ProviderId | 'custom'; sourceKey: string } | null> => {
    let textOut = '';
    let modelOut = '';
    let providerOut: ProviderId | 'custom' = 'gemini';
    let sourceKeyOut = 'gemini';
    let encountered404 = false;

    const tryGeminiList = async (candidates: string[]) => {
      if (!ai) return false;
      for (const model of candidates) {
        try {
          console.log(`🤖 Attempting generation with model: ${model}...`);
          let response;
          try {
            response = await ai.models.generateContent({
              model,
              contents: promptText,
              config: { tools: [{ googleSearch: {} }] }
            });
          } catch (groundingErr: any) {
            const classifiedGround = classifyAiError(groundingErr);
            if (
              classifiedGround.type === 'MODEL_NOT_FOUND_404' ||
              classifiedGround.type === 'INVALID_KEY' ||
              classifiedGround.type === 'QUOTA_EXHAUSTED_429'
            ) {
              throw groundingErr;
            }
            console.info(`ℹ️ Search grounding skipped for ${model} (${classifiedGround.message.substring(0, 120)}). Retrying standard generation...`);
            response = await ai.models.generateContent({
              model,
              contents: promptText
            });
          }

          if (response && response.text) {
            textOut = response.text;
            modelOut = model;
            providerOut = 'gemini';
            sourceKeyOut = 'gemini';
            console.log(`✅ Successfully generated response using model: ${model}`);
            return true;
          }
        } catch (modelErr: any) {
          const classified = classifyAiError(modelErr);
          console.warn(`⚠️ Model ${model} failed [${classified.type}]: ${classified.message.substring(0, 140)}`);
          if (classified.type === 'MODEL_NOT_FOUND_404') {
            encountered404 = true;
            tripCircuitBreaker(registry, model, 'gemini', 404, classified.message);
          } else if (classified.type === 'INVALID_KEY') {
            break;
          }
        }
      }
      return false;
    };

    const externalPrompt = buildExternalFallbackPrompt(promptText, { responseMimeType: 'application/json' });
    const orderList = (registry.providerOrder || ['groq', 'mistral', 'nvidia', 'cohere', 'openrouter', 'cloudflare', 'huggingface', 'cerebras', 'deepinfra', 'pollinations', 'ovh', 'duckai']);

    if (registry.routingPolicy === 'keyless-auto' && registry.keylessFallbackEnabled !== false) {
      console.log(`🔄 [Keyless-Auto] Attempting unified ranked keyless pool...`);
      const unifiedPrimary = await callUnifiedKeylessPool(externalPrompt, {
        registry,
        maxTokens: 4096,
        timeoutMs: 36000,
        maxCooldownWaitMs: 48000,
        preferAlternateAfter,
        requireJson: true
      });
      if (unifiedPrimary && unifiedPrimary.text) {
        textOut = unifiedPrimary.text;
        modelOut = unifiedPrimary.modelUsed;
        providerOut = unifiedPrimary.provider;
        sourceKeyOut = unifiedPrimary.sourceKey;
        console.log(`✅ [Keyless-Auto] Successfully generated response via ${unifiedPrimary.modelUsed}!`);
      }
    }

    if (!textOut && hasGeminiKey) {
      await tryGeminiList(modelsToTry);
      if (!textOut && encountered404) {
        console.log('🔎 404 model error detected; running live Gemini model auto-discovery...');
        try {
          const discovery = await discoverLiveModels({ geminiApiKey: apiKey, verifyNewKeylessCandidates: false });
          registry = discovery.registry;
          const freshCandidates = getHealthyGeminiCandidates(preferredModel, registry).filter((m) => !modelsToTry.includes(m));
          if (freshCandidates.length > 0) {
            console.log(`🆕 Discovered fresh healthy Gemini models: ${freshCandidates.join(', ')}`);
            await tryGeminiList(freshCandidates);
          }
        } catch (_) {}
      }
    }

    if (!textOut) {
      const keyedProviders = orderList
        .filter((p): p is Exclude<ProviderId, 'gemini'> => p !== 'gemini' && !KEYLESS_PROVIDER_IDS.includes(p));
      for (const providerId of keyedProviders) {
        console.log(`🔄 Attempting external free-tier failover via ${providerId.toUpperCase()}...`);
        const extRes = await callExternalFreeProvider(providerId, externalPrompt, { registry, maxTokens: 4096, timeoutMs: 32000, requireJson: true });
        if (extRes && extRes.text) {
          textOut = extRes.text;
          modelOut = extRes.modelUsed;
          providerOut = providerId;
          sourceKeyOut = providerId;
          console.log(`✅ Successfully generated response via ${extRes.modelUsed}!`);
          break;
        }
      }

      if (!textOut && registry.keylessFallbackEnabled !== false) {
        console.log(`🔄 Attempting unified ranked keyless failover pool...`);
        const unifiedFallback = await callUnifiedKeylessPool(externalPrompt, {
          registry,
          maxTokens: 4096,
          timeoutMs: 36000,
          maxCooldownWaitMs: 48000,
          preferAlternateAfter,
          requireJson: true
        });
        if (unifiedFallback && unifiedFallback.text) {
          textOut = unifiedFallback.text;
          modelOut = unifiedFallback.modelUsed;
          providerOut = unifiedFallback.provider;
          sourceKeyOut = unifiedFallback.sourceKey;
          console.log(`✅ Successfully generated response via ${unifiedFallback.modelUsed}!`);
        }
      }

      if (!textOut && registry.keylessFallbackEnabled !== false && !ranEmergencyReplenish) {
        ranEmergencyReplenish = true;
        console.log('🔎 All active keyless providers throttled/exhausted — running emergency new keyless discovery & verification...');
        try {
          const emergDisc = await discoverLiveModels({
            geminiApiKey: hasGeminiKey ? apiKey : undefined,
            verifyNewKeylessCandidates: true
          });
          registry = emergDisc.registry;
          console.log(`🆕 Emergency keyless discovery complete (catalog: ${emergDisc.catalogCandidatesFound}, web: ${emergDisc.webSearchCandidatesFound}, auto-activated: ${emergDisc.autoActivatedCount}, security-rejected: ${emergDisc.securityRejectedCount})`);
          const retryUnified = await callUnifiedKeylessPool(externalPrompt, {
            registry,
            maxTokens: 4096,
            timeoutMs: 36000,
            maxCooldownWaitMs: 12000,
            requireJson: true
          });
          if (retryUnified && retryUnified.text) {
            textOut = retryUnified.text;
            modelOut = retryUnified.modelUsed;
            providerOut = retryUnified.provider;
            sourceKeyOut = retryUnified.sourceKey;
            console.log(`✅ Emergency newly-discovered keyless endpoint succeeded: ${retryUnified.modelUsed}`);
          }
        } catch (emergErr: any) {
          console.warn(`⚠️ Emergency keyless discovery skipped: ${emergErr?.message || emergErr}`);
        }
      }
    }

    return textOut ? { text: textOut, model: modelOut, provider: providerOut, sourceKey: sourceKeyOut } : null;
  };

  // Multi-pass top-up loop: keep collecting across underrepresented categories until newIssues.length === batchSize
  const maxAttempts = Math.max(5, Math.min(8, batchSize + 3));
  const rotationPool = isPinnedCategory
    ? Array.from({ length: maxAttempts }, () => targetCategory)
    : Array.from({ length: maxAttempts }, (_, idx) =>
        idx === 0
          ? targetCategory
          : sortedByCoverage.filter((c) => c !== targetCategory)[(idx - 1) % Math.max(1, sortedByCoverage.length - 1)] || targetCategory
      );

  let activeCategoryUsed = targetCategory;
  let lastWinningProvider: ProviderId | 'custom' | null = null;
  let lastWinningSourceKey: string | null = null;

  for (let attemptIdx = 0; attemptIdx < rotationPool.length; attemptIdx++) {
    const remainingNeeded = batchSize - newIssues.length;
    if (remainingNeeded <= 0) break;

    const attemptCategory = rotationPool[attemptIdx];
    if (attemptIdx > 0) {
      if (
        (lastWinningProvider && lastWinningProvider !== 'gemini' && lastWinningProvider !== 'custom' && KEYLESS_PROVIDER_IDS.includes(lastWinningProvider)) ||
        (lastWinningSourceKey || '').startsWith('custom:')
      ) {
        await new Promise((r) => setTimeout(r, 2500));
      }
      console.log(`\n🔁 Top-Up Pass #${attemptIdx + 1}: collecting remaining ${remainingNeeded} issue(s) in [${attemptCategory}] (collected so far: ${newIssues.length}/${batchSize})...`);
    }

    const promptForAttempt = buildCategoryPrompt(attemptCategory, attemptIdx + 1, remainingNeeded);
    const aiResult = await runAiGenerationOnce(promptForAttempt, lastWinningSourceKey);
    if (!aiResult) {
      continue;
    }

    generatedAtLeastOnce = true;
    successfulModel = aiResult.model;
    lastWinningProvider = aiResult.provider;
    lastWinningSourceKey = aiResult.sourceKey;
    activeCategoryUsed = attemptCategory;

    let parsedItems: any[] = [];
    try {
      const parsed = parseAiJson(aiResult.text);
      if (Array.isArray(parsed)) {
        parsedItems = parsed;
      } else if (parsed && typeof parsed === 'object') {
        const wrapperKeys = ['issues', 'data', 'items', 'guides', 'results', 'solutions', 'errors', 'entries', 'troubleshootingGuides', 'records'];
        const matchedKey = wrapperKeys.find((k) => Array.isArray((parsed as any)[k]));
        if (matchedKey) {
          parsedItems = (parsed as any)[matchedKey];
        } else {
          const firstArrayVal = Object.values(parsed).find((v) => Array.isArray(v));
          parsedItems = Array.isArray(firstArrayVal) ? firstArrayVal : [parsed];
        }
      }
    } catch (parseErr: any) {
      console.warn(`⚠️ Failed to parse JSON from AI response (attempt #${attemptIdx + 1}):`, parseErr.message);
      console.log('Raw output preview:', aiResult.text.trim().substring(0, 300));
      continue;
    }

    const asCleanString = (val: unknown): string => {
      if (typeof val === 'string') return val.trim();
      if (typeof val === 'number' && Number.isFinite(val)) return String(val);
      return '';
    };
    const asCleanStringArray = (val: unknown): string[] => {
      if (!Array.isArray(val)) return [];
      return val.map((item) => asCleanString(item)).filter(Boolean);
    };
    const filterSafeHttpUrls = (val: unknown): string[] => {
      return asCleanStringArray(val).filter((u) => /^https?:\/\//i.test(u));
    };

    for (const raw of parsedItems) {
      if (newIssues.length >= batchSize) break;
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) continue;
      const code = asCleanString((raw as any).code || (raw as any).errorCode || (raw as any).error_code);
      const title = asCleanString((raw as any).title || (raw as any).title_en || (raw as any).issueTitle || (raw as any).name);

      if (!title) continue;

      const normalizedCode = code.toLowerCase().trim();
      const canonicalKeys = extractCanonicalErrorCodes(code);
      const normalizedTitle = title.toLowerCase().replace(/\s+/g, '');
      const isDupTitle =
        batchNormalizedTitles.has(normalizedTitle) ||
        existingIssues.some(ex => typeof ex?.title === 'string' && ex.title.toLowerCase().replace(/\s+/g, '') === normalizedTitle);
      const isDupCodeStrict =
        dedupStrictness === 'strict' &&
        ((normalizedCode.length >= 4 && avoidCodes.has(normalizedCode)) ||
          canonicalKeys.some((k) => k.length >= 4 && avoidCodes.has(k)));
      const isDupCodeAndTitle = existingIssues.some(
        ex => typeof ex?.code === 'string' && typeof ex?.title === 'string' && ex.code.toLowerCase().trim() === normalizedCode && ex.title.toLowerCase().replace(/\s+/g, '') === normalizedTitle
      );

      if (isDupTitle || isDupCodeAndTitle || isDupCodeStrict) {
        console.log(`⏭️ Skipping duplicate issue (${dedupStrictness}): [${code}] ${title}`);
        if (code) rejectedCodesThisRun.push(code);
        continue;
      }

      const cleanCode = code || 'WIN-GEN-' + Math.floor(1000 + Math.random() * 9000);
      const issueId = `gh-${cleanCode.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now().toString(36)}-${newIssues.length + 1}`;
      const resolvedCategory = asCleanString((raw as any).category) || attemptCategory;
      const resolvedTitleEn = asCleanString((raw as any).title_en) || title;
      const resolvedSymptoms = asCleanString((raw as any).symptoms || (raw as any).symptoms_en || (raw as any).description || (raw as any).summary) || title;
      const resolvedSymptomsEn = asCleanString((raw as any).symptoms_en) || resolvedSymptoms;
      const resolvedScript = asCleanString((raw as any).script);
      const resolvedSteps = asCleanStringArray((raw as any).manualSteps || (raw as any).steps || (raw as any).resolutionSteps);
      const resolvedStepsEn = asCleanStringArray((raw as any).manualSteps_en);
      const rawUrls = filterSafeHttpUrls((raw as any).sourceUrls).filter(
        (u) =>
          isOfficialMicrosoftDomain(u) &&
          !hasMalformedSupportMicrosoftUrl(u) &&
          !hasInvalidMicrosoftLearnPattern(u) &&
          !isGenericMicrosoftLandingUrl(u) &&
          !isBlockedLinkSourceUrl(u, dataDir) &&
          !isOffTopicMicrosoftUrl(u, { code, title, title_en: resolvedTitleEn, category: resolvedCategory })
      );
      const verifiedUrls: string[] = [];
      const failedCollectorUrls: Array<{ url: string; reason: string }> = [];
      for (const candU of rawUrls.slice(0, 3)) {
        try {
          const chk = await verifyUrlWithStatus(candU, { strict2xx: true, allowSupportWafSoftPass: false });
          const finalU = (chk.finalUrl || candU).trim();
          if (
            chk.reachable &&
            chk.status !== null &&
            chk.status >= 200 &&
            chk.status < 300 &&
            isOfficialMicrosoftDomain(finalU) &&
            !hasMalformedSupportMicrosoftUrl(finalU) &&
            !hasInvalidMicrosoftLearnPattern(finalU) &&
            !isGenericMicrosoftLandingUrl(finalU) &&
            !isBlockedLinkSourceUrl(finalU, dataDir) &&
            !isOffTopicMicrosoftUrl(finalU, { code, title, title_en: resolvedTitleEn, category: resolvedCategory }) &&
            !verifiedUrls.includes(finalU)
          ) {
            verifiedUrls.push(finalU);
          } else {
            failedCollectorUrls.push({ url: candU, reason: !chk.reachable ? `collector-http-${chk.status || 'fail'}` : 'collector-invalid-pattern' });
          }
        } catch {
          failedCollectorUrls.push({ url: candU, reason: 'collector-fetch-error' });
        }
      }
      if (failedCollectorUrls.length > 0) {
        recordLinkSourceFailures(failedCollectorUrls, dataDir, 2);
      }
      if (verifiedUrls.length === 0) {
        try {
          const grounded = await discoverOfficialMicrosoftReplacement({
            issue: { code: cleanCode, title, title_en: resolvedTitleEn, category: resolvedCategory, symptoms: resolvedSymptoms },
            brokenUrl: rawUrls[0] || 'https://learn.microsoft.com/en-us/troubleshoot/',
            geminiApiKey: hasGeminiKey ? apiKey : undefined,
            registry
          });
          if (grounded?.url) {
            verifiedUrls.push(grounded.url);
          }
        } catch {}
      }
      const resolvedUrls = verifiedUrls;
      const resolvedVersions = asCleanStringArray((raw as any).windowsVersions);
      const resolvedKeywords = asCleanStringArray((raw as any).searchKeywords);

      const formattedIssue: KnownIssue = {
        id: issueId,
        category: resolvedCategory,
        code: cleanCode,
        title,
        title_en: resolvedTitleEn,
        symptoms: resolvedSymptoms,
        symptoms_en: resolvedSymptomsEn,
        script: resolvedScript.length >= 15
          ? resolvedScript
          : generateDefaultPowerShellScript(cleanCode, resolvedCategory, title),
        manualSteps: resolvedSteps.length > 0 ? resolvedSteps : [
          'Windows 설정 > 문제 해결 도구를 실행합니다.',
          '관리자 권한 명령 프롬프트에서 sfc /scannow 검사를 진행합니다.'
        ],
        manualSteps_en: resolvedStepsEn.length > 0 ? resolvedStepsEn : [
          'Run Windows Settings > Troubleshooters.',
          'Run sfc /scannow in Administrator Command Prompt.'
        ],
        sourceUrls: resolvedUrls,
        brokenLinks: [],
        hasBrokenLinks: false,
        ...(resolvedUrls.length > 0 ? { lastLinkCheckAt: nowIso } : {}),
        source: 'GitHub Actions Autonomous Collector',
        windowsVersions: resolvedVersions.length > 0 ? resolvedVersions : targetWindowsVersions,
        searchKeywords: resolvedKeywords.length > 0 ? resolvedKeywords : [cleanCode, attemptCategory, 'Windows Fix'],
        upvoteCount: 0,
        upvotedBy: [],
        downvotedBy: [],
        isLatest: true,
        createdAt: nowIso,
        updatedAt: nowIso,
        verifiedAt: nowIso,
        verificationStatus: 'verified'
      };

      if (isInvalidOrRefusalIssue(formattedIssue)) {
        console.log(`⏭️ Skipping AI refusal/placeholder stub: [${cleanCode}] ${title}`);
        if (code) rejectedCodesThisRun.push(code);
        continue;
      }

      newIssues.push(formattedIssue);
      batchNormalizedTitles.add(normalizedTitle);
      if (normalizedCode) avoidCodes.add(normalizedCode);
      for (const k of canonicalKeys) avoidCodes.add(k);
    }

    if (newIssues.length >= batchSize) {
      break;
    }
  }

  targetCategory = activeCategoryUsed;

  const rawCombinedCount = existingIssues.length + newIssues.length;
  let combinedIssues: KnownIssue[] = [...existingIssues, ...newIssues].filter(
    (item) => !isInvalidOrRefusalIssue(item)
  );
  const prunedInvalidCount = rawCombinedCount - combinedIssues.length;
  if (prunedInvalidCount > 0) {
    console.log(`🧹 Pruned ${prunedInvalidCount} invalid/refusal placeholder stub(s) from dataset.`);
  }
  if (!generatedAtLeastOnce) {
    console.warn('⚠️ Could not generate issue content across candidate models (quota exhausted or API unavailable). Continuing with link health cycle...');
  } else {
    console.log(`\n✨ Discovered and formatted ${newIssues.length} new unique issues!`);
  }

  // Periodic 6-Hour Broken Reference Link Detection & Free-AI-First Auto-Repair Cycle
  const linkAutoCfg = readLinkAutoRepairConfig(dataDir);
  let linkRepairRes: Awaited<ReturnType<typeof runAutonomousLinkRepairCycle>> | null = null;
  let repairedIssueIds = new Set<string>();
  if (linkAutoCfg.enabled !== false && combinedIssues.length > 0) {
    try {
      console.log(`\n🔗 [6h Link Auto-Repair] Scanning stale/broken references and auto-repairing via Free AI First...`);
      linkRepairRes = await runAutonomousLinkRepairCycle({
        issues: combinedIssues,
        dataDir,
        triggerSource: 'github-actions',
        geminiApiKey: hasGeminiKey ? apiKey : undefined,
        scanLimit: Math.min(35, linkAutoCfg.scanBatchSize || 25),
        maxRepairs: linkAutoCfg.maxRepairsPerRun || 6,
        autoApply: linkAutoCfg.autoApplyVerified !== false
      });
      combinedIssues = linkRepairRes.issues as KnownIssue[];
      if (linkRepairRes.report.autoAppliedCount > 0) {
        const repairedIds = new Set(
          linkRepairRes.newlyCreated.filter((p) => p.autoApplied).map((p) => p.issueId)
        );
        repairedIssueIds = repairedIds;
        const updatedProposals = linkRepairRes.proposals.map((p) =>
          linkRepairRes!.newlyCreated.some((n) => n.id === p.id && p.autoApplied)
            ? { ...p, githubSynced: true }
            : p
        );
        writeLinkRepairProposals(updatedProposals, dataDir);
        linkRepairRes.report.githubSynced = true;
        linkRepairRes.report.githubSyncNote = 'GitHub Actions GitOps 커밋 반영';
        writeLinkAutoRepairConfig({
          ...linkRepairRes.config,
          lastReport: linkRepairRes.report
        }, dataDir);
      }
      console.log(
        `✅ [6h Link Auto-Repair] Scanned ${linkRepairRes.report.scannedIssuesCount} · Self-healed ${linkRepairRes.report.selfHealedCount} · Auto-applied ${linkRepairRes.report.autoAppliedCount} (Free AI: ${linkRepairRes.report.freeAiRepairedCount}, Gemini Fallback: ${linkRepairRes.report.geminiFallbackRepairedCount})`
      );
    } catch (linkErr: any) {
      console.warn(`⚠️ [6h Link Auto-Repair] Pass skipped due to error: ${linkErr?.message || linkErr}`);
    }
  }

  // Run 6h new-keyless discovery & Korean JSON benchmark rotation AFTER issue & link collection so probes never starve collection quota
  if (shouldRunRotationBenchmark || ranEmergencyReplenish) {
    try {
      console.log(`\n🔄 [6h Auto-Rotation] Running post-collection new keyless discovery & Korean JSON benchmark rotation...`);
      const rotBundle = await discoverAndRotateModels({
        geminiApiKey: hasGeminiKey ? apiKey : undefined,
        trigger: 'github-actions',
        rotate: true
      });
      registry = rotBundle.rotation?.registry || rotBundle.discovery.registry;
      console.log(`✅ [6h Auto-Rotation] Catalog=${rotBundle.discovery.catalogCandidatesFound}, Web=${rotBundle.discovery.webSearchCandidatesFound}, AutoActivated=${rotBundle.discovery.autoActivatedCount}, Benchmarked=${rotBundle.rotation?.benchmarkedCount || 0}. Top keyless: ${rotBundle.rotation?.topKeylessProvider}:${rotBundle.rotation?.topKeylessModel || 'auto'}`);
    } catch (rotErr: any) {
      console.warn(`⚠️ [6h Auto-Rotation] Skipped due to transient error: ${rotErr?.message || rotErr}`);
    }
  }

  const datasetChanged = newIssues.length > 0 || prunedInvalidCount > 0 || Boolean(linkRepairRes?.changedIssues);
  if (datasetChanged) {
    // Save updated issues.json (compatibility mirror)
    fs.writeFileSync(issuesFilePath, JSON.stringify(combinedIssues, null, 2), 'utf-8');
    console.log(`💾 Saved updated dataset (${combinedIssues.length} total) to ${issuesFilePath}`);

    // Regenerate category JSON shards, manifest, and lightweight search index
    try {
      const shardRes = writeIssuesShardsAtomic(dataDir, combinedIssues);
      console.log(`🗂️ Synced ${shardRes.manifest.shardCount} category shard(s) (${shardRes.writtenCount} updated, hash=${shardRes.manifest.datasetHash})`);
    } catch (shardErr: any) {
      console.warn(`⚠️ Failed to sync category shards:`, shardErr?.message || shardErr);
    }

    // Automatically synchronize bundled main seed (src/data/knownIssues.ts) if enabled
    if (autoIntegrateSeed) {
      try {
        const knownIssuesTsPath = path.resolve(process.cwd(), 'src', 'data', 'knownIssues.ts');
        const tsContent = formatKnownIssuesTsModule(combinedIssues);
        fs.writeFileSync(knownIssuesTsPath, tsContent, 'utf-8');
        console.log(`🔄 Auto-integrated ${combinedIssues.length} issues into ${knownIssuesTsPath}`);
      } catch (syncErr: any) {
        console.warn(`⚠️ Failed to sync src/data/knownIssues.ts:`, syncErr.message);
      }
    } else {
      console.log('ℹ️ Skipping src/data/knownIssues.ts sync (autoIntegrateSeed: false).');
    }

    // Update github-feed.json when new issues were collected or invalid entries were pruned
    if (newIssues.length > 0) {
      const feedData = {
        lastCollectedAt: nowIso,
        modelUsed: successfulModel,
        targetCategory,
        newlyAddedCount: newIssues.length,
        totalIssuesCount: combinedIssues.length,
        newIssues: newIssues.map(i => ({
          id: i.id,
          code: i.code,
          title: i.title,
          category: i.category
        }))
      };
      fs.writeFileSync(feedFilePath, JSON.stringify(feedData, null, 2), 'utf-8');
      console.log(`📄 Wrote feed summary to ${feedFilePath}`);
    } else if (prunedInvalidCount > 0 && fs.existsSync(feedFilePath)) {
      try {
        const prevFeed = JSON.parse(fs.readFileSync(feedFilePath, 'utf-8'));
        const validIds = new Set(combinedIssues.map(i => i.id));
        const filteredNewIssues = Array.isArray(prevFeed.newIssues)
          ? prevFeed.newIssues.filter((entry: any) => validIds.has(entry?.id))
          : [];
        const nextFeed = {
          ...prevFeed,
          newlyAddedCount: filteredNewIssues.length,
          totalIssuesCount: combinedIssues.length,
          newIssues: filteredNewIssues
        };
        fs.writeFileSync(feedFilePath, JSON.stringify(nextFeed, null, 2), 'utf-8');
        console.log(`📄 Synchronized feed summary after pruning (${combinedIssues.length} total)`);
      } catch {}
    }

    // Optional Webhook Push to Live Web Application (HMAC-SHA256 signed)
    const resolveLiveWebhookUrl = (): string => {
      const raw = (process.env.APP_WEBHOOK_URL || '').trim().replace(/\/+$/, '');
      if (!raw || !raw.startsWith('http') || /ais-(dev|pre)-/i.test(raw)) {
        return 'https://windows-fix-wizard.ai.studio';
      }
      return raw;
    };
    const webhookUrl = resolveLiveWebhookUrl();
    const cronSecret = process.env.CRON_SECRET;
    const changedIssuesForWebhook = [
      ...newIssues,
      ...combinedIssues.filter((i) => repairedIssueIds.has(i.id) && !newIssues.some((n) => n.id === i.id))
    ];

    if (webhookUrl && webhookUrl.startsWith('http') && changedIssuesForWebhook.length > 0) {
      console.log(`\n📡 Transmitting ${changedIssuesForWebhook.length} updated issue(s) to live app webhook: ${webhookUrl}...`);
      try {
        const syncEndpoint = webhookUrl.replace(/\/+$/, '') + '/api/github/sync';
        const bodyStr = JSON.stringify({
          issues: changedIssuesForWebhook,
          source: 'GitHub Actions Automated Collector',
          feed: newIssues.length > 0 ? {
            lastCollectedAt: nowIso,
            modelUsed: successfulModel,
            targetCategory,
            newlyAddedCount: newIssues.length,
            totalIssuesCount: combinedIssues.length
          } : undefined
        });
        const headers: Record<string, string> = {
          'Content-Type': 'application/json'
        };
        if (cronSecret) {
          headers['x-cron-secret'] = cronSecret;
          const hmac = crypto.createHmac('sha256', cronSecret).update(bodyStr, 'utf8').digest('hex');
          headers['x-winfix-signature-256'] = `sha256=${hmac}`;
        }

        const webhookRes = await fetch(syncEndpoint, {
          method: 'POST',
          signal: AbortSignal.timeout(15000),
          headers,
          body: bodyStr
        });

        const rawWebhookText = await webhookRes.text();
        const trimmedPreview = rawWebhookText.trim().slice(0, 200);
        const isHtmlResponse = /^\s*<(?:!doctype|html)/i.test(rawWebhookText);
        let webhookData: any = trimmedPreview;
        if (!isHtmlResponse) {
          try {
            webhookData = JSON.parse(rawWebhookText);
          } catch {
            // keep text preview
          }
        }
        if (!webhookRes.ok || isHtmlResponse) {
          console.warn(
            `⚠️ Live Webhook returned HTTP ${webhookRes.status}${isHtmlResponse ? ' (HTML auth/login redirect detected — ensure APP_WEBHOOK_URL uses the published public URL such as https://windows-fix-wizard.ai.studio instead of https://ais-dev-...)' : ''}:`,
            webhookData
          );
        } else {
          console.log(`✅ Live Webhook Response (${webhookRes.status}):`, webhookData);
        }
      } catch (webhookErr: any) {
        console.warn(`⚠️ Failed to ping web application webhook:`, webhookErr.message);
      }
    } else if (!webhookUrl || !webhookUrl.startsWith('http')) {
      console.log('ℹ️ APP_WEBHOOK_URL not set; skipping live web app push.');
    }
  } else {
    console.log('ℹ️ No new unique issues or link changes were recorded in this cycle.');
    const rawHbUrl = (process.env.APP_WEBHOOK_URL || '').trim().replace(/\/+$/, '');
    const webhookUrl = (!rawHbUrl || !rawHbUrl.startsWith('http') || /ais-(dev|pre)-/i.test(rawHbUrl))
      ? 'https://windows-fix-wizard.ai.studio'
      : rawHbUrl;
    const cronSecret = process.env.CRON_SECRET;
    if (webhookUrl && webhookUrl.startsWith('http')) {
      try {
        const hbEndpoint = webhookUrl.replace(/\/+$/, '') + '/api/github/webhook/heartbeat';
        const hbBody = JSON.stringify({
          eventType: 'collector-heartbeat',
          source: 'GitHub Actions Automated Collector',
          summary: `수집 및 링크 점검 완료 (${targetCategory}, 모델: ${successfulModel || 'auto'}) — 변경 0건`,
          details: { targetCategory, modelUsed: successfulModel, totalIssues: combinedIssues.length }
        });
        const hbHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
        if (cronSecret) {
          hbHeaders['x-cron-secret'] = cronSecret;
          hbHeaders['x-winfix-signature-256'] = `sha256=${crypto.createHmac('sha256', cronSecret).update(hbBody, 'utf8').digest('hex')}`;
        }
        const hbRes = await fetch(hbEndpoint, { method: 'POST', signal: AbortSignal.timeout(10000), headers: hbHeaders, body: hbBody });
        console.log(`💓 Collector heartbeat sent (${hbRes.status})`);
      } catch (hbErr: any) {
        console.warn(`⚠️ Collector heartbeat skipped:`, hbErr?.message);
      }
    }
  }

  // GitHub Actions Step Summary
  const summaryFile = process.env.GITHUB_STEP_SUMMARY;
  if (summaryFile && fs.existsSync(summaryFile)) {
    let md = `## 🤖 Windows Fix Wizard - Data Collection & Link Healing Report\n\n`;
    md += `- **Execution Time**: \`${nowIso}\`\n`;
    md += `- **AI Model**: \`${successfulModel || 'n/a'}\`\n`;
    md += `- **Target Category**: \`${targetCategory}\`\n`;
    md += `- **New Issues Collected**: \`${newIssues.length}\`\n`;
    md += `- **Total Issues in Database**: \`${combinedIssues.length}\`\n`;
    if (linkRepairRes?.report) {
      const lr = linkRepairRes.report;
      md += `- **Broken Link Auto-Repair**: Scanned \`${lr.scannedIssuesCount}\` · Auto-Applied \`${lr.autoAppliedCount}\` (Free AI: \`${lr.freeAiRepairedCount}\`, Gemini Fallback: \`${lr.geminiFallbackRepairedCount}\`, Self-Healed: \`${lr.selfHealedCount}\`)\n`;
    }
    if (registry.keylessDiscoverySummary?.lastRunAt) {
      const kds = registry.keylessDiscoverySummary;
      md += `- **Keyless Auto-Discovery & Swap**: Catalog \`${kds.catalogCandidatesFound}\` · Web \`${kds.webSearchCandidatesFound}\` · Auto-Activated \`${kds.autoActivatedCount}\` · Security Blocked \`${kds.securityRejectedCount}\` · Top Keyless \`${kds.topKeylessKey || 'auto'}\`\n`;
    }
    md += `\n`;

    if (newIssues.length > 0) {
      md += `### 📋 Newly Added Windows Solutions\n\n`;
      md += `| Category | Error Code | Title | Versions |\n`;
      md += `| :--- | :--- | :--- | :--- |\n`;
      for (const item of newIssues) {
        md += `| ${item.category} | \`${item.code}\` | **${item.title}** | ${item.windowsVersions?.join(', ') || 'Windows 10/11'} |\n`;
      }
    } else {
      md += `> No new unique issues discovered this cycle (prevented duplicates).\n`;
    }

    if (linkRepairRes && linkRepairRes.newlyCreated.length > 0) {
      md += `\n### 🔗 Official Microsoft Reference URLs Auto-Repaired\n\n`;
      md += `| Issue Code | AI Tier / Provider | Replaced URL | HTTP |\n`;
      md += `| :--- | :--- | :--- | :--- |\n`;
      for (const rep of linkRepairRes.newlyCreated) {
        md += `| \`${rep.issueCode || rep.issueId}\` | ${rep.aiTier || 'free'} (\`${rep.aiProviderUsed || 'auto'}\`) | ${rep.proposedUrl} | ${rep.verifiedHttpStatus || 200} |\n`;
      }
    }

    fs.appendFileSync(summaryFile, md, 'utf-8');
    console.log('📊 Written report to GitHub Actions Step Summary.');
  }

  console.log('\n🏁 Autonomous Data Collection Cycle Complete!\n');
}

runCollector().catch(err => {
  console.error('💥 Fatal collector failure:', err);
  process.exit(1);
});
