# Windows Fix Wizard - System Architecture Overview (v3.125.16)

This document describes the architecture, Zero Cloud DB persistence, admin-only authentication boundaries with zero-login public diagnostics, 3-way GitOps synchronization (`https://windows-fix-wizard.ai.studio` ↔ GitHub Repository ↔ GitHub Pages), 14-provider + hybrid keyless auto-discovery AI resilience routing (including OpenCode Zen `$0`), shared 12-category AI generation standards (`lib/issue-generation-standards.ts`), Pre-Flight PowerShell safety/rollback compilation, 6-hour autonomous Microsoft link repair, and security hardening implemented in Windows Fix Wizard.

---

## 1. Multi-Tier Architecture

The application runs as a full-stack Node.js + React 19 application built on Vite + Express (`server.ts`, port `3000`, live hosted at `https://windows-fix-wizard.ai.studio`), paired with a zero-cost GitHub Pages static PWA build (`https://ahbiyout-all.github.io/windows-fix-wizard/`):

```
┌───────────────────────────────────────────────┐
│  React 19 / Vite UI (+ Workbox PWA Cache)     │
└──────────┬──────────────────────┬─────────────┘
           │ Server Mode          │ GitHub Pages Static Mode
           ▼                      ▼
┌─────────────────────┐  ┌──────────────────────────────┐
│ Express API (/api/*)│  │ Static ./data/*.json +       │
│ + GitHub PAT Proxy  │  │ raw.githubusercontent.com +  │
└──────────┬──────────┘  │ IndexedDB Merged Cache       │
           │             └──────────────────────────────┘
           ▼
┌───────────────────────────────────────────────┐
│ Zero Cloud DB: Atomic Local JSON (data/*.json)│
│ + src/data/knownIssues.ts Seed Sync           │
│ + Private Repo AES-256-GCM Admin Vault        │
└───────────────────────────────────────────────┘
```

### Frontend (Client-Side)
- **Frontend (Code-Splitting & Boot Recovery)**: React 19 with TypeScript and Vite. Heavy admin/secondary panels (`16` lazy components via `React.lazy` + `Suspense`), `jszip`, and fallback seed `src/data/knownIssues.ts` (`13.94 MB`) are dynamically imported on demand (`loadKnownIssuesSeed()` / `loadJSZip()`), shrinking the production entry bundle dramatically while eliminating synchronous multi-megabyte `localStorage` parsing on first paint. `index.html` renders a non-blocking boot splash (`#winfix-boot-splash`) with a 20s mount watchdog, capture-phase script/module failure listener, and automatic Service Worker / Cache Storage self-healing reset controls.
- **PWA Offline / Cache Control**: `vite-plugin-pwa` with `cleanupOutdatedCaches: true`, `globIgnores: ['**/knownIssues-*.js']`, `NetworkOnly` rules for `/data/*.json` and `/api/*`, `Cache-Control: no-store` on HTML/SW artifacts in Express static serving, and self-unregistering `/sw.js` + `/workbox-*.js` middleware during Vite dev mode so stale production Service Workers never cause `Mount timeout` errors.
- **Interactive Modules**: 5-tab Admin Console (`GitOps · 수집 제어`, `Pages 배포 로그`, `AI 라우터 · 키 관리`, `모니터링 · 복구`, `이슈 DB · 백업 · 관리자`), `PowerShellSandbox` with `localStorage`-persisted Execution History sidebar & `initialScriptRequest` cross-tab bridge, `TriangleSyncMonitor`, `PagesDeploymentLogMonitor`, `LinkRepairWorkbench`, `FreeAiExplorerAndKeyPanel`, `DailyQuotaUsageChart`, and `PrivateRepoOpsHub`.
- **Styling & UI**: Tailwind CSS v4, Motion (`motion/react`), `lucide-react`, Recharts.

