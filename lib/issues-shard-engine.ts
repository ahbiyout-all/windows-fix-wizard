import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export const SHARD_SCHEMA_VERSION = 1;
export const DEFAULT_MAX_SHARD_COUNT = 1000;
export const DEFAULT_MAX_SHARD_BYTES = Math.floor(2.5 * 1024 * 1024); // 2.5 MB per shard part

export const ISSUES_MANIFEST_FILENAME = 'issues-manifest.json';
export const ISSUES_SEARCH_INDEX_FILENAME = 'issues-search-index.json';
export const ISSUES_SHARDS_DIRNAME = 'issues-shards';

export const CATEGORY_SLUG_MAP: Record<string, string> = {
  '시스템/블루스크린': 'system-bsod',
  '네트워크': 'network',
  '보안/백신': 'security-av',
  '업데이트': 'update',
  '스토어/앱': 'store-app',
  '하드웨어/드라이버': 'hardware-driver',
  '성능/프리징': 'performance',
  '정품인증': 'activation',
  '파일 시스템/저장소': 'storage-fs',
  '계정/로그인': 'account-login',
  '오디오/사운드': 'audio',
  '디스플레이/그래픽': 'display-graphics',
  '기타/미분류': 'etc'
};

export const OFFICIAL_CATEGORIES = Object.keys(CATEGORY_SLUG_MAP).filter((c) => c !== '기타/미분류');

export interface IssueShardPartMeta {
  file: string;
  count: number;
  bytes: number;
  hash: string;
}

export interface IssueShardEntry {
  category: string;
  slug: string;
  totalCount: number;
  totalBytes: number;
  parts: IssueShardPartMeta[];
}

export interface IssuesManifest {
  schemaVersion: number;
  generatedAt: string;
  totalCount: number;
  maxShardCount: number;
  maxShardBytes: number;
  datasetHash: string;
  mirrorBytes: number;
  searchIndexBytes: number;
  totalShardBytes: number;
  shardCount: number;
  largestShardBytes: number;
  largestShardSlug: string;
  exceedsThreshold: boolean;
  counts: Record<string, number>;
  categories: string[];
  sourceBreakdown: {
    total: number;
    githubCollected: number;
    coreSeed: number;
    localEngine: number;
  };
  harvestStats: {
    todayCount: number;
    rolling24hCount: number;
    latestAt: string;
    firstAt: string;
    dailyHistory: Array<{ date: string; count: number }>;
  };
  shards: IssueShardEntry[];
}

export interface IssueSearchIndexItem {
  id: string;
  code: string;
  title: string;
  title_en?: string;
  category: string;
  slug: string;
  part: number;
  windowsVersions: string[];
  searchKeywords: string[];
  symptomsPreview: string;
  updatedAt?: string;
  createdAt?: string;
  hasBrokenLinks?: boolean;
}

export interface IssuesSearchIndex {
  schemaVersion: number;
  datasetHash: string;
  generatedAt: string;
  totalCount: number;
  items: IssueSearchIndexItem[];
}

export function getCategorySlug(category?: string): string {
  const trimmed = String(category || '').trim();
  if (!trimmed) return 'etc';
  if (CATEGORY_SLUG_MAP[trimmed]) return CATEGORY_SLUG_MAP[trimmed];
  const slugified = trimmed
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slugified && /^[a-z0-9-]+$/.test(slugified) ? slugified : 'etc';
}

export function isValidShardSlug(raw: string): boolean {
  if (typeof raw !== 'string') return false;
  const s = raw.trim();
  return s.length >= 1 && s.length <= 64 && /^[a-z0-9-]+$/.test(s);
}

export function isValidShardFilename(raw: string): boolean {
  if (typeof raw !== 'string') return false;
  const f = raw.trim();
  return f.length >= 6 && f.length <= 80 && /^[a-z0-9-]+(?:-p\d+)?\.json$/.test(f);
}

function sha256Short(content: string): string {
  return crypto.createHash('sha256').update(content, 'utf8').digest('hex').slice(0, 12);
}

function writeFileAtomic(filePath: string, content: string): void {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const tmpPath = `${filePath}.tmp.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 6)}`;
  fs.writeFileSync(tmpPath, content, 'utf8');
  fs.renameSync(tmpPath, filePath);
}

function formatKstIsoNow(): string {
  return new Date(Date.now() + 9 * 3600000).toISOString().replace('Z', '+09:00');
}

function formatKstDate(raw: any): string {
  if (!raw) return '';
  const d = new Date(raw);
  if (!isNaN(d.getTime())) {
    return new Date(d.getTime() + 9 * 3600000).toISOString().slice(0, 10);
  }
  return typeof raw === 'string' ? raw.slice(0, 10) : '';
}

