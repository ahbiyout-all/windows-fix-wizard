import React, { useState, useEffect, useCallback } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  BarChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import {
  TrendingUp,
  Compass,
  Search,
  Monitor,
  Users,
  Download,
  RefreshCw,
  ShieldCheck,
  AlertCircle,
  Copy,
  Eye,
  Clock,
  ShieldAlert,
  Trash2
} from 'lucide-react';
import { parseJsonResponse } from '../utils/safeFetch';

export type AnalyticsRange = 'today' | '7d' | '14d' | '30d' | 'all';
export type AnalyticsGranularity = 'daily' | 'weekly';
export type AnalyticsSection = 'overview' | 'acquisition' | 'funnel' | 'environment' | 'sessions';

interface NamedCount {
  name: string;
  count: number;
  sharePct: number;
}

interface IssueRankItem {
  id: string;
  label: string;
  count: number;
}

interface AnalyticsSeriesPoint {
  dateKey: string;
  label: string;
  visitors: number;
  newVisitors: number;
  returningVisitors: number;
  pageViews: number;
  avgDwellSeconds: number;
  searches: number;
  issueViews: number;
  scriptCopies: number;
  excluded: number;
}

export interface AnalyticsReportPayload {
  range: AnalyticsRange;
  granularity: AnalyticsGranularity;
  generatedAt: string;
  todayKey: string;
  dataRetentionDays: number;
  availableDatesCount: number;
  summary: {
    totalVisitors: number;
    newVisitors: number;
    returningVisitors: number;
    returnRatePct: number;
    todayVisitors: number;
    activeNowCount: number;
    pageViews: number;
    avgDwellSeconds: number;
    totalSearches: number;
    totalIssueViews: number;
    totalScriptCopies: number;
    copyConversionPct: number;
    memberCount: number;
    guestCount: number;
    autoBlockedCount: number;
    excludedVisitorsCount: number;
    totalExcluded: number;
    excludedBreakdown: {
      bot: number;
      headless: number;
      loopback: number;
      preview: number;
      optOut: number;
    };
  };
  series: AnalyticsSeriesPoint[];
  acquisition: {
    referrers: NamedCount[];
    utmSources: NamedCount[];
    utmCampaigns: NamedCount[];
  };
  funnel: {
    searches: number;
    issueViews: number;
    scriptCopies: number;
    topQueries: NamedCount[];
    topViewedIssues: IssueRankItem[];
    topCopiedIssues: IssueRankItem[];
  };
  distributions: {
    browsers: NamedCount[];
    oses: NamedCount[];
    devices: NamedCount[];
    languages: NamedCount[];
  };
}

interface PrivacyPolicyMeta {
  ipMasking: boolean;
  botFiltering: boolean;
  previewFiltering: boolean;
  optOutSupported: boolean;
  githubVaultSyncEnabled: boolean;
}

interface VisitorAnalyticsDashboardProps {
  language: 'ko' | 'en';
  isGithubPages: boolean;
  getAuthHeaders: () => Promise<Record<string, string>>;
  onOpenAutoBlockSettings: () => void;
  sessionLogContent: React.ReactNode;
  refreshSignal?: number;
  fallbackStats?: {
    totalVisitors: number;
    todayVisitors: number;
    activeNowCount: number;
    memberCount: number;
    guestCount: number;
    autoBlockedCount?: number;
    excludedVisitorsCount?: number;
  };
  onClearAnalytics?: () => void;
}

const CHART_COLORS = ['#2563EB', '#16A34A', '#D97706', '#7C3AED', '#0891B2', '#64748B'];

