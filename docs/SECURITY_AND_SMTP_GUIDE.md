# WinFix Security Hardening & Real SMTP Gateway Guide (v3.125.16)

This document provides a detailed technical reference for the application security mechanisms, admin-only authentication boundaries, rate limiting policies, HTTP response headers, outbound URL/keyless-AI protections, and the real SMTP email delivery gateway implemented in Windows Fix Wizard.

---

## 1. Application Security & Hardening Architecture

### 🛡️ HTTP Response Headers
To prevent common web application vulnerabilities, the Express backend server (`server.ts`) enforces the following HTTP security headers on all responses:

- **`X-Powered-By` Header Suppression**: Express default `X-Powered-By: Express` header is explicitly disabled via `app.disable("x-powered-by")` to prevent technology stack disclosure and targeted automated fingerprinting.
- **`X-Content-Type-Options: nosniff`**: Prevents browsers from MIME-sniffing response content types, enforcing declared content types (e.g., preventing executable scripts from running disguised as text or images).
- **`X-XSS-Protection: 1; mode=block`**: Enables browser-level reflected cross-site scripting (XSS) filters to block page rendering when malicious script injection is detected.
- **`Referrer-Policy: strict-origin-when-cross-origin`**: Protects privacy by stripping path and query string parameters when navigating away to external websites.

---

## 2. In-Memory IP Rate Limiting

Sensitive endpoints susceptible to abuse, log flooding, or credential-stuffing attacks are protected by an in-memory IP rate limiter (`createRateLimiter` store in `server.ts`):

| Endpoint Path | Rate Limit Threshold | Window Period | Purpose |
|---|---|---|---|
| `POST /api/admin/smtp/verify` | 10 requests / IP | 60 seconds (1 min) | Prevents brute-forcing or abusing external SMTP servers via handshake verification. |
| `POST /api/visitor/log` | 60 requests / IP | 60 seconds (1 min) | Prevents log-flooding attacks on visitor telemetry and database storage. |
| `POST /api/scripts/preflight` | 45 requests / IP | 60 seconds (1 min) | Bounds AST/Lint evaluation & rollback wrapper compilation load per client IP. |
| `POST /api/github/auto-integrate` | 20 requests / IP | 60 seconds (1 min) | Protects server GitHub sync trigger alongside 2-minute server cooldown. |

When an IP exceeds the allowed threshold within the time window, the server returns HTTP `429 Too Many Requests`:
```json
{
  "success": false,
  "error": "TOO_MANY_REQUESTS: SMTP_VERIFY 호출 한도를 초과했습니다. 잠시 후 다시 시도해주세요."
}
```

---

## 3. Admin-Only Authentication, Access Controls, Webhook Signing & URL Safeguards

Public user signup has been permanently removed so visitor diagnostic tools work without accounts while all administrative operations remain strictly authenticated:
1. **Signup Shutdown & Admin-Only Boundaries (`server.ts`)**: `POST /api/auth/register` returns `403 SIGNUP_DISABLED`. `POST /api/auth/login`, `POST /api/auth/google-sync`, and `/api/admin/users*` accept verified administrator accounts only, forbid creating non-admin accounts or demoting admins, and provide `DELETE /api/admin/users/legacy-members` to purge legacy member records cleanly.
2. **Unified Client & Server `requireAdmin` Verification**: Unauthenticated requests to the `admin` tab render the Administrator Authentication Required gate instead of mounting privileged child panels (`MemberManagementPanel`, `DailyQuotaUsageChart`, `PrivateRepoOpsHub`, `AdminBackupPolicyModal`, `SystemEventLogPanel`, `PowerShellVerifierPanel`). All admin components delegate auth headers and session cleanup to `src/utils/adminAuth.ts` (`getAdminAuthHeaders()`, `clearStoredAdminSession()`) verifying `winfix_admin_passkey_active === 'true'` / `adm_sess_*` / `passkey:*` tokens and auto-clearing stale sessions on `401/403`. Server `requireAdmin` verifies signed session tokens (`data/admin_sessions.json`), constant-time `ADMIN_PASSKEY`, and verified admin roles (`data/users.json` / `ADMIN_EMAILS`).
3. **Secret Isolation & Response Masking**: Plaintext GitHub PATs (guarded against `'••••'` masked token overwrite and verified via `POST /api/github/test-connection`), Private Vault encryption keys (`AES-256-GCM`), SMTP passwords (`smtpPass` masked via `maskSystemConfigSecrets` across `GET /api/maintenance/status`, `POST /api/maintenance`, `GET /api/settings/maintenance`, and `POST /api/settings/maintenance`, returning boolean `hasSmtpPass` / `readiness` instead of raw values), `CRON_SECRET`, and AI API keys (`GEMINI_API_KEY`, `OPENCODE_API_KEY`, `DEEPINFRA_API_KEY`, etc.) remain server-side only. `GET /api/ai/key-status` limits masked key provenance and failure counts to authenticated admins. Unauthorized or missing token requests receive HTTP `401 Unauthorized` or `403 Forbidden`.
4. **Webhook Raw-Body HMAC-SHA256 Verification, Log XML Escaping, Registry Restore Protection & Recursive Input Sanitization**: `POST /api/github/sync` and `POST /api/github/webhook/heartbeat` verify `x-winfix-signature-256` (`sha256=<hex>`) over exact `req.rawBody` bytes using `crypto.timingSafeEqual` and record outcomes in `data/webhook_events.json`. Live operational events (`logSyncEvent`) mirrored into `data/system_event_logs.json` escape XML entities (`escapeXmlText`) cleanly. Incoming issue, repair, log, and restored `aiModelRegistry` payloads run through recursive `sanitizePlainValue`/`sanitizePlainObject` sanitization (preserving fresher on-disk rotation/benchmark state in merge mode), `sanitizeFeedMetadata` strips refusal stubs from `github-feed.json` across all sync/pull paths, `POST /api/visitor/block` (with loopback safeguard) and `POST /api/logs/auto-prune` validate types/bounds with admin audit logging, snapshot/LKG restore routes include all 6 log collections consistently (`logs_script_rating`, `system_event_logs`), and unauthenticated clients skip admin config fetches (`fetchCloudApiKeyConfig`, while authenticated admins merge server keys with IndexedDB).
5. **Outbound URL, DNS Resolution, Hybrid Keyless AI & Actions Log Redirect Validation**:
   - Link scanning and 6-hour autonomous official Microsoft URL repair (`lib/link-repair-engine.ts`, `/api/admin/links/*`) inspect up to 6 redirect hops (`fetchWithValidatedRedirects` verifying `assertPublicHostnameResolves` before every hop and distinguishing Azure Front Door WAF `403` via `x-azure-ref` from true `404` without `429` amplification) against private/loopback/CGNAT/link-local/metadata/IPv6-mapped IP literals and DNS answers, enforce official `microsoft.com` domain allowlists and strict HTTP `2xx` verification at ingestion/candidate selection, reject malformed/hallucinated Support GUIDs (`hasMalformedSupportMicrosoftUrl`, while preserving legitimate Rule 2b taxonomy paths), reject generic hub portals (`isGenericMicrosoftLandingUrl`) and off-topic Microsoft product/topic mismatches (`isOffTopicMicrosoftUrl`, allowing anchored `/release-health/status-*#...msgdesc`), and reject malformed refusal stubs (`isInvalidOrRefusalIssue`).
   - Built-in, custom, and auto-discovered keyless HTTPS AI endpoints (`lib/ai-resilience-router.ts`), SMTP target verification (`POST /api/admin/smtp/verify`), webhook probes, and Private Vault GitHub downloads (`isSafeGithubDownloadUrl`) enforce `isPublicHostnameLiteral` + `assertPublicHostnameResolves` with `redirect: 'manual'`, reject commercial key-required domains and HTML/challenge payloads, scrub sensitive credentials from prompts (`sanitizePromptForKeylessEndpoint`), and require passing Korean JSON verification (`score >= 55`) before automatic activation.
   - `GET /api/github/workflow-job-logs` restricts `302` log redirects to verified HTTPS GitHub/Azure blob domains, and private repo healthcheck workflows validate target URLs (`isValidHealthcheckUrl`) and sanitize YAML scalars before deployment.