### Backend (Server-Side)
- **Engine**: Express with TypeScript running on port `3000` (Vite middleware in dev, CJS `esbuild` bundle in production), honoring `process.env.DATA_DIR` consistently across `server.ts` and `lib/ai-resilience-router.ts`.
- **Zero Cloud DB Storage**: Atomic temp-file write + rename (`writeJsonFileAtomic`) across `data/issues.json` (`1,680+` issues across 12 canonical categories), `data/users.json` (admin accounts & legacy cleanup), `data/github-feed.json`, `data/github-collector-options.json`, `data/ai-model-registry.json`, `data/quota_usage_stats.json` (auto-backfilled up to current KST date via `ensureDailyQuotaStatsUpToToday` using real DB/AI/GitOps deltas), `data/link_repair_proposals.json`, and structured log collections (`logs_search`, `logs_error`, `logs_backend`, `logs_visitor`, `logs_script_rating`, `system_event_logs` mirrored from live `logSyncEvent` operations without fake sample re-seeding). Every `writeLocalCollection('issues', ...)` mutation automatically normalizes categories/ISO timestamps and synchronizes `src/data/knownIssues.ts` (`syncKnownIssuesTsIfEnabled`) when `autoIntegrateSeed !== false`.
- **Unified AI Data Standards & Duplicate Resolution (`lib/issue-generation-standards.ts`)**: Shares 12 official categories, deficit sub-topic hints, standard prompt generation, non-destructive PowerShell validation (`hasDestructivePowerShellCommand`), `strict2xx` link verification, and cause/solution-aware duplicate checks across frontend batch collection, `server.ts`, and `scripts/github-collector.ts`. Admin duplicate cleanup compares causes and CLI commands (`유사 중복` / `원인 다름` / `해결법 다름` / `모두 다름`), supports keep/merge/delete actions, and pushes updated `data/issues.json` + `knownIssues.ts` cleanly to GitHub (`overwriteRemote: true`).
- **Normalized AI Diagnostic Engine (`POST /api/ai/diagnose`)**: Applies `normalizeDiagnosticJsonResponse`, Gemini 4 parameter guards, 2-stage search-grounding fallback, and keyword-scored local fallback (`findLocalDiagnosis` returning standard `sfc /scannow` + `DISM` guidance when no keyword matches, plus `generateDefaultPowerShellScript` fallback for seed issues).

---

## 2. 3-Way Automated Synchronization (GitHub ↔ Pages ↔ Live Service)
1. **GitHub Actions Collector (`.github/workflows/windows-fix-collector.yml`)**:
   - Runs every 3 hours avoiding `:00` runner congestion (`17 */3 * * *` UTC, 8 runs/day, default `batchSize: 3`) targeting `Windows 11, Windows 10` (`data/github-collector-options.json`), with a 30-minute backend cadence watchdog (`runCollectorCadenceWatchdog`) to top up missed windows and multi-pass deficit collection in `scripts/github-collector.ts`.
   - Updates `data/issues.json`, `data/github-feed.json`, `data/ai-model-registry.json`, and `src/data/knownIssues.ts`.
   - Signs payloads with `x-winfix-signature-256` HMAC-SHA256 + `x-cron-secret` targeting `https://windows-fix-wizard.ai.studio` by default (falling back cleanly if `ais-pre-*` is expired or unset) at `/api/github/sync` or `/api/github/webhook/heartbeat`.
   - Conditionally dispatches `deploy-pages.yml` based on `data/github-collector-options.json` (`autoDeployPages`).
2. **GitHub Pages Deployment (`.github/workflows/deploy-pages.yml`)**:
   - Triggered cleanly via `push` or `workflow_dispatch` (no duplicate `workflow_run` trigger).
   - Builds static SPA, copies `issues.json`, `github-feed.json`, `ai-model-registry.json`, and `github-collector-options.json` into `dist/data/`, and notifies `https://windows-fix-wizard.ai.studio/api/github/webhook/heartbeat` (`pages-deploy`).
