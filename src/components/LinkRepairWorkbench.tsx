import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Ban,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Link2,
  RefreshCw,
  RotateCcw,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Trash2,
  X
} from 'lucide-react';
import { LinkAutoRepairConfig, LinkRepairProposal } from '../types';
import { parseJsonResponse } from '../utils/safeFetch';

type BrokenReasonCode =
  | 'malformed'
  | 'generic'
  | 'off-topic'
  | 'blocked-source'
  | 'cooldown'
  | 'unreachable';

interface BrokenUrlDetail {
  url: string;
  reasonCode: BrokenReasonCode;
  cooldownUntil: string | null;
}

interface BrokenIssueEntry {
  id: string;
  code: string;
  title: string;
  category: string;
  sourceUrls: string[];
  brokenLinks: string[];
  brokenDetails?: BrokenUrlDetail[];
  lastLinkCheckAt: string | null;
}

interface BlockedSourceEntry {
  pattern: string;
  failCount: number;
  blocked: boolean;
  lastFailedAt: string;
  sampleUrl: string;
  reason: string;
}

interface CooldownEntry {
  url: string;
  until: string;
}

interface SkippedRepairItem {
  issueId: string;
  brokenUrl: string;
  reason: string;
}

interface LinkSummary {
  totalIssuesWithLinks: number;
  checkedIssuesCount: number;
  remainingUncheckedCount?: number;
  brokenIssuesCount: number;
  brokenUrlsCount: number;
  pendingProposalsCount: number;
  approvedProposalsCount: number;
  rejectedProposalsCount?: number;
  autoAppliedCount?: number;
  freeAiCount?: number;
  geminiFallbackCount?: number;
  blockedSourcesCount?: number;
  trackedSourcesCount?: number;
  activeCooldownsCount?: number;
}

interface UrlVerifyState {
  checking: boolean;
  valid?: boolean;
  status?: number | null;
  reason?: string;
}

interface LinkRepairWorkbenchProps {
  language: 'ko' | 'en';
  getAuthHeaders: () => Promise<Record<string, string>>;
  onLinksRepaired?: () => void;
}

type WorkbenchTab = 'broken' | 'pending' | 'auto-applied' | 'blocked' | 'all';
type TierFilter = 'all' | 'free' | 'gemini' | 'manual';

