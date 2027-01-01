# Automated AI & GitOps Sync Documentation (v3.127.10)

This document explains how automated data collection, HMAC-signed webhooks, Content Drift triangle telemetry, 6-hour AI model discovery/rotation and Microsoft link repair schedules, daily quota backfill (`ensureDailyQuotaStatsUpToToday`), and 3-way synchronization (**Live Service `https://windows-fix-wizard.ai.studio` ↔ GitHub Repository ↔ GitHub Pages**) work in Windows Fix Wizard.

## 1. Overview
Windows Fix Wizard operates on a **Zero Cloud DB** architecture (`data/*.json` atomic local persistence + `src/data/knownIssues.ts` auto-synced bundle seed + GitHub GitOps + GitHub Pages PWA). Because Cloud Run preview instances scale down when idle or run behind developer auth gates, the system combines HMAC-SHA256 signed push/heartbeat webhooks defaulting to `https://windows-fix-wizard.ai.studio`, live 3-way ID-set drift probes, wake-up catch-up synchronization, and CDN-bypassed GitHub API polling.

## 2. Webhook Endpoints

### A. GitHub Actions Live Sync Webhook (Primary)
- **URL**: `https://windows-fix-wizard.ai.studio/api/github/sync` (or custom `APP_WEBHOOK_URL`)
- **Method**: `POST`
- **Authentication**:
  - `x-winfix-signature-256` (or `x-hub-signature-256`) `sha256=<hex>` HMAC-SHA256 signature computed over the raw UTF-8 request body using `GITHUB_WEBHOOK_SECRET` or `CRON_SECRET` (`crypto.timingSafeEqual`), **or**
  - `x-cron-secret` header matching server `CRON_SECRET` env var (constant-time comparison), **or**
  - Verified Admin `Authorization: Bearer <token>` header when `CRON_SECRET` is unset.
- **Behavior**: Deduplicates incoming `issues`, merges into `data/issues.json` (while atomically updating `src/data/knownIssues.ts` when `autoIntegrateSeed !== false`), atomically updates `data/github-feed.json`, records signed telemetry in `data/webhook_events.json`, and resets auto-integration cooldown.

### B. Collector Heartbeat & Pages Deployment Webhook
- **URL**: `https://windows-fix-wizard.ai.studio/api/github/webhook/heartbeat`
- **Method**: `POST`
- **Authentication**: Same HMAC-SHA256 (`x-winfix-signature-256`) / `x-cron-secret` verification as `/api/github/sync`.
- **Behavior**: Records `collector-heartbeat` events (when `scripts/github-collector.ts` finishes with 0 new duplicates) and `pages-deploy` completion events (from `.github/workflows/deploy-pages.yml`) into `data/webhook_events.json`.

### C. External Keep-Alive / Cron Collection Trigger
- **URL**: `https://windows-fix-wizard.ai.studio/api/cron-sync`
- **Method**: `GET` / `POST`
- **Authentication**: `x-cron-secret` header matching `CRON_SECRET`.

> ⚠️ **CRITICAL — `https://windows-fix-wizard.ai.studio` vs Expired `ais-pre-*` / Private `ais-dev-*`**:
> Never use private Development URLs (`https://ais-dev-...`) for `APP_WEBHOOK_URL` — they return an HTML Google auth page. Both `scripts/github-collector.ts`, `.github/workflows/deploy-pages.yml`, and `GET /api/github/triangle-status` prefer the live public domain **`https://windows-fix-wizard.ai.studio`** whenever `APP_WEBHOOK_URL` is unset or points to an expired `ais-pre-*` / `ais-dev-*` host, and explicitly diagnose `UNPUBLISHED_404` vs `AUTH_GATE_HTML` vs `WEBHOOK_READY`.

