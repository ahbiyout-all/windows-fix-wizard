export interface CanonicalIssueCategory {
  id: string;
  labelKo: string;
  labelEn: string;
}

export interface IssueLike {
  id?: string;
  category?: string;
  code?: string;
  title?: string;
  title_en?: string;
  symptoms?: string;
  symptoms_en?: string;
  script?: string;
  manualSteps?: string[];
  manualSteps_en?: string[];
  searchKeywords?: string[];
  windowsVersions?: string[];
}

export const CANONICAL_ISSUE_CATEGORIES: readonly CanonicalIssueCategory[] = [
  { id: '업데이트', labelKo: '업데이트', labelEn: 'Windows Update' },
  { id: '네트워크', labelKo: '네트워크', labelEn: 'Network' },
  { id: '시스템/블루스크린', labelKo: '시스템/블루스크린', labelEn: 'System / BSOD' },
  { id: '정품인증', labelKo: '정품인증', labelEn: 'Activation' },
  { id: '스토어/앱', labelKo: '스토어/앱', labelEn: 'Store / Apps' },
  { id: '보안/백신', labelKo: '보안/백신', labelEn: 'Security / Defender' },
  { id: '하드웨어/드라이버', labelKo: '하드웨어/드라이버', labelEn: 'Hardware / Drivers' },
  { id: '성능/프리징', labelKo: '성능/프리징', labelEn: 'Performance / Freeze' },
  { id: '파일 시스템/저장소', labelKo: '파일 시스템/저장소', labelEn: 'File System / Storage' },
  { id: '오디오/사운드', labelKo: '오디오/사운드', labelEn: 'Audio / Sound' },
  { id: '디스플레이/그래픽', labelKo: '디스플레이/그래픽', labelEn: 'Display / Graphics' },
  { id: '계정/로그인', labelKo: '계정/로그인', labelEn: 'Account / Sign-in' }
] as const;

export const CANONICAL_ISSUE_CATEGORY_IDS: readonly string[] = CANONICAL_ISSUE_CATEGORIES.map((c) => c.id);

export const DEFICIT_SUB_TOPICS: Readonly<Record<string, string>> = {
  '업데이트': 'Cumulative update rollback, WinRE partition resize, CBS/DISM component store corruption, WSUS/BITS sync stalls',
  '네트워크': 'Wi-Fi 6E/7 disconnect, DNS over HTTPS, SMB signing, VPN adapter routing, DHCP lease, NCSI offline status',
  '시스템/블루스크린': 'Kernel stop codes, WHEA/ACPI/Hyper-V crashes, boot BCD errors, Fast Startup hangs, Explorer/DWM crashes',
  '정품인증': 'KMS/MAK activation failures, digital license hardware change mismatch, slmgr/SPP service errors, Insider/Pro downgrade',
  '스토어/앱': 'MSIX/AppX deployment errors, winget source errors, WebView2 runtime crashes, Xbox/Gaming Services launch errors',
  '보안/백신': 'Defender tamper/engine update failures, Smart App Control/VBS/HVCI blocks, BitLocker recovery, Firewall rule faults',
  '하드웨어/드라이버': 'USB4/Thunderbolt enumeration, Bluetooth LE audio/pairing, NVMe/SATA controller timeouts, printer spooler/WSD',
  '성능/프리징': 'DPC latency spikes, memory leak/pool exhaustion, high CPU svchost/WMI, thermal throttling, sleep/Modern Standby wake hang',
  '파일 시스템/저장소': 'NTFS dirty bit/chkdsk loops, ReFS/Storage Spaces errors, VSS snapshot failures, OneDrive placeholder sync errors',
  '오디오/사운드': 'WASAPI exclusive mode glitches, Realtek/Intel SST driver missing, HDMI/DisplayPort audio loss, microphone privacy lock',
  '디스플레이/그래픽': 'TDR GPU reset (nvlddmkm/amdkmdag), HDR/VRR flicker, multi-monitor DPI scaling, DirectX/DXGI shader crashes',
  '계정/로그인': 'Windows Hello PIN/TPM errors, Entra/Microsoft Account SSO token loops, temporary user profile, Credential Manager faults'
};

