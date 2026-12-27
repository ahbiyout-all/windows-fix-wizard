import crypto from 'crypto';

export type AnalyticsEventAction =
  | 'pageview'
  | 'heartbeat'
  | 'dwell'
  | 'search'
  | 'issue_view'
  | 'script_copy';

export type AnalyticsRange = 'today' | '7d' | '14d' | '30d' | 'all';
export type AnalyticsGranularity = 'daily' | 'weekly';
export type ExcludedTrafficReason = '' | 'bot' | 'headless' | 'loopback' | 'preview' | 'opt_out';

export interface IssueCounterEntry {
  label: string;
  count: number;
}

export interface DailyAnalyticsBucket {
  date: string; // YYYY-MM-DD (KST)
  uniqueVisitors: number;
  uniqueVisitorHashes: string[];
  newVisitors: number;
  returningVisitors: number;
  pageViews: number;
  totalDwellMs: number;
  dwellSamples: number;
  funnel: {
    searches: number;
    issueViews: number;
    scriptCopies: number;
  };
  referrers: Record<string, number>;
  utmSources: Record<string, number>;
  utmCampaigns: Record<string, number>;
  browsers: Record<string, number>;
  oses: Record<string, number>;
  devices: Record<string, number>;
  languages: Record<string, number>;
  topQueries: Record<string, number>;
  topViewedIssues: Record<string, IssueCounterEntry>;
  topCopiedIssues: Record<string, IssueCounterEntry>;
  excludedCounts: {
    bot: number;
    headless: number;
    loopback: number;
    preview: number;
    optOut: number;
  };
  updatedAt: string;
}

export interface AnalyticsIncomingEvent {
  visitorId: string;
  action: AnalyticsEventAction;
  browser: string;
  os: string;
  deviceType: string;
  language: string;
  referrerHost?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  dwellMs?: number;
  isNewVisitor?: boolean;
  searchQuery?: string;
  issueId?: string;
  issueLabel?: string;
  excludedReason?: ExcludedTrafficReason;
}

const MAX_DAILY_RETENTION = 365;
const MAX_DAILY_HASHES = 2500;
const MAX_DWELL_DELTA_MS = 5 * 60 * 1000; // cap single flush at 5 min to avoid stale-tab distortion
const MAX_MAP_KEYS = 60;
const MAX_TOP_ISSUES = 50;

export const ALLOWED_ANALYTICS_ACTIONS = new Set<AnalyticsEventAction>([
  'pageview',
  'heartbeat',
  'dwell',
  'search',
  'issue_view',
  'script_copy'
]);

const HEADLESS_UA_REGEX = /(headlesschrome|phantomjs|playwright|puppeteer|selenium|webdriver|cypress|lighthouse|chrome-lighthouse)/i;
const BOT_UA_REGEX = /(bot|crawler|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegrambot|discordbot|slackbot|curl\/|wget\/|python-requests|python-urllib|go-http-client|java\/|libwww-perl|scrapy|sqlmap|nikto|nmap|masscan|zgrab|censys|shodan|dirbuster|w3af|uptime|pingdom|healthcheck|kube-probe|monitor|ahrefs|semrush|mj12bot|dotbot|yandexbot|baiduspider|duckduckbot|applebot|petalbot|bytespider|gptbot|claudebot)/i;
const PREVIEW_HOST_REGEX = /(^localhost$|^127\.0\.0\.1$|^\[::1\]$|^ais-dev-|\.local$)/i;

export function getKstDateKey(isoOrMs: string | number = Date.now()): string {
  const ms = typeof isoOrMs === 'number' ? isoOrMs : Date.parse(isoOrMs);
  const safeMs = Number.isFinite(ms) ? ms : Date.now();
  const kst = new Date(safeMs + 9 * 60 * 60 * 1000);
  return kst.toISOString().slice(0, 10);
}