const PAGE_SIZE = 20;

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
  if (Number.isNaN(ts)) return fallback;
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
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
  const [blockedSources, setBlockedSources] = useState<BlockedSourceEntry[]>([]);
  const [cooldownEntries, setCooldownEntries] = useState<CooldownEntry[]>([]);
  const [proposals, setProposals] = useState<LinkRepairProposal[]>([]);

  const [filterMode, setFilterMode] = useState<WorkbenchTab>('auto-applied');
  const didPickInitialTabRef = useRef(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<TierFilter>('all');
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);

  const [isLoading, setIsLoading] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [isAutoRepairing, setIsAutoRepairing] = useState(false);
  const [repairingIssueId, setRepairingIssueId] = useState<string | null>(null);
  const [isSavingConfig, setIsSavingConfig] = useState(false);
  const [isClearingCooldowns, setIsClearingCooldowns] = useState(false);
  const [updatingSourcePattern, setUpdatingSourcePattern] = useState<string | null>(null);
  const [applyingId, setApplyingId] = useState<string | null>(null);

  const [showPolicySettings, setShowPolicySettings] = useState(false);
  const [draftIntervalHours, setDraftIntervalHours] = useState(6);
  const [draftScanBatch, setDraftScanBatch] = useState(30);
  const [draftMaxRepairs, setDraftMaxRepairs] = useState(6);

  const [editingOverrides, setEditingOverrides] = useState<Record<string, string>>({});
  const [verifyStates, setVerifyStates] = useState<Record<string, UrlVerifyState>>({});
  const [copiedUrlKey, setCopiedUrlKey] = useState<string | null>(null);
  const [skippedDetails, setSkippedDetails] = useState<SkippedRepairItem[]>([]);
  const [showSkippedDetails, setShowSkippedDetails] = useState(false);
  const [statusNotice, setStatusNotice] = useState<{
    type: 'success' | 'warning' | 'error';
    text: string;
  } | null>(null);

  const loadWorkbench = useCallback(async () => {
    setIsLoading(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/admin/links/proposals', { headers });
      const data = await parseJsonResponse<any>(res);
      if (!data.success) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      const nextSummary: LinkSummary = data.summary;
      const nextBroken: BrokenIssueEntry[] = Array.isArray(data.brokenIssues) ? data.brokenIssues : [];
      const nextProposals: LinkRepairProposal[] = Array.isArray(data.proposals) ? data.proposals : [];
      const nextBlocked: BlockedSourceEntry[] = Array.isArray(data.blockedSources) ? data.blockedSources : [];
      const nextCooldowns: CooldownEntry[] = Array.isArray(data.cooldownEntries) ? data.cooldownEntries : [];

      setSummary(nextSummary);
      setBrokenIssues(nextBroken);
      setProposals(nextProposals);
      setBlockedSources(nextBlocked);
      setCooldownEntries(nextCooldowns);

      if (data.autoRepairConfig) {
        setAutoConfig(data.autoRepairConfig);
        setDraftIntervalHours(Number(data.autoRepairConfig.intervalHours) || 6);
        setDraftScanBatch(Number(data.autoRepairConfig.scanBatchSize) || 30);
        setDraftMaxRepairs(Number(data.autoRepairConfig.maxRepairsPerRun) || 6);
      }

      if (!didPickInitialTabRef.current) {
        didPickInitialTabRef.current = true;
        if ((nextSummary?.pendingProposalsCount || 0) > 0) {
          setFilterMode('pending');
        } else if (nextBroken.length > 0) {
          setFilterMode('broken');
        } else {
          setFilterMode('auto-applied');
        }
      }
    } catch (err: any) {
      setStatusNotice({
        type: 'error',
        text: err?.message || (isEn ? 'Failed to load link repair workbench.' : '링크 교정 워크벤치 조회 실패')
      });
    } finally {
      setIsLoading(false);
    }
  }, [getAuthHeaders, isEn]);

  useEffect(() => {
    void loadWorkbench();
  }, [loadWorkbench]);

  useEffect(() => {
    setVisibleLimit(PAGE_SIZE);
  }, [filterMode, searchQuery, tierFilter]);

  const handleCopyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedUrlKey(key);
      window.setTimeout(() => {
        setCopiedUrlKey((prev) => (prev === key ? null : prev));
      }, 1600);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const handleSaveConfig = async (patch: Partial<LinkAutoRepairConfig>) => {
    setIsSavingConfig(true);
    setStatusNotice(null);
    try {
      const headers = { ...(await getAuthHeaders()), 'Content-Type': 'application/json' };
      const res = await fetch('/api/admin/links/auto-repair-config', {
        method: 'POST',
        headers,
        body: JSON.stringify(patch)
      });
      const data = await parseJsonResponse<any>(res);
      if (!data.success) throw new Error(data.error || `HTTP ${res.status}`);
      if (data.autoRepairConfig) {
        setAutoConfig(data.autoRepairConfig);
        setDraftIntervalHours(Number(data.autoRepairConfig.intervalHours) || 6);
        setDraftScanBatch(Number(data.autoRepairConfig.scanBatchSize) || 30);
        setDraftMaxRepairs(Number(data.autoRepairConfig.maxRepairsPerRun) || 6);
      }
      if ('intervalHours' in patch || 'scanBatchSize' in patch || 'maxRepairsPerRun' in patch) {
        setShowPolicySettings(false);
        setStatusNotice({
          type: 'success',
          text: isEn ? 'Auto-repair schedule policy updated.' : '자동 교정 주기 및 배치 설정을 저장했습니다.'
        });
      }
    } catch (err: any) {
      setStatusNotice({
        type: 'error',
        text: err?.message || (isEn ? 'Failed to save policy.' : '자동 교정 설정 저장 실패')
      });
    } finally {
      setIsSavingConfig(false);
    }
  };

  const handleScanLinks = async () => {
    setIsScanning(true);
    setStatusNotice(null);
    setSkippedDetails([]);
    setShowSkippedDetails(false);
    try {
      const headers = { ...(await getAuthHeaders()), 'Content-Type': 'application/json' };
      const res = await fetch('/api/admin/links/scan', {
        method: 'POST',
        headers,
        body: JSON.stringify({ limit: autoConfig?.scanBatchSize || 40 })
      });
      const data = await parseJsonResponse<any>(res);
      if (!data.success) throw new Error(data.error || `HTTP ${res.status}`);
      const rem = typeof data.remainingUncheckedCount === 'number' ? data.remainingUncheckedCount : null;
      setStatusNotice({
        type: data.brokenUrlsFound > 0 ? 'warning' : 'success',
        text: isEn
          ? `Scanned ${data.checkedIssuesCount} docs: ${data.brokenIssuesFound} issues (${data.brokenUrlsFound} URLs) flagged${rem !== null ? ` · ${rem} unchecked remaining` : ''}.`
          : `문서 ${data.checkedIssuesCount}건 점검 완료 · 깨진 문서 ${data.brokenIssuesFound}건 (URL ${data.brokenUrlsFound}건)${rem !== null ? ` · 미점검 ${rem}건 남음` : ''}`
      });
      await loadWorkbench();
    } catch (err: any) {
      setStatusNotice({
        type: 'error',
        text: err?.message || (isEn ? 'Link scan failed.' : '링크 스캔 실패')
      });
    } finally {
      setIsScanning(false);
    }
  };

  const handleRunAutoRepairNow = async (issueId?: string) => {
    setIsAutoRepairing(true);
    setRepairingIssueId(issueId || null);
    setStatusNotice(null);
    setSkippedDetails([]);
    setShowSkippedDetails(false);
    try {
      const headers = { ...(await getAuthHeaders()), 'Content-Type': 'application/json' };
      const endpoint = issueId ? '/api/admin/links/propose-repairs' : '/api/admin/links/auto-repair';
      const payload = issueId
        ? { issueId, maxUrls: 4 }
        : {
            scanLimit: autoConfig?.scanBatchSize || 30,
            maxRepairs: autoConfig?.maxRepairsPerRun || 6,
            forceRetryCooldown: true
          };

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
      const skipped: SkippedRepairItem[] = Array.isArray(data.skipped) ? data.skipped : [];

      if (skipped.length > 0) {
        setSkippedDetails(skipped);
        if (repairedCount === 0 && healedCount === 0) {
          setShowSkippedDetails(true);
        }
      }

      setStatusNotice({
        type: repairedCount > 0 || healedCount > 0 ? 'success' : 'warning',
        text: isEn
          ? `Repair finished: ${repairedCount} applied (Free AI ${freeCount}, Gemini ${geminiCount}), ${healedCount} self-healed${skipped.length > 0 ? `, ${skipped.length} skipped` : ''}.${ghNote ? ` ${ghNote}` : ''}`
          : `교정 완료: ${repairedCount}건 반영 (무료 AI ${freeCount}건 · Gemini 폴백 ${geminiCount}건) · 자가 복구 ${healedCount}건${skipped.length > 0 ? ` · 건너뜀 ${skipped.length}건` : ''}${ghNote ? ` · ${ghNote}` : ''}`
      });
      await loadWorkbench();
      if (repairedCount > 0 || healedCount > 0) {
        onLinksRepaired?.();
      }
    } catch (err: any) {
      setStatusNotice({
        type: 'error',
        text: err?.message || (isEn ? 'Auto-repair failed.' : '자동 교정 실행 실패')
      });
    } finally {
      setIsAutoRepairing(false);
      setRepairingIssueId(null);
    }
  };

  const handleVerifyOverrideUrl = async (proposalId: string, url: string) => {
    const trimmed = url.trim();
    if (!trimmed) return;
    setVerifyStates((prev) => ({ ...prev, [proposalId]: { checking: true } }));
    try {
      const headers = { ...(await getAuthHeaders()), 'Content-Type': 'application/json' };
      const res = await fetch('/api/admin/links/verify-url', {
        method: 'POST',
        headers,
        body: JSON.stringify({ url: trimmed })
      });
      const data = await parseJsonResponse<any>(res);
      if (!data.success) throw new Error(data.error || `HTTP ${res.status}`);
      setVerifyStates((prev) => ({
        ...prev,
        [proposalId]: {
          checking: false,
          valid: Boolean(data.valid),
          status: data.status ?? null,
          reason: data.reason || ''
        }
      }));
      if (data.valid && data.finalUrl && data.finalUrl !== trimmed) {
        setEditingOverrides((prev) => ({ ...prev, [proposalId]: data.finalUrl }));
      }
    } catch (err: any) {
      setVerifyStates((prev) => ({
        ...prev,
        [proposalId]: {
          checking: false,
          valid: false,
          status: null,
          reason: err?.message || (isEn ? 'Verification failed' : 'URL 검증 요청 실패')
        }
      }));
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
        text:
          action === 'reject'
            ? isEn
              ? `Rejected ${data.rejectedCount} proposal(s).`
              : `제안 ${data.rejectedCount}건을 보류 처리했습니다.`
            : isEn
              ? `Applied ${data.appliedCount} official Microsoft URL(s).`
              : `공식 Microsoft 참고 URL ${data.appliedCount}건을 반영했습니다.`
      });
      await loadWorkbench();
      if (action === 'approve' && data.appliedCount > 0) {
        onLinksRepaired?.();
      }
    } catch (err: any) {
      setStatusNotice({
        type: 'error',
        text: err?.message || (isEn ? 'Failed to apply repair.' : '교정 적용 실패')
      });
    } finally {
      setApplyingId(null);
    }
  };

  const handleBlockedSourceAction = async (pattern: string, action: 'unblock' | 'block' | 'delete') => {
    setUpdatingSourcePattern(pattern);
    setStatusNotice(null);
    try {
      const headers = { ...(await getAuthHeaders()), 'Content-Type': 'application/json' };
      const res = await fetch('/api/admin/links/blocked-sources', {
        method: 'POST',
        headers,
        body: JSON.stringify({ pattern, action })
      });
      const data = await parseJsonResponse<any>(res);
      if (!data.success) throw new Error(data.error || `HTTP ${res.status}`);
      setBlockedSources(Array.isArray(data.blockedSources) ? data.blockedSources : []);
      setSummary((prev) =>
        prev
          ? {
              ...prev,
              blockedSourcesCount: data.blockedSourcesCount ?? prev.blockedSourcesCount,
              trackedSourcesCount: Array.isArray(data.blockedSources) ? data.blockedSources.length : prev.trackedSourcesCount
            }
          : prev
      );
      setStatusNotice({
        type: 'success',
        text:
          action === 'unblock'
            ? isEn
              ? `Unblocked pattern: ${pattern}`
              : `출처 패턴 차단을 해제했습니다: ${pattern}`
            : action === 'block'
              ? isEn
                ? `Blocked pattern: ${pattern}`
                : `출처 패턴을 다시 차단했습니다: ${pattern}`
              : isEn
                ? `Removed pattern record: ${pattern}`
                : `출처 패턴 기록을 삭제했습니다: ${pattern}`
      });
    } catch (err: any) {
      setStatusNotice({
        type: 'error',
        text: err?.message || (isEn ? 'Failed to update source pattern.' : '출처 패턴 상태 변경 실패')
      });
    } finally {
      setUpdatingSourcePattern(null);
    }
  };

  const handleClearCooldowns = async (targetUrl?: string) => {
    setIsClearingCooldowns(true);
    setStatusNotice(null);
    try {
      const headers = { ...(await getAuthHeaders()), 'Content-Type': 'application/json' };
      const res = await fetch('/api/admin/links/clear-cooldowns', {
        method: 'POST',
        headers,
        body: JSON.stringify(targetUrl ? { url: targetUrl } : {})
      });
      const data = await parseJsonResponse<any>(res);
      if (!data.success) throw new Error(data.error || `HTTP ${res.status}`);
      setStatusNotice({
        type: 'success',
        text: isEn
          ? `Cleared ${data.clearedCount} retry cooldown(s).`
          : `재시도 대기(24시간 쿨다운) ${data.clearedCount}건을 해제했습니다.`
      });
      await loadWorkbench();
    } catch (err: any) {
      setStatusNotice({
        type: 'error',
        text: err?.message || (isEn ? 'Failed to clear cooldowns.' : '재시도 대기 해제 실패')
      });
    } finally {
      setIsClearingCooldowns(false);
    }
  };

  const autoAppliedCount = useMemo(
    () => proposals.filter((p) => p.status === 'approved').length,
    [proposals]
  );

  const blockedOnlyCount = useMemo(
    () => blockedSources.filter((s) => s.blocked).length,
    [blockedSources]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredBrokenIssues = useMemo(() => {
    if (!normalizedQuery) return brokenIssues;
    return brokenIssues.filter((issue) => {
      const hay = `${issue.code} ${issue.title} ${issue.category} ${issue.brokenLinks.join(' ')}`.toLowerCase();
      return hay.includes(normalizedQuery);
    });
  }, [brokenIssues, normalizedQuery]);

  const filteredBlockedSources = useMemo(() => {
    if (!normalizedQuery) return blockedSources;
    return blockedSources.filter((entry) => {
      const hay = `${entry.pattern} ${entry.sampleUrl} ${entry.reason}`.toLowerCase();
      return hay.includes(normalizedQuery);
    });
  }, [blockedSources, normalizedQuery]);

  const filteredProposals = useMemo(() => {
    return proposals.filter((p) => {
      if (filterMode === 'auto-applied' && p.status !== 'approved') return false;
      if (filterMode === 'pending' && p.status !== 'pending') return false;
      if (tierFilter === 'free' && p.aiTier !== 'keyless' && p.aiTier !== 'free-key') return false;
      if (tierFilter === 'gemini' && p.aiTier !== 'gemini-search') return false;
      if (tierFilter === 'manual' && p.aiTier !== 'manual') return false;
      if (normalizedQuery) {
        const hay = `${p.issueCode || ''} ${p.issueTitle || ''} ${p.originalUrl} ${p.proposedUrl} ${p.aiProviderUsed || ''} ${p.aiModelUsed || ''} ${p.reason || ''}`.toLowerCase();
        if (!hay.includes(normalizedQuery)) return false;
      }
      return true;
    });
  }, [proposals, filterMode, tierFilter, normalizedQuery]);

  const visibleProposals = filteredProposals.slice(0, visibleLimit);
  const visibleBrokenIssues = filteredBrokenIssues.slice(0, visibleLimit);

  const formatTriggerLabel = (trigger?: string) => {
    switch (trigger) {
      case 'scheduler-6h':
        return isEn ? '6h Schedule' : '6시간 스케줄';
      case 'github-actions':
        return 'GitHub Actions';
      case 'maintenance':
        return isEn ? 'Maintenance' : '정기 점검';
      default:
        return isEn ? 'Manual' : '수동 실행';
    }
  };

  const formatAiTierLabel = (prop: LinkRepairProposal) => {
    if (prop.aiTier === 'keyless') {
      return isEn ? `Keyless (${prop.aiProviderUsed || 'free'})` : `무키 AI (${prop.aiProviderUsed || 'free'})`;
    }
    if (prop.aiTier === 'free-key') {
      return isEn ? `Free Tier (${prop.aiProviderUsed || 'free'})` : `무료 티어 (${prop.aiProviderUsed || 'free'})`;
    }
    if (prop.aiTier === 'gemini-search') {
      return isEn ? 'Gemini Search' : 'Gemini Search 폴백';
    }
    if (prop.aiTier === 'manual') {
      return isEn ? 'Admin Override' : '관리자 수동';
    }
    return prop.aiProviderUsed || 'Gemini Search';
  };

  const formatStatusLabel = (prop: LinkRepairProposal) => {
    if (prop.status === 'approved') {
      return prop.autoApplied ? (isEn ? 'Auto-applied' : '자동 반영') : isEn ? 'Approved' : '승인 반영';
    }
    if (prop.status === 'rejected') {
      return isEn ? 'Rejected' : '보류됨';
    }
    return isEn ? 'Pending' : '승인 대기';
  };

  const formatBrokenReason = (code: BrokenReasonCode) => {
    switch (code) {
      case 'malformed':
        return { text: isEn ? 'Invalid path' : '잘못된 경로', tone: 'text-rose-700 dark:text-rose-300' };
      case 'generic':
        return { text: isEn ? 'Generic landing' : '포괄 랜딩', tone: 'text-amber-700 dark:text-amber-300' };
      case 'off-topic':
        return { text: isEn ? 'Off-topic' : '주제 불일치', tone: 'text-amber-700 dark:text-amber-300' };
      case 'blocked-source':
        return { text: isEn ? 'Blocked source' : '차단 출처', tone: 'text-rose-700 dark:text-rose-300' };
      case 'cooldown':
        return { text: isEn ? '24h cooldown' : '재시도 대기', tone: 'text-slate-600 dark:text-slate-300' };
      default:
        return { text: isEn ? 'Unreachable' : '연결 실패', tone: 'text-rose-700 dark:text-rose-300' };
    }
  };

  const checkProgressPct = summary && summary.totalIssuesWithLinks > 0
    ? Math.min(100, Math.round((summary.checkedIssuesCount / summary.totalIssuesWithLinks) * 100))
    : 0;

  const totalRepairsForShare = (summary?.freeAiCount ?? 0) + (summary?.geminiFallbackCount ?? 0);
  const freeAiPct = totalRepairsForShare > 0
    ? Math.round(((summary?.freeAiCount ?? 0) / totalRepairsForShare) * 100)
    : 0;

  const lastReport = autoConfig?.lastReport;
  const showProposalControls = filterMode === 'auto-applied' || filterMode === 'pending' || filterMode === 'all';

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
      {/* Header & Primary Actions */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Link2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {isEn
                ? 'Broken Reference Link Detector & Microsoft URL Repair'
                : '깨진 참고 링크 자동 탐지 & 공식 Microsoft URL 교정'}
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
            {isEn
              ? 'Checks dead references every 6 hours, repairs via Free AI first with Gemini Search fallback, verifies HTTP 200 on official Microsoft domains, and blocks repeat-offender URL patterns.'
              : '6시간마다 깨진 참고 URL을 순환 점검해 무료 AI 우선 탐색·HTTP 200 검증으로 공식 Microsoft 문서로 교정하고, 반복 실패 출처 패턴은 자동 차단합니다.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={isScanning || isAutoRepairing}
            onClick={() => void handleScanLinks()}
            className="min-h-[38px] px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <Search className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
            <span>
              {isScanning
                ? isEn ? 'Scanning...' : '점검 중...'
                : isEn ? `Scan (${autoConfig?.scanBatchSize || 30})` : `링크 점검 (${autoConfig?.scanBatchSize || 30}건)`}
            </span>
          </button>

          <button
            type="button"
            disabled={isAutoRepairing || isScanning}
            onClick={() => void handleRunAutoRepairNow()}
            className="min-h-[38px] px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <Sparkles className={`w-3.5 h-3.5 ${isAutoRepairing && !repairingIssueId ? 'animate-spin' : ''}`} />
            <span>
              {isAutoRepairing && !repairingIssueId
                ? isEn ? 'Repairing...' : '자동 교정 중...'
                : isEn ? 'Run Auto-Repair' : '무료 AI 즉시 교정'}
            </span>
          </button>

          {(summary?.pendingProposalsCount || 0) > 0 && (
            <button
              type="button"
              disabled={applyingId !== null}
              onClick={() => void handleApplyProposal(null, 'approve', true)}
              className="min-h-[38px] px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>
                {isEn
                  ? `Approve All (${summary?.pendingProposalsCount})`
                  : `대기 일괄 승인 (${summary?.pendingProposalsCount})`}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Flat 4-Column Metric Strip */}
      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800 border-b border-slate-200 dark:border-slate-800 pb-4 -mx-1">
          <div className="px-3 py-2 lg:py-0 space-y-1.5">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {isEn ? 'Inspection Coverage' : '점검 진행률'}
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {checkProgressPct}%
              </span>
              <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {summary.checkedIssuesCount} / {summary.totalIssuesWithLinks}
              </span>
            </div>
            <div className="h-1 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-blue-600 dark:bg-blue-500 transition-all duration-300"
                style={{ width: `${checkProgressPct}%` }}
              />
            </div>
            {(summary.remainingUncheckedCount ?? 0) > 0 && (
              <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                {isEn
                  ? `${summary.remainingUncheckedCount} unchecked`
                  : `미점검 ${summary.remainingUncheckedCount}건`}
              </div>
            )}
          </div>

          <div className="px-3 py-2 lg:py-0 space-y-1">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {isEn ? 'Broken References' : '검출된 깨진 링크'}
            </div>
            <div className="flex items-baseline gap-2">
              <span
                className={`text-lg font-bold font-mono tabular-nums ${
                  summary.brokenUrlsCount > 0
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {summary.brokenUrlsCount}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                {isEn
                  ? `in ${summary.brokenIssuesCount} issue(s)`
                  : `URL · 문서 ${summary.brokenIssuesCount}건`}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              <span>
                {isEn
                  ? `Cooldown: ${summary.activeCooldownsCount ?? cooldownEntries.length}`
                  : `재시도 대기 ${summary.activeCooldownsCount ?? cooldownEntries.length}건`}
              </span>
              {(summary.activeCooldownsCount ?? cooldownEntries.length) > 0 && (
                <button
                  type="button"
                  disabled={isClearingCooldowns}
                  onClick={() => void handleClearCooldowns()}
                  className="text-blue-600 dark:text-blue-400 hover:underline cursor-pointer disabled:opacity-50 whitespace-nowrap"
                >
                  {isEn ? 'Clear' : '해제'}
                </button>
              )}
            </div>
          </div>

          <div className="px-3 py-2 lg:py-0 space-y-1">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {isEn ? 'Repaired History' : '교정 반영 누적'}
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                {summary.approvedProposalsCount}
              </span>
              {totalRepairsForShare > 0 && (
                <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {isEn ? `Free AI ${freeAiPct}%` : `무료 AI 비중 ${freeAiPct}%`}
                </span>
              )}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              {isEn
                ? `Free ${summary.freeAiCount ?? 0} · Gemini ${summary.geminiFallbackCount ?? 0}`
                : `무료 AI ${summary.freeAiCount ?? 0} · 폴백 ${summary.geminiFallbackCount ?? 0}`}
            </div>
          </div>

          <div className="px-3 py-2 lg:py-0 space-y-1">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {isEn ? 'Blocked · Pending' : '차단 출처 · 승인 대기'}
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {blockedOnlyCount}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {isEn ? 'blocked' : '차단 패턴'}
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
              <span
                className={`text-sm font-semibold font-mono tabular-nums ${
                  summary.pendingProposalsCount > 0
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {summary.pendingProposalsCount}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {isEn ? 'pending' : '대기'}
              </span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              {isEn
                ? `Tracked patterns: ${blockedSources.length}`
                : `감시 중인 패턴 총 ${blockedSources.length}건`}
            </div>
          </div>
        </div>
      )}

      {/* Automation Policy & Last Run Summary */}
      <div className="space-y-2.5 text-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                disabled={isSavingConfig}
                checked={autoConfig?.enabled ?? true}
                onChange={(e) => void handleSaveConfig({ enabled: e.target.checked })}
                className="rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500"
              />
              <span className="font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap">
                {isEn ? `${autoConfig?.intervalHours || 6}h auto-repair` : `${autoConfig?.intervalHours || 6}시간 주기 자동 교정`}
              </span>
            </label>

            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                disabled={isSavingConfig}
                checked={autoConfig?.autoApplyVerified ?? true}
                onChange={(e) => void handleSaveConfig({ autoApplyVerified: e.target.checked })}
                className="rounded border-slate-300 dark:border-slate-600 text-emerald-600 focus:ring-emerald-500"
              />
              <span className="font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap">
                {isEn ? 'Auto-apply HTTP 200' : 'HTTP 200 검증 시 즉시 반영'}
              </span>
            </label>

            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                disabled={isSavingConfig}
                checked={autoConfig?.autoSyncGithub ?? true}
                onChange={(e) => void handleSaveConfig({ autoSyncGithub: e.target.checked })}
                className="rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500"
              />
              <span className="font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap">
                {isEn ? 'Sync GitHub repo' : 'GitHub 저장소 자동 커밋'}
              </span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            <span>
              {isEn ? 'Last:' : '최근:'} {formatSafeDateTime(autoConfig?.lastAutoRepairAt, isEn ? 'Never' : '기록 없음')}
            </span>
            {autoConfig?.nextAutoRepairAt && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  {isEn ? 'Next:' : '다음:'} {formatSafeDateTime(autoConfig.nextAutoRepairAt)}
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setShowPolicySettings((v) => !v)}
              className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer whitespace-nowrap"
            >
              <Settings2 className="w-3 h-3" />
              <span>{isEn ? 'Policy' : '배치 설정'}</span>
            </button>
            <button
              type="button"
              onClick={() => void loadWorkbench()}
              className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline cursor-pointer whitespace-nowrap"
              title={isEn ? 'Refresh workbench' : '상태 새로고침'}
            >
              <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
              <span>{isEn ? 'Refresh' : '새로고침'}</span>
            </button>
          </div>
        </div>

        {lastReport && (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {isEn ? 'Last run:' : '최근 실행 결과:'}
            </span>
            <span>{formatTriggerLabel(lastReport.triggerSource)}</span>
            <span aria-hidden="true">·</span>
            <span>{isEn ? `scanned ${lastReport.scannedIssuesCount}` : `스캔 ${lastReport.scannedIssuesCount}건`}</span>
            <span aria-hidden="true">·</span>
            <span>{isEn ? `applied ${lastReport.autoAppliedCount}` : `반영 ${lastReport.autoAppliedCount}건`}</span>
            <span aria-hidden="true">·</span>
            <span>{isEn ? `healed ${lastReport.selfHealedCount}` : `복구 ${lastReport.selfHealedCount}건`}</span>
            <span aria-hidden="true">·</span>
            <span>{isEn ? `skipped ${lastReport.skippedCount}` : `건너뜀 ${lastReport.skippedCount}건`}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{(lastReport.durationMs / 1000).toFixed(1)}s</span>
          </div>
        )}

        {showPolicySettings && (
          <div className="flex flex-wrap items-end gap-3 pt-2.5 border-t border-slate-200 dark:border-slate-800">
            <label className="space-y-1">
              <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                {isEn ? 'Interval (hours)' : '실행 주기 (시간)'}
              </span>
              <input
                type="number"
                min={1}
                max={24}
                value={draftIntervalHours}
                onChange={(e) => setDraftIntervalHours(Number(e.target.value) || 6)}
                className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs text-slate-900 dark:text-slate-100 tabular-nums"
              />
            </label>
            <label className="space-y-1">
              <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                {isEn ? 'Scan batch' : '회당 점검 문서'}
              </span>
              <input
                type="number"
                min={5}
                max={80}
                value={draftScanBatch}
                onChange={(e) => setDraftScanBatch(Number(e.target.value) || 30)}
                className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs text-slate-900 dark:text-slate-100 tabular-nums"
              />
            </label>
            <label className="space-y-1">
              <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                {isEn ? 'Max repairs / run' : '회당 최대 교정'}
              </span>
              <input
                type="number"
                min={1}
                max={15}
                value={draftMaxRepairs}
                onChange={(e) => setDraftMaxRepairs(Number(e.target.value) || 6)}
                className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs text-slate-900 dark:text-slate-100 tabular-nums"
              />
            </label>
            <button
              type="button"
              disabled={isSavingConfig}
              onClick={() =>
                void handleSaveConfig({
                  intervalHours: Math.min(24, Math.max(1, draftIntervalHours)),
                  scanBatchSize: Math.min(80, Math.max(5, draftScanBatch)),
                  maxRepairsPerRun: Math.min(15, Math.max(1, draftMaxRepairs))
                })
              }
              className="min-h-[34px] px-3.5 py-1.5 rounded-lg bg-slate-900 dark:bg-blue-600 text-white text-xs font-medium cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              {isEn ? 'Save Policy' : '설정 저장'}
            </button>
          </div>
        )}
      </div>

      {/* Status Notice + Expandable Skipped Details */}
      {statusNotice && (
        <div
          className={`rounded-lg border px-3.5 py-2.5 text-xs space-y-2 ${
            statusNotice.type === 'success'
              ? 'border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200'
              : statusNotice.type === 'warning'
                ? 'border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30 text-amber-800 dark:text-amber-200'
                : 'border-rose-200 dark:border-rose-800/60 bg-rose-50/70 dark:bg-rose-950/30 text-rose-800 dark:text-rose-200'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2 min-w-0">
              {statusNotice.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : statusNotice.type === 'warning' ? (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span className="leading-relaxed">{statusNotice.text}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {skippedDetails.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowSkippedDetails((v) => !v)}
                  className="inline-flex items-center gap-0.5 text-[11px] font-medium underline cursor-pointer whitespace-nowrap"
                >
                  <span>{showSkippedDetails ? (isEn ? 'Hide reasons' : '사유 닫기') : isEn ? `Reasons (${skippedDetails.length})` : `사유 보기 (${skippedDetails.length})`}</span>
                  {showSkippedDetails ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                </button>
              )}
              <button
                type="button"
                onClick={() => setStatusNotice(null)}
                className="opacity-70 hover:opacity-100 cursor-pointer"
                aria-label={isEn ? 'Dismiss notice' : '알림 닫기'}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {showSkippedDetails && skippedDetails.length > 0 && (
            <div className="pt-2 border-t border-current/15 space-y-1.5 text-[11px]">
              {skippedDetails.map((item, idx) => (
                <div key={`${item.issueId}-${idx}`} className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2">
                  <span className="font-mono break-all opacity-90">{item.brokenUrl}</span>
                  <span className="hidden sm:inline opacity-50">—</span>
                  <span className="opacity-85">{item.reason}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Navigation Tabs + Live Search & AI Tier Filter */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-1 overflow-x-auto pb-1 -mb-1 lg:pb-0 lg:mb-0">
          {(
            [
              { id: 'broken', labelKo: `깨진 링크 (${brokenIssues.length})`, labelEn: `Broken (${brokenIssues.length})` },
              { id: 'pending', labelKo: `승인 대기 (${summary?.pendingProposalsCount ?? 0})`, labelEn: `Pending (${summary?.pendingProposalsCount ?? 0})` },
              { id: 'auto-applied', labelKo: `교정 이력 (${autoAppliedCount})`, labelEn: `Repaired (${autoAppliedCount})` },
              { id: 'blocked', labelKo: `차단 출처 (${blockedOnlyCount})`, labelEn: `Blocked (${blockedOnlyCount})` },
              { id: 'all', labelKo: `전체 (${proposals.length})`, labelEn: `All (${proposals.length})` }
            ] as Array<{ id: WorkbenchTab; labelKo: string; labelEn: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterMode(tab.id)}
              className={`min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                filterMode === tab.id
                  ? 'bg-slate-900 dark:bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {isEn ? tab.labelEn : tab.labelKo}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="relative flex-1 lg:w-56">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              enterKeyHint="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isEn ? 'Filter code, title, URL...' : '코드·제목·URL 검색...'}
              className="w-full min-h-[34px] pl-8 pr-7 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                aria-label={isEn ? 'Clear search' : '검색어 지우기'}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {showProposalControls && (
            <select
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value as TierFilter)}
              aria-label={isEn ? 'Filter by AI engine' : 'AI 엔진 필터'}
              className="min-h-[34px] px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-700 dark:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
            >
              <option value="all">{isEn ? 'All engines' : '전체 엔진'}</option>
              <option value="free">{isEn ? 'Free / Keyless AI' : '무료 · 무키 AI'}</option>
              <option value="gemini">{isEn ? 'Gemini Search' : 'Gemini 폴백'}</option>
              <option value="manual">{isEn ? 'Manual override' : '관리자 수동'}</option>
            </select>
          )}
        </div>
      </div>

      {/* Content Area */}
      {isLoading ? (
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {[1, 2, 3].map((i) => (
            <div key={i} className="py-4 space-y-2 animate-pulse">
              <div className="h-3.5 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-3 w-full rounded bg-slate-100 dark:bg-slate-800/60" />
              <div className="h-3 w-4/5 rounded bg-slate-100 dark:bg-slate-800/60" />
            </div>
          ))}
        </div>
      ) : filterMode === 'broken' ? (
        filteredBrokenIssues.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400 space-y-2">
            <ShieldCheck className="w-6 h-6 text-emerald-500 mx-auto" />
            <p>
              {normalizedQuery
                ? isEn ? 'No broken issues match your search.' : '검색 조건과 일치하는 깨진 링크 이슈가 없습니다.'
                : isEn ? 'All inspected reference links are healthy and reachable.' : '현재 점검된 이슈 중 깨진 참고 링크가 0건입니다.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {visibleBrokenIssues.map((issue) => {
              const details = issue.brokenDetails && issue.brokenDetails.length > 0
                ? issue.brokenDetails
                : issue.brokenLinks.map((url) => ({ url, reasonCode: 'unreachable' as BrokenReasonCode, cooldownUntil: null }));
              const isThisRepairing = isAutoRepairing && repairingIssueId === issue.id;
              return (
                <div key={issue.id} className="py-3.5 space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="min-w-0 text-xs">
                      <span className="font-mono font-semibold text-blue-600 dark:text-blue-400 mr-2">
                        {issue.code || issue.id}
                      </span>
                      <span className="font-medium text-slate-900 dark:text-slate-100">{issue.title}</span>
                      <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                        <span>{issue.category}</span>
                        {issue.lastLinkCheckAt && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{isEn ? 'Checked' : '점검'} {formatSafeDateTime(issue.lastLinkCheckAt)}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isAutoRepairing}
                      onClick={() => void handleRunAutoRepairNow(issue.id)}
                      className="min-h-[34px] px-3 py-1.5 rounded-lg border border-blue-600/30 dark:border-blue-500/40 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/40 disabled:opacity-50 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center"
                    >
                      <Sparkles className={`w-3.5 h-3.5 ${isThisRepairing ? 'animate-spin' : ''}`} />
                      <span>{isThisRepairing ? (isEn ? 'Repairing...' : '교정 중...') : isEn ? 'Repair Now' : '이슈 교정'}</span>
                    </button>
                  </div>

                  <div className="space-y-1.5 pl-0 sm:pl-2">
                    {details.map((d) => {
                      const meta = formatBrokenReason(d.reasonCode);
                      const copyKey = `broken-${issue.id}-${d.url}`;
                      return (
                        <div key={d.url} className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[11px]">
                          <span className={`font-medium shrink-0 ${meta.tone}`}>{meta.text}</span>
                          <span className="font-mono text-slate-700 dark:text-slate-300 break-all">{d.url}</span>
                          {d.cooldownUntil && (
                            <span className="text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                              ({isEn ? 'retry' : '재시도'} {formatSafeDateTime(d.cooldownUntil)})
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => void handleCopyText(d.url, copyKey)}
                            className="inline-flex items-center gap-0.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer shrink-0"
                            title={isEn ? 'Copy URL' : 'URL 복사'}
                          >
                            {copiedUrlKey === copyKey ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
            {filteredBrokenIssues.length > visibleLimit && (
              <div className="pt-3 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleLimit((v) => v + PAGE_SIZE)}
                  className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {isEn
                    ? `Show more (${filteredBrokenIssues.length - visibleLimit} left)`
                    : `더 보기 (${filteredBrokenIssues.length - visibleLimit}건 남음)`}
                </button>
              </div>
            )}
          </div>
        )
      ) : filterMode === 'blocked' ? (
        filteredBlockedSources.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400 space-y-2">
            <ShieldCheck className="w-6 h-6 text-emerald-500 mx-auto" />
            <p>
              {normalizedQuery
                ? isEn ? 'No source patterns match your search.' : '검색 조건과 일치하는 출처 패턴이 없습니다.'
                : isEn ? 'No repeat-offender URL patterns recorded yet.' : '차단·감시 중인 반복 실패 URL 패턴이 없습니다.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {filteredBlockedSources.map((entry) => {
              const isBusy = updatingSourcePattern === entry.pattern;
              return (
                <div key={entry.pattern} className="py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                      <span
                        className={`font-semibold shrink-0 ${
                          entry.blocked
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {entry.blocked ? (isEn ? 'Blocked' : '차단됨') : isEn ? 'Monitoring' : '감시 중'}
                      </span>
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                      <span className="font-mono font-medium text-slate-900 dark:text-slate-100 break-all">
                        {entry.pattern}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      <span>{isEn ? `Failures: ${entry.failCount}` : `실패 ${entry.failCount}회`}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatSafeDateTime(entry.lastFailedAt)}</span>
                      {entry.reason && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{entry.reason}</span>
                        </>
                      )}
                    </div>
                    {entry.sampleUrl && (
                      <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 break-all">
                        {entry.sampleUrl}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {entry.blocked ? (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleBlockedSourceAction(entry.pattern, 'unblock')}
                        className="min-h-[32px] px-3 py-1 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>{isEn ? 'Unblock' : '차단 해제'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleBlockedSourceAction(entry.pattern, 'block')}
                        className="min-h-[32px] px-3 py-1 rounded-lg border border-rose-300 dark:border-rose-800 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs font-medium text-rose-700 dark:text-rose-300 inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                      >
                        <Ban className="w-3 h-3" />
                        <span>{isEn ? 'Block' : '차단'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleBlockedSourceAction(entry.pattern, 'delete')}
                      className="min-h-[32px] px-2 py-1 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50"
                      title={isEn ? 'Delete record' : '기록 삭제'}
                      aria-label={isEn ? 'Delete record' : '기록 삭제'}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : filteredProposals.length === 0 ? (
        <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400 space-y-3">
          <ShieldCheck className="w-6 h-6 text-emerald-500 mx-auto" />
          <p>
            {normalizedQuery || tierFilter !== 'all'
              ? isEn ? 'No repair records match your current filters.' : '현재 검색·엔진 필터와 일치하는 교정 이력이 없습니다.'
              : isEn ? 'No repair records in this tab yet.' : '표시할 교정 이력이 없습니다.'}
          </p>
          {(normalizedQuery || tierFilter !== 'all') ? (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setTierFilter('all');
              }}
              className="px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              {isEn ? 'Reset Filters' : '필터 초기화'}
            </button>
          ) : (
            <button
              type="button"
              disabled={isAutoRepairing}
              onClick={() => void handleRunAutoRepairNow()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isEn ? 'Run Auto-Repair' : '무료 AI 즉시 교정 실행'}</span>
            </button>
          )}
        </div>
      ) : (
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {visibleProposals.map((prop) => {
            const overrideVal = editingOverrides[prop.id] ?? prop.proposedUrl;
            const isPending = prop.status === 'pending';
            const canOpenHref = isSafeHref(overrideVal);
            const verifyState = verifyStates[prop.id];
            const copyKeyOrig = `orig-${prop.id}`;
            const copyKeyNext = `next-${prop.id}`;

            return (
              <div key={prop.id} className="py-4 space-y-2.5">
                {/* Row Metadata Header */}
                <div className="flex flex-col xl:flex-row xl:items-baseline justify-between gap-1.5">
                  <div className="min-w-0 text-xs">
                    <span className="font-mono font-semibold text-blue-600 dark:text-blue-400 mr-2">
                      {prop.issueCode || prop.issueId}
                    </span>
                    <span className="font-medium text-slate-900 dark:text-slate-100">{prop.issueTitle}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                    <span
                      className={
                        prop.aiTier === 'gemini-search'
                          ? 'text-amber-700 dark:text-amber-400 font-medium'
                          : 'text-slate-700 dark:text-slate-300 font-medium'
                      }
                      title={prop.aiModelUsed || undefined}
                    >
                      {formatAiTierLabel(prop)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatTriggerLabel(prop.triggerSource)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-emerald-700 dark:text-emerald-400">
                      HTTP {prop.verifiedHttpStatus ?? (prop as any).verifiedStatus ?? 200}
                    </span>
                    {prop.githubSynced && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-700 dark:text-emerald-400">
                          {isEn ? 'GitHub synced' : 'GitHub 반영됨'}
                        </span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        prop.status === 'approved'
                          ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                          : prop.status === 'rejected'
                            ? 'text-slate-400 dark:text-slate-500'
                            : 'text-blue-600 dark:text-blue-400 font-semibold'
                      }
                    >
                      {formatStatusLabel(prop)}
                    </span>
                  </div>
                </div>

                {/* Flat Hairline Before → After Diff */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 lg:gap-0 lg:divide-x divide-slate-200 dark:divide-slate-800 text-[11px]">
                  <div className="lg:pr-4 space-y-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 text-slate-500 dark:text-slate-400">
                      <span className="font-medium text-rose-700 dark:text-rose-400">
                        {isEn ? 'Broken URL' : '기존 URL'} ({prop.originalHttpStatus || (isEn ? 'unreachable' : '응답 없음')})
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleCopyText(prop.originalUrl, copyKeyOrig)}
                        className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer whitespace-nowrap"
                      >
                        {copiedUrlKey === copyKeyOrig ? (
                          <Check className="w-3 h-3 text-emerald-500" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>{copiedUrlKey === copyKeyOrig ? (isEn ? 'Copied' : '복사됨') : isEn ? 'Copy' : '복사'}</span>
                      </button>
                    </div>
                    <div className="font-mono text-slate-600 dark:text-slate-400 line-through decoration-rose-400/70 break-all">
                      {prop.originalUrl}
                    </div>
                  </div>

                  <div className="lg:pl-4 space-y-1.5 min-w-0">
                    <div className="flex items-center justify-between gap-2 text-slate-500 dark:text-slate-400">
                      <span className="font-medium text-emerald-700 dark:text-emerald-400">
                        {isEn ? 'Official Replacement' : '교정 공식 URL'} ({prop.groundingDomain || 'microsoft.com'})
                      </span>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => void handleCopyText(overrideVal, copyKeyNext)}
                          className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer whitespace-nowrap"
                        >
                          {copiedUrlKey === copyKeyNext ? (
                            <Check className="w-3 h-3 text-emerald-500" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>{copiedUrlKey === copyKeyNext ? (isEn ? 'Copied' : '복사됨') : isEn ? 'Copy' : '복사'}</span>
                        </button>
                        {canOpenHref && (
                          <a
                            href={overrideVal}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
                          >
                            <span>{isEn ? 'Open' : '문서 열기'}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>

                    {isPending ? (
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <input
                            type="url"
                            value={overrideVal}
                            onChange={(e) => {
                              const next = e.target.value;
                              setEditingOverrides((prev) => ({ ...prev, [prop.id]: next }));
                              setVerifyStates((prev) => {
                                if (!prev[prop.id]) return prev;
                                const copy = { ...prev };
                                delete copy[prop.id];
                                return copy;
                              });
                            }}
                            className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 font-mono text-[11px] text-slate-900 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                          />
                          <button
                            type="button"
                            disabled={verifyState?.checking}
                            onClick={() => void handleVerifyOverrideUrl(prop.id, overrideVal)}
                            className="min-h-[30px] px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-200 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                          >
                            {verifyState?.checking
                              ? isEn ? 'Checking...' : '검증 중...'
                              : isEn ? 'Verify URL' : 'URL 검증'}
                          </button>
                        </div>
                        {verifyState && !verifyState.checking && (
                          <div
                            className={`text-[11px] ${
                              verifyState.valid
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-rose-700 dark:text-rose-400'
                            }`}
                          >
                            {verifyState.reason}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="font-mono text-slate-900 dark:text-slate-100 break-all">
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
                      className="min-h-[34px] px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap disabled:opacity-50"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Reject' : '보류'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={applyingId !== null}
                      onClick={() => void handleApplyProposal(prop.id, 'approve')}
                      className="min-h-[34px] px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap disabled:opacity-50"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Approve & Replace' : '승인 및 교체'}</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}

          {filteredProposals.length > visibleLimit && (
            <div className="pt-4 text-center">
              <button
                type="button"
                onClick={() => setVisibleLimit((v) => v + PAGE_SIZE)}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer tabular-nums"
              >
                {isEn
                  ? `Show more (${filteredProposals.length - visibleLimit} remaining)`
                  : `더 보기 (${filteredProposals.length - visibleLimit}건 남음)`}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