function formatKstDateTime(ms: number): string {
  if (!ms || ms <= 0) return '';
  const kst = new Date(ms + 9 * 3600000).toISOString();
  return `${kst.slice(0, 10)} ${kst.slice(11, 16)}`;
}

export function computeIssuesDatasetStats(list: any[]): {
  counts: Record<string, number>;
  categories: string[];
  sourceBreakdown: IssuesManifest['sourceBreakdown'];
  harvestStats: IssuesManifest['harvestStats'];
} {
  const counts: Record<string, number> = { '전체': list.length };
  for (const c of OFFICIAL_CATEGORIES) {
    counts[c] = 0;
  }
  let githubCollected = 0;
  let coreSeed = 0;
  let localEngine = 0;
  let uncategorized = 0;

  const nowMs = Date.now();
  const todayKst = formatKstDate(nowMs);
  const dailyMap: Record<string, number> = {};
  let latestMs = 0;
  let firstMs = Infinity;
  let rolling24hCount = 0;

  for (const item of list) {
    const cat = String(item?.category || '').trim();
    if (cat) {
      counts[cat] = (counts[cat] || 0) + 1;
    } else {
      uncategorized++;
    }

    const id = String(item?.id || '');
    const src = String(item?.source || '');
    if (id.startsWith('gh-') || id.startsWith('ai-cron-') || /github|autonomous|watchdog/i.test(src)) {
      githubCollected++;
    } else if (id.startsWith('ai-') || /ai|engine/i.test(src)) {
      localEngine++;
    } else {
      coreSeed++;
    }

    const rawTime = item?.createdAt || item?.updatedAt;
    if (rawTime) {
      const t = new Date(rawTime).getTime();
      if (!isNaN(t) && t > 0) {
        if (t > latestMs) latestMs = t;
        if (t < firstMs) firstMs = t;
        if (nowMs - t <= 24 * 3600000 && t <= nowMs + 60000) rolling24hCount++;
        const dk = formatKstDate(t);
        if (dk) dailyMap[dk] = (dailyMap[dk] || 0) + 1;
      }
    }
  }

  if (uncategorized > 0) counts['기타/미분류'] = uncategorized;
  const activeCategories = [
    '전체',
    ...Object.keys(counts).filter((c) => c !== '전체' && (counts[c] > 0 || OFFICIAL_CATEGORIES.includes(c)))
  ];
  const dailyHistory = Object.entries(dailyMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-14)
    .map(([date, count]) => ({ date, count }));

  return {
    counts,
    categories: activeCategories,
    sourceBreakdown: {
      total: list.length,
      githubCollected,
      coreSeed,
      localEngine
    },
    harvestStats: {
      todayCount: dailyMap[todayKst] || 0,
      rolling24hCount,
      latestAt: latestMs > 0 ? formatKstDateTime(latestMs) : '',
      firstAt: firstMs < Infinity ? formatKstDateTime(firstMs) : '',
      dailyHistory
    }
  };
}