3. **Live App Sync, Content Drift Detection & Pages Telemetry**:
   - **Boot, Wake-Up Catch-Up & Visibility Auto-Integration (`/api/github/auto-integrate`)**: Uses GitHub Contents API (`Cache-Control: no-cache`) to bypass fastly raw CDN caching and merges remote issues, feed metadata, and collector options. `triggerStaleGithubAutoIntegrateIfNeeded` catches up automatically when Cloud Run wakes from idle sleep on `/api/issues` or `/api/github/feed`.
   - **Live Triangle Monitor (`/api/github/triangle-status`)**: Probes Local/Live Server, GitHub Repo API, GitHub Pages `data/issues.json` dataset drift (comparing **both record counts and issue ID sets** to catch identical-count content drift), and Live Webhook reachability (`WEBHOOK_READY` / `UNPUBLISHED_404` / `AUTH_GATE_HTML`), displaying `data/webhook_events.json` audit logs.
   - **Actions Telemetry & Cache Protection**: `GET /api/github/workflow-status`, `workflow-runs`, `workflow-run-jobs`, and `workflow-job-logs` proxy GitHub Actions telemetry with server PAT scoping, disk telemetry caching (`stale: true` preservation across 403/429 rate limits), and ANSI-sanitized log redirect domain allowlists.
   - **Automated Verification (`npm run verify:sync`)**: Executes 9-stage (`[1/9]`–`[9/9]`) non-destructive `curl` E2E checks across health, version parity, feed counts, HMAC/secret/HTML-gate guards, admin auth guards, proxy telemetry, pre-flight script rollback compilation, and optional remote/PWA build probes.

---

## 3. Encrypted Private Repo Vault (`windows-fix-wizard-admin`) & Disaster Recovery
- **Separated Encrypted Vaults (AES-256-GCM + `scrypt` key derivation)**:
  - Admin Accounts Vault (`winfix-admin-vault.enc.json`), System/API-Keys Vault (`winfix-system-vault.enc.json`), Security/Blocklist Vault (`winfix-security-vault.enc.json`), Daily Bundled Snapshots (`backups/daily/YYYY-MM-DD/vault-bundle.enc.json`), and Monthly Audit Archives.
- **Admin Backup Policy Modal (`AdminBackupPolicyModal.tsx`)**: Configure snapshot retention days (1–90), LKG local restore points (1–50), audit retention months, and perform emergency manual AES-256-GCM key rotation (`keyGeneration` bump + local recovery bundle).
- **Public Repo Guard & Healthcheck**: Upload/push operations strictly reject public targets; private healthcheck workflow (`winfix-private-healthcheck.yml`) defaults to `https://windows-fix-wizard.ai.studio/api/health`.
- **Full System Recovery ZIP**: Admin-authenticated `.zip` export (`jszip`) with automatic secret masking.

---

## 4. Real SMTP Gateway, Readiness Telemetry & Alert Relay
- **Nodemailer Transport & Honest Sandbox Reporting**: Configured via `data/maintenance_config.json` with live handshake verification (`POST /api/admin/smtp/verify`), `maskSystemConfigSecrets` protection across all maintenance/settings routes, unified `buildMaintenanceReadiness` integration health checks, and explicit `simulated: true` (`deliveryMode: 'sandbox'`) reporting when SMTP is unconfigured.

---

## 5. Security Hardening, Admin-Only Auth & Rate Limiting
- **Admin-Only Authentication Boundaries**: `POST /api/auth/register` is permanently disabled (`403 SIGNUP_DISABLED`); `POST /api/auth/login`, `POST /api/auth/google-sync`, and `GET/POST/PUT/DELETE /api/admin/users` enforce strict administrator-only access, supported by `DELETE /api/admin/users/legacy-members` cleanup and unified client `winfix_admin_passkey_active` / `passkey:` header validation across all admin panels.
- **HTTP Response Headers & URL Sanitization**: `X-Powered-By` disabled; `X-Content-Type-Options: nosniff`, `X-XSS-Protection: 1; mode=block`, and `Referrer-Policy: strict-origin-when-cross-origin` enforced. Outbound server link checks validate up to 6 redirect hops (`fetchWithValidatedRedirects` with GET fallback and DNS resolution verification `assertPublicHostnameResolves`) against private/loopback/CGNAT/link-local/IPv6-mapped ranges and enforce official Microsoft domain allowlists (`learn.microsoft.com`, `support.microsoft.com`, etc.). Custom/auto-discovered keyless HTTPS endpoints, SMTP verification, webhook probes, and GitHub vault downloads (`isSafeGithubDownloadUrl`) enforce public host/DNS checks with `redirect: 'manual'`, `sanitizePlainValue` recursive object sanitization, and prompt secret scrubbing (`sanitizePromptForKeylessEndpoint`).
- **Pre-Flight AST + Lint & Auto-Rollback Wrapper (`src/utils/psRollback.ts`, `POST /api/scripts/preflight`)**: Evaluates scripts through `psVerifier` and `psLinter` before copy/sandbox execution, prepends non-fatal `Checkpoint-Computer` Restore Point creation, and exports detected registry keys to `Restore_Registry.cmd`.
- **HMAC-SHA256 Webhook Verification**: Validates raw request body bytes (`req.rawBody`) with `crypto.timingSafeEqual` on `x-winfix-signature-256` and `x-cron-secret`.
- **Rate Limiting & Admin Controls**: In-memory IP rate limiting on `/api/admin/smtp/verify`, `/api/visitor/log`, `/api/scripts/preflight`, and `/api/github/auto-integrate`. `requireAdmin` validates signed admin session tokens (`admin_sessions.json`) and constant-time `ADMIN_PASSKEY` while keeping secrets server-side; `POST /api/audit/self-reflection` checks live `issues.json`, `github-feed.json`, and `aud-5` SMTP/webhook/PAT/event pipeline readiness; `POST /api/visitor/block` (with loopback protection) & `POST /api/logs/auto-prune` validate inputs with audit logging; and all log collections (`logs_script_rating`, `system_event_logs`) participate equally in automated pruning, summary metrics, audit archives, ZIP backups, and snapshot/LKG restore pipelines.

