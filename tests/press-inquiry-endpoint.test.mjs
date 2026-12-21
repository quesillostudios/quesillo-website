import assert from 'node:assert/strict';
import test from 'node:test';

import { handlePressInquiryRequest } from '../src/lib/press-inquiry.ts';

function makeJsonRequest(body, headers = {}) {
  return new Request('https://quesillostudios.com/api/press-inquiry', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'CF-Connecting-IP': '203.0.113.10',
      ...headers,
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

const VALID_INQUIRY = {
  name: 'Elena Martinez',
  email: 'elena@indiepress.example',
  outlet: 'Indie Press Daily',
  inquiryType: 'review-key',
  game: 'Quesillo Quest',
  message: 'We would love to cover Quesillo Quest in our upcoming Latin American indie spotlight.',
  locale: 'en',
};

test('press-inquiry endpoint rejects non-POST methods with 405', async () => {
  const req = new Request('https://quesillostudios.com/api/press-inquiry', { method: 'GET' });
  const res = await handlePressInquiryRequest(req, { rateLimitStore: new Map() });
  assert.equal(res.status, 405);
  assert.equal(res.headers.get('allow'), 'POST');
});

test('press-inquiry endpoint validates fields and returns localized Spanish errors', async () => {
  const res = await handlePressInquiryRequest(
    makeJsonRequest({
      name: 'A',
      email: 'not-an-email',
      outlet: '',
      inquiryType: 'invalid-type',
      message: 'short',
      locale: 'es',
    }),
    { rateLimitStore: new Map() },
  );

  assert.equal(res.status, 400);
  const body = await res.json();
  assert.equal(body.ok, false);
  assert.ok(body.errors.name);
  assert.ok(body.errors.email);
  assert.ok(body.errors.outlet);
  assert.ok(body.errors.inquiryType);
  assert.ok(body.errors.message);
  assert.match(body.errors.email, /correo/i);
});

test('press-inquiry endpoint rejects payloads exceeding 16 KB with 413', async () => {
  const hugePayload = JSON.stringify({
    ...VALID_INQUIRY,
    message: 'x'.repeat(20 * 1024),
  });
  const res = await handlePressInquiryRequest(makeJsonRequest(hugePayload), {
    rateLimitStore: new Map(),
  });
  assert.equal(res.status, 413);
});

test('press-inquiry endpoint silently blocks honeypot spam without dispatching webhook', async () => {
  let webhookCalled = false;
  const res = await handlePressInquiryRequest(
    makeJsonRequest({
      ...VALID_INQUIRY,
      website: 'https://spam-bot.example',
    }),
    {
      rateLimitStore: new Map(),
      env: { PRESS_WEBHOOK_URL: 'https://hooks.example/press' },
      fetchImpl: async () => {
        webhookCalled = true;
        return new Response('ok', { status: 200 });
      },
    },
  );

  assert.equal(res.status, 202);
  assert.equal(webhookCalled, false);
});

test('press-inquiry endpoint verifies Turnstile token when TURNSTILE_SECRET_KEY is configured', async () => {
  // Missing token -> 403
  const missingTokenRes = await handlePressInquiryRequest(makeJsonRequest(VALID_INQUIRY), {
    rateLimitStore: new Map(),
    env: { TURNSTILE_SECRET_KEY: 'secret-key' },
  });
  assert.equal(missingTokenRes.status, 403);

  // Valid token -> 200
  let verifiedUrl = '';
  const validTokenRes = await handlePressInquiryRequest(
    makeJsonRequest({ ...VALID_INQUIRY, turnstileToken: 'valid-token' }),
    {
      rateLimitStore: new Map(),
      env: { TURNSTILE_SECRET_KEY: 'secret-key' },
      fetchImpl: async (url) => {
        verifiedUrl = String(url);
        return new Response(JSON.stringify({ success: true }), { status: 200 });
      },
    },
  );
  assert.equal(validTokenRes.status, 200);
  assert.match(verifiedUrl, /challenges\.cloudflare\.com\/turnstile/);
});

test('press-inquiry endpoint enforces IP rate limiting with 429 and Retry-After', async () => {
  const store = new Map();
  const now = () => 1_700_000_000_000;

  for (let i = 0; i < 2; i += 1) {
    const res = await handlePressInquiryRequest(makeJsonRequest(VALID_INQUIRY), {
      rateLimitStore: store,
      now,
      rateLimitMax: 2,
      rateLimitWindowMs: 60_000,
    });
    assert.equal(res.status, 200);
  }

  const limited = await handlePressInquiryRequest(makeJsonRequest(VALID_INQUIRY), {
    rateLimitStore: store,
    now,
    rateLimitMax: 2,
    rateLimitWindowMs: 60_000,
  });
  assert.equal(limited.status, 429);
  assert.ok(Number(limited.headers.get('retry-after')) >= 1);
});

test('press-inquiry endpoint forwards valid payload to webhook and supports form-encoded fallback', async () => {
  let forwardedPayload = null;
  const jsonRes = await handlePressInquiryRequest(makeJsonRequest(VALID_INQUIRY), {
    rateLimitStore: new Map(),
    env: { PRESS_WEBHOOK_URL: 'https://hooks.example/press' },
    fetchImpl: async (_url, init) => {
      forwardedPayload = JSON.parse(String(init?.body ?? '{}'));
      return new Response('ok', { status: 200 });
    },
  });

  assert.equal(jsonRes.status, 200);
  const jsonBody = await jsonRes.json();
  assert.equal(jsonBody.ok, true);
  assert.ok(jsonBody.id);
  assert.equal(forwardedPayload?.email, VALID_INQUIRY.email);
  assert.equal(forwardedPayload?.game, VALID_INQUIRY.game);

  // Graceful no-JS form-encoded fallback redirects to localized confirmation URL
  const formParams = new URLSearchParams({
    ...VALID_INQUIRY,
    locale: 'es',
  });
  const formReq = new Request('https://quesillostudios.com/api/press-inquiry', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'text/html',
      'CF-Connecting-IP': '203.0.113.22',
    },
    body: formParams.toString(),
  });
  const formRes = await handlePressInquiryRequest(formReq, { rateLimitStore: new Map() });
  assert.equal(formRes.status, 303);
  assert.equal(formRes.headers.get('location'), '/es/prensa/?submitted=1');
});