export function buildIssuesShardsInMemory(
  issues: any[],
  options: { maxShardCount?: number; maxShardBytes?: number; mirrorBytes?: number; generatedAt?: string } = {}
): {
  manifest: IssuesManifest;
  searchIndex: IssuesSearchIndex;
  shardFiles: Map<string, string>;
} {
  const safeIssues = Array.isArray(issues) ? issues.filter((i) => i && typeof i === 'object') : [];
  const maxShardCount = Math.max(100, options.maxShardCount || DEFAULT_MAX_SHARD_COUNT);
  const maxShardBytes = Math.max(128 * 1024, options.maxShardBytes || DEFAULT_MAX_SHARD_BYTES);
  const generatedAt = options.generatedAt || formatKstIsoNow();

  const grouped = new Map<string, { category: string; items: any[] }>();
  for (const item of safeIssues) {
    const rawCat = String(item.category || '').trim() || '기타/미분류';
    const slug = getCategorySlug(rawCat);
    if (!grouped.has(slug)) {
      grouped.set(slug, { category: slug === 'etc' && !CATEGORY_SLUG_MAP[rawCat] ? '기타/미분류' : rawCat, items: [] });
    }
    grouped.get(slug)!.items.push(item);
  }

  const shardFiles = new Map<string, string>();
  const shards: IssueShardEntry[] = [];
  const indexItems: IssueSearchIndexItem[] = [];
  let totalShardBytes = 0;
  let largestShardBytes = 0;
  let largestShardSlug = '';
  let exceedsThreshold = false;

  const sortedGroups = Array.from(grouped.entries()).sort((a, b) => b[1].items.length - a[1].items.length);

  for (const [slug, group] of sortedGroups) {
    const chunks: any[][] = [];
    let currentChunk: any[] = [];
    let currentBytes = 2; // []

    for (const item of group.items) {
      const itemJson = JSON.stringify(item);
      const itemBytes = Buffer.byteLength(itemJson, 'utf8') + (currentChunk.length > 0 ? 1 : 0);
      if (
        currentChunk.length > 0 &&
        (currentChunk.length >= maxShardCount || currentBytes + itemBytes > maxShardBytes)
      ) {
        chunks.push(currentChunk);
        currentChunk = [];
        currentBytes = 2;
      }
      currentChunk.push(item);
      currentBytes += itemBytes;
    }
    if (currentChunk.length > 0) chunks.push(currentChunk);

    const parts: IssueShardPartMeta[] = [];
    let groupBytes = 0;

    for (let partIdx = 0; partIdx < chunks.length; partIdx++) {
      const chunk = chunks[partIdx];
      const file = partIdx === 0 ? `${slug}.json` : `${slug}-p${partIdx + 1}.json`;
      const jsonText = JSON.stringify(chunk);
      const bytes = Buffer.byteLength(jsonText, 'utf8');
      const hash = sha256Short(jsonText);

      shardFiles.set(file, jsonText);
      parts.push({ file, count: chunk.length, bytes, hash });
      groupBytes += bytes;
      totalShardBytes += bytes;
      if (bytes > largestShardBytes) {
        largestShardBytes = bytes;
        largestShardSlug = file;
      }
      if (chunk.length > maxShardCount || bytes > maxShardBytes) {
        exceedsThreshold = true;
      }

      for (const item of chunk) {
        const symptomsRaw = typeof item.symptoms === 'string' ? item.symptoms.trim() : '';
        const symptomsPreview = symptomsRaw.length > 90 ? `${symptomsRaw.slice(0, 90)}...` : symptomsRaw;
        const entry: IssueSearchIndexItem = {
          id: String(item.id || ''),
          code: String(item.code || ''),
          title: String(item.title || ''),
          category: String(item.category || '기타/미분류'),
          slug,
          part: partIdx,
          windowsVersions: Array.isArray(item.windowsVersions) ? item.windowsVersions : [],
          searchKeywords: Array.isArray(item.searchKeywords) ? item.searchKeywords.slice(0, 10) : [],
          symptomsPreview
        };
        if (typeof item.title_en === 'string' && item.title_en.trim()) entry.title_en = item.title_en;
        if (typeof item.updatedAt === 'string' && item.updatedAt) entry.updatedAt = item.updatedAt;
        if (typeof item.createdAt === 'string' && item.createdAt) entry.createdAt = item.createdAt;
        if (item.hasBrokenLinks === true) entry.hasBrokenLinks = true;
        indexItems.push(entry);
      }
    }

    shards.push({
      category: group.category,
      slug,
      totalCount: group.items.length,
      totalBytes: groupBytes,
      parts
    });
  }

  const hashSeed = shards
    .flatMap((s) => s.parts.map((p) => `${p.file}:${p.hash}`))
    .sort()
    .join('|');
  const datasetHash = sha256Short(hashSeed);

  const searchIndex: IssuesSearchIndex = {
    schemaVersion: SHARD_SCHEMA_VERSION,
    datasetHash,
    generatedAt,
    totalCount: safeIssues.length,
    items: indexItems
  };
  const searchIndexBytes = Buffer.byteLength(JSON.stringify(searchIndex), 'utf8');
  const mirrorBytes =
    typeof options.mirrorBytes === 'number' && options.mirrorBytes > 0
      ? options.mirrorBytes
      : Buffer.byteLength(JSON.stringify(safeIssues, null, 2), 'utf8');

  const stats = computeIssuesDatasetStats(safeIssues);

  const manifest: IssuesManifest = {
    schemaVersion: SHARD_SCHEMA_VERSION,
    generatedAt,
    totalCount: safeIssues.length,
    maxShardCount,
    maxShardBytes,
    datasetHash,
    mirrorBytes,
    searchIndexBytes,
    totalShardBytes,
    shardCount: shards.reduce((acc, s) => acc + s.parts.length, 0),
    largestShardBytes,
    largestShardSlug,
    exceedsThreshold,
    counts: stats.counts,
    categories: stats.categories,
    sourceBreakdown: stats.sourceBreakdown,
    harvestStats: stats.harvestStats,
    shards
  };

  return { manifest, searchIndex, shardFiles };
}

