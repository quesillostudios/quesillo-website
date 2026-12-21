const RAW_BASE = import.meta.env.BASE_URL || '/';
const BASE_PREFIX = RAW_BASE === '/' ? '' : `/${RAW_BASE.replace(/^\/+|\/+$/g, '')}`;

export function withBase(path: string): string {
  if (!path) return `${BASE_PREFIX}/`;
  if (/^https?:\/\//i.test(path) || path.startsWith('mailto:') || path.startsWith('#')) {
    return path;
  }
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (BASE_PREFIX && (normalized === BASE_PREFIX || normalized.startsWith(`${BASE_PREFIX}/`))) {
    return normalized;
  }
  return `${BASE_PREFIX}${normalized}`;
}

export function toAbsoluteUrl(path: string, site: URL | undefined): string {
  const origin = site ?? new URL('https://quesillostudios.github.io');
  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  return new URL(withBase(path), origin).toString();
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}
