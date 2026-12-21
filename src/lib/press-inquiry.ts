export type InquiryLocale = 'en' | 'es';
export type InquiryType = 'review-key' | 'interview' | 'press-assets' | 'other';

export interface PressInquiryPayload {
  name: string;
  email: string;
  outlet: string;
  inquiryType: InquiryType;
  game: string;
  message: string;
  locale: InquiryLocale;
  website?: string;
  turnstileToken?: string;
}

export interface PressInquiryEnv {
  PRESS_WEBHOOK_URL?: string;
  TURNSTILE_SECRET_KEY?: string;
}

export interface RateLimitEntry {
  timestamps: number[];
}

export interface PressInquiryHandlerOptions {
  env?: PressInquiryEnv;
  rateLimitStore?: Map<string, RateLimitEntry>;
  now?: () => number;
  fetchImpl?: typeof fetch;
  maxPayloadBytes?: number;
  rateLimitMax?: number;
  rateLimitWindowMs?: number;
}

export const MAX_PAYLOAD_BYTES = 16 * 1024;
export const DEFAULT_RATE_LIMIT_MAX = 5;
export const DEFAULT_RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;

const VALID_INQUIRY_TYPES: readonly InquiryType[] = [
  'review-key',
  'interview',
  'press-assets',
  'other',
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const MESSAGES = {
  en: {
    payloadTooLarge: 'Request payload is too large. Please keep your message concise.',
    invalidPayload: 'Unable to parse your press inquiry. Please check your submission.',
    rateLimited: 'Too many press inquiries submitted recently. Please wait before trying again.',
    turnstileFailed: 'Anti-spam verification failed. Please reload and try again.',
    nameRequired: 'Please enter your name (2 to 120 characters).',
    emailInvalid: 'Please enter a valid email address.',
    outletRequired: 'Please include your publication, channel, or studio affiliation.',
    inquiryTypeInvalid: 'Please choose a valid inquiry category.',
    messageRequired: 'Please enter a message between 15 and 3000 characters.',
    dispatchFailed: 'We could not forward your inquiry right now. Please try again shortly.',
    success: 'Thank you! Your press inquiry has been received by Quesillo Studios.',
  },
  es: {
    payloadTooLarge: 'El envío es demasiado grande. Por favor resume tu mensaje.',
    invalidPayload: 'No se pudo procesar tu consulta de prensa. Revisa los datos enviados.',
    rateLimited: 'Demasiadas consultas enviadas recientemente. Espera unos minutos e inténtalo de nuevo.',
    turnstileFailed: 'La verificación antispam falló. Recarga la página e inténtalo de nuevo.',
    nameRequired: 'Ingresa tu nombre (entre 2 y 120 caracteres).',
    emailInvalid: 'Ingresa una dirección de correo electrónico válida.',
    outletRequired: 'Indica tu medio, canal o afiliación editorial.',
    inquiryTypeInvalid: 'Selecciona una categoría de consulta válida.',
    messageRequired: 'Escribe un mensaje de entre 15 y 3000 caracteres.',
    dispatchFailed: 'No pudimos reenviar tu consulta en este momento. Inténtalo nuevamente en breve.',
    success: '¡Gracias! Quesillo Studios ha recibido tu consulta de prensa.',
  },
} as const;

const defaultRateLimitStore = new Map<string, RateLimitEntry>();

function normalizeLocale(value: unknown): InquiryLocale {
  return value === 'es' ? 'es' : 'en';
}

function normalizeString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

export function getClientIp(request: Request): string {
  const cfIp = request.headers.get('cf-connecting-ip');
  if (cfIp) return cfIp.trim();
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return 'unknown';
}

export function checkRateLimit(
  store: Map<string, RateLimitEntry>,
  clientKey: string,
  nowMs: number,
  maxRequests: number = DEFAULT_RATE_LIMIT_MAX,
  windowMs: number = DEFAULT_RATE_LIMIT_WINDOW_MS,
): { allowed: boolean; retryAfterSeconds: number } {
  const entry = store.get(clientKey) ?? { timestamps: [] };
  const cutoff = nowMs - windowMs;
  const recent = entry.timestamps.filter((ts) => ts > cutoff);

  if (recent.length >= maxRequests) {
    const oldest = recent[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - nowMs) / 1000));
    store.set(clientKey, { timestamps: recent });
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(nowMs);
  store.set(clientKey, { timestamps: recent });
  return { allowed: true, retryAfterSeconds: 0 };
}

