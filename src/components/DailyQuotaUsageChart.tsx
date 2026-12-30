import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  BarChart,
  AreaChart,
  Bar,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  Sparkles,
  TrendingUp,
  AlertTriangle,
  RefreshCw,
  BarChart2,
  Activity,
  Info,
  Globe,
  Github,
  Database,
  CheckCircle2,
  Zap
} from 'lucide-react';
import { parseJsonResponse } from '../utils/safeFetch';
import { getAdminAuthHeaders } from '../utils/adminAuth';

export interface DailyQuotaRecord {
  date: string;
  dayLabel: string;
  jamstackReads: number;
  indexedDbQueries: number;
  serverDbReads: number;
  serverDbWrites: number;
  gitopsSyncs: number;
  geminiRequests: number;
  keylessAiRequests?: number;
  totalAiRequests?: number;
  geminiTokens: number;
  geminiRequestsQuota: number;
  readQuotaPercent: number;
  writeQuotaPercent: number;
  geminiQuotaPercent: number;
  status: 'safe' | 'warning' | 'critical';
}

interface DailyQuotaUsageChartProps {
  language: 'ko' | 'en';
}

// Preset standard free tier quotas
const GEMINI_REQUESTS_QUOTA = 1500;

export const DailyQuotaUsageChart: React.FC<DailyQuotaUsageChartProps> = ({ language = 'ko' }) => {
  const [timeRange, setTimeRange] = useState<'7' | '14' | '30'>('14');
  const [serviceView, setServiceView] = useState<'all' | 'jamstack' | 'gemini' | 'database'>('all');
  const [records, setRecords] = useState<DailyQuotaRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState<string>('');
  const [dataSourceMode, setDataSourceMode] = useState<'live' | 'baseline'>('live');
  const [fetchWarning, setFetchWarning] = useState<string | null>(null);
  const [chartType, setChartType] = useState<'composed' | 'bar' | 'area'>('composed');
  const [gitopsSchedule, setGitopsSchedule] = useState<{ enabled: boolean; scheduleCron: string; expectedDailySyncs: number }>({
    enabled: true,
    scheduleCron: '17 */3 * * *',
    expectedDailySyncs: 8
  });

  // Generate baseline records for Jamstack & Gemini usage
  const generateBaselineRecords = useCallback((days: number): DailyQuotaRecord[] => {
    const list: DailyQuotaRecord[] = [];
    const now = Date.now();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now - i * 86400000);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const dateStr = `${yyyy}-${mm}-${dd}`;
      const dayLabel = `${mm}/${dd}`;

      const dayCycle = (days - i) % 7;
      const weekendFactor = dayCycle === 0 || dayCycle === 6 ? 0.8 : 1.2;
      
      const isSpikeDay = i === 2 || i === 8;
      const baseJamstack = Math.round((18000 + Math.sin((days - i) * 0.7) * 5500 + (isSpikeDay ? 22000 : 0)) * weekendFactor);
      const baseIdb = Math.round((42000 + Math.cos((days - i) * 0.5) * 12000 + (isSpikeDay ? 35000 : 0)) * weekendFactor);
      const baseServerDbRead = Math.round((1200 + Math.sin((days - i) * 0.4) * 400 + (isSpikeDay ? 1500 : 0)) * weekendFactor);
      const baseServerDbWrite = Math.round((240 + Math.cos((days - i) * 0.3) * 80 + (isSpikeDay ? 300 : 0)) * weekendFactor);
      const baseGitops = 8; // 8 runs/day (3h cron)
      const baseGemini = Math.round((280 + Math.sin((days - i) * 0.8) * 140 + (isSpikeDay ? 420 : 0)) * weekendFactor);
      const baseTokens = baseGemini * 1150;

      const geminiPct = parseFloat(((baseGemini / GEMINI_REQUESTS_QUOTA) * 100).toFixed(1));

      let status: 'safe' | 'warning' | 'critical' = 'safe';
      if (geminiPct >= 90) {
        status = 'critical';
      } else if (geminiPct >= 70) {
        status = 'warning';
      }

      list.push({
        date: dateStr,
        dayLabel,
        jamstackReads: baseJamstack,
        indexedDbQueries: baseIdb,
        serverDbReads: baseServerDbRead,
        serverDbWrites: baseServerDbWrite,
        gitopsSyncs: baseGitops,
        geminiRequests: baseGemini,
        geminiTokens: baseTokens,
        geminiRequestsQuota: GEMINI_REQUESTS_QUOTA,
        readQuotaPercent: 0,
        writeQuotaPercent: 0,
        geminiQuotaPercent: geminiPct,
        status
      });
    }
    return list;
  }, []);

  const fetchDailyUsage = useCallback(async (forceRefresh = false) => {
    setIsLoading(true);
    // Instant Cache Hydration: Only hydrate when cached mode is 'live' and already includes today's KST date
    const cacheKey = `winfix_daily_quota_${timeRange}`;
    if (forceRefresh) {
      try { sessionStorage.removeItem(cacheKey); } catch (_) {}
    } else {
      try {
        const cached = sessionStorage.getItem(cacheKey);
        if (cached) {
          const parsed = JSON.parse(cached);
          const todayKst = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' }).format(new Date());
          const lastRecDate = Array.isArray(parsed?.records) && parsed.records.length > 0
            ? String(parsed.records[parsed.records.length - 1]?.date || '')
            : '';
          if (
            parsed &&
            parsed.sourceMode === 'live' &&
            Array.isArray(parsed.records) &&
            parsed.records.length > 0 &&
            lastRecDate === todayKst &&
            (Date.now() - parsed.timestamp < 2 * 60 * 1000)
          ) {
            setRecords(parsed.records);
            setDataSourceMode('live');
            setLastRefreshed(parsed.lastRefreshed || new Date().toLocaleTimeString());
            const cachedToday = parsed.records[parsed.records.length - 1];
            if (cachedToday) {
              window.dispatchEvent(new CustomEvent('winfix:quota-updated', { detail: cachedToday }));
            }
            setIsLoading(false);
            return;
          }
        }
      } catch (_) {}
    }

    try {
      const headers = getAdminAuthHeaders();
      const res = await fetch(`/api/admin/daily-quota-stats?days=${timeRange}`, { headers });
      if (res.ok) {
        const data = await parseJsonResponse<any>(res);
        if (data?.summary?.gitopsSchedule) {
          setGitopsSchedule({
            enabled: data.summary.gitopsSchedule.enabled !== false,
            scheduleCron: String(data.summary.gitopsSchedule.scheduleCron || '17 */3 * * *'),
            expectedDailySyncs: Number(data.summary.gitopsSchedule.expectedDailySyncs ?? 8)
          });
        }
        if (data && data.success && Array.isArray(data.records) && data.records.length > 0) {
          const normalized: DailyQuotaRecord[] = data.records.map((r: any) => {
            const geminiRequests = Number(r.geminiRequests ?? 0);
            const keylessAiRequests = Number(r.keylessAiRequests ?? 0);
            const totalAiRequests = Number(r.totalAiRequests ?? (geminiRequests + keylessAiRequests));
            const serverDbReads = Number(r.serverDbReads ?? r.firestoreReads ?? 0);
            const serverDbWrites = Number(r.serverDbWrites ?? r.firestoreWrites ?? 0);

            return {
              date: r.date || '',
              dayLabel: r.dayLabel || '',
              jamstackReads: Number(r.jamstackReads ?? 0),
              indexedDbQueries: Number(r.indexedDbQueries ?? 0),
              serverDbReads,
              serverDbWrites,
              gitopsSyncs: Number(r.gitopsSyncs ?? 0),
              geminiRequests,
              keylessAiRequests,
              totalAiRequests,
              geminiTokens: Number(r.geminiTokens ?? 0),
              geminiRequestsQuota: Number(r.geminiRequestsQuota ?? GEMINI_REQUESTS_QUOTA),
              readQuotaPercent: 0,
              writeQuotaPercent: 0,
              geminiQuotaPercent: Number(r.geminiQuotaPercent ?? parseFloat(((geminiRequests / GEMINI_REQUESTS_QUOTA) * 100).toFixed(1))),
              status: r.status || 'safe'
            };
          });
          setRecords(normalized);
          setDataSourceMode('live');
          setFetchWarning(null);
          const timeStr = new Date().toLocaleTimeString();
          setLastRefreshed(timeStr);
          const latestToday = normalized[normalized.length - 1];
          if (latestToday) {
            window.dispatchEvent(new CustomEvent('winfix:quota-updated', { detail: latestToday }));
          }
          try {
            sessionStorage.setItem(cacheKey, JSON.stringify({ records: normalized, sourceMode: 'live', lastRefreshed: timeStr, timestamp: Date.now() }));
          } catch (_) {}
          return;
        }
      }
      const statusDetail = !headers.Authorization
        ? (language === 'en' ? 'Admin session required for live metrics' : '관리자 세션 미인증 상태로 실시간 통계 대신 추정 모델을 표시합니다')
        : (language === 'en' ? `Live telemetry unavailable (HTTP ${res.status})` : `실시간 사용량 조회에 실패해 추정 모델을 표시합니다 (HTTP ${res.status})`);
      setFetchWarning(statusDetail);
      const baseline = generateBaselineRecords(parseInt(timeRange, 10));
      setRecords(baseline);
      setDataSourceMode('baseline');
      setLastRefreshed(new Date().toLocaleTimeString());
    } catch (err) {
      console.warn('Loading client baseline for Jamstack & Gemini metrics:', err);
      setFetchWarning(
        language === 'en'
          ? 'Network error fetching live quota telemetry; displaying baseline model.'
          : '서버 연결 지연으로 실시간 할당량 통계를 불러오지 못해 기준치 추정 모델을 표시합니다.'
      );
      const baseline = generateBaselineRecords(parseInt(timeRange, 10));
      setRecords(baseline);
      setDataSourceMode('baseline');
      setLastRefreshed(new Date().toLocaleTimeString());
    } finally {
      setIsLoading(false);
    }
  }, [timeRange, generateBaselineRecords, language]);

  useEffect(() => {
    fetchDailyUsage();
  }, [fetchDailyUsage]);

  useEffect(() => {
    const onQuotaRefresh = () => {
      ['7', '14', '30'].forEach((d) => {
        try { sessionStorage.removeItem(`winfix_daily_quota_${d}`); } catch (_) {}
      });
      void fetchDailyUsage(true);
    };
    window.addEventListener('winfix:quota-refresh', onQuotaRefresh);
    return () => window.removeEventListener('winfix:quota-refresh', onQuotaRefresh);
  }, [fetchDailyUsage]);

  const filteredRecords = useMemo(() => {
    const days = parseInt(timeRange, 10);
    return records.slice(-days);
  }, [records, timeRange]);

  const todayRecord = useMemo(() => {
    if (filteredRecords.length === 0) {
      return {
        jamstackReads: 0,
        indexedDbQueries: 0,
        serverDbReads: 0,
        serverDbWrites: 0,
        gitopsSyncs: 0,
        geminiRequests: 0,
        keylessAiRequests: 0,
        totalAiRequests: 0,
        geminiQuotaPercent: 0,
        readQuotaPercent: 0,
        writeQuotaPercent: 0,
        status: 'safe' as const
      };
    }
    const last = filteredRecords[filteredRecords.length - 1];
    const geminiRequests = Number(last.geminiRequests ?? 0);
    const keylessAiRequests = Number(last.keylessAiRequests ?? 0);
    const totalAiRequests = Number(last.totalAiRequests ?? (geminiRequests + keylessAiRequests));
    return {
      jamstackReads: Number(last.jamstackReads ?? 0),
      indexedDbQueries: Number(last.indexedDbQueries ?? 0),
      serverDbReads: Number(last.serverDbReads ?? 0),
      serverDbWrites: Number(last.serverDbWrites ?? 0),
      gitopsSyncs: Number(last.gitopsSyncs ?? 0),
      geminiRequests,
      keylessAiRequests,
      totalAiRequests,
      geminiQuotaPercent: Number(last.geminiQuotaPercent ?? 0),
      readQuotaPercent: 0,
      writeQuotaPercent: 0,
      status: last.status || 'safe'
    };
  }, [filteredRecords]);

  const isApproachingQuota = useMemo(() => {
    return (todayRecord.geminiQuotaPercent || 0) >= 70;
  }, [todayRecord]);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
      {/* Top Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-6">
        <div className="flex items-start sm:items-center gap-3">
          <div className="p-2.5 bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-emerald-500/10 border border-indigo-200 dark:border-indigo-800/60 rounded-xl text-indigo-600 dark:text-indigo-400 shrink-0">
            <BarChart2 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                {language === 'en' ? 'Daily Jamstack & Gemini API Quota Monitor' : 'Jamstack 정적 피드 & Gemini API 사용량 모니터'}
              </h2>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                dataSourceMode === 'live'
                  ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                  : 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
              }`}>
                {dataSourceMode === 'live'
                  ? 'Recharts Live'
                  : (language === 'en' ? 'Baseline Estimate' : '기준치 추정 모델')}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
              {language === 'en'
                ? 'Monitors Jamstack static feed traffic, Gemini AI daily requests (1,500 RPD), and Local Server DB operations (Zero Cloud Quota).'
                : '정적 Jamstack 피드, Gemini AI 일일 무료 한도(1,500회 RPD), 그리고 로컬 서버 DB 처리량(클라우드 쿼터 0 소모) 트렌드를 실시간 시각화합니다.'}
            </p>
          </div>
        </div>

        {/* Global Action / Refresh Controls */}
        <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold">
            <button
              onClick={() => setTimeRange('7')}
              className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                timeRange === '7'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              7D
            </button>
            <button
              onClick={() => setTimeRange('14')}
              className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                timeRange === '14'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              14D
            </button>
            <button
              onClick={() => setTimeRange('30')}
              className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                timeRange === '30'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              30D
            </button>
          </div>

          <button
            onClick={() => fetchDailyUsage(true)}
            disabled={isLoading}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
            title="최신 사용량 동기화"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-indigo-500' : ''}`} />
            <span className="hidden sm:inline">{isLoading ? (language === 'en' ? 'Updating...' : '갱신 중...') : (language === 'en' ? 'Refresh' : '새로고침')}</span>
          </button>
        </div>
      </div>

      {/* Quota Efficiency Ratio Visualization */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-5 rounded-2xl border border-blue-100 dark:border-blue-900/40 bg-blue-50/20 dark:bg-blue-950/10">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" />
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                {language === 'en' ? 'Engine Efficiency & Quota Savings' : '엔진 효율성 및 할당량 절감 지표'}
              </h4>
            </div>
            <span className="text-[10px] font-mono text-slate-400">Real-time Ratio</span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* Efficiency Pie Chart */}
            <div className="w-32 h-32 min-w-0 shrink-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={128} minHeight={128} initialDimension={{ width: 128, height: 128 }}>
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Local/DB', value: Math.max(1, (todayRecord.indexedDbQueries || 0) + (todayRecord.serverDbReads || 0)) },
                      { name: 'External AI', value: todayRecord.totalAiRequests || todayRecord.geminiRequests || 0 }
                    ]}
                    cx="50%"
                    cy="50%"
                    innerRadius={30}
                    outerRadius={45}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    <Cell fill="#3b82f6" />
                    <Cell fill="#6366f1" />
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', fontSize: '10px', backgroundColor: '#0f172a', border: 'none', color: '#fff' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="flex-1 grid grid-cols-2 gap-4 w-full">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-tight">
                  {language === 'en' ? 'Local/Server DB Ops' : '로컬 · 파일 DB 처리 (무과금)'}
                </p>
                <div className="text-lg font-black text-slate-900 dark:text-slate-100 font-mono">
                  {(() => {
                    const localOps = (todayRecord.indexedDbQueries || 0) + (todayRecord.serverDbReads || 0) + (todayRecord.serverDbWrites || 0);
                    const ai = todayRecord.totalAiRequests || todayRecord.geminiRequests || 0;
                    const total = localOps + ai;
                    return total > 0 ? Math.round((localOps / total) * 100) : 100;
                  })()}%
                </div>
                <p className="text-[9px] text-slate-500">Served by File DB & IndexedDB</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-tight">
                  {language === 'en' ? 'External AI Calls' : '외부 AI 호출 (Gemini+키리스)'}
                </p>
                <div className="text-lg font-black text-slate-900 dark:text-slate-100 font-mono">
                  {(todayRecord.totalAiRequests || todayRecord.geminiRequests || 0).toLocaleString()}건
                </div>
                <p className="text-[9px] text-slate-500">Gemini {todayRecord.geminiRequests} · Keyless {todayRecord.keylessAiRequests || 0}</p>
              </div>
              <div className="col-span-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-[10px] text-slate-600 dark:text-slate-400 leading-tight">
                  {language === 'en' 
                    ? '100% Serverless Jamstack & Local DB architecture completely eliminates cloud database costs.' 
                    : '100% 서버리스 Jamstack 및 로컬 파일 DB 전환으로 클라우드 데이터베이스 비용을 영구 제거했습니다.'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-emerald-100 dark:border-emerald-900/40 bg-emerald-50/20 dark:bg-emerald-950/10 flex flex-col justify-center">
          {(() => {
            const count = filteredRecords.length || 1;
            const avgDailyLocal = filteredRecords.reduce((acc, r) => acc + (r.indexedDbQueries || 0) + (r.jamstackReads || 0), 0) / count;
            const monthlyQueries = avgDailyLocal * 30;
            const monthlyMillions = (monthlyQueries / 1_000_000).toFixed(2);
            const estimatedUsd = ((avgDailyLocal / 67920) * 428.5).toFixed(2);
            return (
              <>
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                  <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    {language === 'en' ? 'Estimated Monthly Savings' : '예상 월간 비용 절감액'}
                  </h5>
                </div>
                <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono mb-1">
                  ${estimatedUsd}
                </div>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  {language === 'en'
                    ? `Projected from ${monthlyMillions}M+ monthly local/CDN queries bypassing paid cloud tiers.`
                    : `유료 클라우드 티어를 우회하는 월간 약 ${monthlyMillions}M건의 로컬·CDN 쿼리 실측치 기반 추정 절감액입니다.`}
                </p>
              </>
            );
          })()}
        </div>
      </div>

      {/* Fallback Warning Banner */}
      {dataSourceMode === 'baseline' && fetchWarning && (
        <div className="p-3.5 rounded-xl border border-amber-300/80 dark:border-amber-700/70 bg-amber-50/70 dark:bg-amber-950/30 flex items-center justify-between gap-3 text-xs text-amber-900 dark:text-amber-200">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>{fetchWarning}</span>
          </div>
          <button
            type="button"
            onClick={() => fetchDailyUsage(true)}
            className="px-2.5 py-1 rounded-lg bg-amber-200/70 hover:bg-amber-300/80 dark:bg-amber-900/60 dark:hover:bg-amber-800/70 font-semibold shrink-0 cursor-pointer"
          >
            {language === 'en' ? 'Retry' : '다시 시도'}
          </button>
        </div>
      )}

      {/* Quota Warning Banner */}
      {isApproachingQuota && (
        <div className="p-4 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50/80 dark:bg-amber-950/30 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5 animate-pulse" />
          <div className="text-xs text-amber-900 dark:text-amber-200 space-y-1">
            <p className="font-bold">
              {language === 'en'
                ? 'Notice: Gemini AI Daily Request Approach (>70% limit)'
                : '경고: Gemini AI 일일 무료 호출 한도 70% 접근 감지'}
            </p>
            <p className="text-amber-700 dark:text-amber-300 leading-relaxed">
              {language === 'en'
                ? 'Gemini AI API requests are approaching 1,500 RPD free limits. Static troubleshooting searches remain 100% operational via Jamstack & IndexedDB with zero quota limits.'
                : 'Gemini AI 호출량이 일일 1,500회 상한선에 접근 중입니다. 기본 정적 지식검색은 Jamstack 및 IndexedDB로 100% 무중단 지속 운영됩니다.'}
            </p>
          </div>
        </div>
      )}

      {/* Bento Grid: Today's Active Engine Meters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Static Jamstack Feed */}
        <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/30 dark:bg-emerald-950/20 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span className="font-semibold flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300">
                <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Jamstack Feed Reads
              </span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                ● ZERO QUOTA
              </span>
            </div>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-xl font-mono font-black text-slate-900 dark:text-slate-100">
                {(todayRecord?.jamstackReads ?? 0).toLocaleString()}
              </span>
              <span className="text-xs text-emerald-600 dark:text-emerald-400 font-mono font-semibold">Unlimited CDN</span>
            </div>
          </div>
          <div className="mt-3">
            <div className="w-full h-2 bg-emerald-200 dark:bg-emerald-900/60 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full w-full animate-pulse" />
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1.5">
              {language === 'en' ? 'Served via data/issues.json CDN & GitHub Pages' : 'data/issues.json 피드 기반 100% 정적 서비스'}
            </p>
          </div>
        </div>

        {/* Metric 2: Server DB Operations (Zero Cloud Dependency) */}
        <div className="p-4 rounded-xl border border-blue-200 dark:border-blue-800/60 bg-blue-50/30 dark:bg-blue-950/20 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span className="font-semibold flex items-center gap-1.5 text-blue-800 dark:text-blue-300">
                <Database className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                Server DB Operations
              </span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-500/20 text-blue-700 dark:text-blue-300 border border-blue-500/30 font-mono">
                ● LOCAL FILE
              </span>
            </div>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-xl font-mono font-black text-slate-900 dark:text-slate-100">
                {(todayRecord?.serverDbReads ?? 0).toLocaleString()}
              </span>
              <span className="text-xs text-slate-400 font-mono">ops (Zero Quota)</span>
            </div>
          </div>
          <div className="mt-3">
            <div className="w-full h-2 bg-blue-200 dark:bg-blue-900/60 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full w-full" />
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1.5">
              {language === 'en' ? 'Served via Local JSON DB & IndexedDB (Zero Cloud Quota)' : '로컬 JSON DB 및 IndexedDB 기반 (클라우드 할당량 0 소모)'}
            </p>
          </div>
        </div>

        {/* Metric 3: Gemini & Keyless AI API Requests */}
        <div className="p-4 rounded-xl border border-indigo-200 dark:border-indigo-800/60 bg-indigo-50/30 dark:bg-indigo-950/20 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span className="font-semibold flex items-center gap-1.5 text-indigo-800 dark:text-indigo-300">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                AI Engine Calls (Gemini / Keyless)
              </span>
              <span className="font-mono text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                {todayRecord?.geminiQuotaPercent ?? 0}%
              </span>
            </div>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-xl font-mono font-black text-slate-900 dark:text-slate-100">
                {(todayRecord?.totalAiRequests ?? ((todayRecord?.geminiRequests ?? 0) + (todayRecord?.keylessAiRequests ?? 0))).toLocaleString()}
              </span>
              <span className="text-xs text-slate-400 font-mono">
                ({todayRecord?.geminiRequests ?? 0} Gemini · {todayRecord?.keylessAiRequests ?? 0} Keyless)
              </span>
            </div>
          </div>
          <div className="mt-3">
            <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  (todayRecord?.geminiQuotaPercent ?? 0) >= 90
                    ? 'bg-rose-500'
                    : (todayRecord?.geminiQuotaPercent ?? 0) >= 70
                      ? 'bg-amber-500'
                      : 'bg-indigo-500'
                }`}
                style={{ width: `${Math.min(todayRecord?.geminiQuotaPercent ?? 0, 100)}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-400 mt-1.5">
              {(GEMINI_REQUESTS_QUOTA - (todayRecord?.geminiRequests ?? 0)).toLocaleString()} {language === 'en' ? 'Gemini requests remaining today' : '회 Gemini 무료 한도 잔여'}
            </p>
          </div>
        </div>

        {/* Metric 4: GitHub Actions GitOps Sync */}
        <div className="p-4 rounded-xl border border-purple-200 dark:border-purple-800/60 bg-purple-50/30 dark:bg-purple-950/20 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span className="font-semibold flex items-center gap-1.5 text-purple-800 dark:text-purple-300">
                <Github className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                GitOps Auto-Collector
              </span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30">
                {!gitopsSchedule.enabled
                  ? 'Paused'
                  : gitopsSchedule.expectedDailySyncs > 0
                    ? `${Math.max(1, Math.round(24 / gitopsSchedule.expectedDailySyncs))}h Cron`
                    : 'Cron'}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1 font-mono">
                <CheckCircle2 className="w-4 h-4 text-purple-500 shrink-0" />
                {todayRecord?.gitopsSyncs ?? 0} / {gitopsSchedule.expectedDailySyncs} Syncs Today
              </span>
            </div>
          </div>
          <div className="mt-3 text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
            {language === 'en'
              ? `Automated scheduled workflow (${gitopsSchedule.scheduleCron}) updates data/issues.json in GitHub Pages repository.`
              : `매 ${Math.max(1, Math.round(24 / Math.max(1, gitopsSchedule.expectedDailySyncs)))}시간 주기(${gitopsSchedule.scheduleCron})로 최신 이슈를 AI 수집하여 GitHub 저장소로 자동 커밋·배포합니다.`}
          </div>
        </div>
      </div>

      {/* Main Chart Navigation Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold w-fit">
          <button
            onClick={() => setServiceView('all')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              serviceView === 'all'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-indigo-500" />
            <span>{language === 'en' ? 'All Engines' : '전체 엔진 추이'}</span>
          </button>
          <button
            onClick={() => setServiceView('jamstack')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              serviceView === 'jamstack'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Globe className="w-3.5 h-3.5 text-emerald-500" />
            <span>Jamstack Static Feed</span>
          </button>
          <button
            onClick={() => setServiceView('gemini')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              serviceView === 'gemini'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            <span>Gemini AI (1,500 RPD)</span>
          </button>
          <button
            onClick={() => setServiceView('database')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              serviceView === 'database'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Database className="w-3.5 h-3.5 text-orange-500" />
            <span>Database (Cloud/Local)</span>
          </button>
        </div>

        {/* View Mode (Composed / Bar / Area) */}
        <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
          <span>{language === 'en' ? 'Style:' : '차트 스타일:'}</span>
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5 border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setChartType('composed')}
              className={`px-2 py-0.5 rounded cursor-pointer ${chartType === 'composed' ? 'bg-white dark:bg-slate-700 font-bold text-slate-900 dark:text-slate-100' : ''}`}
            >
              Composed
            </button>
            <button
              onClick={() => setChartType('bar')}
              className={`px-2 py-0.5 rounded cursor-pointer ${chartType === 'bar' ? 'bg-white dark:bg-slate-700 font-bold text-slate-900 dark:text-slate-100' : ''}`}
            >
              Bar
            </button>
            <button
              onClick={() => setChartType('area')}
              className={`px-2 py-0.5 rounded cursor-pointer ${chartType === 'area' ? 'bg-white dark:bg-slate-700 font-bold text-slate-900 dark:text-slate-100' : ''}`}
            >
              Area
            </button>
          </div>
        </div>
      </div>

      {/* Primary Recharts Visualization */}
      <div className="p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-indigo-500" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              {serviceView === 'jamstack'
                ? (language === 'en' ? 'Daily Jamstack Feed & IndexedDB Operations (Zero Quota Limit)' : 'Jamstack 정적 피드 & IndexedDB 쿼리 트렌드 (무제한 CDN)')
                : serviceView === 'gemini'
                  ? (language === 'en' ? 'Daily Gemini Requests vs Free Quota (1,500 RPD)' : '일일 Gemini API 요청 수 및 1,500 RPD 한계선')
                  : (language === 'en' ? 'Combined Jamstack Feed & Gemini AI Engine Trends' : '통합 Jamstack 정적 엔진 및 Gemini AI 연산 추이')}
            </h4>
          </div>

          <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
            {lastRefreshed && (
              <span>{language === 'en' ? 'Refreshed:' : '동기화:'} {lastRefreshed}</span>
            )}
          </div>
        </div>

        {/* Recharts Container */}
        <div className="h-72 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={288} initialDimension={{ width: 640, height: 288 }}>
            {(() => {
              const showJamstack = serviceView === 'all' || serviceView === 'jamstack';
              const showDatabase = serviceView === 'all' || serviceView === 'database';
              const showGemini = serviceView === 'all' || serviceView === 'gemini';
              const showSecondaryAxis = serviceView === 'all' || serviceView === 'gemini';
              const dbAxisId = serviceView === 'database' ? 'primary' : 'secondary';

              const sharedChildren = (
                <>
                  <defs>
                    <linearGradient id="colorJamstack" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="colorIndexedDb" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="colorServerReads" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="colorGemini" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.15} />
                  <XAxis dataKey="dayLabel" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis
                    yAxisId="primary"
                    orientation="left"
                    stroke="#10b981"
                    fontSize={10}
                    tickLine={false}
                    domain={[0, (dataMax: number) => Math.max(serviceView === 'database' ? 1000 : 5000, dataMax * 1.15)]}
                    tickFormatter={(val) => val >= 1000 ? `${(val / 1000).toFixed(0)}k` : `${val}`}
                  />
                  {showSecondaryAxis && (
                    <YAxis
                      yAxisId="secondary"
                      orientation="right"
                      stroke="#6366f1"
                      fontSize={10}
                      tickLine={false}
                      domain={[0, (dataMax: number) => Math.max(1800, dataMax * 1.2)]}
                      tickFormatter={(val) => val >= 1000 ? `${(val / 1000).toFixed(1)}k` : `${val}`}
                    />
                  )}
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      backgroundColor: 'rgba(15, 23, 42, 0.96)',
                      borderColor: '#334155',
                      color: '#ffffff',
                      fontSize: '11px',
                      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)'
                    }}
                    formatter={(value: any, name: any) => [(Number(value) || 0).toLocaleString(), name]}
                    labelFormatter={(label) => `날짜: ${label}`}
                  />
                  <Legend verticalAlign="top" height={36} iconSize={10} wrapperStyle={{ fontSize: '11px' }} />
                  {showGemini && (
                    <ReferenceLine
                      yAxisId="secondary"
                      y={GEMINI_REQUESTS_QUOTA}
                      stroke="#6366f1"
                      strokeDasharray="4 4"
                      label={{
                        value: 'Gemini Quota (1.5k)',
                        fill: '#818cf8',
                        fontSize: 9,
                        position: 'insideTopRight'
                      }}
                    />
                  )}
                </>
              );

              if (chartType === 'bar') {
                return (
                  <BarChart data={filteredRecords} margin={{ top: 20, right: 20, left: 0, bottom: 5 }}>
                    {sharedChildren}
                    {showJamstack && (
                      <>
                        <Bar yAxisId="primary" dataKey="jamstackReads" name={language === 'en' ? 'Jamstack Reads' : 'Jamstack 정적 피드'} fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={16} />
                        <Bar yAxisId="primary" dataKey="indexedDbQueries" name={language === 'en' ? 'IndexedDB Queries' : 'IndexedDB 로컬 검색'} fill="#06b6d4" radius={[4, 4, 0, 0]} maxBarSize={16} />
                      </>
                    )}
                    {showDatabase && (
                      <>
                        <Bar yAxisId={dbAxisId} dataKey="serverDbReads" name={language === 'en' ? 'Server DB Reads' : '서버 DB 읽기연산'} fill="#f59e0b" radius={[4, 4, 0, 0]} maxBarSize={16} />
                        <Bar yAxisId={dbAxisId} dataKey="serverDbWrites" name={language === 'en' ? 'Server DB Writes' : '서버 DB 쓰기연산'} fill="#a855f7" radius={[4, 4, 0, 0]} maxBarSize={16} />
                      </>
                    )}
                    {showGemini && (
                      <Bar yAxisId="secondary" dataKey="geminiRequests" name={language === 'en' ? 'Gemini AI Calls' : 'Gemini AI 진단 호출'} fill="#6366f1" radius={[4, 4, 0, 0]} maxBarSize={16} />
                    )}
                  </BarChart>
                );
              }

              if (chartType === 'area') {
                return (
                  <AreaChart data={filteredRecords} margin={{ top: 20, right: 20, left: 0, bottom: 5 }}>
                    {sharedChildren}
                    {showJamstack && (
                      <>
                        <Area yAxisId="primary" type="monotone" dataKey="jamstackReads" name={language === 'en' ? 'Jamstack Reads' : 'Jamstack 정적 피드'} stroke="#10b981" fillOpacity={1} fill="url(#colorJamstack)" strokeWidth={2} />
                        <Area yAxisId="primary" type="monotone" dataKey="indexedDbQueries" name={language === 'en' ? 'IndexedDB Queries' : 'IndexedDB 로컬 검색'} stroke="#06b6d4" fillOpacity={1} fill="url(#colorIndexedDb)" strokeWidth={2} />
                      </>
                    )}
                    {showDatabase && (
                      <>
                        <Area yAxisId={dbAxisId} type="monotone" dataKey="serverDbReads" name={language === 'en' ? 'Server DB Reads' : '서버 DB 읽기연산'} stroke="#f59e0b" fillOpacity={1} fill="url(#colorServerReads)" strokeWidth={2} />
                        <Area yAxisId={dbAxisId} type="monotone" dataKey="serverDbWrites" name={language === 'en' ? 'Server DB Writes' : '서버 DB 쓰기연산'} stroke="#a855f7" fillOpacity={0.15} fill="#a855f7" strokeWidth={2} />
                      </>
                    )}
                    {showGemini && (
                      <Area yAxisId="secondary" type="monotone" dataKey="geminiRequests" name={language === 'en' ? 'Gemini AI Calls' : 'Gemini AI 진단 호출'} stroke="#6366f1" fillOpacity={1} fill="url(#colorGemini)" strokeWidth={2.5} />
                    )}
                  </AreaChart>
                );
              }

              return (
                <ComposedChart data={filteredRecords} margin={{ top: 20, right: 20, left: 0, bottom: 5 }}>
                  {sharedChildren}
                  {showJamstack && (
                    <>
                      <Area yAxisId="primary" type="monotone" dataKey="jamstackReads" name={language === 'en' ? 'Jamstack Reads' : 'Jamstack 정적 피드'} stroke="#10b981" fillOpacity={1} fill="url(#colorJamstack)" strokeWidth={2} />
                      <Bar yAxisId="primary" dataKey="indexedDbQueries" name={language === 'en' ? 'IndexedDB Queries' : 'IndexedDB 로컬 검색'} fill="#06b6d4" radius={[4, 4, 0, 0]} maxBarSize={16} />
                    </>
                  )}
                  {showDatabase && (
                    <>
                      <Bar yAxisId={dbAxisId} dataKey="serverDbReads" name={language === 'en' ? 'Server DB Reads' : '서버 DB 읽기연산'} fill="#f59e0b" radius={[4, 4, 0, 0]} maxBarSize={16} />
                      <Bar yAxisId={dbAxisId} dataKey="serverDbWrites" name={language === 'en' ? 'Server DB Writes' : '서버 DB 쓰기연산'} fill="#a855f7" radius={[4, 4, 0, 0]} maxBarSize={16} />
                    </>
                  )}
                  {showGemini && (
                    <Line yAxisId="secondary" type="monotone" dataKey="geminiRequests" name={language === 'en' ? 'Gemini AI Calls' : 'Gemini AI 진단 호출'} stroke="#6366f1" strokeWidth={3} dot={{ r: 3, fill: '#6366f1' }} activeDot={{ r: 6 }} />
                  )}
                </ComposedChart>
              );
            })()}
          </ResponsiveContainer>
        </div>

        {/* Legend / Guide Footnote */}
        <div className="pt-4 border-t border-slate-200/50 dark:border-slate-800/80 mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" />
              <span>{language === 'en' ? 'Jamstack' : '정적 피드'}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-blue-500 inline-block" />
              <span>{language === 'en' ? 'Server DB' : '서버 DB'}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block" />
              <span>{language === 'en' ? 'Gemini AI' : 'AI 호출수'}</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-slate-400">
            <Info className="w-3.5 h-3.5" />
            <span>{language === 'en' ? 'Monitoring dual-layer architecture (Jamstack Static + Server DB Engine)' : '이중 레이어 아키텍처 (정적 Jamstack + 서버 DB 엔진) 통합 모니터링 중'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
