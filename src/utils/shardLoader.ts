import type { KnownIssue } from '../types';
import { idbGet, idbSet } from './idbStorage';

export interface ClientShardPartMeta {
  file: string;
  count: number;
  bytes: number;
  hash: string;
}

export interface ClientShardEntry {
  category: string;
  slug: string;
  totalCount: number;
  totalBytes: number;
  parts: ClientShardPartMeta[];
}

export interface ClientIssuesManifest {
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
  sourceBreakdown?: {
    total: number;
    githubCollected: number;
    coreSeed: number;
    localEngine: number;
  };
  harvestStats?: {
    todayCount: number;
    rolling24hCount: number;
    latestAt: string;
    firstAt: string;
    dailyHistory: Array<{ date: string; count: number }>;
  };
  shards: ClientShardEntry[];
}

export interface ClientSearchIndexItem {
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

export interface ClientSearchIndex {
  schemaVersion: number;
  datasetHash: string;
  generatedAt: string;
  totalCount: number;
  items: ClientSearchIndexItem[];
}

const IDB_MANIFEST_KEY = 'winfix_shard_manifest';
const IDB_INDEX_KEY = 'winfix_shard_search_index';
const IDB_SHARD_PREFIX = 'winfix_shard_data:';

const memoryShardCache = new Map<string, { hash: string; issues: KnownIssue[] }>();
let memoryManifest: ClientIssuesManifest | null = null;
let memorySearchIndex: ClientSearchIndex | null = null;

const CATEGORY_TO_SLUG_CLIENT: Record<string, string> = {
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

export function getClientCategorySlug(category?: string): string {
  const trimmed = String(category || '').trim();
  if (!trimmed) return 'etc';
  if (CATEGORY_TO_SLUG_CLIENT[trimmed]) return CATEGORY_TO_SLUG_CLIENT[trimmed];
  const slugified = trimmed
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slugified && /^[a-z0-9-]+$/.test(slugified) ? slugified : 'etc';
}

export function clearClientShardMemoryCache(): void {
  memoryShardCache.clear();
  memoryManifest = null;
  memorySearchIndex = null;
}

export async function fetchShardManifest(options: {
  isStaticPages: boolean;
  repo?: string;
  branch?: string;
}): Promise<ClientIssuesManifest | null> {
  const urls: string[] = [];
  if (options.isStaticPages) {
    urls.push(`./data/issues-manifest.json?t=${Date.now()}`);
    if (options.repo && options.branch) {
      urls.push(
        `https://raw.githubusercontent.com/${options.repo}/${encodeURIComponent(options.branch)}/data/issues-manifest.json?t=${Date.now()}`
      );
    }
  } else {
    urls.push('/api/issues/manifest');
    urls.push(`./data/issues-manifest.json?t=${Date.now()}`);
  }

  for (const url of urls) {
    try {
      const resp = await fetch(url, { cache: 'no-cache' });
      if (!resp.ok) continue;
      const parsed = await resp.json();
      const manifest = (parsed?.manifest || parsed) as ClientIssuesManifest;
      if (manifest && Array.isArray(manifest.shards) && typeof manifest.datasetHash === 'string') {
        memoryManifest = manifest;
        idbSet(IDB_MANIFEST_KEY, manifest).catch(() => {});
        return manifest;
      }
    } catch {}
  }

  const cached = memoryManifest || (await idbGet<ClientIssuesManifest>(IDB_MANIFEST_KEY));
  if (cached && Array.isArray(cached.shards)) {
    memoryManifest = cached;
    return cached;
  }
  return null;
}

export async function fetchShardSearchIndex(options: {
  manifest: ClientIssuesManifest;
  isStaticPages: boolean;
  repo?: string;
  branch?: string;
}): Promise<ClientSearchIndex | null> {
  const { manifest } = options;
  if (memorySearchIndex && memorySearchIndex.datasetHash === manifest.datasetHash) {
    return memorySearchIndex;
  }
  const idbCached = await idbGet<ClientSearchIndex>(IDB_INDEX_KEY);
  if (idbCached && idbCached.datasetHash === manifest.datasetHash && Array.isArray(idbCached.items)) {
    memorySearchIndex = idbCached;
    return idbCached;
  }

  const urls: string[] = [];
  if (options.isStaticPages) {
    urls.push(`./data/issues-search-index.json?v=${encodeURIComponent(manifest.datasetHash)}`);
    if (options.repo && options.branch) {
      urls.push(
        `https://raw.githubusercontent.com/${options.repo}/${encodeURIComponent(options.branch)}/data/issues-search-index.json?v=${encodeURIComponent(manifest.datasetHash)}`
      );
    }
  } else {
    urls.push(`/api/issues/search-index?v=${encodeURIComponent(manifest.datasetHash)}`);
    urls.push(`./data/issues-search-index.json?v=${encodeURIComponent(manifest.datasetHash)}`);
  }

  for (const url of urls) {
    try {
      const resp = await fetch(url, { cache: 'no-cache' });
      if (!resp.ok) continue;
      const parsed = (await resp.json()) as ClientSearchIndex;
      if (parsed && Array.isArray(parsed.items)) {
        memorySearchIndex = parsed;
        idbSet(IDB_INDEX_KEY, parsed).catch(() => {});
        return parsed;
      }
    } catch {}
  }

  return idbCached || null;
}

export async function fetchCategoryShardIssues(options: {
  slug: string;
  manifest: ClientIssuesManifest;
  isStaticPages: boolean;
  repo?: string;
  branch?: string;
}): Promise<KnownIssue[]> {
  const { slug, manifest } = options;
  const entry = manifest.shards.find((s) => s.slug === slug);
  if (!entry) return [];

  const combinedHash = entry.parts.map((p) => p.hash).join(':');
  const memHit = memoryShardCache.get(slug);
  if (memHit && memHit.hash === combinedHash) {
    return memHit.issues;
  }

  const idbKey = `${IDB_SHARD_PREFIX}${slug}`;
  const idbHit = await idbGet<{ hash: string; issues: KnownIssue[] }>(idbKey);
  if (idbHit && idbHit.hash === combinedHash && Array.isArray(idbHit.issues)) {
    memoryShardCache.set(slug, idbHit);
    return idbHit.issues;
  }

  // Server mode: single validated API call per category slug
  if (!options.isStaticPages) {
    try {
      const resp = await fetch(`/api/issues/shards/${encodeURIComponent(slug)}?v=${encodeURIComponent(combinedHash)}`);
      if (resp.ok) {
        const data = await resp.json();
        if (data?.success && Array.isArray(data.issues)) {
          const payload = { hash: combinedHash, issues: data.issues as KnownIssue[] };
          memoryShardCache.set(slug, payload);
          idbSet(idbKey, payload).catch(() => {});
          return payload.issues;
        }
      }
    } catch {}
  }

  // Static / GitHub Pages / fallback: fetch individual part JSON files
  const collected: KnownIssue[] = [];
  for (const part of entry.parts) {
    const candidates: string[] = [`./data/issues-shards/${part.file}?v=${encodeURIComponent(part.hash)}`];
    if (options.isStaticPages && options.repo && options.branch) {
      candidates.push(
        `https://raw.githubusercontent.com/${options.repo}/${encodeURIComponent(options.branch)}/data/issues-shards/${part.file}?v=${encodeURIComponent(part.hash)}`
      );
    }
    let partLoaded: KnownIssue[] | null = null;
    for (const url of candidates) {
      try {
        const resp = await fetch(url, { cache: 'no-cache' });
        if (!resp.ok) continue;
        const arr = await resp.json();
        if (Array.isArray(arr)) {
          partLoaded = arr as KnownIssue[];
          break;
        }
      } catch {}
    }
    if (!partLoaded) {
      throw new Error(`Failed to load shard part: ${part.file}`);
    }
    collected.push(...partLoaded);
  }

  const payload = { hash: combinedHash, issues: collected };
  memoryShardCache.set(slug, payload);
  idbSet(idbKey, payload).catch(() => {});
  return collected;
}

export async function loadShardsForSearch(options: {
  manifest: ClientIssuesManifest;
  searchIndex: ClientSearchIndex;
  category: string;
  version: string;
  query: string;
  isStaticPages: boolean;
  repo?: string;
  branch?: string;
}): Promise<KnownIssue[]> {
  const { manifest, searchIndex, category, version, query } = options;
  const q = query.trim().toLowerCase();
  const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
  const normVersion = version.trim().toLowerCase();

  let matchedMeta = searchIndex.items;
  if (category && category !== '전체') {
    const slug = getClientCategorySlug(category);
    matchedMeta = matchedMeta.filter((m) => m.category === category || m.slug === slug);
  }
  if (normVersion && normVersion !== '전체') {
    matchedMeta = matchedMeta.filter((m) =>
      Array.isArray(m.windowsVersions) &&
      m.windowsVersions.some((v) => {
        const norm = String(v || '').toLowerCase().trim();
        if (norm === normVersion) return true;
        if (normVersion === 'windows server') return norm.startsWith('windows server');
        return norm.startsWith(`${normVersion} `) || norm.startsWith(`${normVersion}/`);
      })
    );
  }
  if (q) {
    matchedMeta = matchedMeta.filter((m) => {
      const hay = [
        m.code,
        m.title,
        m.title_en,
        m.category,
        m.symptomsPreview,
        ...(Array.isArray(m.searchKeywords) ? m.searchKeywords : [])
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q) || tokens.every((t) => hay.includes(t));
    });
  }

  const neededSlugs = Array.from(new Set(matchedMeta.map((m) => m.slug)));
  const matchedIds = new Set(matchedMeta.map((m) => m.id));

  const shardArrays = await Promise.all(
    neededSlugs.map((slug) =>
      fetchCategoryShardIssues({
        slug,
        manifest,
        isStaticPages: options.isStaticPages,
        repo: options.repo,
        branch: options.branch
      })
    )
  );
  return shardArrays.flat().filter((issue) => matchedIds.has(String(issue.id || '')));
}

export async function safePersistIssuesCache(issues: KnownIssue[]): Promise<void> {
  await idbSet('winfix_merged_issues', issues);
  try {
    localStorage.setItem('winfix_db_issues_cache', JSON.stringify(issues.slice(0, 120)));
  } catch {}
}