export function validatePressInquiry(raw: Record<string, unknown>): {
  valid: boolean;
  locale: InquiryLocale;
  honeypotTriggered: boolean;
  errors: Record<string, string>;
  data?: PressInquiryPayload;
} {
  const locale = normalizeLocale(raw.locale);
  const copy = MESSAGES[locale];

  const website = normalizeString(raw.website);
  if (website.length > 0) {
    return {
      valid: true,
      locale,
      honeypotTriggered: true,
      errors: {},
    };
  }

  const name = normalizeString(raw.name);
  const email = normalizeString(raw.email);
  const outlet = normalizeString(raw.outlet);
  const inquiryTypeRaw = normalizeString(raw.inquiryType || 'review-key');
  const game = normalizeString(raw.game || 'General Studio');
  const message = normalizeString(raw.message);
  const turnstileToken = normalizeString(raw.turnstileToken || raw['cf-turnstile-response']);

  const errors: Record<string, string> = {};

  if (name.length < 2 || name.length > 120) {
    errors.name = copy.nameRequired;
  }
  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    errors.email = copy.emailInvalid;
  }
  if (outlet.length < 2 || outlet.length > 160) {
    errors.outlet = copy.outletRequired;
  }
  if (!VALID_INQUIRY_TYPES.includes(inquiryTypeRaw as InquiryType)) {
    errors.inquiryType = copy.inquiryTypeInvalid;
  }
  if (message.length < 15 || message.length > 3000) {
    errors.message = copy.messageRequired;
  }

  if (Object.keys(errors).length > 0) {
    return {
      valid: false,
      locale,
      honeypotTriggered: false,
      errors,
    };
  }

  return {
    valid: true,
    locale,
    honeypotTriggered: false,
    errors: {},
    data: {
      name,
      email,
      outlet,
      inquiryType: inquiryTypeRaw as InquiryType,
      game: game.slice(0, 120),
      message,
      locale,
      turnstileToken: turnstileToken || undefined,
    },
  };
}

function buildJsonResponse(body: Record<string, unknown>, status: number, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...(extraHeaders ?? {}),
    },
  });
}

function isHtmlFormRequest(request: Request): boolean {
  const accept = request.headers.get('accept') ?? '';
  const contentType = request.headers.get('content-type') ?? '';
  return (
    !contentType.includes('application/json') &&
    (accept.includes('text/html') || contentType.includes('application/x-www-form-urlencoded') || contentType.includes('multipart/form-data'))
  );
}

async function parseRequestBody(request: Request, maxBytes: number): Promise<{ tooLarge: boolean; body?: Record<string, unknown> }> {
  const declaredLength = Number(request.headers.get('content-length') ?? '0');
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
    return { tooLarge: true };
  }

  const contentType = (request.headers.get('content-type') ?? '').toLowerCase();
  const rawBuffer = await request.arrayBuffer();
  if (rawBuffer.byteLength > maxBytes) {
    return { tooLarge: true };
  }

  const text = new TextDecoder().decode(rawBuffer);

  if (contentType.includes('application/json')) {
    const parsed = JSON.parse(text);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Invalid JSON object');
    }
    return { tooLarge: false, body: parsed as Record<string, unknown> };
  }

  if (contentType.includes('application/x-www-form-urlencoded')) {
    const params = new URLSearchParams(text);
    const obj: Record<string, unknown> = {};
    for (const [k, v] of params.entries()) {
      obj[k] = v;
    }
    return { tooLarge: false, body: obj };
  }

  // Fallback for multipart/form-data or generic text JSON
  if (contentType.includes('multipart/form-data')) {
    const rebuilt = new Request(request.url, {
      method: request.method,
      headers: request.headers,
      body: rawBuffer,
    });
    const formData = await rebuilt.formData();
    const obj: Record<string, unknown> = {};
    for (const [k, v] of formData.entries()) {
      if (typeof v === 'string') {
        obj[k] = v;
      }
    }
    return { tooLarge: false, body: obj };
  }

  const parsed = JSON.parse(text);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Invalid payload');
  }
  return { tooLarge: false, body: parsed as Record<string, unknown> };
}