export function writeIssuesShardsAtomic(
  dataDir: string,
  issues: any[],
  options: { maxShardCount?: number; maxShardBytes?: number; forceRewrite?: boolean } = {}
): {
  manifest: IssuesManifest;
  searchIndex: IssuesSearchIndex;
  changedFiles: string[];
  removedFiles: string[];
  writtenCount: number;
  skippedCount: number;
} {
  const mirrorPath = path.join(dataDir, 'issues.json');
  let mirrorBytes = 0;
  try {
    if (fs.existsSync(mirrorPath)) mirrorBytes = fs.statSync(mirrorPath).size;
  } catch {}

  const shardsDir = path.join(dataDir, ISSUES_SHARDS_DIRNAME);
  if (!fs.existsSync(shardsDir)) fs.mkdirSync(shardsDir, { recursive: true });

  const { manifest, searchIndex, shardFiles } = buildIssuesShardsInMemory(issues, {
    ...options,
    mirrorBytes
  });

  const changedFiles: string[] = [];
  const removedFiles: string[] = [];
  let writtenCount = 0;
  let skippedCount = 0;

  for (const [filename, content] of shardFiles.entries()) {
    const targetPath = path.join(shardsDir, filename);
    let unchanged = false;
    if (!options.forceRewrite && fs.existsSync(targetPath)) {
      try {
        const existing = fs.readFileSync(targetPath, 'utf8');
        if (existing === content) unchanged = true;
      } catch {}
    }
    if (unchanged) {
      skippedCount++;
    } else {
      writeFileAtomic(targetPath, content);
      changedFiles.push(`${ISSUES_SHARDS_DIRNAME}/${filename}`);
      writtenCount++;
    }
  }

  // Remove obsolete shard files no longer present in the manifest
  try {
    for (const existingName of fs.readdirSync(shardsDir)) {
      if (existingName.endsWith('.json') && !shardFiles.has(existingName)) {
        try {
          fs.unlinkSync(path.join(shardsDir, existingName));
          removedFiles.push(`${ISSUES_SHARDS_DIRNAME}/${existingName}`);
        } catch {}
      }
    }
  } catch {}

  // Write search index only if datasetHash changed or file missing/forced
  const searchIndexPath = path.join(dataDir, ISSUES_SEARCH_INDEX_FILENAME);
  const manifestPath = path.join(dataDir, ISSUES_MANIFEST_FILENAME);

  let prevHash = '';
  try {
    if (fs.existsSync(manifestPath)) {
      const prevManifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      prevHash = String(prevManifest?.datasetHash || '');
    }
  } catch {}

  const searchIndexChanged =
    options.forceRewrite || !fs.existsSync(searchIndexPath) || prevHash !== manifest.datasetHash;
  if (searchIndexChanged) {
    writeFileAtomic(searchIndexPath, JSON.stringify(searchIndex));
    changedFiles.push(ISSUES_SEARCH_INDEX_FILENAME);
  }

  const manifestChanged =
    options.forceRewrite ||
    !fs.existsSync(manifestPath) ||
    prevHash !== manifest.datasetHash ||
    changedFiles.length > 0 ||
    removedFiles.length > 0;
  if (manifestChanged) {
    writeFileAtomic(manifestPath, JSON.stringify(manifest, null, 2));
    changedFiles.push(ISSUES_MANIFEST_FILENAME);
  }

  return {
    manifest,
    searchIndex,
    changedFiles,
    removedFiles,
    writtenCount,
    skippedCount
  };
}

export function readIssuesManifest(dataDir: string): IssuesManifest | null {
  const manifestPath = path.join(dataDir, ISSUES_MANIFEST_FILENAME);
  if (!fs.existsSync(manifestPath)) return null;
  try {
    const parsed = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    if (parsed && parsed.schemaVersion === SHARD_SCHEMA_VERSION && Array.isArray(parsed.shards)) {
      return parsed as IssuesManifest;
    }
  } catch {}
  return null;
}

export function readIssuesSearchIndex(dataDir: string): IssuesSearchIndex | null {
  const indexPath = path.join(dataDir, ISSUES_SEARCH_INDEX_FILENAME);
  if (!fs.existsSync(indexPath)) return null;
  try {
    const parsed = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
    if (parsed && Array.isArray(parsed.items)) {
      return parsed as IssuesSearchIndex;
    }
  } catch {}
  return null;
}