---

## 6. 14-Provider + Hybrid Keyless AI Resilience Router & 6h Autonomous Link Repair
- **6-Hour Hybrid Keyless Auto-Discovery & Korean JSON Benchmark Rotation (`15 */6 * * *`)**: Protected by an in-flight singleton mutex (`activeDiscoverAndRotatePromise`), scheduler boot staggering (`isDiscoverAndRotateInFlight` watchdog guard), and freshness checks (`forceIfStaleHours`), discovers live models across 14 providers (`Pollinations` with alias extraction, `OVHcloud`, `Duck.ai`, `OpenRouter :free`, `OpenCode Zen $0`, `NVIDIA NIM`, `Hugging Face`, `DeepInfra`, `Groq`, `Mistral`, `Cohere`, `Cloudflare`, `Cerebras`, Gemini with multi-key backup failover + invalid-key cooldown skip + `Kilo Code`/public keyless `-free` & `:free` directories + Gemini Search Grounding web discovery + Custom HTTPS endpoints), excludes non-chat/TTS/guard/tool-only models (`isNonChatCatalogModel`), scores Korean Windows JSON fidelity (`scoreKoreanJsonBenchmark`, auto-activating verified endpoints `>= 55` while separating security blocks from `401/403` auth errors), preserves concurrent usage telemetry and newer rotation/discovery/benchmark timestamps + live `quarantinedCount` recalculation (`mergeNewerRegistryStateFromDisk`), isolates per-model gateway failures, applies shared HTTP 429/402 cooldowns (`ovhCooldownUntil` / `pollinationsCooldownUntil`, capped cleanly at 6h), and clears both circuit breakers and `quarantined` flags (`skipCircuitMerge: true`) when manually promoted (`POST /api/ai/rotate-models`).
- **6-Hour Free-AI-First Link Auto-Repair & Collector Integrity Guard (`30 */6 * * *`)**: Scans `data/issues.json` (`lib/link-repair-engine.ts`) with polite 2-concurrency/250ms Akamai pacing, filters refusal/placeholder AI stubs (`isInvalidOrRefusalIssue`) across both DB and `github-feed.json` (`sanitizeFeedMetadata`), rejects truncated/fake Support GUIDs while preserving Rule 2b HTTP-200 taxonomy paths (`hasMalformedSupportMicrosoftUrl`), distinguishes Azure Front Door WAF `403` (`x-azure-ref`) from real `404` without 3x `429` amplification, rejects generic hubs (`isGenericMicrosoftLandingUrl`, including `/answers/tags/*`) and off-topic Microsoft product/topic mismatches (`isOffTopicMicrosoftUrl`) both at ingestion (`strict2xx`) and post-redirect verification, grounds repairs via `searchMicrosoftLearnOfficialDocs` (`en-us`/`ko-kr`) + unified ranked keyless pool + Gemini Search Grounding, reconciles `brokenLinks` against active `sourceUrls`, clears `originalUrl` cooldowns, protects newer local `lastLinkCheckAt` states during remote merges, updates `src/data/knownIssues.ts`, and commits atomically via Git Data Trees API.