## 3. Server Configuration (Environment / Secrets)
1. **`CRON_SECRET`** *(and optional `GITHUB_WEBHOOK_SECRET`)*: Shared secret between Express and GitHub Actions for constant-time secret and HMAC-SHA256 webhook verification.
2. **`SHARED_APP_URL`**: Defaults to `https://windows-fix-wizard.ai.studio`; configurable in Admin UI (`github_config.sharedAppUrl`).
3. **`GEMINI_API_KEY` + Free-Tier Keys**: Gemini API key(s) and optional Groq / Mistral / NVIDIA NIM / Cohere / OpenRouter / Cloudflare / Hugging Face / OpenCode Zen (`OPENCODE_API_KEY`) / Cerebras / DeepInfra credentials (`lib/ai-resilience-router.ts`). Collection works even without Gemini keys via the keyless fallback pool.
4. **`GITHUB_TOKEN`** *(Recommended for bidirectional sync)*: GitHub PAT (`repo` + `workflow` scopes) kept strictly server-side so Live Server / AI Studio Preview can push commits (including `src/data/knownIssues.ts`), dispatch workflows, and trigger GitHub Pages deployments without exposing tokens to the browser.

## 4. GitHub Actions & Backend Automation Schedules
- **Collector Workflow (`.github/workflows/windows-fix-collector.yml`)**:
  - Runs every 3 hours at `:17` (**`17 */3 * * *` UTC**, 8 runs/day, avoiding `:00` shared runner congestion) with `batchSize: 3` targeting **`Windows 11, Windows 10`**.
  - Runs `npx tsx scripts/github-collector.ts` backed by shared `lib/issue-generation-standards.ts` rules (12 canonical categories including `계정/로그인`, cause/solution-aware deduplication allowing distinct causes under identical codes, `hasDestructivePowerShellCommand` safety filtering, multi-pass deficit collection up to 5 passes until `batchSize` is met), `isInvalidOrRefusalIssue` stub filtering, `hasMalformedSupportMicrosoftUrl`/`isGenericMicrosoftLandingUrl`/`isOffTopicMicrosoftUrl` URL sanitization, `sanitizeFeedMetadata` feed refusal filtering, and strict HTTP `2xx` verification (`discoverOfficialMicrosoftReplacement` fallback), updating `data/issues.json`, `data/github-feed.json`, `data/ai-model-registry.json`, and `src/data/knownIssues.ts` (`newlyAddedCount` reflects actual stored items only).
  - Backend includes a disk-persisted 30-minute cadence watchdog (`10,40 * * * *`, `runCollectorCadenceWatchdog` via `data/collector_watchdog_state.json`, recording `lastCheckedAt` / `lastCheckReason` / `lastSkipReason` even when skipped under GitHub-primary mode or cooldowns, deferred when `isDiscoverAndRotateInFlight()` is active), expands avoid-code prompts up to 280 canonical error codes, caps per-pass cooldown waits, exits early on consecutive empty passes, and tops up any shortfall (`3 - collectedInWindow`), pushing atomically to GitHub via Git Data Trees API when `GITHUB_TOKEN` is configured.
- **6-Hour Hybrid Keyless Auto-Discovery, AI Model Rotation (`15 */6 * * *`) & Autonomous Link Repair (`30 */6 * * *`)**:
  - Every 6 hours (staggered safely after boot alongside on-demand `신규 무키 탐색·자동교체` and Pass 3 self-healing), `discoverAndRotateModels` (protected by singleton mutex `activeDiscoverAndRotatePromise` and `forceIfStaleHours` freshness gating) scans `Kilo Code`, `Pollinations` (with model alias extraction and `402` sequential rate-limit handling), public keyless directories (`:free` / `-free` models while filtering non-chat/TTS/tool-only models), `opencode.ai/zen/v1/models` (`$0` OpenCode Zen free chat catalog), and Gemini Search Grounding web candidates alongside 14 providers (with multi-key Gemini failover, per-model isolated circuit breakers, live `quarantinedCount` recalculation on save, time-bounded `cooldownUntil`, shared 429 cooldowns capped cleanly at 6h, `perProviderUsage.custom` tracking, atomic telemetry & newer rotation/benchmark merging, `package.json`-synced registry versioning, and manual `promoteProvider` quarantine reset with `skipCircuitMerge`), auto-activating endpoints that pass HTTPS/redirect/non-HTML safety and Korean Windows JSON checks (`score >= 55`, separating security rejections from `401/403` auth errors) in `data/ai-model-registry.json`. `GET /api/ai/key-status` also reports `status: 'degraded'` when configured Gemini keys only record historical failures while fallback routes carry traffic.
  - Every 6 hours (plus polite 2-concurrency/250ms paced `/api/admin/links/scan` & maintenance `scannedCountHint` passes), `runServerLinkAutoRepair` validates Support GUIDs vs Rule 2b taxonomy paths (`hasMalformedSupportMicrosoftUrl`), distinguishes Azure Front Door WAF `403` (`x-azure-ref`) from real `404` without `429` amplification, repairs broken URLs via `searchMicrosoftLearnOfficialDocs` (`en-us`/`ko-kr` symbol/slug-focused queries with stem matching & API-footnote separation) + unified ranked keyless pool + Gemini Search Grounding fallback against strict HTTP `2xx` Microsoft docs (rejecting generic hubs, `/answers/tags/*`, and `isOffTopicMicrosoftUrl` subsystem/product mismatches, deduplicating proposals by both `issueId::proposedUrl` and `issueId::originalUrl`, reconciling `brokenLinks` to active `sourceUrls`, clearing `originalUrl` cooldowns, and protecting newer local `lastLinkCheckAt` timestamps during merges), updates `src/data/knownIssues.ts`, and commits atomically to GitHub. Admin issue duplicate cleanup and Dry-Run restore also support optional/automatic post-mutation `POST /api/github/push-to-repo` (`overwriteRemote: true` on duplicate cleanup) so deleted items do not resurrect during remote merges.
