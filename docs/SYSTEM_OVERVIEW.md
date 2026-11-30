# Windows Fix Wizard - System Architecture Overview (v3.120.0)

This document describes the architecture, Zero Cloud DB persistence, 3-way GitOps synchronization (`https://windows-fix-wizard.ai.studio` ↔ GitHub Repository ↔ GitHub Pages), 13-provider AI resilience routing, Pre-Flight PowerShell safety/rollback compilation, 6-hour autonomous Microsoft link repair, and security hardening implemented in Windows Fix Wizard.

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
- **Framework**: React 19 with TypeScript and Vite.
- **PWA Offline / Cache Control**: `vite-plugin-pwa` with `cleanupOutdatedCaches: true` and `NetworkOnly` rules for `/data/*.json` and `/api/*` so newly deployed datasets are immediately visible.
- **Interactive Modules**: 4-step `SymptomDiagnosticWizard`, `PowerShellSandbox` with `localStorage`-persisted Execution History sidebar, `TriangleSyncMonitor`, `PagesDeploymentLogMonitor`, `LinkRepairWorkbench`, `FreeAiExplorerAndKeyPanel`, and `PrivateRepoOpsHub`.
- **Styling & UI**: Tailwind CSS v4, Motion (`motion/react`), `lucide-react`, Recharts.

### Backend (Server-Side)
- **Engine**: Express with TypeScript running on port `3000` (Vite middleware in dev, CJS `esbuild` bundle in production).
- **Zero Cloud DB Storage**: Atomic temp-file write + rename (`writeJsonFileAtomic`) across `data/issues.json`, `data/users.json`, `data/github-feed.json`, `data/github-collector-options.json`, `data/ai-model-registry.json`, `data/link_repair_proposals.json`, and structured log collections. Every `writeLocalCollection('issues', ...)` mutation automatically synchronizes `src/data/knownIssues.ts` (`syncKnownIssuesTsIfEnabled`) when `autoIntegrateSeed !== false`.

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
  - Members Vault (`winfix-admin-vault.enc.json`), System/API-Keys Vault (`winfix-system-vault.enc.json`), Security/Blocklist Vault (`winfix-security-vault.enc.json`), Daily Bundled Snapshots (`backups/daily/YYYY-MM-DD/vault-bundle.enc.json`), and Monthly Audit Archives.
- **Admin Backup Policy Modal (`AdminBackupPolicyModal.tsx`)**: Configure snapshot retention days (1–90), LKG local restore points (1–50), audit retention months, and perform emergency manual AES-256-GCM key rotation (`keyGeneration` bump + local recovery bundle).
- **Public Repo Guard & Healthcheck**: Upload/push operations strictly reject public targets; private healthcheck workflow (`winfix-private-healthcheck.yml`) defaults to `https://windows-fix-wizard.ai.studio/api/health`.
- **Full System Recovery ZIP**: Admin-authenticated `.zip` export (`jszip`) with automatic secret masking.

---

## 4. Real SMTP Gateway & Alert Relay
- **Nodemailer Transport**: Configured via `data/maintenance_config.json` with live handshake verification (`POST /api/admin/smtp/verify`) and safe virtual sandbox fallback when unconfigured.

---

## 5. Security Hardening, Pre-Flight Safety & Rate Limiting
- **HTTP Response Headers & URL Sanitization**: `X-Powered-By` disabled; `X-Content-Type-Options: nosniff`, `X-XSS-Protection: 1; mode=block`, and `Referrer-Policy: strict-origin-when-cross-origin` enforced. Outbound server link checks validate every redirect hop (`fetchWithValidatedRedirects`) against private/loopback/IPv6 ranges and enforce official Microsoft domain allowlists (`learn.microsoft.com`, `support.microsoft.com`, etc.). Custom keyless HTTPS endpoints enforce `isSafePublicHttpsUrl` and prompt secret scrubbing (`sanitizePromptForKeylessEndpoint`).
- **Pre-Flight AST + Lint & Auto-Rollback Wrapper (`src/utils/psRollback.ts`, `POST /api/scripts/preflight`)**: Evaluates scripts through `psVerifier` and `psLinter` before copy/sandbox execution, prepends non-fatal `Checkpoint-Computer` Restore Point creation, and exports detected registry keys to `Restore_Registry.cmd`.
- **HMAC-SHA256 Webhook Verification**: Validates raw request body bytes (`req.rawBody`) with `crypto.timingSafeEqual` on `x-winfix-signature-256` and `x-cron-secret`.
- **Rate Limiting & Admin Controls**: In-memory IP rate limiting on `/api/admin/smtp/verify`, `/api/visitor/log`, `/api/scripts/preflight`, and `/api/github/auto-integrate`. `requireAdmin` validates signed admin session tokens (`admin_sessions.json`) while keeping secrets server-side.

---

## 6. 13-Provider AI Resilience Router & 6h Autonomous Link Repair
- **6-Hour Model Discovery & Korean JSON Benchmark Rotation (`15 */6 * * *`)**: Discovers live models across 13 providers (Pollinations, OVHcloud, Duck.ai, OpenRouter `:free`, NVIDIA NIM, Hugging Face, DeepInfra, Groq, Mistral, Cohere, Cloudflare, Cerebras, Gemini + Custom HTTPS Keyless endpoints), scores Korean Windows JSON schema fidelity (`scoreKoreanJsonBenchmark`), quarantines consistently failing models, respects JS-challenge cooldowns (`x-vqd-hash-1`), and enforces unified namespace-aware circuit breakers (`isProviderModelCircuitOpen` + `/api/ai/circuit-breaker/reset`).
- **6-Hour Free-AI-First Link Auto-Repair (`30 */6 * * *`)**: Scans `data/issues.json` (`lib/link-repair-engine.ts`), queries keyless/free-tier AI first (with Gemini Search Grounding fallback), validates HTTP 200 on official Microsoft domains, self-heals recovered links, updates `src/data/knownIssues.ts`, and commits changes back to GitHub automatically.