export function getIsoWeekKey(dateKey: string): string {
  const parts = dateKey.split('-').map(Number);
  if (parts.length !== 3 || parts.some(n => !Number.isFinite(n))) return dateKey;
  const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function isLoopbackAddress(rawIp: string): boolean {
  const ip = String(rawIp || '').split(',')[0].trim().toLowerCase();
  return (
    ip === '127.0.0.1' ||
    ip === '::1' ||
    ip === '::ffff:127.0.0.1' ||
    ip.startsWith('127.') ||
    ip === 'localhost'
  );
}

export function maskIpAddress(rawIp: string): string {
  const cleaned = String(rawIp || '').split(',')[0].trim();
  if (!cleaned) return 'unknown';
  if (cleaned.endsWith('.x') || cleaned.endsWith('::x')) return cleaned;

  const withoutPrefix = cleaned.toLowerCase().startsWith('::ffff:')
    ? cleaned.slice(7)
    : cleaned;

  if (withoutPrefix.includes('.')) {
    const parts = withoutPrefix.split('.');
    if (parts.length === 4 && parts.every(p => /^\d{1,3}$/.test(p))) {
      return `${parts[0]}.${parts[1]}.${parts[2]}.x`;
    }
    return '0.0.0.x';
  }

  if (withoutPrefix.includes(':')) {
    if (withoutPrefix === '::1') return '::1';
    const parts = withoutPrefix.split(':').filter(Boolean);
    const prefix = parts.slice(0, 3).join(':') || '0';
    return `${prefix}::x`;
  }

  return 'masked';
}

export function detectExcludedTraffic(opts: {
  userAgent: string;
  ip: string;
  host?: string;
  referrer?: string;
  isDevPreview?: boolean;
}): { excluded: boolean; reason: ExcludedTrafficReason } {
  const ua = String(opts.userAgent || '');
  if (HEADLESS_UA_REGEX.test(ua)) {
    return { excluded: true, reason: 'headless' };
  }
  if (BOT_UA_REGEX.test(ua)) {
    return { excluded: true, reason: 'bot' };
  }
  if (opts.isDevPreview) {
    return { excluded: true, reason: 'preview' };
  }
  const host = String(opts.host || '').split(':')[0].trim().toLowerCase();
  if (host && PREVIEW_HOST_REGEX.test(host)) {
    return { excluded: true, reason: 'preview' };
  }
  if (isLoopbackAddress(opts.ip)) {
    return { excluded: true, reason: 'loopback' };
  }
  return { excluded: false, reason: '' };
}

function stripControlChars(input: string): string {
  return input.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim();
}

export function sanitizeReferrerHost(rawReferrer: unknown, ownHost?: string): string {
  if (typeof rawReferrer !== 'string') return 'direct';
  const trimmed = rawReferrer.trim();
  if (!trimmed) return 'direct';
  try {
    const parsed = new URL(trimmed.startsWith('http://') || trimmed.startsWith('https://') ? trimmed : `https://${trimmed}`);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '').slice(0, 80);
    if (!host || !/^[a-z0-9.-]+$/.test(host)) return 'direct';
    const cleanOwn = String(ownHost || '').split(':')[0].toLowerCase().replace(/^www\./, '');
    if (cleanOwn && host === cleanOwn) return 'internal';
    if (PREVIEW_HOST_REGEX.test(host)) return 'internal';
    return host;
  } catch {
    return 'direct';
  }
}

