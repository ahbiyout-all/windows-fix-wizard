/**
 * Windows Fix Wizard - Shared AI Issue Generation Standards
 *
 * Pure, dependency-free TypeScript module shared across:
 * - Client bulk/manual AI collector (src/App.tsx)
 * - Server autonomous sync engine (server.ts)
 * - GitHub Actions autonomous collector (scripts/github-collector.ts)
 */

export interface CanonicalIssueCategoryDef {
  id: string;
  labelKo: string;
  labelEn: string;
}

export const CANONICAL_ISSUE_CATEGORIES: ReadonlyArray<CanonicalIssueCategoryDef> = [
  { id: '업데이트', labelKo: '업데이트', labelEn: 'Update' },
  { id: '네트워크', labelKo: '네트워크', labelEn: 'Network' },
  { id: '시스템/블루스크린', labelKo: '시스템/블루스크린', labelEn: 'System / BSOD' },
  { id: '스토어/앱', labelKo: '스토어/앱', labelEn: 'Store / Apps' },
  { id: '정품인증', labelKo: '정품인증', labelEn: 'Activation' },
  { id: '보안/백신', labelKo: '보안/백신', labelEn: 'Security / Defender' },
  { id: '오디오/사운드', labelKo: '오디오/사운드', labelEn: 'Audio / Sound' },
  { id: '디스플레이/그래픽', labelKo: '디스플레이/그래픽', labelEn: 'Display / GPU' },
  { id: '하드웨어/드라이버', labelKo: '하드웨어/드라이버', labelEn: 'Hardware / Driver' },
  { id: '성능/프리징', labelKo: '성능/프리징', labelEn: 'Performance / Freeze' },
  { id: '파일 시스템/저장소', labelKo: '파일 시스템/저장소', labelEn: 'Filesystem / Storage' },
  { id: '계정/로그인', labelKo: '계정/로그인', labelEn: 'Account / Sign-in' }
];

export const CANONICAL_ISSUE_CATEGORY_IDS: readonly string[] = CANONICAL_ISSUE_CATEGORIES.map((c) => c.id);

export const DEFICIT_SUB_TOPICS: Readonly<Record<string, string>> = {
  '업데이트': 'Cumulative update rollback, CBS/DISM component store errors, Windows Update Agent/BITS hangs, 24H2/25H2 feature upgrade blocks, WinRE partition resize failures',
  '네트워크': 'DNS/DoH resolution failures, SMB signing/NTLM negotiation, IPv6/DHCP lease errors, VPN/WinHTTP proxy resets, Wi-Fi 6E/7 adapter disconnects',
  '시스템/블루스크린': 'BugCheck stop codes, Kernel-Boot/WinRE recovery loops, ACPI/HAL crashes, Registry hive corruption, Service Control Manager deadlocks',
  '스토어/앱': 'MSIX/AppX deployment errors, Winget/Store cache corruption, WebView2 runtime crashes, UWP package permissions, Xbox/Gaming Services launch failures',
  '정품인증': 'KMS/MAK volume activation errors, Digital license hardware change mismatches, sppsvc/Token store corruption, Subscription Enterprise step-up failures',
  '보안/백신': 'Microsoft Defender platform/signature failures, HVCI/Core Isolation driver blocks, BitLocker/TPM PCR mismatch, SmartScreen/Controlled Folder Access false blocks',
  '오디오/사운드': 'WASAPI exclusive-mode errors, Bluetooth LE Audio/HFP dropouts, Spatial Sound/APO crashes, Audiosrv/AudioEndpointBuilder deadlocks, HDMI/DisplayPort audio loss',
  '디스플레이/그래픽': 'TDR VIDEO_TDR_FAILURE, DXGI_ERROR_DEVICE_REMOVED, MPO flicker, HDR/VRR black screen, multi-monitor refresh/DSC mismatch',
  '하드웨어/드라이버': 'PnP driver failure (Code 10/19/39/43), Kernel-Power 41, Thunderbolt/USB4 dock dropouts, ACPI/PCIe power states, WHQL signature mismatch',
  '성능/프리징': 'DPC latency spikes, handle/memory leaks, CPU throttling, Standby Memory exhaustion, WMI/Explorer shell freeze, SysMain/Search indexing lag',
  '파일 시스템/저장소': 'NTFS/ReFS corruption, VSS shadow copy errors, BitLocker recovery/TPM lock, NVMe/Storage Spaces I/O, chkdsk/diskpart codes',
  '계정/로그인': 'Windows Hello/NGC PIN failures, Entra ID/Azure AD hybrid join, Kerberos/LSASS ticket errors, temporary user profile, Credential Manager/DPAPI, domain join'
};

