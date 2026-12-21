import type { APIRoute } from 'astro';
import { handlePressInquiryRequest, type PressInquiryEnv } from '../../lib/press-inquiry';

export const prerender = false;

export const POST: APIRoute = async ({ request, locals }) => {
  const runtime = (locals as { runtime?: { env?: PressInquiryEnv } })?.runtime;
  const env: PressInquiryEnv = {
    PRESS_WEBHOOK_URL: runtime?.env?.PRESS_WEBHOOK_URL ?? import.meta.env.PRESS_WEBHOOK_URL,
    TURNSTILE_SECRET_KEY: runtime?.env?.TURNSTILE_SECRET_KEY ?? import.meta.env.TURNSTILE_SECRET_KEY,
  };

  return handlePressInquiryRequest(request, { env });
};

export const GET: APIRoute = async () => {
  return new Response(JSON.stringify({ ok: false, error: 'Method Not Allowed' }), {
    status: 405,
    headers: {
      Allow: 'POST',
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
};