export function sanitizeUtmValue(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const cleaned = stripControlChars(raw)
    .replace(/[<>"'`]/g, '')
    .slice(0, 64);
  if (!cleaned || /^https?:\/\//i.test(cleaned)) return '';
  return cleaned.toLowerCase();
}

export function sanitizeSearchQueryForAnalytics(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  let text = stripControlChars(raw).slice(0, 120);
  if (!text) return '';
  // Redact sensitive patterns before persisting aggregate search keywords
  text = text
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[email]')
    .replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, '[ip]')
    .replace(/\b([0-9a-f]{1,4}:){3,7}[0-9a-f]{1,4}\b/gi, '[ip]')
    .replace(/\b(?:AIza[0-9A-Za-z\-_]{10,}|AQ\.[0-9A-Za-z\-_.]{10,}|gh[pousr]_[0-9A-Za-z]{10,}|sk-[0-9A-Za-z\-_]{10,})\b/g, '[key]')
    .replace(/\b\d{9,}\b/g, '[num]')
    .replace(/[<>"'`]/g, '')
    .trim()
    .slice(0, 80);
  return text;
}

export function sanitizeIssueLabel(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return stripControlChars(raw).replace(/[<>"'`]/g, '').slice(0, 96);
}

export function sanitizeLanguageTag(raw: unknown): string {
  const first = String(raw || '').split(',')[0].trim();
  const match = first.match(/^[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,4})?/);
  if (!match) return 'unknown';
  return match[0].toLowerCase().slice(0, 12);
}

export function hashVisitorForDay(visitorId: string, dateKey: string, salt: string): string {
  return crypto
    .createHash('sha256')
    .update(`${salt}:${dateKey}:${visitorId}`)
    .digest('hex')
    .slice(0, 12);
}

function createEmptyBucket(dateKey: string, nowIso: string): DailyAnalyticsBucket {
  return {
    date: dateKey,
    uniqueVisitors: 0,
    uniqueVisitorHashes: [],
    newVisitors: 0,
    returningVisitors: 0,
    pageViews: 0,
    totalDwellMs: 0,
    dwellSamples: 0,
    funnel: {
      searches: 0,
      issueViews: 0,
      scriptCopies: 0
    },
    referrers: {},
    utmSources: {},
    utmCampaigns: {},
    browsers: {},
    oses: {},
    devices: {},
    languages: {},
    topQueries: {},
    topViewedIssues: {},
    topCopiedIssues: {},
    excludedCounts: {
      bot: 0,
      headless: 0,
      loopback: 0,
      preview: 0,
      optOut: 0
    },
    updatedAt: nowIso
  };
}

function incrementCappedMap(map: Record<string, number>, rawKey: string, maxKeys = MAX_MAP_KEYS): void {
  const key = stripControlChars(rawKey || '').slice(0, 80);
  if (!key) return;
  if (map[key] !== undefined) {
    map[key] = (Number(map[key]) || 0) + 1;
    return;
  }
  const keys = Object.keys(map);
  if (keys.length >= maxKeys) {
    // Drop lowest count entry to keep bucket compact
    let minKey = keys[0];
    let minVal = Number(map[minKey]) || 0;
    for (let i = 1; i < keys.length; i++) {
      const k = keys[i];
      const v = Number(map[k]) || 0;
      if (v < minVal) {
        minKey = k;
        minVal = v;
      }
    }
    if (minVal <= 1) {
      delete map[minKey];
    } else {
      return;
    }
  }
  map[key] = 1;
}

function incrementIssueMap(
  map: Record<string, IssueCounterEntry>,
  issueIdRaw: string,
  labelRaw: string
): void {
  const issueId = stripControlChars(issueIdRaw || '').slice(0, 80);
  if (!issueId) return;
  const label = sanitizeIssueLabel(labelRaw) || issueId;
  if (map[issueId]) {
    map[issueId] = {
      label: map[issueId].label || label,
      count: (Number(map[issueId].count) || 0) + 1
    };
    return;
  }
  const keys = Object.keys(map);
  if (keys.length >= MAX_TOP_ISSUES) {
    let minKey = keys[0];
    let minVal = Number(map[minKey]?.count) || 0;
    for (let i = 1; i < keys.length; i++) {
      const k = keys[i];
      const v = Number(map[k]?.count) || 0;
      if (v < minVal) {
        minKey = k;
        minVal = v;
      }
    }
    if (minVal <= 1) {
      delete map[minKey];
    } else {
      return;
    }
  }
  map[issueId] = { label, count: 1 };
}

function normalizeBucket(raw: any): DailyAnalyticsBucket | null {
  if (!raw || typeof raw !== 'object' || typeof raw.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(raw.date)) {
    return null;
  }
  const base = createEmptyBucket(raw.date, typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString());
  return {
    ...base,
    uniqueVisitors: Math.max(0, Number(raw.uniqueVisitors) || 0),
    uniqueVisitorHashes: Array.isArray(raw.uniqueVisitorHashes)
      ? raw.uniqueVisitorHashes.filter((h: any) => typeof h === 'string' && h.length <= 24).slice(0, MAX_DAILY_HASHES)
      : [],
    newVisitors: Math.max(0, Number(raw.newVisitors) || 0),
    returningVisitors: Math.max(0, Number(raw.returningVisitors) || 0),
    pageViews: Math.max(0, Number(raw.pageViews) || 0),
    totalDwellMs: Math.max(0, Number(raw.totalDwellMs) || 0),
    dwellSamples: Math.max(0, Number(raw.dwellSamples) || 0),
    funnel: {
      searches: Math.max(0, Number(raw.funnel?.searches) || 0),
      issueViews: Math.max(0, Number(raw.funnel?.issueViews) || 0),
      scriptCopies: Math.max(0, Number(raw.funnel?.scriptCopies) || 0)
    },
    referrers: raw.referrers && typeof raw.referrers === 'object' ? { ...raw.referrers } : {},
    utmSources: raw.utmSources && typeof raw.utmSources === 'object' ? { ...raw.utmSources } : {},
    utmCampaigns: raw.utmCampaigns && typeof raw.utmCampaigns === 'object' ? { ...raw.utmCampaigns } : {},
    browsers: raw.browsers && typeof raw.browsers === 'object' ? { ...raw.browsers } : {},
    oses: raw.oses && typeof raw.oses === 'object' ? { ...raw.oses } : {},
    devices: raw.devices && typeof raw.devices === 'object' ? { ...raw.devices } : {},
    languages: raw.languages && typeof raw.languages === 'object' ? { ...raw.languages } : {},
    topQueries: raw.topQueries && typeof raw.topQueries === 'object' ? { ...raw.topQueries } : {},
    topViewedIssues: raw.topViewedIssues && typeof raw.topViewedIssues === 'object' ? { ...raw.topViewedIssues } : {},
    topCopiedIssues: raw.topCopiedIssues && typeof raw.topCopiedIssues === 'object' ? { ...raw.topCopiedIssues } : {},
    excludedCounts: {
      bot: Math.max(0, Number(raw.excludedCounts?.bot) || 0),
      headless: Math.max(0, Number(raw.excludedCounts?.headless) || 0),
      loopback: Math.max(0, Number(raw.excludedCounts?.loopback) || 0),
      preview: Math.max(0, Number(raw.excludedCounts?.preview) || 0),
      optOut: Math.max(0, Number(raw.excludedCounts?.optOut) || 0)
    }
  };
}

export function applyVisitorAnalyticsEvent(
  rawBuckets: any[],
  event: AnalyticsIncomingEvent,
  nowIso: string,
  salt: string
): DailyAnalyticsBucket[] {
  const buckets: DailyAnalyticsBucket[] = (Array.isArray(rawBuckets) ? rawBuckets : [])
    .map(normalizeBucket)
    .filter((b): b is DailyAnalyticsBucket => b !== null);

  const dateKey = getKstDateKey(nowIso);
  let bucket = buckets.find(b => b.date === dateKey);
  if (!bucket) {
    bucket = createEmptyBucket(dateKey, nowIso);
    buckets.push(bucket);
  }
  bucket.updatedAt = nowIso;

  // Excluded traffic only updates exclusion diagnostics, never analytics metrics
  if (event.excludedReason) {
    if (event.excludedReason === 'bot') bucket.excludedCounts.bot += 1;
    else if (event.excludedReason === 'headless') bucket.excludedCounts.headless += 1;
    else if (event.excludedReason === 'loopback') bucket.excludedCounts.loopback += 1;
    else if (event.excludedReason === 'preview') bucket.excludedCounts.preview += 1;
    else if (event.excludedReason === 'opt_out') bucket.excludedCounts.optOut += 1;

    return buckets
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-MAX_DAILY_RETENTION);
  }

  const dayHash = hashVisitorForDay(event.visitorId, dateKey, salt);
  const isFirstSeenToday = !bucket.uniqueVisitorHashes.includes(dayHash);
  if (isFirstSeenToday) {
    bucket.uniqueVisitors += 1;
    if (bucket.uniqueVisitorHashes.length < MAX_DAILY_HASHES) {
      bucket.uniqueVisitorHashes.push(dayHash);
    }
    if (event.isNewVisitor) {
      bucket.newVisitors += 1;
    } else {
      bucket.returningVisitors += 1;
    }
    // Count environment & acquisition once per unique daily visitor
    incrementCappedMap(bucket.browsers, event.browser || 'Other', 30);
    incrementCappedMap(bucket.oses, event.os || 'Other', 30);
    incrementCappedMap(bucket.devices, event.deviceType || 'desktop', 10);
    incrementCappedMap(bucket.languages, sanitizeLanguageTag(event.language), 30);

    const refHost = event.referrerHost && event.referrerHost !== 'internal' ? event.referrerHost : 'direct';
    incrementCappedMap(bucket.referrers, refHost, MAX_MAP_KEYS);

    if (event.utmSource) {
      incrementCappedMap(bucket.utmSources, event.utmSource, 40);
      const campaignKey = [
        event.utmSource,
        event.utmMedium || '-',
        event.utmCampaign || '-'
      ].join(' / ');
      incrementCappedMap(bucket.utmCampaigns, campaignKey, 40);
    }
  } else if (event.action === 'pageview' && event.referrerHost && event.referrerHost !== 'direct' && event.referrerHost !== 'internal') {
    // Capture external referrer if visitor later re-entered via another channel
    if (event.utmSource) {
      incrementCappedMap(bucket.utmSources, event.utmSource, 40);
    }
  }

  if (event.action === 'pageview') {
    bucket.pageViews += 1;
  } else if (event.action === 'search') {
    bucket.funnel.searches += 1;
    const cleanQ = sanitizeSearchQueryForAnalytics(event.searchQuery);
    if (cleanQ) incrementCappedMap(bucket.topQueries, cleanQ, 50);
  } else if (event.action === 'issue_view') {
    bucket.funnel.issueViews += 1;
    if (event.issueId) {
      incrementIssueMap(bucket.topViewedIssues, event.issueId, event.issueLabel || event.issueId);
    }
  } else if (event.action === 'script_copy') {
    bucket.funnel.scriptCopies += 1;
    if (event.issueId) {
      incrementIssueMap(bucket.topCopiedIssues, event.issueId, event.issueLabel || event.issueId);
    }
  }

  if (typeof event.dwellMs === 'number' && Number.isFinite(event.dwellMs) && event.dwellMs > 0) {
    const capped = Math.min(Math.round(event.dwellMs), MAX_DWELL_DELTA_MS);
    if (capped >= 1000) {
      bucket.totalDwellMs += capped;
      bucket.dwellSamples += 1;
    }
  }

  return buckets
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-MAX_DAILY_RETENTION);
}

export function sanitizeExistingVisitorLogs(rawLogs: any[]): { logs: any[]; changed: boolean } {
  let changed = false;
  const logs = (Array.isArray(rawLogs) ? rawLogs : []).map((item: any) => {
    if (!item || typeof item !== 'object') return item;
    const next = { ...item };
    const maskedIp = maskIpAddress(String(item.ip || ''));
    if (maskedIp !== item.ip) {
      next.ip = maskedIp;
      changed = true;
    }
    const exclusion = detectExcludedTraffic({
      userAgent: String(item.userAgent || ''),
      ip: String(item.ip || ''),
      isDevPreview: Boolean(item.isDevPreview)
    });
    if (exclusion.excluded && (!item.isExcludedTraffic || item.excludedReason !== exclusion.reason)) {
      next.isExcludedTraffic = true;
      next.excludedReason = exclusion.reason;
      changed = true;
    }
    return next;
  });
  return { logs, changed };
}

function mergeCounterMaps(target: Record<string, number>, source: Record<string, number>, maxKeys: number): Record<string, number> {
  const out: Record<string, number> = { ...target };
  for (const [k, v] of Object.entries(source || {})) {
    const num = Number(v) || 0;
    if (num <= 0) continue;
    out[k] = Math.max(Number(out[k]) || 0, num);
  }
  return Object.fromEntries(
    Object.entries(out)
      .sort((a, b) => b[1] - a[1])
      .slice(0, maxKeys)
  );
}

function mergeIssueCounterMaps(
  target: Record<string, IssueCounterEntry>,
  source: Record<string, IssueCounterEntry>
): Record<string, IssueCounterEntry> {
  const out: Record<string, IssueCounterEntry> = { ...target };
  for (const [k, v] of Object.entries(source || {})) {
    if (!v || typeof v !== 'object') continue;
    const incCount = Number(v.count) || 0;
    if (incCount <= 0) continue;
    const existing = out[k];
    if (!existing || incCount > existing.count) {
      out[k] = {
        label: sanitizeIssueLabel(v.label) || existing?.label || k,
        count: incCount
      };
    }
  }
  return Object.fromEntries(
    Object.entries(out)
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, MAX_TOP_ISSUES)
  );
}

export function mergeAnalyticsBuckets(
  currentRaw: any[],
  incomingRaw: any[],
  mode: 'merge' | 'replace'
): DailyAnalyticsBucket[] {
  const incoming = (Array.isArray(incomingRaw) ? incomingRaw : [])
    .map(normalizeBucket)
    .filter((b): b is DailyAnalyticsBucket => b !== null);

  if (mode === 'replace') {
    return incoming.sort((a, b) => a.date.localeCompare(b.date)).slice(-MAX_DAILY_RETENTION);
  }

  const map = new Map<string, DailyAnalyticsBucket>();
  for (const raw of Array.isArray(currentRaw) ? currentRaw : []) {
    const b = normalizeBucket(raw);
    if (b) map.set(b.date, b);
  }
  for (const inc of incoming) {
    const cur = map.get(inc.date);
    if (!cur) {
      map.set(inc.date, inc);
      continue;
    }
    const mergedHashes = Array.from(new Set([...cur.uniqueVisitorHashes, ...inc.uniqueVisitorHashes])).slice(0, MAX_DAILY_HASHES);
    map.set(inc.date, {
      date: inc.date,
      uniqueVisitorHashes: mergedHashes,
      uniqueVisitors: Math.max(cur.uniqueVisitors, inc.uniqueVisitors, mergedHashes.length),
      newVisitors: Math.max(cur.newVisitors, inc.newVisitors),
      returningVisitors: Math.max(cur.returningVisitors, inc.returningVisitors),
      pageViews: Math.max(cur.pageViews, inc.pageViews),
      totalDwellMs: Math.max(cur.totalDwellMs, inc.totalDwellMs),
      dwellSamples: Math.max(cur.dwellSamples, inc.dwellSamples),
      funnel: {
        searches: Math.max(cur.funnel.searches, inc.funnel.searches),
        issueViews: Math.max(cur.funnel.issueViews, inc.funnel.issueViews),
        scriptCopies: Math.max(cur.funnel.scriptCopies, inc.funnel.scriptCopies)
      },
      referrers: mergeCounterMaps(cur.referrers, inc.referrers, MAX_MAP_KEYS),
      utmSources: mergeCounterMaps(cur.utmSources, inc.utmSources, 40),
      utmCampaigns: mergeCounterMaps(cur.utmCampaigns, inc.utmCampaigns, 40),
      browsers: mergeCounterMaps(cur.browsers, inc.browsers, 30),
      oses: mergeCounterMaps(cur.oses, inc.oses, 30),
      devices: mergeCounterMaps(cur.devices, inc.devices, 10),
      languages: mergeCounterMaps(cur.languages, inc.languages, 30),
      topQueries: mergeCounterMaps(cur.topQueries, inc.topQueries, 50),
      topViewedIssues: mergeIssueCounterMaps(cur.topViewedIssues, inc.topViewedIssues),
      topCopiedIssues: mergeIssueCounterMaps(cur.topCopiedIssues, inc.topCopiedIssues),
      excludedCounts: {
        bot: Math.max(cur.excludedCounts.bot, inc.excludedCounts.bot),
        headless: Math.max(cur.excludedCounts.headless, inc.excludedCounts.headless),
        loopback: Math.max(cur.excludedCounts.loopback, inc.excludedCounts.loopback),
        preview: Math.max(cur.excludedCounts.preview, inc.excludedCounts.preview),
        optOut: Math.max(cur.excludedCounts.optOut, inc.excludedCounts.optOut)
      },
      updatedAt: inc.updatedAt > cur.updatedAt ? inc.updatedAt : cur.updatedAt
    });
  }

  return Array.from(map.values())
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-MAX_DAILY_RETENTION);
}

function sumRecord(target: Record<string, number>, src: Record<string, number>): void {
  for (const [k, v] of Object.entries(src || {})) {
    const n = Number(v) || 0;
    if (n <= 0) continue;
    target[k] = (target[k] || 0) + n;
  }
}

function sumIssueRecord(
  target: Record<string, IssueCounterEntry>,
  src: Record<string, IssueCounterEntry>
): void {
  for (const [id, entry] of Object.entries(src || {})) {
    if (!entry || typeof entry !== 'object') continue;
    const n = Number(entry.count) || 0;
    if (n <= 0) continue;
    if (!target[id]) {
      target[id] = { label: entry.label || id, count: n };
    } else {
      target[id].count += n;
    }
  }
}

function toSortedList(map: Record<string, number>, total: number, limit = 12) {
  const denom = Math.max(1, total);
  return Object.entries(map)
    .map(([name, count]) => ({
      name,
      count,
      sharePct: Number(((count / denom) * 100).toFixed(1))
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

function toSortedIssueList(map: Record<string, IssueCounterEntry>, limit = 12) {
  return Object.entries(map)
    .map(([id, entry]) => ({
      id,
      label: entry.label || id,
      count: entry.count
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

function generateDateWindow(days: number, endDateKey: string): string[] {
  const parts = endDateKey.split('-').map(Number);
  const endUtc = Date.UTC(parts[0], parts[1] - 1, parts[2]);
  const dates: string[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(endUtc - i * 86400000);
    dates.push(d.toISOString().slice(0, 10));
  }
  return dates;
}

export function buildAnalyticsReport(
  rawBuckets: any[],
  visitorLogs: any[],
  range: AnalyticsRange = '14d',
  granularity: AnalyticsGranularity = 'daily',
  nowMs: number = Date.now()
) {
  const allBuckets = (Array.isArray(rawBuckets) ? rawBuckets : [])
    .map(normalizeBucket)
    .filter((b): b is DailyAnalyticsBucket => b !== null)
    .sort((a, b) => a.date.localeCompare(b.date));

  const bucketByDate = new Map<string, DailyAnalyticsBucket>(allBuckets.map(b => [b.date, b]));
  const todayKey = getKstDateKey(nowMs);

  let selectedDates: string[];
  if (range === 'today') {
    selectedDates = [todayKey];
  } else if (range === '7d') {
    selectedDates = generateDateWindow(7, todayKey);
  } else if (range === '14d') {
    selectedDates = generateDateWindow(14, todayKey);
  } else if (range === '30d') {
    selectedDates = generateDateWindow(30, todayKey);
  } else {
    selectedDates = allBuckets.length > 0 ? allBuckets.map(b => b.date) : [todayKey];
  }

  let totalVisitors = 0;
  let newVisitors = 0;
  let returningVisitors = 0;
  let pageViews = 0;
  let totalDwellMs = 0;
  let dwellSamples = 0;
  let totalSearches = 0;
  let totalIssueViews = 0;
  let totalScriptCopies = 0;

  const excludedBreakdown = { bot: 0, headless: 0, loopback: 0, preview: 0, optOut: 0 };
  const referrers: Record<string, number> = {};
  const utmSources: Record<string, number> = {};
  const utmCampaigns: Record<string, number> = {};
  const browsers: Record<string, number> = {};
  const oses: Record<string, number> = {};
  const devices: Record<string, number> = {};
  const languages: Record<string, number> = {};
  const topQueries: Record<string, number> = {};
  const topViewedIssues: Record<string, IssueCounterEntry> = {};
  const topCopiedIssues: Record<string, IssueCounterEntry> = {};

  const dailySeries: Array<{
    dateKey: string;
    label: string;
    visitors: number;
    newVisitors: number;
    returningVisitors: number;
    pageViews: number;
    totalDwellMs: number;
    dwellSamples: number;
    avgDwellSeconds: number;
    searches: number;
    issueViews: number;
    scriptCopies: number;
    excluded: number;
  }> = [];

  for (const dateKey of selectedDates) {
    const b = bucketByDate.get(dateKey);
    const excl = b
      ? b.excludedCounts.bot + b.excludedCounts.headless + b.excludedCounts.loopback + b.excludedCounts.preview + b.excludedCounts.optOut
      : 0;

    if (b) {
      totalVisitors += b.uniqueVisitors;
      newVisitors += b.newVisitors;
      returningVisitors += b.returningVisitors;
      pageViews += b.pageViews;
      totalDwellMs += b.totalDwellMs;
      dwellSamples += b.dwellSamples;
      totalSearches += b.funnel.searches;
      totalIssueViews += b.funnel.issueViews;
      totalScriptCopies += b.funnel.scriptCopies;

      excludedBreakdown.bot += b.excludedCounts.bot;
      excludedBreakdown.headless += b.excludedCounts.headless;
      excludedBreakdown.loopback += b.excludedCounts.loopback;
      excludedBreakdown.preview += b.excludedCounts.preview;
      excludedBreakdown.optOut += b.excludedCounts.optOut;

      sumRecord(referrers, b.referrers);
      sumRecord(utmSources, b.utmSources);
      sumRecord(utmCampaigns, b.utmCampaigns);
      sumRecord(browsers, b.browsers);
      sumRecord(oses, b.oses);
      sumRecord(devices, b.devices);
      sumRecord(languages, b.languages);
      sumRecord(topQueries, b.topQueries);
      sumIssueRecord(topViewedIssues, b.topViewedIssues);
      sumIssueRecord(topCopiedIssues, b.topCopiedIssues);
    }

    const avgDwellSeconds = b && b.uniqueVisitors > 0
      ? Math.round((b.totalDwellMs / b.uniqueVisitors) / 1000)
      : 0;

    dailySeries.push({
      dateKey,
      label: dateKey.slice(5).replace('-', '/'),
      visitors: b?.uniqueVisitors || 0,
      newVisitors: b?.newVisitors || 0,
      returningVisitors: b?.returningVisitors || 0,
      pageViews: b?.pageViews || 0,
      totalDwellMs: b?.totalDwellMs || 0,
      dwellSamples: b?.dwellSamples || 0,
      avgDwellSeconds,
      searches: b?.funnel.searches || 0,
      issueViews: b?.funnel.issueViews || 0,
      scriptCopies: b?.funnel.scriptCopies || 0,
      excluded: excl
    });
  }

  let series = dailySeries;
  if (granularity === 'weekly') {
    const weekMap = new Map<string, typeof dailySeries[number]>();
    for (const row of dailySeries) {
      const wk = getIsoWeekKey(row.dateKey);
      const cur = weekMap.get(wk);
      if (!cur) {
        weekMap.set(wk, { ...row, dateKey: wk, label: wk.slice(5) });
      } else {
        cur.visitors += row.visitors;
        cur.newVisitors += row.newVisitors;
        cur.returningVisitors += row.returningVisitors;
        cur.pageViews += row.pageViews;
        cur.totalDwellMs += row.totalDwellMs;
        cur.dwellSamples += row.dwellSamples;
        cur.searches += row.searches;
        cur.issueViews += row.issueViews;
        cur.scriptCopies += row.scriptCopies;
        cur.excluded += row.excluded;
        cur.avgDwellSeconds = cur.visitors > 0 ? Math.round((cur.totalDwellMs / cur.visitors) / 1000) : 0;
      }
    }
    series = Array.from(weekMap.values());
  }

  const realLogs = (Array.isArray(visitorLogs) ? visitorLogs : []).filter(l => l && !l.isExcludedTraffic);
  const tenMinsAgo = new Date(nowMs - 10 * 60 * 1000).toISOString();
  const activeNowCount = realLogs.filter((l: any) => (l.lastActiveAt || '') >= tenMinsAgo && !l.isBlocked).length;
  const memberCount = realLogs.filter((l: any) => l.userEmail && l.userEmail !== 'anonymous').length;
  const guestCount = Math.max(0, realLogs.length - memberCount);
  const autoBlockedCount = (Array.isArray(visitorLogs) ? visitorLogs : []).filter((l: any) => l?.isBlocked).length;
  const excludedVisitorsCount = (Array.isArray(visitorLogs) ? visitorLogs : []).filter((l: any) => l?.isExcludedTraffic).length;
  const todayBucket = bucketByDate.get(todayKey);

  const avgDwellSeconds = totalVisitors > 0 ? Math.round((totalDwellMs / totalVisitors) / 1000) : 0;
  const returnRatePct = totalVisitors > 0 ? Number(((returningVisitors / totalVisitors) * 100).toFixed(1)) : 0;
  const copyConversionPct = totalSearches > 0
    ? Number(((totalScriptCopies / totalSearches) * 100).toFixed(1))
    : totalIssueViews > 0
    ? Number(((totalScriptCopies / totalIssueViews) * 100).toFixed(1))
    : 0;
  const totalExcluded =
    excludedBreakdown.bot +
    excludedBreakdown.headless +
    excludedBreakdown.loopback +
    excludedBreakdown.preview +
    excludedBreakdown.optOut;

  const refTotal = Object.values(referrers).reduce((acc, v) => acc + v, 0);
  const utmTotal = Object.values(utmSources).reduce((acc, v) => acc + v, 0);
  const envBrowserTotal = Object.values(browsers).reduce((acc, v) => acc + v, 0);
  const envOsTotal = Object.values(oses).reduce((acc, v) => acc + v, 0);
  const envDeviceTotal = Object.values(devices).reduce((acc, v) => acc + v, 0);
  const envLangTotal = Object.values(languages).reduce((acc, v) => acc + v, 0);

  return {
    range,
    granularity,
    generatedAt: new Date(nowMs).toISOString(),
    todayKey,
    dataRetentionDays: MAX_DAILY_RETENTION,
    availableDatesCount: allBuckets.length,
    summary: {
      totalVisitors,
      newVisitors,
      returningVisitors,
      returnRatePct,
      todayVisitors: todayBucket?.uniqueVisitors || 0,
      activeNowCount,
      pageViews,
      avgDwellSeconds,
      totalSearches,
      totalIssueViews,
      totalScriptCopies,
      copyConversionPct,
      memberCount,
      guestCount,
      autoBlockedCount,
      excludedVisitorsCount,
      totalExcluded,
      excludedBreakdown
    },
    series: series.map(({ totalDwellMs: _td, dwellSamples: _ds, ...rest }) => rest),
    acquisition: {
      referrers: toSortedList(referrers, refTotal, 15),
      utmSources: toSortedList(utmSources, utmTotal, 12),
      utmCampaigns: toSortedList(utmCampaigns, utmTotal, 15)
    },
    funnel: {
      searches: totalSearches,
      issueViews: totalIssueViews,
      scriptCopies: totalScriptCopies,
      topQueries: toSortedList(topQueries, totalSearches, 15),
      topViewedIssues: toSortedIssueList(topViewedIssues, 15),
      topCopiedIssues: toSortedIssueList(topCopiedIssues, 15)
    },
    distributions: {
      browsers: toSortedList(browsers, envBrowserTotal, 10),
      oses: toSortedList(oses, envOsTotal, 10),
      devices: toSortedList(devices, envDeviceTotal, 6),
      languages: toSortedList(languages, envLangTotal, 10)
    }
  };
}