export function readIssuesShardBySlug(
  dataDir: string,
  rawSlug: string
): { category: string; slug: string; parts: IssueShardPartMeta[]; issues: any[] } | null {
  if (!isValidShardSlug(rawSlug)) return null;
  const manifest = readIssuesManifest(dataDir);
  if (!manifest) return null;
  const entry = manifest.shards.find((s) => s.slug === rawSlug);
  if (!entry) return null;

  const shardsDir = path.join(dataDir, ISSUES_SHARDS_DIRNAME);
  const combined: any[] = [];
  for (const part of entry.parts) {
    if (!isValidShardFilename(part.file)) return null;
    const partPath = path.join(shardsDir, part.file);
    if (!fs.existsSync(partPath)) return null;
    const arr = JSON.parse(fs.readFileSync(partPath, 'utf8'));
    if (!Array.isArray(arr)) return null;
    combined.push(...arr);
  }
  return {
    category: entry.category,
    slug: entry.slug,
    parts: entry.parts,
    issues: combined
  };
}

export function readAllIssuesFromShards(dataDir: string): any[] | null {
  const manifest = readIssuesManifest(dataDir);
  if (!manifest) return null;
  const shardsDir = path.join(dataDir, ISSUES_SHARDS_DIRNAME);
  const all: any[] = [];
  for (const entry of manifest.shards) {
    for (const part of entry.parts) {
      if (!isValidShardFilename(part.file)) return null;
      const partPath = path.join(shardsDir, part.file);
      if (!fs.existsSync(partPath)) return null;
      const arr = JSON.parse(fs.readFileSync(partPath, 'utf8'));
      if (!Array.isArray(arr)) return null;
      all.push(...arr);
    }
  }
  return all;
}

export function ensureIssuesShardsUpToDate(
  dataDir: string,
  issuesInput?: any[]
): { rebuilt: boolean; manifest: IssuesManifest | null; changedFiles: string[] } {
  const mirrorPath = path.join(dataDir, 'issues.json');
  const manifestPath = path.join(dataDir, ISSUES_MANIFEST_FILENAME);
  const indexPath = path.join(dataDir, ISSUES_SEARCH_INDEX_FILENAME);
  const shardsDir = path.join(dataDir, ISSUES_SHARDS_DIRNAME);

  const existingManifest = readIssuesManifest(dataDir);
  let issues = Array.isArray(issuesInput) ? issuesInput : null;

  let mirrorNewer = false;
  if (fs.existsSync(mirrorPath) && fs.existsSync(manifestPath)) {
    try {
      const mTime = fs.statSync(manifestPath).mtimeMs;
      const rTime = fs.statSync(mirrorPath).mtimeMs;
      if (rTime > mTime + 500) mirrorNewer = true;
    } catch {}
  }

  const allPartsExist =
    existingManifest !== null &&
    fs.existsSync(indexPath) &&
    existingManifest.shards.every((s) =>
      s.parts.every((p) => isValidShardFilename(p.file) && fs.existsSync(path.join(shardsDir, p.file)))
    );

  const countMatches =
    existingManifest !== null && (issues === null || existingManifest.totalCount === issues.length);

  if (existingManifest && allPartsExist && countMatches && !mirrorNewer) {
    return { rebuilt: false, manifest: existingManifest, changedFiles: [] };
  }

  if (!issues) {
    if (!fs.existsSync(mirrorPath)) return { rebuilt: false, manifest: null, changedFiles: [] };
    const parsed = JSON.parse(fs.readFileSync(mirrorPath, 'utf8'));
    issues = Array.isArray(parsed) ? parsed : [];
  }

  const res = writeIssuesShardsAtomic(dataDir, issues, { forceRewrite: !allPartsExist });
  return { rebuilt: true, manifest: res.manifest, changedFiles: res.changedFiles };
}

export function formatKnownIssuesTsModule(issuesList: any[], chunkSize = 200): string {
  const safeList = Array.isArray(issuesList) ? issuesList : [];
  if (safeList.length <= chunkSize) {
    return `import { KnownIssue } from "../types";\n\nexport const KNOWN_ISSUES: KnownIssue[] = ${JSON.stringify(safeList, null, 2)};\n`;
  }
  const chunks: string[] = [];
  const names: string[] = [];
  for (let i = 0; i < safeList.length; i += chunkSize) {
    const varName = `KNOWN_ISSUES_CHUNK_${names.length}`;
    names.push(varName);
    chunks.push(`const ${varName}: KnownIssue[] = ${JSON.stringify(safeList.slice(i, i + chunkSize), null, 2)};`);
  }
  return `import { KnownIssue } from "../types";\n\n${chunks.join('\n\n')}\n\nexport const KNOWN_ISSUES: KnownIssue[] = ([] as KnownIssue[]).concat(\n  ${names.join(',\n  ')}\n);\n`;
}

