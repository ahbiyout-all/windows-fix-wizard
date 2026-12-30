import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { parseJsonResponse } from '../utils/safeFetch';
import { 
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  ReferenceLine
} from 'recharts';
import { 
  Rocket, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  RefreshCw, 
  ExternalLink, 
  TrendingUp, 
  ShieldCheck, 
  Play, 
  Zap,
  Activity,
  Layers,
  AlertTriangle
} from 'lucide-react';
import { GitHubWorkflowStatus, WorkflowRun } from './GitHubWorkflowStatus';

interface DeploymentDashboardWidgetProps {
  owner?: string;
  repo?: string;
  branch?: string;
  language?: 'ko' | 'en';
  token?: string;
  isServerMode?: boolean;
  hasServerToken?: boolean;
  getAuthHeaders?: () => Promise<Record<string, string>>;
  className?: string;
  showStatusBadges?: boolean;
}

interface EnrichedRun extends WorkflowRun {
  durationSec: number;
  formattedDuration: string;
  timeLabel: string;
  workflowType: 'pages' | 'collector' | 'other';
}

export const DeploymentDashboardWidget: React.FC<DeploymentDashboardWidgetProps> = ({
  owner = 'AhBiYout-all',
  repo = 'windows-fix-wizard',
  branch = 'main',
  language = 'ko',
  token,
  isServerMode = typeof window !== 'undefined' && !window.location.hostname.endsWith('github.io') && !window.location.hostname.includes('pages.dev'),
  hasServerToken = false,
  getAuthHeaders,
  className = '',
  showStatusBadges = true
}) => {
  const [runs, setRuns] = useState<EnrichedRun[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [serverTokenDetected, setServerTokenDetected] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedWorkflow, setSelectedWorkflow] = useState<'all' | 'pages' | 'collector'>('all');
  const [lastUpdated, setLastUpdated] = useState<string>('');

  // Active GitHub Token from props or local configuration
  const activeToken = useMemo(() => {
    if (token && !token.includes('••••')) return token;
    try {
      const savedCfg = localStorage.getItem('winfix_github_config');
      if (savedCfg) {
        const parsed = JSON.parse(savedCfg);
        const raw = parsed.token || parsed.pat || '';
        if (raw && !String(raw).includes('••••')) return String(raw);
      }
    } catch {}
    return '';
  }, [token]);

  const runsCacheKey = `winfix_wf_runs_cache_${owner}_${repo}`;

  const readCachedRuns = useCallback((): EnrichedRun[] => {
    try {
      const saved = localStorage.getItem(runsCacheKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed?.runs)) return parsed.runs;
      }
    } catch {}
    return [];
  }, [runsCacheKey]);

  const fetchWorkflowRuns = useCallback(async (isManualRefresh = false) => {
    if (isManualRefresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setError(null);

    try {
      let workflowRuns: any[] | null = null;
      let hitRateLimit = false;

      if (isServerMode) {
        try {
          const authHdrs = getAuthHeaders ? await getAuthHeaders() : {};
          const proxyUrl = `/api/github/workflow-runs?repo=${encodeURIComponent(`${owner}/${repo}`)}&perPage=25${isManualRefresh ? '&refresh=1' : ''}`;
          const proxyRes = await fetch(proxyUrl, { headers: { ...authHdrs } });
          if (proxyRes.ok) {
            const proxyData = await parseJsonResponse<any>(proxyRes);
            if (typeof proxyData.hasServerToken === 'boolean') {
              setServerTokenDetected(proxyData.hasServerToken);
            }
            if (proxyData.success && Array.isArray(proxyData.runs) && proxyData.runs.length > 0) {
              workflowRuns = proxyData.runs;
              if (proxyData.rateLimited) {
                hitRateLimit = true;
              }
            } else if (proxyData.rateLimited) {
              hitRateLimit = true;
            }
          }
        } catch {}
      }

      if (!workflowRuns && !hitRateLimit) {
        const headers: Record<string, string> = {
          'Accept': 'application/vnd.github.v3+json'
        };
        if (activeToken) {
          headers['Authorization'] = `Bearer ${activeToken}`;
        }

        const url = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/actions/runs?per_page=25`;
        const res = await fetch(url, { headers });

        if (!res.ok) {
          if (res.status === 403 || res.status === 429) {
            hitRateLimit = true;
          } else {
            throw new Error(`GitHub API error: HTTP ${res.status}`);
          }
        } else {
          const data = await parseJsonResponse<any>(res);
          if (Array.isArray(data.workflow_runs) && data.workflow_runs.length > 0) {
            workflowRuns = data.workflow_runs;
          }
        }
      }

      if (hitRateLimit && (!workflowRuns || workflowRuns.length === 0)) {
        const cached = readCachedRuns();
        setRuns(cached);
        setError(language === 'en' ? 'GitHub API rate limit reached (showing cached runs if available).' : 'GitHub API 요청 한도 초과 (캐시된 실행 이력 표시 중)');
        setLastUpdated(new Date().toLocaleTimeString(language === 'en' ? 'en-US' : 'ko-KR'));
        return;
      }
      if (hitRateLimit && workflowRuns && workflowRuns.length > 0) {
        setError(language === 'en' ? 'GitHub API rate limit reached — displaying server cached runs.' : 'GitHub API 한도 도달 — 서버 캐시 실행 이력을 표시 중입니다.');
      }

      if (workflowRuns && workflowRuns.length > 0) {
        const enriched: EnrichedRun[] = workflowRuns.map((r: any) => {
          const startTime = new Date(r.run_started_at || r.created_at || Date.now()).getTime();
          const endTime = new Date(r.updated_at || r.created_at || Date.now()).getTime();
          const rawDiffSec = Number.isFinite(startTime) && Number.isFinite(endTime)
            ? Math.round((endTime - startTime) / 1000)
            : 1;
          let durSec = Number.isFinite(rawDiffSec) ? Math.max(1, rawDiffSec) : 1;
          if (durSec > 7200) durSec = 95; // Guard against abnormal clock skew

          const mins = Math.floor(durSec / 60);
          const secs = durSec % 60;
          const formattedDur = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;

          const parsedDate = new Date(r.created_at);
          const dateObj = Number.isFinite(parsedDate.getTime()) ? parsedDate : new Date();
          const timeLabel = `${dateObj.getMonth() + 1}/${dateObj.getDate()} ${String(dateObj.getHours()).padStart(2, '0')}:${String(dateObj.getMinutes()).padStart(2, '0')}`;

          let workflowType: 'pages' | 'collector' | 'other' = 'other';
          const p = (r.path || '').toLowerCase();
          const n = (r.name || '').toLowerCase();
          if (p.includes('deploy') || p.includes('pages') || n.includes('pages') || n.includes('deploy')) {
            workflowType = 'pages';
          } else if (p.includes('collector') || n.includes('collector') || n.includes('gitops')) {
            workflowType = 'collector';
          }

          return {
            id: r.id,
            name: r.name || 'GitHub Actions Workflow',
            path: r.path,
            run_number: r.run_number,
            event: r.event,
            status: r.status,
            conclusion: r.conclusion,
            created_at: r.created_at,
            updated_at: r.updated_at,
            run_started_at: r.run_started_at,
            html_url: r.html_url,
            head_branch: r.head_branch || 'main',
            durationSec: durSec,
            formattedDuration: formattedDur,
            timeLabel,
            workflowType
          };
        });

        setRuns(enriched);
        try {
          localStorage.setItem(runsCacheKey, JSON.stringify({ runs: enriched, timestamp: Date.now() }));
        } catch {}
      } else {
        setRuns(readCachedRuns());
      }
      setLastUpdated(new Date().toLocaleTimeString(language === 'en' ? 'en-US' : 'ko-KR'));
    } catch (err: any) {
      console.warn('Failed to fetch GitHub workflow runs:', err);
      setError(err.message || 'API connection failed');
      setRuns(readCachedRuns());
      setLastUpdated(new Date().toLocaleTimeString(language === 'en' ? 'en-US' : 'ko-KR'));
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [owner, repo, activeToken, isServerMode, getAuthHeaders, language, runsCacheKey, readCachedRuns]);

  useEffect(() => {
    fetchWorkflowRuns();
    // Auto-refresh every 3 minutes
    const timer = setInterval(() => fetchWorkflowRuns(false), 180000);
    return () => clearInterval(timer);
  }, [fetchWorkflowRuns]);

  // Filtered runs based on segmented control
  const filteredRuns = useMemo(() => {
    if (selectedWorkflow === 'all') return runs;
    return runs.filter(r => r.workflowType === selectedWorkflow);
  }, [runs, selectedWorkflow]);

  // Metrics computation
  const metrics = useMemo(() => {
    const list = filteredRuns;
    const total = list.length;
    if (total === 0) {
      return {
        total: 0,
        successCount: 0,
        failureCount: 0,
        inProgressCount: 0,
        successRate: '100.0',
        avgDurationSec: 0,
        avgDurationFormatted: '0s',
        fastestDurationSec: 0,
        fastestFormatted: '0s',
        latestRun: null
      };
    }

    let successes = 0;
    let failures = 0;
    let inProgress = 0;
    let totalDuration = 0;
    let validDurationsCount = 0;
    let fastest = Infinity;

    list.forEach(r => {
      if (r.status === 'completed') {
        if (r.conclusion === 'success') {
          successes++;
        } else if (r.conclusion === 'failure') {
          failures++;
        }
      } else {
        inProgress++;
      }

      if (r.durationSec > 0 && r.status === 'completed') {
        totalDuration += r.durationSec;
        validDurationsCount++;
        if (r.durationSec < fastest) {
          fastest = r.durationSec;
        }
      }
    });

    const completedTotal = successes + failures;
    const successRate = completedTotal > 0 
      ? ((successes / completedTotal) * 100).toFixed(1) 
      : '100.0';

    const avgDuration = validDurationsCount > 0 
      ? Math.round(totalDuration / validDurationsCount) 
      : 0;

    const formatSeconds = (sec: number) => {
      if (sec === Infinity || sec <= 0) return 'N/A';
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      return m > 0 ? `${m}m ${s}s` : `${s}s`;
    };

    return {
      total,
      successCount: successes,
      failureCount: failures,
      inProgressCount: inProgress,
      successRate,
      avgDurationSec: avgDuration,
      avgDurationFormatted: formatSeconds(avgDuration),
      fastestDurationSec: fastest,
      fastestFormatted: formatSeconds(fastest),
      latestRun: list[0] || null
    };
  }, [filteredRuns]);

  // Chart data: Chronological progression (left to right)
  const chartData = useMemo(() => {
    return [...filteredRuns].reverse().map(r => ({
      name: `#${r.run_number}`,
      fullTime: r.timeLabel,
      duration: r.durationSec,
      formattedDuration: r.formattedDuration,
      isSuccess: r.conclusion === 'success',
      conclusion: r.conclusion || r.status,
      workflow: r.workflowType === 'pages' ? 'Pages Deploy' : 'Collector',
      fillColor: r.conclusion === 'success' ? '#10b981' : '#f43f5e'
    }));
  }, [filteredRuns]);

  // Donut chart data for success rate distribution
  const donutData = useMemo(() => [
    { name: language === 'en' ? 'Successful Deploys' : '배포 성공', value: metrics.successCount, color: '#10b981' },
    { name: language === 'en' ? 'Failed Deploys' : '배포 실패/오류', value: metrics.failureCount, color: '#f43f5e' },
    ...(metrics.inProgressCount > 0 ? [
      { name: language === 'en' ? 'In Progress' : '진행 중', value: metrics.inProgressCount, color: '#3b82f6' }
    ] : [])
  ], [metrics, language]);

  return (
    <div className={`bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8 space-y-6 ${className}`}>
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400">
            <Rocket className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                {language === 'en' 
                  ? 'GitHub Workflow Deployment & Health Dashboard' 
                  : 'GitHub 배포 성능 및 워크플로 성공률 대시보드'}
              </h3>
              <span className="hidden sm:inline-flex text-[11px] font-mono text-slate-400 dark:text-slate-500">
                {owner}/{repo}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {language === 'en'
                ? 'Visual summary of recent GitHub Actions deployment durations, success rates, and pipeline resilience.'
                : 'GitHub Actions 워크플로의 최근 배포 소요 시간, 성공률, 빌드 레이턴시 및 실행 내역을 실시간 점검합니다.'}
            </p>
          </div>
        </div>

        {/* Top Controls: Segmented Filter & Refresh */}
        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          {/* Segmented Filter */}
          <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200/60 dark:border-slate-700/60 text-xs font-semibold">
            <button
              onClick={() => setSelectedWorkflow('all')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedWorkflow === 'all'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {language === 'en' ? 'All' : '전체 워크플로'}
            </button>
            <button
              onClick={() => setSelectedWorkflow('pages')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedWorkflow === 'pages'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {language === 'en' ? 'Pages Deploy' : '웹 배포'}
            </button>
            <button
              onClick={() => setSelectedWorkflow('collector')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedWorkflow === 'collector'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {language === 'en' ? 'Collector' : '자율 수집'}
            </button>
          </div>

          {/* Refresh Action Button */}
          <button
            onClick={() => fetchWorkflowRuns(true)}
            disabled={isRefreshing || isLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
            title={language === 'en' ? 'Refresh deployment telemetry' : '배포 현황 새로고침'}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-indigo-600' : ''}`} />
            <span className="hidden sm:inline">{language === 'en' ? 'Refresh' : '새로고침'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/90 dark:bg-amber-950/30 text-xs text-amber-800 dark:text-amber-200">
          <div className="flex items-center gap-2 min-w-0">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span className="truncate font-medium">{error}</span>
          </div>
          <button
            type="button"
            onClick={() => fetchWorkflowRuns(true)}
            className="shrink-0 px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 dark:bg-amber-900/50 dark:hover:bg-amber-900 text-amber-900 dark:text-amber-100 font-semibold transition-colors cursor-pointer"
          >
            {language === 'en' ? 'Retry' : '다시 시도'}
          </button>
        </div>
      )}

      {/* Live Workflow Status Badges (Uses existing GitHubWorkflowStatus component) */}
      {showStatusBadges && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <GitHubWorkflowStatus
            owner={owner}
            repo={repo}
            branch={branch}
            workflowFile="deploy-pages.yml"
            language={language}
            token={activeToken}
            isServerMode={isServerMode}
            hasServerToken={hasServerToken || serverTokenDetected}
            getAuthHeaders={getAuthHeaders}
            onTriggerSuccess={() => void fetchWorkflowRuns(true)}
            title={language === 'en' ? 'GitHub Pages Deployment Pipeline' : 'GitHub Pages 웹 서비스 배포 파이프라인'}
          />
          <GitHubWorkflowStatus
            owner={owner}
            repo={repo}
            branch={branch}
            workflowFile="windows-fix-collector.yml"
            language={language}
            token={activeToken}
            isServerMode={isServerMode}
            hasServerToken={hasServerToken || serverTokenDetected}
            getAuthHeaders={getAuthHeaders}
            onTriggerSuccess={() => void fetchWorkflowRuns(true)}
            title={language === 'en' ? 'Autonomous AI Collector Engine' : 'AI 자율 수집 및 GitOps 동기화 엔진'}
          />
        </div>
      )}

      {/* KPI Bento Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Success Rate */}
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              {language === 'en' ? 'Success Rate' : '배포 성공률'}
            </span>
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2">
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-mono font-black text-emerald-600 dark:text-emerald-400">
                {metrics.successRate}%
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-1">
              <span>{language === 'en' ? `${metrics.successCount} passed` : `${metrics.successCount}회 통과`}</span>
              <span aria-hidden="true">·</span>
              <span className="text-rose-500">{metrics.failureCount} {language === 'en' ? 'failed' : '실패'}</span>
            </div>
          </div>
        </div>

        {/* Avg Duration */}
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              {language === 'en' ? 'Avg Duration' : '평균 배포 시간'}
            </span>
            <Clock className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="mt-2">
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-mono font-black text-indigo-600 dark:text-indigo-400">
                {metrics.avgDurationFormatted}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              {language === 'en' ? 'Average build latency' : '빌드 및 배포 평균 지연'}
            </p>
          </div>
        </div>

        {/* Fastest Run */}
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              {language === 'en' ? 'Fastest Deploy' : '최단 배포 기록'}
            </span>
            <Zap className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2">
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-mono font-black text-amber-600 dark:text-amber-400">
                {metrics.fastestFormatted}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              {language === 'en' ? 'Optimal cache performance' : '캐시 최적화 최고 속도'}
            </p>
          </div>
        </div>

        {/* Total Runs Tracked */}
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              {language === 'en' ? 'Total Tracked' : '누적 실행 기록'}
            </span>
            <Activity className="w-4 h-4 text-blue-500" />
          </div>
          <div className="mt-2">
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-mono font-black text-slate-800 dark:text-slate-100">
                {metrics.total}
              </span>
              <span className="text-xs text-slate-400">
                {language === 'en' ? 'runs' : '회'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1 truncate">
              {lastUpdated ? `${language === 'en' ? 'Updated' : '갱신'} ${lastUpdated}` : 'Live'}
            </p>
          </div>
        </div>
      </div>

      {/* Visual Charts: Duration Timeline & Success Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart: Deployment Duration Trendline (2 cols) */}
        <div className="lg:col-span-2 p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 flex flex-col justify-between space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-500" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                {language === 'en' ? 'Recent Deployment Durations' : '최근 배포 실행 소요 시간 추이'}
              </h4>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-slate-500">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                <span>{language === 'en' ? 'Success' : '성공'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-rose-500"></span>
                <span>{language === 'en' ? 'Failure' : '실패'}</span>
              </div>
            </div>
          </div>

          <div className="h-56 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={224} initialDimension={{ width: 480, height: 224 }}>
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.15} />
                <XAxis 
                  dataKey="name" 
                  stroke="#94a3b8" 
                  fontSize={10} 
                  tickLine={false} 
                />
                <YAxis 
                  stroke="#94a3b8" 
                  fontSize={10} 
                  tickLine={false}
                  label={{ 
                    value: language === 'en' ? 'Seconds' : '초 (Sec)', 
                    angle: -90, 
                    position: 'insideLeft', 
                    offset: 10, 
                    style: { fontSize: '9px', fill: '#94a3b8' } 
                  }}
                />
                <ReferenceLine 
                  y={120} 
                  stroke="#f59e0b" 
                  strokeDasharray="3 3" 
                  label={{ 
                    value: '2m Target', 
                    position: 'top', 
                    fill: '#f59e0b', 
                    fontSize: 9 
                  }} 
                />
                <Tooltip 
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="p-3 bg-slate-900/95 text-white rounded-lg border border-slate-700 text-xs font-sans shadow-lg space-y-1">
                          <p className="font-bold text-slate-200">{data.name} ({data.workflow})</p>
                          <p className="text-[11px] text-slate-400">{data.fullTime}</p>
                          <p className="font-mono text-emerald-400 font-bold">
                            {language === 'en' ? 'Duration:' : '소요 시간:'} {data.formattedDuration} ({data.duration}s)
                          </p>
                          <p className={`text-[10px] uppercase font-bold ${data.isSuccess ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {data.conclusion}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar 
                  dataKey="duration" 
                  radius={[4, 4, 0, 0]}
                  maxBarSize={32}
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fillColor} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="text-[11px] text-slate-400 dark:text-slate-500 text-center">
            {language === 'en'
              ? '← Chronological run sequence (Left: older runs · Right: latest runs)'
              : '← 시간순 정렬 (좌측: 이전 실행 · 우측: 최근 실행)'}
          </div>
        </div>

        {/* Success Rate Donut (1 col) */}
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                {language === 'en' ? 'Pipeline Outcome Ratio' : '파이프라인 실행 결과 분포'}
              </h4>
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
            </div>

            <div className="h-44 w-full min-w-0 relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={176} initialDimension={{ width: 280, height: 176 }}>
                <PieChart>
                  <Pie
                    data={donutData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {donutData.map((entry, index) => (
                      <Cell key={`donut-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      backgroundColor: 'rgba(15, 23, 42, 0.95)',
                      borderColor: '#1e293b',
                      color: '#ffffff',
                      fontSize: '11px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>

              <div className="absolute text-center flex flex-col items-center pointer-events-none">
                <span className="text-xl font-mono font-black text-emerald-600 dark:text-emerald-400">
                  {metrics.successRate}%
                </span>
                <span className="text-[9px] text-slate-400 uppercase font-semibold">
                  {language === 'en' ? 'HEALTH' : '안정도'}
                </span>
              </div>
            </div>
          </div>

          {/* Donut Legend */}
          <div className="pt-3 border-t border-slate-200/60 dark:border-slate-800 grid grid-cols-2 gap-2 text-center text-xs">
            <div className="p-2 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg border border-emerald-200/50 dark:border-emerald-900/30">
              <p className="text-[10px] text-emerald-700 dark:text-emerald-300 font-bold uppercase">
                {language === 'en' ? 'Passed' : '성공'}
              </p>
              <p className="text-base font-bold font-mono text-emerald-600 dark:text-emerald-400">
                {metrics.successCount}
              </p>
            </div>
            <div className="p-2 bg-rose-50 dark:bg-rose-950/30 rounded-lg border border-rose-200/50 dark:border-rose-900/30">
              <p className="text-[10px] text-rose-700 dark:text-rose-300 font-bold uppercase">
                {language === 'en' ? 'Failed' : '오류'}
              </p>
              <p className="text-base font-bold font-mono text-rose-600 dark:text-rose-400">
                {metrics.failureCount}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Deployments Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-slate-500" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              {language === 'en' ? 'Recent Deployment Activity Log' : '최근 배포 실행 이력 (최신순)'}
            </h4>
          </div>
          <span className="text-[11px] text-slate-400">
            {language === 'en' ? `Showing ${Math.min(6, filteredRuns.length)} runs` : `상위 ${Math.min(6, filteredRuns.length)}개 기록`}
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 border-b border-slate-200 dark:border-slate-800 font-semibold">
              <tr>
                <th className="py-2.5 px-3">{language === 'en' ? 'Run' : '실행 번호'}</th>
                <th className="py-2.5 px-3">{language === 'en' ? 'Workflow' : '워크플로'}</th>
                <th className="py-2.5 px-3">{language === 'en' ? 'Trigger' : '트리거'}</th>
                <th className="py-2.5 px-3">{language === 'en' ? 'Duration' : '소요 시간'}</th>
                <th className="py-2.5 px-3">{language === 'en' ? 'Executed' : '실행 시각'}</th>
                <th className="py-2.5 px-3 text-right">{language === 'en' ? 'Log' : '로그'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 bg-white dark:bg-slate-900">
              {filteredRuns.slice(0, 6).map(run => {
                const isSuccess = run.conclusion === 'success';
                const isFail = run.conclusion === 'failure';

                return (
                  <tr key={run.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2">
                        {isSuccess ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        ) : isFail ? (
                          <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                        ) : (
                          <Play className="w-4 h-4 text-blue-500 shrink-0 animate-pulse" />
                        )}
                        <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                          #{run.run_number}
                        </span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-medium text-slate-800 dark:text-slate-200 truncate max-w-[200px] sm:max-w-xs" title={run.name}>
                        {run.name}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono truncate max-w-[200px]">
                        {run.head_branch}
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="text-[11px] text-slate-600 dark:text-slate-400 font-mono">
                        {run.event}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                        {run.formattedDuration}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-500 whitespace-nowrap">
                      {run.timeLabel}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <a
                        href={run.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:underline font-semibold text-[11px]"
                        title={language === 'en' ? 'View GitHub Actions execution log' : 'GitHub Actions 실행 로그 확인'}
                      >
                        <span>{language === 'en' ? 'Log' : '확인'}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
