# WinFix Security Hardening & Real SMTP Gateway Guide (v3.120.1)

This document provides a detailed technical reference for the application security mechanisms, rate limiting policies, HTTP response headers, outbound SSRF protections, and the real SMTP email delivery gateway implemented in Windows Fix Wizard.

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

## 3. Administrative Route Access Controls, Webhook Signing & URL Safeguards

All administrative endpoints are guarded by the `requireAdmin` Express middleware (`Zero Cloud DB` architecture):
1. Extracts the HTTP `Authorization: Bearer <SESSION_TOKEN>` header sent from the client (validated cleanly across `localStorage` and `sessionStorage` with automatic cleanup on invalidation/logout).
2. Verifies the token against persisted server-side session records (`data/admin_sessions.json`), expiration timestamps, and verified admin user roles (`data/users.json` / `ADMIN_EMAILS`).
3. Enforces secret isolation: plaintext GitHub PATs (guarded against `'••••'` masked token overwrite and verified via `POST /api/github/test-connection`), Private Vault encryption keys (`AES-256-GCM`), SMTP passwords, and AI API keys remain server-side only.
4. Rejects unauthorized or missing token requests with HTTP `401 Unauthorized` or `403 Forbidden`.
5. **Webhook Raw-Body HMAC-SHA256 Verification**: `POST /api/github/sync` and `POST /api/github/webhook/heartbeat` verify `x-winfix-signature-256` (`sha256=<hex>`) over exact `req.rawBody` bytes using `crypto.timingSafeEqual` and record outcomes in `data/webhook_events.json`.
6. **Outbound URL, Keyless AI & Actions Log Redirect Validation**:
   - Link scanning and 6-hour autonomous official Microsoft URL repair (`lib/link-repair-engine.ts`, `/api/admin/links/*`) manually inspect every redirect hop (`fetchWithValidatedRedirects`) against private/loopback/CGNAT/IPv6 ranges and enforce official `microsoft.com` domain allowlists.
   - Custom HTTPS keyless AI endpoints (`lib/ai-resilience-router.ts`) enforce `isSafePublicHttpsUrl` and prompt secret scrubbing (`sanitizePromptForKeylessEndpoint`), while `GET /api/github/workflow-job-logs` restricts `302` log redirects to verified HTTPS GitHub/Azure blob domains.
   - Private repo healthcheck workflows validate target URLs (`isValidHealthcheckUrl`) and sanitize YAML scalars before deployment.
7. **PowerShell Pre-Flight AST+Lint & Auto-Rollback Wrapper (`POST /api/scripts/preflight`)**: Evaluates scripts before copy/sandbox execution and wraps approved scripts with non-fatal `Checkpoint-Computer` Restore Point creation and automatic `reg.exe export` backups (`Restore_Registry.cmd`).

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

### 🔄 Settings Reset & Fallback Mode
- Clicking **설정 초기화 (Reset Settings)** clears the saved SMTP configuration (`smtpHost`, `smtpPort`, `smtpUser`, `smtpPass`).
- The system gracefully falls back to **Virtual Sandbox Mode**, where email payloads are safely logged to system logs without throwing runtime errors.