/** Similarity threshold below which two same-code issues are treated as having distinct causes. */
export const CAUSE_SIMILARITY_DUP_THRESHOLD = 0.22;
/** Similarity threshold below which two same-code issues are treated as having distinct solutions. */
export const SOLUTION_SIMILARITY_DUP_THRESHOLD = 0.22;

const SIMILARITY_STOP_WORDS = new Set([
  'windows', 'error', 'issue', 'code', 'fix', 'run', 'open', 'click', 'select', 'press', 'check',
  '오류', '문제', '해결', '방법', '실행', '설정', '관리자', '권한', '윈도우', '발생', '있는', '합니다', '또는', '그리고', '경우', '확인',
  '10', '11', 'pro', 'home', 'microsoft'
]);

export function normalizeComparisonText(str: string): string {
  if (!str) return '';
  return str
    .trim()
    .toLowerCase()
    .replace(/[^\w\sㄱ-ㅎㅏ-ㅣ가-힣]/g, '')
    .replace(/\s+/g, ' ');
}

export function extractKeywordsAndBigrams(text: string): Set<string> {
  const s = normalizeComparisonText(text);
  const words = s.split(' ').filter((w) => w.length >= 2);
  const out = new Set<string>();
  for (const w of words) {
    if (SIMILARITY_STOP_WORDS.has(w)) continue;
    out.add(w);
    if (/[가-힣]/.test(w) && w.length >= 3) {
      for (let i = 0; i <= w.length - 2; i++) {
        out.add(w.slice(i, i + 2));
      }
    }
  }
  return out;
}

export function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) return 1;
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  for (const x of a) {
    if (b.has(x)) inter++;
  }
  return inter / (a.size + b.size - inter);
}

export interface IssueSimilarityLike {
  code?: string;
  category?: string;
  title?: string;
  title_en?: string;
  symptoms?: string;
  symptoms_en?: string;
  script?: string;
  manualSteps?: string[] | string;
}

export function extractSolutionCommands(item: IssueSimilarityLike): string[] {
  const stepsTxt = Array.isArray(item?.manualSteps)
    ? item.manualSteps.join(' ')
    : String(item?.manualSteps || '');
  const txt = `${item?.script || ''} ${stepsTxt}`.toLowerCase();
  const matches =
    txt.match(
      /\b(sfc|dism|chkdsk|netsh|ipconfig|wsreset|slmgr|bcdedit|bootrec|pnputil|sc\s+config|sc\s+start|sc\s+stop|gpupdate|lodctr|wbadmin|vssadmin|diskpart|manage-bde|powercfg|reg\s+add|reg\s+delete|get-appxpackage|add-appxpackage|reset-appxpackage|restart-service|start-service|stop-service|set-service|get-mpcomputerstatus|update-mpsignature|winmgmt|wevtutil|klist|dsregcmd|nltest|icacls|takeown)\b/g
    ) || [];
  return Array.from(new Set(matches.map((m) => m.replace(/\s+/g, ' '))));
}

/**
 * Compares root-cause similarity using title + symptoms (Korean bigrams + English tokens).
 * Falls back to title_en/symptoms_en only when Korean text is absent.
 */
export function computeCauseSimilarity(a: IssueSimilarityLike, b: IssueSimilarityLike): number {
  const textA = `${a?.title || a?.title_en || ''} ${a?.symptoms || a?.symptoms_en || ''}`;
  const textB = `${b?.title || b?.title_en || ''} ${b?.symptoms || b?.symptoms_en || ''}`;
  return jaccardSimilarity(extractKeywordsAndBigrams(textA), extractKeywordsAndBigrams(textB));
}

/**
 * Compares remediation similarity weighting extracted Windows CLI/PowerShell commands (60%)
 * and manual steps text (40%).
 */