export const CAUSE_SIMILARITY_DUP_THRESHOLD = 0.35;
export const SOLUTION_SIMILARITY_DUP_THRESHOLD = 0.35;

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'that', 'this', 'when', 'after', 'into', 'your', 'windows',
  'microsoft', 'error', 'issue', 'problem', 'failed', 'failure', 'code', 'system', 'fix', 'repair',
  'run', 'open', 'click', 'select', 'restart', 'reboot', 'press', 'then', 'step', 'steps', 'command',
  'powershell', 'administrator', 'admin', 'settings', 'pc', 'win10', 'win11', '10', '11',
  '오류', '문제', '해결', '실행', '관리자', '권한', '설정', '재부팅', '다시', '시작', '발생', '윈도우', '시스템', '확인'
]);

export function cleanStringArray(value: unknown, maxItems = 20): string[] {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of value) {
    const clean = typeof item === 'string' ? item.trim() : String(item ?? '').trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
    if (out.length >= maxItems) break;
  }
  return out;
}

export function normalizeComparisonText(value: unknown): string {
  return String(value ?? '')
    .toLowerCase()
    .replace(/0x[0-9a-f]{4,8}/gi, ' ')
    .replace(/[^a-z0-9가-힣\s]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenizeText(value: unknown): Set<string> {
  const normalized = normalizeComparisonText(value);
  const tokens = new Set<string>();
  for (const part of normalized.split(' ')) {
    if (part.length < 2) continue;
    if (STOP_WORDS.has(part)) continue;
    tokens.add(part);
  }
  return tokens;
}

function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const token of a) {
    if (b.has(token)) intersection++;
  }
  const union = a.size + b.size - intersection;
  return union > 0 ? intersection / union : 0;
}

const KNOWN_CLI_PATTERN =
  /\b(?:sfc|dism|netsh|ipconfig|bcdedit|bcdboot|chkdsk|diskpart|reg|regsvr32|sc|slmgr|wsreset|powershell|pnputil|gpupdate|wevtutil|vssadmin|wbadmin|certutil|lodctr|mofcomp|usoclient|manage-bde|repair-bde|get-appxpackage|add-appxpackage|restart-service|stop-service|start-service|set-service|repair-volume|optimize-volume|reset-windowsupdate|test-netconnection|clear-dnsclientcache|update-mpsignature|start-mpscan|net)\b/gi;

export function extractSolutionCommands(issue: IssueLike | null | undefined): string[] {
  if (!issue) return [];
  const textParts: string[] = [];
  if (typeof issue.script === 'string') textParts.push(issue.script);
  if (Array.isArray(issue.manualSteps)) textParts.push(...issue.manualSteps);
  if (Array.isArray(issue.manualSteps_en)) textParts.push(...issue.manualSteps_en);
  const combined = textParts.join('\n');
  if (!combined) return [];

  const found = new Set<string>();
  let match: RegExpExecArray | null;
  KNOWN_CLI_PATTERN.lastIndex = 0;
  while ((match = KNOWN_CLI_PATTERN.exec(combined)) !== null) {
    found.add(match[0].toLowerCase());
  }
  return Array.from(found).sort();
}

export function computeCauseSimilarity(a: IssueLike | null | undefined, b: IssueLike | null | undefined): number {
  if (!a || !b) return 0;
  const textA = [a.title, a.title_en, a.symptoms, a.symptoms_en].filter(Boolean).join(' ');
  const textB = [b.title, b.title_en, b.symptoms, b.symptoms_en].filter(Boolean).join(' ');
  const tokensA = tokenizeText(textA);
  const tokensB = tokenizeText(textB);
  const baseSim = jaccardSimilarity(tokensA, tokensB);

  const titleSim = jaccardSimilarity(
    tokenizeText([a.title, a.title_en].filter(Boolean).join(' ')),
    tokenizeText([b.title, b.title_en].filter(Boolean).join(' '))
  );
  return Math.max(baseSim, titleSim * 0.9);
}

export function computeSolutionSimilarity(a: IssueLike | null | undefined, b: IssueLike | null | undefined): number {
  if (!a || !b) return 0;
  const cmdsA = new Set(extractSolutionCommands(a));
  const cmdsB = new Set(extractSolutionCommands(b));
  const cmdSim = cmdsA.size > 0 && cmdsB.size > 0 ? jaccardSimilarity(cmdsA, cmdsB) : 0;

  const stepsA = tokenizeText([
    ...(Array.isArray(a.manualSteps) ? a.manualSteps : []),
    ...(Array.isArray(a.manualSteps_en) ? a.manualSteps_en : [])
  ].join(' '));
  const stepsB = tokenizeText([
    ...(Array.isArray(b.manualSteps) ? b.manualSteps : []),
    ...(Array.isArray(b.manualSteps_en) ? b.manualSteps_en : [])
  ].join(' '));
  const stepSim = jaccardSimilarity(stepsA, stepsB);

  if (cmdsA.size > 0 && cmdsB.size > 0) {
    return cmdSim * 0.65 + stepSim * 0.35;
  }
  return stepSim;
}