export async function handlePressInquiryRequest(
  request: Request,
  options: PressInquiryHandlerOptions = {},
): Promise<Response> {
  const env = options.env ?? {};
  const store = options.rateLimitStore ?? defaultRateLimitStore;
  const nowMs = (options.now ?? Date.now)();
  const fetchImpl = options.fetchImpl ?? fetch;
  const maxBytes = options.maxPayloadBytes ?? MAX_PAYLOAD_BYTES;
  const maxRequests = options.rateLimitMax ?? DEFAULT_RATE_LIMIT_MAX;
  const windowMs = options.rateLimitWindowMs ?? DEFAULT_RATE_LIMIT_WINDOW_MS;
  const htmlForm = isHtmlFormRequest(request);

  if (request.method.toUpperCase() !== 'POST') {
    return buildJsonResponse({ ok: false, error: 'Method Not Allowed' }, 405, { Allow: 'POST' });
  }

  const clientIp = getClientIp(request);
  const rate = checkRateLimit(store, clientIp, nowMs, maxRequests, windowMs);
  if (!rate.allowed) {
    return buildJsonResponse(
      { ok: false, error: MESSAGES.en.rateLimited },
      429,
      { 'Retry-After': String(rate.retryAfterSeconds) },
    );
  }

  let parsedResult: { tooLarge: boolean; body?: Record<string, unknown> };
  try {
    parsedResult = await parseRequestBody(request, maxBytes);
  } catch {
    return buildJsonResponse({ ok: false, error: MESSAGES.en.invalidPayload }, 400);
  }

  if (parsedResult.tooLarge) {
    return buildJsonResponse({ ok: false, error: MESSAGES.en.payloadTooLarge }, 413);
  }

  const validation = validatePressInquiry(parsedResult.body ?? {});
  const copy = MESSAGES[validation.locale];

  // Honeypot triggered: silently accept without forwarding to avoid tipping off bots
  if (validation.honeypotTriggered) {
    if (htmlForm) {
      const target = validation.locale === 'es' ? '/es/prensa/?submitted=1' : '/press/?submitted=1';
      return new Response(null, {
        status: 303,
        headers: { Location: target, 'Cache-Control': 'no-store' },
      });
    }
    return buildJsonResponse({ ok: true, message: copy.success }, 202);
  }

  if (!validation.valid || !validation.data) {
    if (htmlForm) {
      const target = validation.locale === 'es' ? '/es/prensa/?error=validation' : '/press/?error=validation';
      return new Response(null, {
        status: 303,
        headers: { Location: target, 'Cache-Control': 'no-store' },
      });
    }
    return buildJsonResponse(
      {
        ok: false,
        error: copy.invalidPayload,
        errors: validation.errors,
      },
      400,
    );
  }

  // Optional Cloudflare Turnstile verification when secret key is configured
  if (env.TURNSTILE_SECRET_KEY) {
    const token = validation.data.turnstileToken;
    if (!token) {
      return buildJsonResponse({ ok: false, error: copy.turnstileFailed }, 403);
    }

    try {
      const verifyBody = new URLSearchParams({
        secret: env.TURNSTILE_SECRET_KEY,
        response: token,
        remoteip: clientIp,
      });
      const verifyRes = await fetchImpl('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: verifyBody.toString(),
      });
      const verifyJson = (await verifyRes.json()) as { success?: boolean };
      if (!verifyRes.ok || !verifyJson.success) {
        return buildJsonResponse({ ok: false, error: copy.turnstileFailed }, 403);
      }
    } catch {
      return buildJsonResponse({ ok: false, error: copy.turnstileFailed }, 403);
    }
  }

  // Forward notification to configured webhook without exposing raw studio email addresses
  const inquiryId = `qs-${nowMs.toString(36)}`;
  if (env.PRESS_WEBHOOK_URL) {
    try {
      const dispatchRes = await fetchImpl(env.PRESS_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: inquiryId,
          receivedAt: new Date(nowMs).toISOString(),
          name: validation.data.name,
          email: validation.data.email,
          outlet: validation.data.outlet,
          inquiryType: validation.data.inquiryType,
          game: validation.data.game,
          message: validation.data.message,
          locale: validation.data.locale,
        }),
      });
      if (!dispatchRes.ok) {
        return buildJsonResponse({ ok: false, error: copy.dispatchFailed }, 502);
      }
    } catch {
      return buildJsonResponse({ ok: false, error: copy.dispatchFailed }, 502);
    }
  }

  if (htmlForm) {
    const target = validation.locale === 'es' ? '/es/prensa/?submitted=1' : '/press/?submitted=1';
    return new Response(null, {
      status: 303,
      headers: { Location: target, 'Cache-Control': 'no-store' },
    });
  }

  return buildJsonResponse(
    {
      ok: true,
      id: inquiryId,
      message: copy.success,
    },
    200,
  );
}