- **Daily Quota & Sync Stat Continuity (`ensureDailyQuotaStatsUpToToday`)**: Automatically backfills missing KST dates in `data/quota_usage_stats.json` on server startup and stats requests using real file DB deltas, live AI provider usage listeners, benchmark probe counts, and GitOps sync events so admin Recharts telemetry remains continuous up to today.
- **Pages Deploy Workflow (`.github/workflows/deploy-pages.yml`)**:
  - Single-triggered on `push` to `main` or `workflow_dispatch`. Builds Vite + Workbox PWA (`NetworkOnly` for `/data/*.json` & `/api/*`), copies 4 dataset JSONs into `dist/data/`, and sends an HMAC-signed `pages-deploy` callback to `https://windows-fix-wizard.ai.studio`.

## 5. Wake-Up Catch-Up, Content Drift Telemetry & Actions Rate-Limit Caching
- **Wake-Up & Visibility Auto-Integrate (`POST /api/github/auto-integrate` & `triggerStaleGithubAutoIntegrateIfNeeded`)**: Triggers on startup, tab focus (`visibilitychange`), and whenever `/api/issues` or `/api/github/feed` serves a Cloud Run instance waking from idle after a missed cron window. Prefers GitHub Contents API (`Cache-Control: no-cache`) over fastly raw CDN, matches by normalized title as well as ID/code-title, and skips no-op writes/logs when issue datasets are unchanged.
- **3-Way Triangle Telemetry Probe (`GET /api/github/triangle-status`, Admin)**: Simultaneously probes Local/Live Server, GitHub Repo API, GitHub Pages, and Webhook reachability — checking **both total record counts and issue ID-set overlap (`contentDrift`)** to catch same-count divergence.
- **Workflow Proxies & Telemetry Cache (`server.ts`)**: `GET /api/github/workflow-status`, `workflow-runs`, `workflow-run-jobs`, and `workflow-job-logs` persist last good runs in `data/github_workflow_telemetry_cache.json` (`stale: true` badge on GitHub 403/429 rate limits).

## 6. Automated `curl` E2E Pipeline Verification (`[1/9]`–`[10/10]`)
Run `scripts/verify-sync-pipeline.sh` to audit health, version parity (`v3.127.10`), feed integrity, webhook guards, admin auth guards (including disabled `register` and unified passkey checks), PAT workflow telemetry, auto-integrate non-destructiveness, pre-flight script rollback compilation, public shard APIs (`ETag`/`304`/slug guard), and optional remote/PWA build probes:
- **Local API Suite**: `npm run verify:sync`
- **Full Check (Remote Pages + Live URL + Lint + PWA Build)**:
  `bash scripts/verify-sync-pipeline.sh --check-remote --shared-url https://windows-fix-wizard.ai.studio --with-build`

