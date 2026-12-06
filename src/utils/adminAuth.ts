/**
 * Shared Admin Authentication & Session Utilities
 * Centralizes session token validation, Authorization headers, cleanup, and safe blob downloads.
 */

export const ADMIN_STORAGE_KEYS = [
  'winfix_admin_auth',
  'winfix_admin_token',
  'winfix_admin_passkey_active',
  'winfix_admin_email',
  'winfix_admin_login_mode'
] as const;

export function getStoredAdminToken(): string | null {
  if (typeof window === 'undefined') return null;

  try {
    const rawToken =
      window.localStorage.getItem('winfix_admin_token') ||
      window.sessionStorage.getItem('winfix_admin_token') ||
      '';
    const cleanToken = rawToken.trim();
    if (!cleanToken || cleanToken === 'local-admin-token') {
      return null;
    }

    const isPasskeyActive =
      window.localStorage.getItem('winfix_admin_passkey_active') === 'true' ||
      window.sessionStorage.getItem('winfix_admin_passkey_active') === 'true';

    if (
      cleanToken.startsWith('adm_sess_') ||
      cleanToken.startsWith('passkey:') ||
      isPasskeyActive
    ) {
      return cleanToken;
    }
  } catch {
    return null;
  }

  return null;
}

export function hasStoredAdminSession(): boolean {
  return getStoredAdminToken() !== null;
}

export function getAdminAuthHeaders(extraHeaders: Record<string, string> = {}): Record<string, string> {
  const headers: Record<string, string> = { ...extraHeaders };
  const token = getStoredAdminToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export function clearStoredAdminSession(): void {
  if (typeof window === 'undefined') return;

  for (const key of ADMIN_STORAGE_KEYS) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore storage access errors
    }
    try {
      window.sessionStorage.removeItem(key);
    } catch {
      // Ignore storage access errors
    }
  }
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  if (typeof document === 'undefined') return;
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
