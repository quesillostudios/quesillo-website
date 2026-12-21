import { defineMiddleware } from 'astro:middleware';

export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();
  const headers = new Headers(response.headers);

  if (!headers.has('X-Content-Type-Options')) {
    headers.set('X-Content-Type-Options', 'nosniff');
  }
  if (!headers.has('Referrer-Policy')) {
    headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  }

  // Expose negotiated locale header on dynamic edge responses
  const url = new URL(context.request.url);
  const locale = url.pathname.startsWith('/es') ? 'es' : 'en';
  headers.set('Content-Language', locale);

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
});
