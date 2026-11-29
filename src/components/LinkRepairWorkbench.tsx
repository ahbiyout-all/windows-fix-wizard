import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  ExternalLink,
  Link2,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  X
} from 'lucide-react';
import { LinkAutoRepairConfig, LinkRepairProposal } from '../types';
import { parseJsonResponse } from '../utils/safeFetch';

interface BrokenIssueEntry {
  id: string;
  code: string;
  title: string;
  category: string;
  sourceUrls: string[];
  brokenLinks: string[];
  lastLinkCheckAt: string | null;
}

interface LinkSummary {
  totalIssuesWithLinks: number;
  checkedIssuesCount: number;
  brokenIssuesCount: number;
  brokenUrlsCount: number;
  pendingProposalsCount: number;
  approvedProposalsCount: number;
  autoAppliedCount?: number;
  freeAiCount?: number;
  geminiFallbackCount?: number;
}

interface LinkRepairWorkbenchProps {
  language: 'ko' | 'en';
  getAuthHeaders: () => Promise<Record<string, string>>;
  onLinksRepaired?: () => void;
}

function isSafeHref(raw: string | undefined): boolean {
  if (!raw || typeof raw !== 'string') return false;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function formatSafeDateTime(raw?: string | null, fallback = '-'): string {
  if (!raw) return fallback;
  const ts = Date.parse(raw);
  return Number.isNaN(ts) ? fallback : new Date(ts).toLocaleString();
}

export const LinkRepairWorkbench: React.FC<LinkRepairWorkbenchProps> = ({
  language,
  getAuthHeaders,
  onLinksRepaired
}) => {
  const isEn = language === 'en';
  const [summary, setSummary] = useState<LinkSummary | null>(null);
  const [autoConfig, setAutoConfig] = useState<LinkAutoRepairConfig | null>(null);
  const [brokenIssues, setBrokenIssues] = useState<BrokenIssueEntry[]>([]);
  const [proposals, setProposals] = useState<LinkRepairProposal[]>([]);
  const [filterMode, setFilterMode] = useState<'auto-applied' | 'pending' | 'broken' | 'all'>('auto-applied');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [isAutoRepairing, setIsAutoRepairing] = useState<boolean>(false);
  const [isSavingConfig, setIsSavingConfig] = useState<boolean>(false);
  const [applyingId, setApplyingId] = useState<string | null>(null);
  const [editingOverrides, setEditingOverrides] = useState<Record<string, string>>({});
  const [statusNotice, setStatusNotice] = useState<{ type: 'success' | 'warning' | 'error'; text: string } | null>(null);

  const loadWorkbench = useCallback(async () => {
    setIsLoading(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/admin/links/proposals', { headers });
      const data = await parseJsonResponse<any>(res);
      if (!data.success) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      setSummary(data.summary);
      if (data.autoRepairConfig) setAutoConfig(data.autoRepairConfig);
      setBrokenIssues(Array.isArray(data.brokenIssues) ? data.brokenIssues : []);
      setProposals(Array.isArray(data.proposals) ? data.proposals : []);
    } catch (err: any) {
      setStatusNotice({ type: 'error', text: err?.message || '링크 교정 워크벤치 조회 실패' });
    } finally {
      setIsLoading(false);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    void loadWorkbench();
  }, [loadWorkbench]);

  const handleToggleConfigFlag = async (
    field: 'enabled' | 'autoApplyVerified' | 'autoSyncGithub',
    nextValue: boolean
  ) => {
    setIsSavingConfig(true);
    setStatusNotice(null);
    try {
      const headers = { ...(await getAuthHeaders()), 'Content-Type': 'application/json' };
      const res = await fetch('/api/admin/links/auto-repair-config', {
        method: 'POST',
        headers,
        body: JSON.stringify({ [field]: nextValue })
      });
      const data = await parseJsonResponse<any>(res);
      if (!data.success) throw new Error(data.error || `HTTP ${res.status}`);
      if (data.autoRepairConfig) setAutoConfig(data.autoRepairConfig);
    } catch (err: any) {
      setStatusNotice({ type: 'error', text: err?.message || '자동 교정 설정 저장 실패' });
    } finally {
      setIsSavingConfig(false);
    }
  };

  const handleScanLinks = async () => {
    setIsScanning(true);
    setStatusNotice(null);
    try {
      const headers = { ...(await getAuthHeaders()), 'Content-Type': 'application/json' };
      const res = await fetch('/api/admin/links/scan', {
        method: 'POST',
        headers,
        body: JSON.stringify({ limit: 40 })
      });
      const data = await parseJsonResponse<any>(res);
      if (!data.success) throw new Error(data.error || `HTTP ${res.status}`);
      setStatusNotice({
        type: data.brokenUrlsFound > 0 ? 'warning' : 'success',
        text: isEn
          ? `Scanned ${data.checkedIssuesCount} issues: ${data.brokenIssuesFound} issues (${data.brokenUrlsFound} URLs) flagged as unreachable.`
          : `문서 ${data.checkedIssuesCount}건 점검 완료 · 깨진 문서 ${data.brokenIssuesFound}건 (URL ${data.brokenUrlsFound}건) 검출`
      });
      await loadWorkbench();
    } catch (err: any) {
      setStatusNotice({ type: 'error', text: err?.message || '링크 스캔 실패' });
    } finally {
      setIsScanning(false);
    }
  };

  const handleRunAutoRepairNow = async (issueId?: string) => {
    setIsAutoRepairing(true);
    setStatusNotice(null);
    try {
      const headers = { ...(await getAuthHeaders()), 'Content-Type': 'application/json' };
      const endpoint = issueId ? '/api/admin/links/propose-repairs' : '/api/admin/links/auto-repair';
      const payload = issueId
        ? { issueId, maxUrls: 4 }
        : { scanLimit: autoConfig?.scanBatchSize || 30, maxRepairs: autoConfig?.maxRepairsPerRun || 6, forceRetryCooldown: true };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });
      const data = await parseJsonResponse<any>(res);
      if (!data.success) throw new Error(data.error || `HTTP ${res.status}`);

      const report = data.report;
      const repairedCount = report?.autoAppliedCount ?? data.autoAppliedCount ?? data.createdCount ?? 0;
      const freeCount = report?.freeAiRepairedCount ?? data.freeAiRepairedCount ?? 0;
      const geminiCount = report?.geminiFallbackRepairedCount ?? data.geminiFallbackRepairedCount ?? 0;
      const healedCount = report?.selfHealedCount ?? data.selfHealedCount ?? 0;
      const ghNote = report?.githubSyncNote || data.githubSyncNote || '';

      setStatusNotice({
        type: repairedCount > 0 || healedCount > 0 ? 'success' : 'warning',
        text: isEn
          ? `Auto-repair finished: ${repairedCount} applied (Free AI ${freeCount}, Gemini fallback ${geminiCount}), ${healedCount} self-healed.${ghNote ? ` ${ghNote}` : ''}`
          : `자동 교정 완료: ${repairedCount}건 즉시 반영 (무료 AI ${freeCount}건 · Gemini 폴백 ${geminiCount}건) · 자가 치유 ${healedCount}건${ghNote ? ` · ${ghNote}` : ''}`
      });
      await loadWorkbench();
      if (repairedCount > 0 || healedCount > 0) {
        onLinksRepaired?.();
      }
    } catch (err: any) {
      setStatusNotice({ type: 'error', text: err?.message || '무료 AI 자동 교정 실행 실패' });
    } finally {
      setIsAutoRepairing(false);
    }
  };

  const handleApplyProposal = async (
    proposalId: string | null,
    action: 'approve' | 'reject',
    approveAllPending = false
  ) => {
    setApplyingId(approveAllPending ? 'ALL' : proposalId);
    setStatusNotice(null);
    try {
      const headers = { ...(await getAuthHeaders()), 'Content-Type': 'application/json' };
      const overrideUrl = proposalId ? editingOverrides[proposalId]?.trim() : undefined;
      const res = await fetch('/api/admin/links/apply', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          proposalId,
          action,
          approveAllPending,
          ...(overrideUrl ? { overrideUrl } : {})
        })
      });
      const data = await parseJsonResponse<any>(res);
      if (!data.success) throw new Error(data.error || `HTTP ${res.status}`);
      setStatusNotice({
        type: 'success',
        text: action === 'reject'
          ? (isEn ? `Rejected ${data.rejectedCount} proposal(s).` : `제안 ${data.rejectedCount}건 보류 처리했습니다.`)
          : (isEn ? `Applied ${data.appliedCount} official Microsoft URL(s) to knowledge base.` : `공식 Microsoft 참고 URL ${data.appliedCount}건을 지식베이스에 반영했습니다.`)
      });
      await loadWorkbench();
      if (action === 'approve' && data.appliedCount > 0) {
        onLinksRepaired?.();
      }
    } catch (err: any) {
      setStatusNotice({ type: 'error', text: err?.message || '교정 적용 실패' });
    } finally {
      setApplyingId(null);
    }
  };

  const autoAppliedCount = useMemo(
    () => proposals.filter((p) => p.status === 'approved').length,
    [proposals]
  );

  const filteredProposals = useMemo(() => {
    if (filterMode === 'auto-applied') return proposals.filter((p) => p.status === 'approved');
    if (filterMode === 'pending') return proposals.filter((p) => p.status === 'pending');
    return proposals;
  }, [proposals, filterMode]);

  const formatTriggerLabel = (trigger?: string) => {
    switch (trigger) {
      case 'scheduler-6h':
        return isEn ? '6h Schedule' : '6시간 자동 스케줄';
      case 'github-actions':
        return 'GitHub Actions';
      case 'maintenance':
        return isEn ? 'Maintenance' : '정기 유지보수';
      default:
        return isEn ? 'Manual Run' : '수동 실행';
    }
  };

  const formatAiTierLabel = (prop: LinkRepairProposal) => {
    if (prop.aiTier === 'keyless') {
      return isEn ? `Keyless AI (${prop.aiProviderUsed || 'free'})` : `무키 AI (${prop.aiProviderUsed || 'free'})`;
    }
    if (prop.aiTier === 'free-key') {
      return isEn ? `Free Tier (${prop.aiProviderUsed || 'free'})` : `무료 티어 (${prop.aiProviderUsed || 'free'})`;
    }
    if (prop.aiTier === 'gemini-search') {
      return isEn ? 'Gemini Search Fallback' : 'Gemini Search 폴백';
    }
    if (prop.aiTier === 'manual') {
      return isEn ? 'Admin Override' : '관리자 수동 교정';
    }
    return prop.aiProviderUsed || 'Gemini Search';
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
      {/* Header & Primary Actions */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Link2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {isEn
                ? 'Autonomous Broken-Link Detector & Microsoft URL Auto-Repair'
                : '깨진 참고 링크 자동 탐지 & 공식 Microsoft URL 자동 교정 워크벤치'}
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {isEn
              ? 'Every 6 hours (backend + GitHub Actions), scans dead references, queries keyless/free AI models first with Gemini Search fallback, verifies HTTP 200 on official Microsoft docs, auto-applies fixes, and syncs to GitHub.'
              : '매 6시간(백엔드 · GitHub Actions)마다 깨진 링크를 스캔하고 무키·무료 AI 우선 탐색(실패 시 Gemini Search 폴백)과 HTTP 200 검증을 통과한 공식 Microsoft URL로 즉시 자동 교정·GitHub 동기화합니다.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={isScanning || isAutoRepairing}
            onClick={() => void handleScanLinks()}
            className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Search className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
            <span>{isScanning ? (isEn ? 'Scanning...' : '스캔 중...') : (isEn ? 'Scan Links (40)' : '링크 순환 스캔 (40건)')}</span>
          </button>

          <button
            type="button"
            disabled={isAutoRepairing || isScanning}
            onClick={() => void handleRunAutoRepairNow()}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className={`w-3.5 h-3.5 ${isAutoRepairing ? 'animate-spin' : ''}`} />
            <span>{isAutoRepairing ? (isEn ? 'Auto-Repairing...' : '무료 AI 자동 교정 중...') : (isEn ? 'Run Free-AI Auto-Repair' : '무료 AI 즉시 자동 교정')}</span>
          </button>

          {(summary?.pendingProposalsCount || 0) > 0 && (
            <button
              type="button"
              disabled={applyingId !== null}
              onClick={() => void handleApplyProposal(null, 'approve', true)}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isEn ? `Approve All (${summary?.pendingProposalsCount})` : `대기 일괄 승인 (${summary?.pendingProposalsCount})`}</span>
            </button>
          )}
        </div>
      </div>

      {/* 6-Hour Automation Policy Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 text-xs">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <label className="inline-flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              disabled={isSavingConfig}
              checked={autoConfig?.enabled ?? true}
              onChange={(e) => void handleToggleConfigFlag('enabled', e.target.checked)}
              className="rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500"
            />
            <span className="font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap">
              {isEn ? '6h Auto-Repair Active' : '6시간 주기 자동 교정'}
            </span>
          </label>

          <label className="inline-flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              disabled={isSavingConfig}
              checked={autoConfig?.autoApplyVerified ?? true}
              onChange={(e) => void handleToggleConfigFlag('autoApplyVerified', e.target.checked)}
              className="rounded border-slate-300 dark:border-slate-600 text-emerald-600 focus:ring-emerald-500"
            />
            <span className="font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap">
              {isEn ? 'Auto-Apply HTTP 200 Matches' : 'HTTP 200 검증 시 즉시 반영'}
            </span>
          </label>

          <label className="inline-flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              disabled={isSavingConfig}
              checked={autoConfig?.autoSyncGithub ?? true}
              onChange={(e) => void handleToggleConfigFlag('autoSyncGithub', e.target.checked)}
              className="rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500"
            />
            <span className="font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap">
              {isEn ? 'Auto-Sync GitHub Repo' : 'GitHub 저장소 자동 커밋'}
            </span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
          <span>{isEn ? 'Free AI -> Gemini Search' : '무료 AI 우선 · Search 폴백'}</span>
          <span aria-hidden="true">·</span>
          <span>
            {isEn ? 'Last:' : '최근:'}{' '}
            {formatSafeDateTime(autoConfig?.lastAutoRepairAt, isEn ? 'Not run yet' : '대기 중')}
          </span>
          {autoConfig?.nextAutoRepairAt && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                {isEn ? 'Next:' : '다음:'} {formatSafeDateTime(autoConfig.nextAutoRepairAt)}
              </span>
            </>
          )}
          <button
            type="button"
            onClick={() => void loadWorkbench()}
            className="ml-1 inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline cursor-pointer whitespace-nowrap"
            title={isEn ? 'Refresh workbench' : '상태 새로고침'}
          >
            <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isEn ? 'Checked Docs' : '점검 완료 문서'}</div>
            <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
              {summary.checkedIssuesCount} / {summary.totalIssuesWithLinks}
            </div>
          </div>
          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isEn ? 'Broken URLs' : '검출된 깨진 링크'}</div>
            <div className={`text-lg font-bold font-mono tabular-nums mt-0.5 ${summary.brokenUrlsCount > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
              {summary.brokenUrlsCount}
            </div>
          </div>
          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isEn ? 'Auto-Applied / Repaired' : '자동 교정 · 반영 누적'}</div>
            <div className="text-lg font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400 mt-0.5">
              {summary.approvedProposalsCount}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums mt-0.5">
              {isEn ? 'Free AI' : '무료 AI'} {summary.freeAiCount ?? 0} · {isEn ? 'Gemini' : 'Search 폴백'} {summary.geminiFallbackCount ?? 0}
            </div>
          </div>
          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{isEn ? 'Pending Queue' : '승인 대기 교정안'}</div>
            <div className="text-lg font-bold font-mono tabular-nums text-blue-600 dark:text-blue-400 mt-0.5">
              {summary.pendingProposalsCount}
            </div>
          </div>
        </div>
      )}

      {statusNotice && (
        <div
          className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
            statusNotice.type === 'success'
              ? 'border-emerald-200 dark:border-emerald-800/60 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
              : statusNotice.type === 'warning'
                ? 'border-amber-200 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300'
                : 'border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300'
          }`}
        >
          {statusNotice.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : statusNotice.type === 'warning' ? (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{statusNotice.text}</span>
        </div>
      )}

      {/* Segmented Filter Switch */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-3">
        {[
          { id: 'auto-applied', labelKo: `자동 교정 반영 (${autoAppliedCount})`, labelEn: `Repaired History (${autoAppliedCount})` },
          { id: 'broken', labelKo: `깨진 링크 이슈 (${brokenIssues.length})`, labelEn: `Broken Issues (${brokenIssues.length})` },
          { id: 'pending', labelKo: `승인 대기 (${summary?.pendingProposalsCount ?? 0})`, labelEn: `Pending (${summary?.pendingProposalsCount ?? 0})` },
          { id: 'all', labelKo: `전체 이력 (${proposals.length})`, labelEn: `All History (${proposals.length})` }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterMode(tab.id as any)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              filterMode === tab.id
                ? 'bg-slate-900 dark:bg-blue-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {isEn ? tab.labelEn : tab.labelKo}
          </button>
        ))}
      </div>

      {/* Main Content */}
      {isLoading ? (
        <div className="space-y-2.5">
          {[1, 2].map((i) => (
            <div key={i} className="h-24 rounded-xl bg-slate-100 dark:bg-slate-800/40 animate-pulse" />
          ))}
        </div>
      ) : filterMode === 'broken' ? (
        brokenIssues.length === 0 ? (
          <div className="p-6 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
            <ShieldCheck className="w-6 h-6 text-emerald-500 mx-auto mb-2" />
            {isEn ? 'All inspected reference links are healthy and reachable.' : '현재 점검된 이슈 중 깨진 참고 링크가 0건입니다.'}
          </div>
        ) : (
          <div className="space-y-3">
            {brokenIssues.map((issue) => (
              <div key={issue.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/30 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    <span className="font-mono text-blue-600 dark:text-blue-400 mr-2">{issue.code}</span>
                    {issue.title}
                  </div>
                  <button
                    type="button"
                    disabled={isAutoRepairing}
                    onClick={() => void handleRunAutoRepairNow(issue.id)}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {isEn ? 'Repair with Free AI' : '무료 AI 즉시 교정'}
                  </button>
                </div>
                <div className="space-y-1">
                  {issue.brokenLinks.map((bUrl) => (
                    <div key={bUrl} className="text-[11px] font-mono text-rose-600 dark:text-rose-400 break-all">
                      [BROKEN] {bUrl}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )
      ) : filteredProposals.length === 0 ? (
        <div className="p-6 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400 space-y-3">
          <ShieldCheck className="w-6 h-6 text-emerald-500 mx-auto" />
          <p>
            {isEn
              ? 'No repair records in this view yet. Run Free-AI Auto-Repair to inspect links and heal broken references automatically.'
              : '표시할 교정 이력이 없습니다. 상단 "무료 AI 즉시 자동 교정"으로 스캔과 자동 교정을 지금 실행할 수 있습니다.'}
          </p>
          <button
            type="button"
            disabled={isAutoRepairing}
            onClick={() => void handleRunAutoRepairNow()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isEn ? 'Run Free-AI Auto-Repair' : '무료 AI 즉시 자동 교정 실행'}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredProposals.map((prop) => {
            const overrideVal = editingOverrides[prop.id] ?? prop.proposedUrl;
            const isPending = prop.status === 'pending';
            const canOpenHref = isSafeHref(overrideVal);
            return (
              <div
                key={prop.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/30 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    <span className="font-mono text-blue-600 dark:text-blue-400 mr-2">{prop.issueCode || prop.issueId}</span>
                    {prop.issueTitle}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    <span className={prop.aiTier === 'gemini-search' ? 'text-amber-600 dark:text-amber-400' : 'text-blue-600 dark:text-blue-400'}>
                      {formatAiTierLabel(prop)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatTriggerLabel(prop.triggerSource)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-emerald-600 dark:text-emerald-400">
                      HTTP {prop.verifiedHttpStatus || 200} · {prop.groundingDomain}
                    </span>
                    {prop.githubSynced && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-600 dark:text-emerald-400">GitHub Synced</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className={prop.status === 'approved' ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : prop.status === 'rejected' ? 'text-slate-400' : 'text-amber-600'}>
                      {prop.autoApplied ? 'AUTO-APPLIED' : prop.status.toUpperCase()}
                    </span>
                  </div>
                </div>

                {/* Before vs After Diff */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-lg border border-rose-200/80 dark:border-rose-900/50 bg-rose-50/40 dark:bg-rose-950/20">
                    <div className="text-[11px] font-semibold text-rose-700 dark:text-rose-300 mb-1">
                      {isEn ? 'Broken Original URL' : '기존 깨진 참고 URL'} ({prop.originalHttpStatus || 'Unreachable'})
                    </div>
                    <div className="font-mono text-[11px] text-rose-800 dark:text-rose-200 break-all">
                      {prop.originalUrl}
                    </div>
                  </div>

                  <div className="p-3 rounded-lg border border-emerald-200/80 dark:border-emerald-900/50 bg-emerald-50/40 dark:bg-emerald-950/20 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                        {isEn ? 'Verified Microsoft Replacement' : '검증된 공식 Microsoft URL'}
                      </span>
                      {canOpenHref && (
                        <a
                          href={overrideVal}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap"
                        >
                          <span>Check</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                    {isPending ? (
                      <input
                        type="url"
                        value={overrideVal}
                        onChange={(e) => setEditingOverrides((prev) => ({ ...prev, [prop.id]: e.target.value }))}
                        className="w-full px-2.5 py-1.5 rounded-md bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-800 font-mono text-[11px] text-slate-900 dark:text-slate-100"
                      />
                    ) : (
                      <div className="font-mono text-[11px] text-emerald-900 dark:text-emerald-200 break-all">
                        {prop.proposedUrl}
                      </div>
                    )}
                    <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-slate-500 dark:text-slate-400">
                      {prop.reason && <span>{prop.reason}</span>}
                      {prop.resolvedAt && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{formatSafeDateTime(prop.resolvedAt)}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {isPending && (
                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      disabled={applyingId !== null}
                      onClick={() => void handleApplyProposal(prop.id, 'reject')}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Reject' : '보류'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={applyingId !== null}
                      onClick={() => void handleApplyProposal(prop.id, 'approve')}
                      className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Approve & Update Issue' : '승인 및 이슈 URL 교체'}</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