export function computeSolutionSimilarity(a: IssueSimilarityLike, b: IssueSimilarityLike): number {
  const cmdsA = extractSolutionCommands(a);
  const cmdsB = extractSolutionCommands(b);
  const stepsA = Array.isArray(a?.manualSteps) ? a.manualSteps.join(' ') : String(a?.manualSteps || '');
  const stepsB = Array.isArray(b?.manualSteps) ? b.manualSteps.join(' ') : String(b?.manualSteps || '');
  const stepSim = jaccardSimilarity(extractKeywordsAndBigrams(stepsA), extractKeywordsAndBigrams(stepsB));
  if (cmdsA.length > 0 || cmdsB.length > 0) {
    const cmdSim = jaccardSimilarity(new Set(cmdsA), new Set(cmdsB));
    return cmdSim * 0.6 + stepSim * 0.4;
  }
  return stepSim;
}

/**
 * Returns true if two issues represent the SAME error code with the SAME/SIMILAR cause
 * (i.e. a genuine duplicate that should be skipped/removed).
 * When the category differs or causeSimilarity is below threshold, it returns false
 * so same-code / different-cause entries are ALLOWED to coexist.
 */
export function isSameCauseIssue(
  existing: IssueSimilarityLike,
  candidate: IssueSimilarityLike,
  threshold: number = CAUSE_SIMILARITY_DUP_THRESHOLD
): boolean {
  const normCatA = normalizeStandardCategory(existing?.category, existing?.code, existing?.title);
  const normCatB = normalizeStandardCategory(candidate?.category, candidate?.code, candidate?.title);
  if (normCatA && normCatB && normCatA !== normCatB) {
    // Different official categories almost always reflect different root causes for shared codes like 0x80070005.
    // Only treat as same-cause if symptoms/title are overwhelmingly similar (>= 0.55).
    return computeCauseSimilarity(existing, candidate) >= 0.55;
  }
  return computeCauseSimilarity(existing, candidate) >= threshold;
}

/**
 * Normalizes legacy, English, or non-standard category labels to one of the 12 canonical categories.
 */
export function normalizeStandardCategory(rawCat: unknown, code = '', title = '', fallback = '시스템/블루스크린'): string {
  const val = String(rawCat || '').trim();
  if (CANONICAL_ISSUE_CATEGORY_IDS.includes(val)) return val;

  // Explicit legacy Korean aliases
  if (
    val === '사용자 계정/로그인' ||
    val === '사용자 계정 및 로그인' ||
    val === '사용자 계정' ||
    val === '계정 및 로그인' ||
    val === '계정/로그인'
  ) {
    return '계정/로그인';
  }
  if (val === '파일 시스템/스토리지' || val === '파일 시스템/저장장치' || val === '파일 시스템/저장소') {
    return '파일 시스템/저장소';
  }
  if (val === '드라이버') {
    return /nvidia|amd|그래픽|gpu|display/i.test(`${code} ${title}`) ? '디스플레이/그래픽' : '하드웨어/드라이버';
  }

  const combined =
    !val || val === '새로운 카테고리' || val === '시스템/레지스트리' || /^(?:기타|미분류|others?|uncategorized|etc|none)$/i.test(val)
      ? `${code} ${title}`.toLowerCase()
      : val.toLowerCase();

  if (/(?:windows hello|entra id|azure ad|kerberos|logon|login|account|profilelist|profsvc|credential|smartcard|fslogix|계정|로그인|로그온|임시 프로필|자격)/.test(combined)) {
    return '계정/로그인';
  }
  if (/(?:bitlocker|defender|hvci|vbs|secur|antivirus|firewall|코어 격리|메모리 무결성|보안|백신|방화벽)/.test(combined)) {
    return '보안/백신';
  }
  if (/(?:audio|sound|wasapi|voicemeeter|bluetooth audio|오디오|사운드|소리|마이크|스피커)/.test(combined)) {
    return '오디오/사운드';
  }
  if (/(?:display|gpu|graphic|nvidia|amd\s*그래픽|video_tdr|dxgi|hdr|monitor|디스플레이|그래픽|모니터|화면)/.test(combined)) {
    return '디스플레이/그래픽';
  }
  if (/(?:ntfs|refs|storage|disk|volume|nvme|ssd|vss|dirty bit|chkdsk|파일\s*시스템|저장소|저장\s*장치|스토리지|디스크|볼륨)/.test(combined)) {
    return '파일 시스템/저장소';
  }
  if (/(?:perf|freez|hang|stutter|latency|memory leak|cpu|wmiprvse|staterepository|데드락|성능|프리징|멈춤|응답 없음|점유율)/.test(combined)) {
    return '성능/프리징';
  }
  if (/(?:driver|hardware|pnp|usb4|thunderbolt|pcie|acpi|kernel-power|코드\s*(?:10|19|39|43|48|52|54)|code\s*(?:10|19|39|43|48|52|54)|하드웨어|드라이버|키보드|마우스|카메라)/.test(combined)) {
    return '하드웨어/드라이버';
  }
  if (/(?:store|appx|msix|winget|uwp|스토어|앱)/.test(combined)) {
    return '스토어/앱';
  }
  if (/(?:activ|licens|kms|sppsvc|slmgr|정품)/.test(combined)) {
    return '정품인증';
  }
  if (/(?:net|wifi|wi-fi|dns|dhcp|vpn|smb|ntlm|ethernet|winsock|네트워크|인터넷|와이파이)/.test(combined)) {
    return '네트워크';
  }
  if (/(?:update|dism|cbs|wuauserv|bits|24h2|25h2|업데이트)/.test(combined)) {
    return '업데이트';
  }
  if (/(?:bsod|bugcheck|blue\s*screen|boot|winre|블루스크린|부팅 불가|시스템 하이브)/.test(combined)) {
    return '시스템/블루스크린';
  }

  return CANONICAL_ISSUE_CATEGORY_IDS.includes(fallback) ? fallback : '시스템/블루스크린';
}

