const envApi = import.meta.env.VITE_API_BASE_URL;
const trimmed = typeof envApi === 'string' ? envApi.trim().replace(/\/$/, '') : '';
/** Local dev: empty base URL + Vite proxy avoids CORS. Production: set VITE_API_BASE_URL. */
export const API_BASE_URL =
  trimmed !== ''
    ? trimmed
    : import.meta.env.DEV
      ? ''
      : (import.meta.env.VITE_API_BASE_URL || 'https://quickleads.datagenix.in').replace(/\/$/, '');
export const SUPPORT_EMAIL = import.meta.env.VITE_SUPPORT_EMAIL || 'support@example.com';
export const SUPPORT_PHONE = import.meta.env.VITE_SUPPORT_PHONE || '+91 00000 00000';
export const PAGE_SIZE = 30;
