import { getAbsoluteLocaleUrl, getRelativeLocaleUrl } from 'astro:i18n';
import { DEFAULT_LOCALE, type Locale } from '../i18n/translations';
import type { AlternateLink } from '../layouts/BaseLayout.astro';

function normalizeSubpath(subpath = ''): string {
  return subpath.replace(/^\/+|\/+$/g, '');
}

function ensureTrailingSlash(url: string): string {
  return url.endsWith('/') ? url : `${url}/`;
}

/**
 * Resolve a base-path-aware relative URL for the given locale and subpath.
 * Examples (with base='/quesillo-website'):
 *   localePath('es') -> '/quesillo-website/'
 *   localePath('en') -> '/quesillo-website/en/'
 *   localePath('es', 'games') -> '/quesillo-website/games/'
 *   localePath('en', 'games/punchball-street') -> '/quesillo-website/en/games/punchball-street/'
 */
export function localePath(locale: Locale, subpath = ''): string {
  const clean = normalizeSubpath(subpath);
  const resolved = clean ? getRelativeLocaleUrl(locale, clean) : getRelativeLocaleUrl(locale);
  return ensureTrailingSlash(resolved);
}

/**
 * Resolve a base-path-aware relative URL with an optional hash fragment.
 */
export function localeHashPath(locale: Locale, hash: string, subpath = ''): string {
  const cleanHash = hash.replace(/^#/, '');
  return `${localePath(locale, subpath)}#${cleanHash}`;
}

/**
 * Resolve the alternate hreflang links for a given subpath across all configured locales.
 */
export function getAlternateLinks(subpath = ''): AlternateLink[] {
  const clean = normalizeSubpath(subpath);
  const esUrl = ensureTrailingSlash(clean ? getAbsoluteLocaleUrl('es', clean) : getAbsoluteLocaleUrl('es'));
  const enUrl = ensureTrailingSlash(clean ? getAbsoluteLocaleUrl('en', clean) : getAbsoluteLocaleUrl('en'));
  const defaultUrl = DEFAULT_LOCALE === 'es' ? esUrl : enUrl;

  return [
    { hreflang: 'es', href: esUrl },
    { hreflang: 'en', href: enUrl },
    { hreflang: 'x-default', href: defaultUrl },
  ];
}

/**
 * Resolve a static asset path under public/ against Astro's configured BASE_URL.
 */
export function assetPath(relativePath: string): string {
  const normalizedBase = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const cleanPath = relativePath.replace(/^\/+/, '');
  return cleanPath ? `${normalizedBase}/${cleanPath}` : `${normalizedBase}/`;
}
