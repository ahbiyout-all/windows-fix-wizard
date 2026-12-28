import React, { useCallback, useEffect, useState } from 'react';
import { Database, RefreshCw, CheckCircle2, AlertTriangle, Layers, HardDrive } from 'lucide-react';
import { getAdminAuthHeaders } from '../utils/adminAuth';
import { clearClientShardMemoryCache, type ClientIssuesManifest } from '../utils/shardLoader';

interface ShardStatusResponse {
  success: boolean;
  parityOk?: boolean;
  mirrorCount?: number;
  mirrorBytes?: number;
  manifest?: ClientIssuesManifest | null;
  error?: string;
}

interface IssuesShardHealthCardProps {
  language?: 'ko' | 'en';
  isStaticPages?: boolean;
}

function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const IssuesShardHealthCard: React.FC<IssuesShardHealthCardProps> = ({
  language = 'ko',
  isStaticPages = false
}) => {
  const [status, setStatus] = useState<ShardStatusResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [rebuilding, setRebuilding] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadStatus = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (isStaticPages) {
        const resp = await fetch(`./data/issues-manifest.json?t=${Date.now()}`, { cache: 'no-cache' });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const manifest = (await resp.json()) as ClientIssuesManifest;
        setStatus({
          success: true,
          parityOk: true,
          mirrorCount: manifest.totalCount,
          mirrorBytes: manifest.mirrorBytes,
          manifest
        });
      } else {
        const resp = await fetch('/api/admin/issues/shards/status', {
          headers: getAdminAuthHeaders()
        });
        const data = (await resp.json()) as ShardStatusResponse;
        if (!resp.ok || !data.success) {
          throw new Error(data.error || `HTTP ${resp.status}`);
        }
        setStatus(data);
      }
    } catch (err: any) {
      setError(err?.message || (language === 'en' ? 'Failed to load shard status' : '샤드 상태 조회 실패'));
    } finally {
      setLoading(false);
    }
  }, [isStaticPages, language]);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  const handleRebuild = async () => {
    if (isStaticPages || rebuilding) return;
    setRebuilding(true);
    setError(null);
    setNotice(null);
    try {
      const resp = await fetch('/api/admin/issues/shards/rebuild', {
        method: 'POST',
        headers: getAdminAuthHeaders()
      });
      const data = await resp.json();
      if (!resp.ok || !data.success) {
        throw new Error(data.error || `HTTP ${resp.status}`);
      }
      clearClientShardMemoryCache();
      setNotice(
        language === 'en'
          ? `Rebuilt ${data.writtenCount ?? 0} shard file(s).`
          : `샤드 파일 ${data.writtenCount ?? 0}개 재생성 완료.`
      );
      await loadStatus();
    } catch (err: any) {
      setError(err?.message || (language === 'en' ? 'Rebuild failed' : '샤드 재생성 실패'));
    } finally {
      setRebuilding(false);
    }
  };

  const manifest = status?.manifest;
  const mirrorBytes = status?.mirrorBytes || manifest?.mirrorBytes || 0;
  const searchIndexBytes = manifest?.searchIndexBytes || 0;
  const savingPct =
    mirrorBytes > 0 && searchIndexBytes > 0
      ? Math.max(0, Math.round((1 - searchIndexBytes / mirrorBytes) * 100))
      : 0;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {language === 'en' ? 'Category Shard Storage Health' : '카테고리 샤드 분할 저장 상태'}
          </h4>
          {status?.parityOk && manifest && !manifest.exceedsThreshold && (
            <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
              <CheckCircle2 className="w-3 h-3" />
              {language === 'en' ? 'Synced' : '정합성 정상'}
            </span>
          )}
          {manifest?.exceedsThreshold && (
            <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
              <AlertTriangle className="w-3 h-3" />
              {language === 'en' ? 'Part split active' : '청크 분할 임계치'}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => void loadStatus()}
            disabled={loading}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            {language === 'en' ? 'Refresh' : '새로고침'}
          </button>
          {!isStaticPages && (
            <button
              type="button"
              onClick={() => void handleRebuild()}
              disabled={rebuilding}
              className="inline-flex items-center gap-1 rounded-lg bg-blue-600 hover:bg-blue-700 px-2.5 py-1 text-xs font-medium text-white disabled:opacity-50"
            >
              <Database className="w-3.5 h-3.5" />
              {rebuilding
                ? (language === 'en' ? 'Rebuilding...' : '재생성 중...')
                : (language === 'en' ? 'Rebuild Shards' : '샤드 재생성')}
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-3 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-3 py-2 text-xs text-red-700 dark:text-red-300">
          {error}
        </div>
      )}
      {notice && (
        <div className="mb-3 rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/30 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300">
          {notice}
        </div>
      )}

      {manifest ? (
        <div className="space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-2.5 border border-slate-100 dark:border-slate-700/60">
              <div className="text-slate-500 dark:text-slate-400">{language === 'en' ? 'Total Shards' : '총 샤드 수'}</div>
              <div className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {manifest.shardCount}개 <span className="text-[11px] font-normal text-slate-500">({manifest.totalCount.toLocaleString()}건)</span>
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-2.5 border border-slate-100 dark:border-slate-700/60">
              <div className="text-slate-500 dark:text-slate-400">{language === 'en' ? 'Largest Shard' : '최대 샤드'}</div>
              <div className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {formatBytes(manifest.largestShardBytes)}
              </div>
              <div className="truncate text-[10px] text-slate-500 font-mono">{manifest.largestShardSlug}</div>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-2.5 border border-slate-100 dark:border-slate-700/60">
              <div className="text-slate-500 dark:text-slate-400">{language === 'en' ? 'Search Index' : '경량 검색 인덱스'}</div>
              <div className="mt-0.5 text-sm font-semibold text-blue-600 dark:text-blue-400">
                {formatBytes(searchIndexBytes)}
                {savingPct > 0 && <span className="ml-1 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">-{savingPct}%</span>}
              </div>
              <div className="text-[10px] text-slate-500">vs {formatBytes(mirrorBytes)}</div>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-2.5 border border-slate-100 dark:border-slate-700/60">
              <div className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <HardDrive className="w-3 h-3" />
                {language === 'en' ? 'Version Hash' : '버전 해시'}
              </div>
              <div className="mt-0.5 text-sm font-mono font-semibold text-slate-900 dark:text-slate-100">
                {manifest.datasetHash}
              </div>
              <div className="text-[10px] text-slate-500 truncate">
                {language === 'en' ? 'Mirror synced' : '호환 미러 병행'}
              </div>
            </div>
          </div>

          <div className="max-h-36 overflow-y-auto rounded-lg border border-slate-100 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 text-[11px]">
            {manifest.shards.map((s) => (
              <div key={s.slug} className="flex items-center justify-between px-2.5 py-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-medium text-slate-800 dark:text-slate-200 truncate">{s.category}</span>
                  <span className="font-mono text-[10px] text-slate-400">{s.slug}</span>
                  {s.parts.length > 1 && (
                    <span className="rounded bg-blue-50 dark:bg-blue-950/60 px-1 text-[10px] text-blue-600 dark:text-blue-300">
                      {s.parts.length} parts
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 shrink-0 font-mono text-slate-600 dark:text-slate-400">
                  <span>{s.totalCount}건</span>
                  <span className="w-16 text-right">{formatBytes(s.totalBytes)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-xs text-slate-500 dark:text-slate-400 py-3">
          {loading
            ? (language === 'en' ? 'Checking shard manifest...' : '샤드 매니페스트 확인 중...')
            : (language === 'en' ? 'Shard manifest not available yet.' : '아직 생성된 샤드 매니페스트가 없습니다.')}
        </div>
      )}
    </div>
  );
};