6. **PowerShell Pre-Flight AST+Lint, Destructive Command Blocking & Auto-Rollback Wrapper (`POST /api/scripts/preflight`, `lib/issue-generation-standards.ts`)**: `hasDestructivePowerShellCommand` rejects/replaces destructive disk/partition/shadow-wipe commands during AI issue collection & saving, while `/api/scripts/preflight` evaluates scripts before copy/sandbox execution and wraps approved scripts with non-fatal `Checkpoint-Computer` Restore Point creation and automatic `reg.exe export` backups (`Restore_Registry.cmd`).

---

## 4. Real SMTP Email Gateway Integration

The system supports real-time email delivery for AI engine health alarms and automated maintenance reports.

### 📧 Supported SMTP Providers & Preset Settings
The administration dashboard (`App.tsx`) provides quick preset buttons for common email providers:

- **Gmail**: `smtp.gmail.com` (Port 587 - TLS)
  - *Requirement*: Requires generating a 16-character **Google App Password** under Account Security (2-Step Verification must be enabled).
- **Naver**: `smtp.naver.com` (Port 587 - TLS)
  - *Requirement*: Must enable `POP3/SMTP 사용함` in Naver Mail Settings (`환경설정 → POP3/IMAP`).
- **Outlook / Office 365**: `smtp.office365.com` (Port 587 - TLS)

### 🔌 Live Connection Verification (`POST /api/admin/smtp/verify`)
Before saving SMTP settings, administrators can verify the connection:
1. The server constructs a temporary Nodemailer transport with configured socket timeouts (10 seconds).
2. Executes `await transporter.verify()` to perform a socket connection, TLS negotiation, and SMTP `AUTH LOGIN` handshake.
3. Returns instant feedback to the frontend banner (`HANDSHAKE OK` vs `VERIFY FAILED`).

### 🔄 Settings Reset, Test Alert & Honest Sandbox Mode
- **`POST /api/engine/test-alert`**: Accepts an optional validated `recipient` override (falling back to configured `alertEmail` / `ALERT_EMAIL`), requires host, user, and password (`smtpPass` or `hasSmtpPass`) for real dispatch, and returns `deliveryMode: 'smtp'` (`success: true`) on real delivery. When SMTP is incomplete or unconfigured, `sendEmailAlert` transparently reports `success: false, simulated: true, deliveryMode: 'sandbox', reason: 'smtp_unconfigured'` (rendered with an amber warning banner in Admin Alerts) and records the simulated event in logs.
- Clicking **설정 초기화 (Reset Settings)** clears the saved SMTP configuration (`smtpHost`, `smtpPort`, `smtpUser`, `smtpPass`) and immediately updates admin readiness indicators (`hasSmtpPass: false`).
- All maintenance endpoints (`GET /api/maintenance/status`, `POST /api/maintenance`, `GET/POST /api/settings/maintenance`) report unified `readiness` health (`smtpConfigured`, `githubWebhookConfigured`, `githubServerTokenConfigured`, `localCollectorEnabled`, `lastWatchdogCheckAt`, `pendingLinkRepairs`) without exposing secrets.