export function isSameCauseIssue(a: IssueLike | null | undefined, b: IssueLike | null | undefined): boolean {
  if (!a || !b) return false;
  const titleA = normalizeComparisonText(a.title);
  const titleB = normalizeComparisonText(b.title);
  if (titleA && titleB && titleA === titleB) return true;

  const catA = normalizeStandardCategory(a.category, a.code, a.title);
  const catB = normalizeStandardCategory(b.category, b.code, b.title);
  if (catA && catB && catA !== catB) return false;

  return computeCauseSimilarity(a, b) >= CAUSE_SIMILARITY_DUP_THRESHOLD;
}

export function normalizeStandardCategory(
  rawCategory: unknown,
  code = '',
  title = '',
  fallbackCategory = '시스템/블루스크린'
): string {
  const raw = String(rawCategory ?? '').trim();
  if (CANONICAL_ISSUE_CATEGORY_IDS.includes(raw)) {
    return raw;
  }

  const combined = `${raw} ${code} ${title}`.toLowerCase();

  if (/(?:오디오|사운드|소리|마이크|스피커|헤드셋|audio|sound|wasapi|realtek|microphone|speaker)/i.test(combined)) {
    return '오디오/사운드';
  }
  if (/(?:디스플레이|그래픽|화면|모니터|해상도|gpu|display|graphics|hdr|vrr|tdr|nvlddmkm|amdkmdag|dxgi|directx)/i.test(combined)) {
    return '디스플레이/그래픽';
  }
  if (/(?:정품\s*인증|정품인증|라이선스|activation|license|slmgr|kms|mak|0xc004)/i.test(combined)) {
    return '정품인증';
  }
  if (/(?:스토어|앱|store|appx|msix|winget|xbox|uwp|webview2|0x80073|0x803f)/i.test(combined)) {
    return '스토어/앱';
  }
  if (/(?:보안|백신|방화벽|디펜더|랜섬웨어|bitlocker|defender|security|firewall|smartscreen|tpm|hvci|vbs|antivirus)/i.test(combined)) {
    return '보안/백신';
  }
  if (/(?:네트워크|인터넷|와이파이|이더넷|프록시|network|wifi|wi-fi|ethernet|dns|dhcp|vpn|winsock|tcp|smb|0x80072e|0x80072f)/i.test(combined)) {
    return '네트워크';
  }
  if (/(?:업데이트|패치|windows update|wuauserv|bits|wsus|0x8024|0x800f0)/i.test(combined)) {
    return '업데이트';
  }
  if (/(?:계정|로그인|암호|pin|hello|credential|entra|azure\s*ad|account|sign-in|signin|logon|user\s*profile|sso)/i.test(combined)) {
    return '계정/로그인';
  }
  if (/(?:파일\s*시스템|저장소|디스크|볼륨|ntfs|refs|chkdsk|ssd|hdd|nvme|storage|file\s*system|onedrive|vss|partition|파티션)/i.test(combined)) {
    return '파일 시스템/저장소';
  }
  if (/(?:성능|느림|프리징|멈춤|지연|발열|메모리\s*누수|cpu|performance|freeze|freezing|hang|lag|latency|memory\s*leak|dpc|throttle)/i.test(combined)) {
    return '성능/프리징';
  }
  if (/(?:하드웨어|드라이버|장치\s*관리자|usb|bluetooth|블루투스|프린터|printer|spooler|driver|hardware|thunderbolt|keyboard|mouse|webcam|camera)/i.test(combined)) {
    return '하드웨어/드라이버';
  }
  if (/(?:시스템|블루스크린|bsod|커널|부팅|crash|stop\s*code|kernel|boot|bcd|whea|acpi|explorer|dwm|0x000000|0xc0000)/i.test(combined)) {
    return '시스템/블루스크린';
  }

  return CANONICAL_ISSUE_CATEGORY_IDS.includes(fallbackCategory) ? fallbackCategory : '시스템/블루스크린';
}

