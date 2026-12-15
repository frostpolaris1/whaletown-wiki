export const BASE_PATH = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');

export function withBase(path: string): string {
  if (!path) return path;
  if (/^(https?:|mailto:|tel:|data:|\/\/|#)/.test(path)) return path;
  if (!path.startsWith('/')) return path;
  if (BASE_PATH && (path === BASE_PATH || path.startsWith(BASE_PATH + '/'))) return path;
  return BASE_PATH + path;
}

export const asset = withBase;