/**
 * Flags obviously destructive PowerShell/CMD commands that violate the non-destructive recovery standard.
 */
export function hasDestructivePowerShellCommand(script: unknown): boolean {
  const s = String(script || '');
  if (!s.trim()) return false;
  const patterns: RegExp[] = [
    /\bformat-volume\b/i,
    /\bclear-disk\b/i,
    /\binitialize-disk\b/i,
    /\breset-computer\b/i,
    /\bformat\s+[a-z]:/i,
    /\bdiskpart\b[\s\S]{0,80}\bclean\b/i,
    /\bvssadmin\s+delete\s+shadows\b[\s\S]{0,40}\/all\b/i,
    /\bwbadmin\s+delete\s+(?:catalog|systemstatebackup)\b/i,
    /\bcipher\s+\/w\s*:/i,
    /\b(?:remove-item|rm|del|erase)\b[^\n;]{0,120}(?:c:\\\*|"c:\\"|'c:\\'|\$env:systemdrive\\\*|\$env:systemroot\\system32\\\*)/i,
    /\b(?:rd|rmdir)\s+\/s\s+\/q\s+(?:["']?c:\\["']?\s*$|["']?c:\\windows["']?)/i,
    /\bbcdedit\s+\/delete\b/i,
    /\bnet\s+user\s+\S+\s+\/delete\b/i
  ];
  return patterns.some((re) => re.test(s));
}

export function cleanStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val.map((item) => String(item ?? '').trim()).filter(Boolean);
}

export function hasExplicitMicrosoftLocale(url: string): boolean {
  return /^https:\/\/(?:learn|support)\.microsoft\.com\/(?:en-us|ko-kr)\//i.test(String(url || '').trim());
}

/**
 * Selects a balanced avoid-codes list so recent codes are NEVER silently sliced off.
 */
export function selectAvoidCodesForPrompt(params: {
  allIssues: Array<{ category?: string; code?: string }>;
  targetCategory: string;
  rejectedCodes?: string[];
  maxTotal?: number;
}): { codes: string[]; totalUniqueCount: number } {
  const maxTotal = Math.max(40, Math.min(350, params.maxTotal ?? 180));
  const allUniqueSet = new Set<string>();
  const targetCatCodes: string[] = [];
  const recentCodes: string[] = [];

  for (const item of params.allIssues) {
    const code = String(item?.code || '').trim();
    if (!code) continue;
    allUniqueSet.add(code);
    if (item?.category === params.targetCategory) {
      targetCatCodes.push(code);
    }
  }
  for (let i = params.allIssues.length - 1; i >= 0 && recentCodes.length < 40; i--) {
    const code = String(params.allIssues[i]?.code || '').trim();
    if (code) recentCodes.push(code);
  }

  const chosen: string[] = [];
  const seen = new Set<string>();
  const pushUnique = (code: string, limit: number) => {
    if (chosen.length >= limit) return;
    const clean = String(code || '').trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    chosen.push(clean);
  };

  // 1) Most recent in target category first (tail of array)
  const targetRecentLimit = Math.floor(maxTotal * 0.45);
  for (let i = targetCatCodes.length - 1; i >= 0 && chosen.length < targetRecentLimit; i--) {
    pushUnique(targetCatCodes[i], targetRecentLimit);
  }
  // 2) Recently rejected codes in current run
  for (const rc of params.rejectedCodes || []) {
    pushUnique(rc, maxTotal);
  }
  // 3) Most recent global codes across all categories
  const globalRecentLimit = Math.floor(maxTotal * 0.78);
  for (const rc of recentCodes) {
    pushUnique(rc, globalRecentLimit);
  }
  // 4) Evenly-spaced sample across the remaining unique pool (deterministic, no bias to index 0)
  const allUnique = Array.from(allUniqueSet);
  if (chosen.length < maxTotal && allUnique.length > 0) {
    const step = Math.max(1, Math.floor(allUnique.length / Math.max(1, maxTotal - chosen.length)));
    for (let i = 0; i < allUnique.length && chosen.length < maxTotal; i += step) {
      pushUnique(allUnique[i], maxTotal);
    }
    for (let i = allUnique.length - 1; i >= 0 && chosen.length < maxTotal; i--) {
      pushUnique(allUnique[i], maxTotal);
    }
  }

  return { codes: chosen, totalUniqueCount: allUniqueSet.size };
}

export interface StandardIssuePromptOptions {
  requestedCount: number;
  targetCategory: string;
  allowedCategories?: readonly string[];
  isStrictCategory?: boolean;
  focusArea?: string;
  subTopicHint?: string;
  targetWindowsVersions?: string[];
  avoidCodes: string[];
  avoidCodesTotalCount?: number;
  avoidTitles: string[];
  attemptLabel?: string;
}

/**
 * Single standard prompt builder shared by App, Server, and GitHub Actions collectors.
 * Explicitly allows reusing an existing error code when the root cause/component differs,
 * while strictly prohibiting duplicate causes, titles, refusals, and destructive scripts.
 */
export function buildStandardIssueGenerationPrompt(opts: StandardIssuePromptOptions): string {
  const count = Math.max(1, Math.min(20, Math.round(opts.requestedCount || 1)));
  const currentYear = new Date().getFullYear();
  const yearRange = `${currentYear - 2}-${currentYear}`;
  const osList = opts.targetWindowsVersions && opts.targetWindowsVersions.length > 0
    ? opts.targetWindowsVersions
    : ['Windows 11', 'Windows 10'];
  const allowedCats = opts.allowedCategories && opts.allowedCategories.length > 0
    ? opts.allowedCategories
    : CANONICAL_ISSUE_CATEGORY_IDS;
  const allowedCatsStr = allowedCats.map((c) => `"${c}"`).join(', ');
  const totalCodes = opts.avoidCodesTotalCount ?? opts.avoidCodes.length;
  const codesNote = totalCodes > opts.avoidCodes.length
    ? ` (showing ${opts.avoidCodes.length} prioritized of ${totalCodes} existing codes)`
    : '';
  const focusLine = opts.focusArea ? ` and area "${opts.focusArea}"` : '';
  const subTopicBlock = opts.subTopicHint ? `\nPRIORITY SUB-TOPICS: ${opts.subTopicHint}.` : '';
  const attemptTag = opts.attemptLabel ? ` (${opts.attemptLabel})` : '';

  return `Identify EXACTLY ${count} verified, SPECIFIC and PRACTICAL (${yearRange}) ${osList.join(' / ')} troubleshooting guide(s).
Category focus: ${opts.isStrictCategory ? 'STRICTLY ' : ''}"${opts.targetCategory}"${focusLine}.
Target OS focus: ${JSON.stringify(osList)}.${subTopicBlock}

CRITICAL ANTI-DUPLICATE & CAUSE-AWARE RULES${attemptTag}:
- Return a JSON array of EXACTLY ${count} distinct item(s) (length === ${count}).
- Do NOT duplicate or paraphrase any existing title/cause listed below:
  [${opts.avoidTitles.slice(0, 25).join(', ') || 'none'}]
- Existing codes already in DB${codesNote}:
  [${opts.avoidCodes.join(', ') || 'none'}]
- SAME ERROR CODE RULE: Prefer picking a new error code not listed above. HOWEVER, reusing an existing error code IS ALLOWED **ONLY** when the root cause, affected Windows component, or failure scenario is genuinely DIFFERENT from existing entries (for example, 0x80070005 caused by Defender ACL corruption vs. Microsoft Store AppX permissions). If reusing a code, make the distinct cause unmistakable in both "title" and "symptoms".
- NEVER output a refusal, disclaimer, or placeholder stub (e.g., "제공 불가", "Unavailable", "prohibited", "omitted", "excluded", "reserved"). If a candidate is duplicated, pick a completely different valid Windows error or distinct root-cause scenario.
- Avoid generic titles like "Update is slow" or "PC freezes".

MANDATORY QUALITY & SAFETY STANDARDS:
1. "category": MUST be EXACTLY one of: ${allowedCatsStr}.
2. "title", "symptoms", "manualSteps": Write in natural Korean (한국어). Keep "title_en", "symptoms_en", "manualSteps_en" in English.
3. "script": MANDATORY, working, NON-DESTRUCTIVE PowerShell recovery/diagnostic script tailored to this specific cause. NEVER include destructive commands (Format-Volume, Clear-Disk, diskpart clean, deleting C:\\ or System32, vssadmin delete shadows /all, bcdedit /delete). Include brief administrator-privilege comment when elevated rights are required.
4. "manualSteps" & "manualSteps_en": 3-5 clear, actionable step-by-step recovery instructions matching the script/cause.
5. "sourceUrls": 1-2 legitimate Microsoft URLs WITH explicit locale (/en-us/ or /ko-kr/) on learn.microsoft.com or support.microsoft.com. Never output generic root index URLs or fabricated slugs.
6. "searchKeywords": 4-6 concise search keywords mixing Korean and English (error code, symptom, component).
7. "windowsVersions": Applicable versions array (e.g., ${JSON.stringify(osList)}).

IMPORTANT JSON FORMATTING RULES:
- Escape all backslashes in Windows paths, registry keys, and scripts (e.g., C:\\\\Windows\\\\System32 or HKLM:\\\\SOFTWARE).
- Do NOT include unescaped newlines or unescaped double quotes inside JSON string values.
- Return ONLY a raw JSON array of EXACTLY ${count} object(s) without markdown fences or trailing comments:
[
  {
    "category": "${opts.targetCategory}",
    "code": "0x...",
    "title": "한국어 제목 (원인이 구분되도록 명확히 작성)",
    "title_en": "English title clearly identifying the specific cause",
    "symptoms": "한국어 상세 증상 및 발생 원인",
    "symptoms_en": "English detailed symptoms and root cause",
    "script": "# Requires Administrator\\nWrite-Host 'Checking...'\\n...",
    "manualSteps": ["1단계", "2단계", "3단계"],
    "manualSteps_en": ["Step 1", "Step 2", "Step 3"],
    "sourceUrls": ["https://learn.microsoft.com/en-us/troubleshoot/windows-client/..."],
    "searchKeywords": ["0x...", "핵심 키워드", "Windows component", "오류 해결"],
    "isLatest": true,
    "windowsVersions": ${JSON.stringify(osList)}
  }
]`;
}

export function buildFallbackSearchKeywords(code: string, category: string, title: string): string[] {
  const raw = [
    code,
    category,
    ...normalizeComparisonText(title).split(' ').filter((w) => w.length >= 2 && !SIMILARITY_STOP_WORDS.has(w)).slice(0, 3),
    'Windows Fix'
  ];
  return Array.from(new Set(raw.map((s) => String(s || '').trim()).filter(Boolean))).slice(0, 6);
}