export function buildFallbackSearchKeywords(code: unknown, category: unknown, title: unknown): string[] {
  const cleanCode = String(code ?? '').trim();
  const cleanCategory = String(category ?? '').trim();
  const cleanTitle = String(title ?? '').trim();
  const keywords: string[] = [];

  if (cleanCode && cleanCode.toLowerCase() !== 'n/a') {
    keywords.push(cleanCode);
    keywords.push(cleanCode.toLowerCase());
  }
  if (cleanCategory) {
    keywords.push(cleanCategory);
  }
  if (cleanTitle) {
    keywords.push(cleanTitle.slice(0, 60));
    const tokens = normalizeComparisonText(cleanTitle).split(' ').filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
    keywords.push(...tokens.slice(0, 5));
  }
  keywords.push('Windows 11', 'Windows 10');

  return cleanStringArray(keywords, 12);
}

const DESTRUCTIVE_POWERSHELL_PATTERNS: readonly RegExp[] = [
  /\bformat-volume\b/i,
  /\bclear-disk\b/i,
  /\binitialize-disk\b/i,
  /\bremove-partition\b/i,
  /\bdiskpart\b[\s\S]{0,80}\bclean\b/i,
  /\bformat\s+[a-z]:/i,
  /\bvssadmin\s+delete\s+shadows[\s\S]{0,40}\/all\b/i,
  /\bbcdedit\s+\/delete\b/i,
  /\bbcdedit\s+\/deletevalue\b/i,
  /\bremove-item\b[^\n]*(?:c:\\windows\\system32|c:\\\*|c:\\$|\$env:systemdrive\\\*|\$env:systemroot\\system32\\config)\b/i,
  /\brm\s+-rf\s+(?:\/|c:\\|\$env:systemdrive)/i,
  /\brd\s+\/s\s+\/q\s+c:\\(?:\s|$|windows|users)/i,
  /\brmdir\s+\/s\s+\/q\s+c:\\(?:\s|$|windows|users)/i,
  /\bdel\s+\/(?:f|s|q)[\s\S]{0,20}c:\\windows\\system32/i,
  /\breg\s+delete\s+hklm\\(?:system|software|sam|security)\s*(?:\/f|$)/i,
  /\bcipher\s+\/w:c:/i,
  /\bmanage-bde\s+-off\b/i,
  /\bset-mppreference\b[^\n]*-disablerealtimemonitoring\s+\$true\b/i,
  /\bnet\s+user\s+\S+\s+\S+\s+\/add\b/i
];

export function hasDestructivePowerShellCommand(script: unknown): boolean {
  if (typeof script !== 'string') return false;
  const trimmed = script.trim();
  if (!trimmed) return false;
  return DESTRUCTIVE_POWERSHELL_PATTERNS.some((pattern) => pattern.test(trimmed));
}

export function selectAvoidCodesForPrompt(params: {
  allIssues: IssueLike[];
  targetCategory: string;
  rejectedCodes?: Iterable<string>;
  maxTotal?: number;
}): { codes: string[]; totalUniqueCount: number } {
  const maxTotal = Math.max(10, Math.min(400, params.maxTotal ?? 180));
  const allUnique = new Set<string>();
  const targetCatCodes: string[] = [];
  const otherCodes: string[] = [];
  const rejectedList: string[] = [];

  if (params.rejectedCodes) {
    for (const rc of params.rejectedCodes) {
      const clean = String(rc ?? '').trim();
      if (clean && clean.toLowerCase() !== 'n/a') {
        rejectedList.push(clean);
        allUnique.add(clean.toUpperCase());
      }
    }
  }

  const list = Array.isArray(params.allIssues) ? params.allIssues : [];
  for (let idx = list.length - 1; idx >= 0; idx--) {
    const issue = list[idx];
    const code = String(issue?.code ?? '').trim();
    if (!code || code.toLowerCase() === 'n/a' || code === '알 수 없음') continue;
    allUnique.add(code.toUpperCase());
    if (issue?.category === params.targetCategory) {
      targetCatCodes.push(code);
    } else {
      otherCodes.push(code);
    }
  }

  const selected: string[] = [];
  const seen = new Set<string>();
  const pushUnique = (value: string) => {
    const key = value.toUpperCase();
    if (seen.has(key) || selected.length >= maxTotal) return;
    seen.add(key);
    selected.push(value);
  };

  for (const c of rejectedList) pushUnique(c);
  for (const c of targetCatCodes) pushUnique(c);
  for (const c of otherCodes) pushUnique(c);

  return {
    codes: selected,
    totalUniqueCount: allUnique.size
  };
}