function formatDuration(totalSeconds: number, language: 'ko' | 'en'): string {
  const sec = Math.max(0, Math.round(totalSeconds || 0));
  if (sec < 60) return `${sec}${language === 'en' ? 's' : '초'}`;
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  if (mins < 60) {
    return rem > 0
      ? `${mins}${language === 'en' ? 'm ' : '분 '}${rem}${language === 'en' ? 's' : '초'}`
      : `${mins}${language === 'en' ? 'm' : '분'}`;
  }
  const hrs = Math.floor(mins / 60);
  return `${hrs}${language === 'en' ? 'h ' : '시간 '}${mins % 60}${language === 'en' ? 'm' : '분'}`;
}

function safeCsvCell(value: unknown): string {
  const raw = String(value ?? '');
  const trimmed = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${trimmed.replace(/"/g, '""')}"`;
}

const RANGE_OPTIONS: Array<{ id: AnalyticsRange; ko: string; en: string }> = [
  { id: 'today', ko: '오늘', en: 'Today' },
  { id: '7d', ko: '7일', en: '7D' },
  { id: '14d', ko: '14일', en: '14D' },
  { id: '30d', ko: '30일', en: '30D' },
  { id: 'all', ko: '전체', en: 'All' }
];

export const VisitorAnalyticsDashboard: React.FC<VisitorAnalyticsDashboardProps> = ({
  language,
  isGithubPages,
  getAuthHeaders,
  onOpenAutoBlockSettings,
  sessionLogContent,
  refreshSignal = 0,
  fallbackStats,
  onClearAnalytics
}) => {
  const [range, setRange] = useState<AnalyticsRange>('14d');
  const [granularity, setGranularity] = useState<AnalyticsGranularity>('daily');
  const [section, setSection] = useState<AnalyticsSection>('overview');
  const [report, setReport] = useState<AnalyticsReportPayload | null>(null);
  const [privacyPolicy, setPrivacyPolicy] = useState<PrivacyPolicyMeta | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isClearing, setIsClearing] = useState<boolean>(false);

  const isEn = language === 'en';

  const fetchAnalytics = useCallback(async () => {
    if (isGithubPages) {
      setErrorMsg(
        isEn
          ? 'Live server analytics are unavailable on static GitHub Pages. Connect a Node server deployment to view aggregated trends.'
          : 'GitHub Pages 정적 배포 환경에서는 서버 일별 집계 API를 호출할 수 없습니다. 자체 서버 배포 환경에서 실시간 통계를 확인하세요.'
      );
      return;
    }
    setLoading(true);
    setErrorMsg('');
    try {
      const authHeaders = await getAuthHeaders();
      const resp = await fetch(`/api/visitor/analytics?range=${range}&granularity=${granularity}`, {
        headers: authHeaders
      });
      if (!resp.ok) {
        const body = await parseJsonResponse(resp).catch(() => ({}));
        throw new Error(body.error || `HTTP ${resp.status}`);
      }
      const data = await parseJsonResponse(resp);
      if (data.success && data.report) {
        setReport(data.report);
        if (data.privacyPolicy) setPrivacyPolicy(data.privacyPolicy);
      } else {
        throw new Error(data.error || (isEn ? 'Failed to load analytics.' : '접속 통계를 불러오지 못했습니다.'));
      }
    } catch (e: any) {
      setErrorMsg(e?.message || (isEn ? 'Analytics request failed.' : '통계 조회 중 오류가 발생했습니다.'));
    } finally {
      setLoading(false);
    }
  }, [isGithubPages, range, granularity, getAuthHeaders, isEn]);

  useEffect(() => {
    void fetchAnalytics();
  }, [fetchAnalytics, refreshSignal]);

  const handleExportCsv = () => {
    if (!report) return;
    const rows: string[] = [];
    rows.push(['Section', 'Key', 'Value1', 'Value2', 'Value3', 'Value4'].map(safeCsvCell).join(','));
    rows.push(['Summary', 'TotalVisitors', report.summary.totalVisitors, 'New', report.summary.newVisitors, `ReturnRate=${report.summary.returnRatePct}%`].map(safeCsvCell).join(','));
    rows.push(['Summary', 'PageViews', report.summary.pageViews, 'AvgDwellSec', report.summary.avgDwellSeconds, `CopyConv=${report.summary.copyConversionPct}%`].map(safeCsvCell).join(','));
    rows.push(['Summary', 'ExcludedTotal', report.summary.totalExcluded, `Bot=${report.summary.excludedBreakdown.bot}`, `Headless=${report.summary.excludedBreakdown.headless}`, `Preview=${report.summary.excludedBreakdown.preview}`].map(safeCsvCell).join(','));
    for (const s of report.series) {
      rows.push(['Series', s.dateKey, s.visitors, s.newVisitors, s.returningVisitors, `PV=${s.pageViews}|Dwell=${s.avgDwellSeconds}s|Search=${s.searches}|Copy=${s.scriptCopies}`].map(safeCsvCell).join(','));
    }
    for (const r of report.acquisition.referrers) {
      rows.push(['Referrer', r.name, r.count, `${r.sharePct}%`, '', ''].map(safeCsvCell).join(','));
    }
    for (const c of report.acquisition.utmCampaigns) {
      rows.push(['UTM', c.name, c.count, `${c.sharePct}%`, '', ''].map(safeCsvCell).join(','));
    }
    for (const q of report.funnel.topQueries) {
      rows.push(['TopQuery', q.name, q.count, `${q.sharePct}%`, '', ''].map(safeCsvCell).join(','));
    }
    for (const i of report.funnel.topCopiedIssues) {
      rows.push(['TopCopiedIssue', i.id, i.label, i.count, '', ''].map(safeCsvCell).join(','));
    }
    const bom = '\uFEFF';
    const blob = new Blob([bom + rows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `winfix-analytics-${report.range}-${report.todayKey}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleResetAnalytics = async () => {
    if (isGithubPages) return;
    setIsClearing(true);
    try {
      const authHeaders = await getAuthHeaders();
      const resp = await fetch('/api/visitor/analytics/clear', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders }
      });
      if (!resp.ok) {
        const body = await parseJsonResponse(resp).catch(() => ({}));
        throw new Error(body.error || `HTTP ${resp.status}`);
      }
      onClearAnalytics?.();
      await fetchAnalytics();
    } catch (e: any) {
      setErrorMsg(e?.message || (isEn ? 'Failed to clear analytics.' : '집계 초기화에 실패했습니다.'));
    } finally {
      setIsClearing(false);
    }
  };

  const summary = report?.summary;
  const displayTotalVisitors = summary?.totalVisitors ?? fallbackStats?.totalVisitors ?? 0;
  const displayTodayVisitors = summary?.todayVisitors ?? fallbackStats?.todayVisitors ?? 0;
  const displayActiveNow = summary?.activeNowCount ?? fallbackStats?.activeNowCount ?? 0;
  const displayAutoBlocked = summary?.autoBlockedCount ?? fallbackStats?.autoBlockedCount ?? 0;
  const displayExcluded = summary?.totalExcluded ?? fallbackStats?.excludedVisitorsCount ?? 0;

  const hasAnalyticsData = Boolean(
    report &&
      (report.summary.totalVisitors > 0 ||
        report.summary.pageViews > 0 ||
        report.summary.totalSearches > 0 ||
        report.summary.totalIssueViews > 0 ||
        report.summary.totalScriptCopies > 0)
  );

  const funnelMax = Math.max(
    1,
    report?.funnel.searches || 0,
    report?.funnel.issueViews || 0,
    report?.funnel.scriptCopies || 0
  );

  const sectionTabs: Array<{ id: AnalyticsSection; ko: string; en: string; icon: React.ReactNode }> = [
    { id: 'overview', ko: '추이·재방문', en: 'Trends', icon: <TrendingUp className="w-3.5 h-3.5" /> },
    { id: 'acquisition', ko: '유입·UTM', en: 'Acquisition', icon: <Compass className="w-3.5 h-3.5" /> },
    { id: 'funnel', ko: '검색·조회·복사', en: 'Funnel', icon: <Search className="w-3.5 h-3.5" /> },
    { id: 'environment', ko: '환경 분포', en: 'Environment', icon: <Monitor className="w-3.5 h-3.5" /> },
    { id: 'sessions', ko: '세션·차단 로그', en: 'Sessions & Block', icon: <Users className="w-3.5 h-3.5" /> }
  ];

  return (
    <div className="space-y-5">
      {/* KPI Overview Strip — single elevation, hairline borders, tabular numerals */}
      <div className="grid grid-cols-2 lg:grid-cols-5 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
        <div className="p-4">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {isEn ? 'Unique Visitors (Period)' : '기간 내 순방문자'}
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums font-mono">
            {displayTotalVisitors.toLocaleString()}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            {isEn ? 'Return rate' : '재방문율'}{' '}
            <span className="font-semibold text-blue-600 dark:text-blue-400 font-mono">
              {summary?.returnRatePct ?? 0}%
            </span>
          </p>
        </div>

        <div className="p-4">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {isEn ? 'Today / Active Now' : '오늘 방문 / 현재 접속'}
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums font-mono">
            {displayTodayVisitors.toLocaleString()}
            <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400 ml-1.5">
              / {displayActiveNow}
            </span>
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            {isEn ? 'Page views' : '페이지뷰'}{' '}
            <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
              {(summary?.pageViews ?? 0).toLocaleString()}
            </span>
          </p>
        </div>

        <div className="p-4">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {isEn ? 'Avg. Dwell Time' : '평균 체류시간'}
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums font-mono">
            {formatDuration(summary?.avgDwellSeconds ?? 0, language)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            {isEn ? 'Foreground active time' : '화면 활성 기준 누적'}
          </p>
        </div>

        <div className="p-4">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {isEn ? 'Script Copy Conversion' : '스크립트 복사 전환'}
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums font-mono">
            {summary?.copyConversionPct ?? 0}%
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            {isEn ? 'Search' : '검색'} <span className="font-mono">{summary?.totalSearches ?? 0}</span> ·{' '}
            {isEn ? 'Copy' : '복사'} <span className="font-mono">{summary?.totalScriptCopies ?? 0}</span>
          </p>
        </div>

        <div className="p-4 col-span-2 lg:col-span-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {isEn ? 'Blocked / Filtered' : '차단 / 제외 트래픽'}
              </p>
              <ShieldAlert className="w-3.5 h-3.5 text-rose-500 shrink-0" />
            </div>
            <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums font-mono">
              {displayAutoBlocked}
              <span className="text-sm font-medium text-amber-600 dark:text-amber-400 ml-1.5">
                / {displayExcluded}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAutoBlockSettings}
            className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:underline self-start"
          >
            <ShieldCheck className="w-3 h-3" />
            {isEn ? 'Block Rules' : '차단 규칙 설정'}
          </button>
        </div>
      </div>

      {/* Control Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-1.5 flex-wrap">
          {sectionTabs.map((tab) => {
            const active = section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSection(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {tab.icon}
                <span>{isEn ? tab.en : tab.ko}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex items-center border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 p-0.5">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRange(opt.id)}
                className={`px-2 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                  range === opt.id
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {isEn ? opt.en : opt.ko}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 p-0.5">
            <button
              type="button"
              onClick={() => setGranularity('daily')}
              className={`px-2 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                granularity === 'daily'
                  ? 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {isEn ? 'Daily' : '일별'}
            </button>
            <button
              type="button"
              onClick={() => setGranularity('weekly')}
              className={`px-2 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                granularity === 'weekly'
                  ? 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {isEn ? 'Weekly' : '주별'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => void fetchAnalytics()}
            disabled={loading}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-50 whitespace-nowrap"
            title={isEn ? 'Refresh analytics' : '통계 새로고침'}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{isEn ? 'Refresh' : '갱신'}</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={!report}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-40 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
        </div>
      </div>

      {/* Privacy & Data Quality Summary Line (flat, concise, zero pill spam) */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            {isEn ? 'Privacy Guard Active' : '개인정보 보호·정제 적용 중'}
          </span>
          <span>{isEn ? 'IP masking' : 'IP 마스킹'}</span>
          <span>·</span>
          <span>{isEn ? 'Bot/Headless excluded' : '봇·Headless 제외'}</span>
          <span>·</span>
          <span>{isEn ? 'Preview traffic excluded' : '개발 프리뷰 제외'}</span>
          {privacyPolicy?.githubVaultSyncEnabled && (
            <>
              <span>·</span>
              <span className="text-blue-600 dark:text-blue-400 font-medium">
                {isEn ? 'GitHub Vault Auto-Backup' : 'GitHub 비공개 볼트 자동 백업'}
              </span>
            </>
          )}
        </div>
        {report && (
          <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {isEn ? 'Excluded:' : '제외 건수:'} 봇 {report.summary.excludedBreakdown.bot} / Headless {report.summary.excludedBreakdown.headless} / 프리뷰 {report.summary.excludedBreakdown.preview + report.summary.excludedBreakdown.loopback} / 거부 {report.summary.excludedBreakdown.optOut}
          </span>
        )}
      </div>

      {/* Error Notice */}
      {errorMsg && section !== 'sessions' && (
        <div className="flex items-start justify-between gap-3 p-4 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/20 text-xs text-amber-800 dark:text-amber-200">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <span>{errorMsg}</span>
          </div>
          {!isGithubPages && (
            <button
              type="button"
              onClick={() => void fetchAnalytics()}
              className="px-2.5 py-1 rounded-md border border-amber-300 dark:border-amber-700 font-semibold hover:bg-amber-100 dark:hover:bg-amber-900/40 whitespace-nowrap shrink-0"
            >
              {isEn ? 'Retry' : '재시도'}
            </button>
          )}
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && !report && section !== 'sessions' && (
        <div className="space-y-4 animate-pulse">
          <div className="h-[280px] rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-800/40" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="h-[180px] rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-800/40" />
            <div className="h-[180px] rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-800/40" />
          </div>
        </div>
      )}

      {/* Empty State for Analytics Tabs */}
      {!loading && !errorMsg && report && !hasAnalyticsData && section !== 'sessions' && (
        <div className="py-12 px-6 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/40">
          <TrendingUp className="w-8 h-8 text-slate-400 mx-auto mb-2.5" />
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            {isEn ? 'No verified visitor analytics yet for this range' : '선택한 기간에 집계된 실제 사용자 접속 기록이 아직 없습니다'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-lg mx-auto leading-relaxed">
            {isEn
              ? 'Headless browsers, bots, and local preview hits are automatically excluded from reports. Real user sessions will populate daily charts, referrer stats, and funnel metrics here.'
              : 'HeadlessChrome·봇·개발 프리뷰 접속은 통계 오염 방지를 위해 자동 제외됩니다. 실제 사용자가 사이트를 방문·검색·복사하면 일별 추이와 유입·퍼널 지표가 자동으로 누적됩니다.'}
          </p>
          <button
            type="button"
            onClick={() => setSection('sessions')}
            className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Users className="w-3.5 h-3.5" />
            <span>{isEn ? 'Inspect Session & Exclusion Log' : '세션·제외 이력 확인'}</span>
          </button>
        </div>
      )}

      {/* Section 1: Trends & Return Rate */}
      {section === 'overview' && report && hasAnalyticsData && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {isEn ? 'Visitors, Return Trend & Avg. Dwell Time' : '신규·재방문 접속자 및 평균 체류시간 추이'}
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                  {isEn
                    ? `Retention up to ${report.dataRetentionDays} days · ${report.availableDatesCount} stored days`
                    : `최대 ${report.dataRetentionDays}일 장기 보관 · 누적 집계 ${report.availableDatesCount}일`}
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-blue-600 inline-block" />
                  {isEn ? 'New' : '신규'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600 inline-block" />
                  {isEn ? 'Returning' : '재방문'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-3 h-0.5 bg-amber-600 inline-block" />
                  {isEn ? 'Avg Dwell (s)' : '평균 체류(초)'}
                </span>
              </div>
            </div>
            <div className="h-[260px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={260} initialDimension={{ width: 640, height: 260 }}>
                <ComposedChart data={report.series} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis yAxisId="left" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis yAxisId="right" orientation="right" allowDecimals={false} tick={{ fontSize: 11, fill: '#D97706' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0F172A',
                      borderColor: '#334155',
                      borderRadius: '8px',
                      color: '#F8FAFC',
                      fontSize: '12px'
                    }}
                  />
                  <Bar yAxisId="left" dataKey="newVisitors" stackId="v" fill="#2563EB" name={isEn ? 'New Visitors' : '신규 방문자'} radius={[0, 0, 0, 0]} />
                  <Bar yAxisId="left" dataKey="returningVisitors" stackId="v" fill="#16A34A" name={isEn ? 'Returning' : '재방문자'} radius={[4, 4, 0, 0]} />
                  <Line yAxisId="right" type="monotone" dataKey="avgDwellSeconds" stroke="#D97706" strokeWidth={2} dot={{ r: 3 }} name={isEn ? 'Avg Dwell (s)' : '평균 체류(초)'} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="text-left px-4 py-2.5 font-semibold">{granularity === 'weekly' ? (isEn ? 'Week' : '주차') : (isEn ? 'Date' : '날짜')}</th>
                    <th className="text-right px-3 py-2.5 font-semibold">{isEn ? 'Visitors' : '순방문'}</th>
                    <th className="text-right px-3 py-2.5 font-semibold">{isEn ? 'New' : '신규'}</th>
                    <th className="text-right px-3 py-2.5 font-semibold">{isEn ? 'Return' : '재방문'}</th>
                    <th className="text-right px-3 py-2.5 font-semibold">{isEn ? 'PV' : '페이지뷰'}</th>
                    <th className="text-right px-3 py-2.5 font-semibold">{isEn ? 'Dwell' : '평균 체류'}</th>
                    <th className="text-right px-3 py-2.5 font-semibold">{isEn ? 'Search' : '검색'}</th>
                    <th className="text-right px-3 py-2.5 font-semibold">{isEn ? 'Copy' : '복사'}</th>
                    <th className="text-right px-4 py-2.5 font-semibold">{isEn ? 'Excluded' : '제외'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {[...report.series].reverse().map((row) => (
                    <tr key={row.dateKey} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-4 py-2 font-mono text-slate-700 dark:text-slate-300 whitespace-nowrap">{row.dateKey}</td>
                      <td className="px-3 py-2 text-right font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">{row.visitors}</td>
                      <td className="px-3 py-2 text-right font-mono text-blue-600 dark:text-blue-400 tabular-nums">{row.newVisitors}</td>
                      <td className="px-3 py-2 text-right font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">{row.returningVisitors}</td>
                      <td className="px-3 py-2 text-right font-mono text-slate-700 dark:text-slate-300 tabular-nums">{row.pageViews}</td>
                      <td className="px-3 py-2 text-right font-mono text-slate-700 dark:text-slate-300 tabular-nums whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 justify-end">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {formatDuration(row.avgDwellSeconds, language)}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-right font-mono text-slate-700 dark:text-slate-300 tabular-nums">{row.searches}</td>
                      <td className="px-3 py-2 text-right font-mono text-slate-700 dark:text-slate-300 tabular-nums">{row.scriptCopies}</td>
                      <td className="px-4 py-2 text-right font-mono text-amber-600 dark:text-amber-400 tabular-nums">{row.excluded}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Section 2: Referrer & UTM Acquisition */}
      {section === 'acquisition' && report && hasAnalyticsData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
              {isEn ? 'Top Referrer Domains' : '방문 경로 (Referrer) 분포'}
            </h4>
            {report.acquisition.referrers.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">{isEn ? 'No referrer records yet.' : '수집된 유입 도메인 기록이 없습니다.'}</p>
            ) : (
              <div className="h-[250px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={250} initialDimension={{ width: 360, height: 250 }}>
                  <BarChart
                    data={report.acquisition.referrers.slice(0, 8)}
                    layout="vertical"
                    margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                    <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 11, fill: '#64748B' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0F172A',
                        borderColor: '#334155',
                        borderRadius: '8px',
                        color: '#F8FAFC',
                        fontSize: '12px'
                      }}
                    />
                    <Bar dataKey="count" fill="#2563EB" radius={[0, 4, 4, 0]} name={isEn ? 'Visits' : '유입'} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {isEn ? 'UTM Campaigns (source / medium / campaign)' : 'UTM 캠페인 유입 내역'}
              </h4>
            </div>
            {report.acquisition.utmCampaigns.length === 0 ? (
              <p className="text-xs text-slate-500 py-10 px-4 text-center">
                {isEn
                  ? 'No UTM-tagged visits recorded. Share links with ?utm_source=... to track campaigns.'
                  : '아직 UTM 파라미터가 포함된 유입이 없습니다. 공유 링크에 utm_source·utm_medium·utm_campaign을 붙이면 자동 집계됩니다.'}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="text-left px-4 py-2 font-semibold">{isEn ? 'Source / Medium / Campaign' : '소스 / 매체 / 캠페인'}</th>
                      <th className="text-right px-3 py-2 font-semibold">{isEn ? 'Count' : '유입수'}</th>
                      <th className="text-right px-4 py-2 font-semibold">{isEn ? 'Share' : '비중'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {report.acquisition.utmCampaigns.map((item) => (
                      <tr key={item.name}>
                        <td className="px-4 py-2 font-mono text-slate-700 dark:text-slate-300 truncate max-w-[260px]">{item.name}</td>
                        <td className="px-3 py-2 text-right font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">{item.count}</td>
                        <td className="px-4 py-2 text-right font-mono text-slate-500 dark:text-slate-400 tabular-nums">{item.sharePct}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Section 3: Search -> Issue View -> Script Copy Funnel */}
      {section === 'funnel' && report && hasAnalyticsData && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {isEn ? 'Core Diagnostic Action Funnel' : '핵심 진단 이용 단계별 현황'}
            </h4>
            <div className="space-y-2.5">
              {[
                { label: isEn ? 'Error Searches' : '오류 코드 검색', value: report.funnel.searches, color: 'bg-blue-600', icon: <Search className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" /> },
                { label: isEn ? 'Issue Detail Views' : '이슈 상세 조회', value: report.funnel.issueViews, color: 'bg-cyan-600', icon: <Eye className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" /> },
                { label: isEn ? 'Fix Script Copies' : '해결 스크립트 복사', value: report.funnel.scriptCopies, color: 'bg-emerald-600', icon: <Copy className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> }
              ].map((step) => {
                const widthPct = Math.max(step.value > 0 ? 4 : 0, Math.round((step.value / funnelMax) * 100));
                return (
                  <div key={step.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
                        {step.icon}
                        {step.label}
                      </span>
                      <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                        {step.value.toLocaleString()}
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div className={`h-full rounded-full ${step.color} transition-all`} style={{ width: `${widthPct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-900 dark:text-slate-100">
                {isEn ? 'Top Search Queries' : '상위 오류 검색어'}
              </div>
              {report.funnel.topQueries.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">{isEn ? 'No queries yet.' : '아직 기록된 검색어가 없습니다.'}</p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                  {report.funnel.topQueries.slice(0, 10).map((q) => (
                    <div key={q.name} className="flex items-center justify-between px-4 py-2 gap-2">
                      <span className="truncate text-slate-700 dark:text-slate-300">{q.name}</span>
                      <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums shrink-0">{q.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-900 dark:text-slate-100">
                {isEn ? 'Most Viewed Issues' : '상위 조회 이슈'}
              </div>
              {report.funnel.topViewedIssues.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">{isEn ? 'No issue views yet.' : '아직 조회된 이슈가 없습니다.'}</p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                  {report.funnel.topViewedIssues.slice(0, 10).map((item) => (
                    <div key={item.id} className="flex items-center justify-between px-4 py-2 gap-2">
                      <span className="truncate text-slate-700 dark:text-slate-300" title={item.label}>{item.label}</span>
                      <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums shrink-0">{item.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-900 dark:text-slate-100">
                {isEn ? 'Most Copied Scripts' : '스크립트 복사 상위 이슈'}
              </div>
              {report.funnel.topCopiedIssues.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">{isEn ? 'No copies yet.' : '아직 복사된 스크립트가 없습니다.'}</p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                  {report.funnel.topCopiedIssues.slice(0, 10).map((item) => (
                    <div key={item.id} className="flex items-center justify-between px-4 py-2 gap-2">
                      <span className="truncate text-slate-700 dark:text-slate-300" title={item.label}>{item.label}</span>
                      <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums shrink-0">{item.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Section 4: Browser / OS / Device / Language Distribution */}
      {section === 'environment' && report && hasAnalyticsData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
              {isEn ? 'Device Type Share' : '기기 유형 분포'}
            </h4>
            <div className="h-[230px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={230} initialDimension={{ width: 360, height: 230 }}>
                <PieChart>
                  <Pie
                    data={report.distributions.devices}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={2}
                  >
                    {report.distributions.devices.map((entry, idx) => (
                      <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0F172A',
                      borderColor: '#334155',
                      borderRadius: '8px',
                      color: '#F8FAFC',
                      fontSize: '12px'
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {[
            { title: isEn ? 'Browsers' : '브라우저 분포', items: report.distributions.browsers, barClass: 'bg-blue-600' },
            { title: isEn ? 'Operating Systems' : '운영체제(OS) 분포', items: report.distributions.oses, barClass: 'bg-emerald-600' },
            { title: isEn ? 'Languages' : '브라우저 언어 분포', items: report.distributions.languages, barClass: 'bg-slate-700 dark:bg-slate-300' }
          ].map((group) => (
            <div key={group.title} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{group.title}</h4>
              {group.items.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">{isEn ? 'No data.' : '데이터가 없습니다.'}</p>
              ) : (
                <div className="space-y-2">
                  {group.items.map((item) => (
                    <div key={item.name} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700 dark:text-slate-300">{item.name}</span>
                        <span className="font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                          {item.count} ({item.sharePct}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div className={`h-full rounded-full ${group.barClass}`} style={{ width: `${Math.max(2, item.sharePct)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Section 5: Existing Live Session & Auto-Block Console */}
      {section === 'sessions' && (
        <div className="space-y-4">
          {sessionLogContent}
          {!isGithubPages && onClearAnalytics && (
            <div className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30 text-xs">
              <span className="text-slate-600 dark:text-slate-400">
                {isEn
                  ? 'Daily rollup statistics are stored separately from session logs and preserved for up to 365 days.'
                  : '일별 집계 통계는 세션 로그와 분리되어 최대 365일간 보관되며 GitHub 비공개 볼트에 함께 백업됩니다.'}
              </span>
              <button
                type="button"
                disabled={isClearing}
                onClick={() => void handleResetAnalytics()}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 font-semibold whitespace-nowrap shrink-0 disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isEn ? 'Reset Rollups' : '일별 집계 초기화'}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