export function buildStandardIssueGenerationPrompt(params: {
  requestedCount: number;
  targetCategory: string;
  allowedCategories?: readonly string[];
  isStrictCategory?: boolean;
  focusArea?: string;
  subTopicHint?: string;
  targetWindowsVersions?: string[];
  avoidCodes?: string[];
  avoidCodesTotalCount?: number;
  avoidTitles?: string[];
  attemptLabel?: string;
}): string {
  const count = Math.max(1, Math.min(20, Math.round(params.requestedCount || 1)));
  const allowed =
    params.allowedCategories && params.allowedCategories.length > 0
      ? params.allowedCategories
      : CANONICAL_ISSUE_CATEGORY_IDS;
  const osList =
    params.targetWindowsVersions && params.targetWindowsVersions.length > 0
      ? params.targetWindowsVersions
      : ['Windows 11', 'Windows 10'];
  const avoidCodes = Array.isArray(params.avoidCodes) ? params.avoidCodes.slice(0, 200) : [];
  const avoidTitles = Array.isArray(params.avoidTitles) ? params.avoidTitles.slice(0, 30) : [];
  const totalAvoid = params.avoidCodesTotalCount ?? avoidCodes.length;

  const lines: string[] = [
    `Generate EXACTLY ${count} real, verified Windows troubleshooting guides (${params.attemptLabel || 'Standard'}).`,
    `Target OS Versions: ${osList.join(', ')}.`,
    params.isStrictCategory
      ? `Target Category (STRICT - every item MUST use this category): "${params.targetCategory}".`
      : `Primary Target Category: "${params.targetCategory}". Allowed categories ONLY: ${allowed.join(', ')}.`,
  ];

  if (params.focusArea) {
    lines.push(`Focus Area: ${params.focusArea}`);
  }
  if (params.subTopicHint) {
    lines.push(`Priority Sub-topics to cover: ${params.subTopicHint}`);
  }
  if (avoidCodes.length > 0) {
    lines.push(
      `Avoid repeating existing error codes with the SAME root cause (${totalAvoid} total tracked; sample shown): ${avoidCodes.join(', ')}.`
    );
    lines.push(
      'NOTE: Reusing an error code is ALLOWED ONLY when the root cause, subsystem, or resolution is genuinely distinct.'
    );
  }
  if (avoidTitles.length > 0) {
    lines.push(`Do NOT duplicate these existing titles: ${avoidTitles.join(' | ')}.`);
  }

  lines.push(
    '',
    'Quality & Safety Requirements:',
    '1. Real Microsoft/Windows error codes and realistic failure scenarios only (no placeholders, refusals, or invented codes).',
    '2. Include safe, non-destructive PowerShell commands ONLY. NEVER include Format-Volume, Clear-Disk, diskpart clean, bcdedit /delete, vssadmin delete shadows /all, or disabling Defender real-time protection.',
    '3. Provide clear Korean primary text (title, symptoms, manualSteps) plus English equivalents (title_en, symptoms_en, manualSteps_en).',
    '4. Include official Microsoft URLs only (learn.microsoft.com or support.microsoft.com) that directly match the error/subsystem.',
    '5. Return ONLY a raw JSON array (no markdown prose) matching this exact schema:',
    '[',
    '  {',
    '    "category": "Exact allowed Korean category name",',
    '    "code": "Exact Windows/Hex/Stop error code",',
    '    "title": "Korean concise issue title",',
    '    "title_en": "English concise issue title",',
    '    "symptoms": "Korean symptoms and root cause",',
    '    "symptoms_en": "English symptoms and root cause",',
    '    "script": "Safe non-destructive PowerShell repair script",',
    '    "manualSteps": ["Korean step 1", "Korean step 2"],',
    '    "manualSteps_en": ["English step 1", "English step 2"],',
    '    "searchKeywords": ["keyword1", "keyword2", "errorcode"],',
    '    "sourceUrls": ["https://learn.microsoft.com/en-us/..."],',
    '    "windowsVersions": ["Windows 11", "Windows 10"]',
    '  }',
    ']'
  );

  return lines.join('\n');
}
