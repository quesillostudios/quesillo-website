import { useState } from 'preact/hooks';
import type { Locale } from '../../lib/i18n';

export interface PressInquiryFormProps {
  locale: Locale;
  games: string[];
  initialStatus?: 'submitted' | 'error' | null;
}

const COPY = {
  en: {
    nameLabel: 'Your Name',
    namePlaceholder: 'Alex Rivera',
    emailLabel: 'Work Email',
    emailPlaceholder: 'alex@publication.example',
    outletLabel: 'Publication / Channel',
    outletPlaceholder: 'Indie Games Weekly',
    inquiryTypeLabel: 'Inquiry Category',
    gameLabel: 'Project / Title',
    messageLabel: 'Message',
    messagePlaceholder: 'Share your coverage angle, platform preference for review keys, or interview timeline...',
    requiredText: '(required)',
    submit: 'Send Press Inquiry',
    submitting: 'Sending inquiry...',
    reset: 'Clear Form',
    honeypotLabel: 'Website (leave blank)',
    submittedBanner: 'Thank you! Your press inquiry was received by Quesillo Studios.',
    errorBanner: 'Please review the highlighted fields and try again.',
    networkError: 'Network error while submitting your inquiry. Please try again in a moment.',
    inquiryTypes: [
      { value: 'review-key', label: 'Review Key Request' },
      { value: 'interview', label: 'Developer Interview' },
      { value: 'press-assets', label: 'Press Assets & Fact Sheet' },
      { value: 'other', label: 'Other Press Inquiry' },
    ],
  },
  es: {
    nameLabel: 'Tu Nombre',
    namePlaceholder: 'Alex Rivera',
    emailLabel: 'Correo Editorial',
    emailPlaceholder: 'alex@medio.example',
    outletLabel: 'Medio / Canal',
    outletPlaceholder: 'Revista Indie Latam',
    inquiryTypeLabel: 'Tipo de Consulta',
    gameLabel: 'Proyecto / Título',
    messageLabel: 'Mensaje',
    messagePlaceholder: 'Cuéntanos tu enfoque editorial, plataforma preferida para claves o disponibilidad para entrevista...',
    requiredText: '(obligatorio)',
    submit: 'Enviar Consulta de Prensa',
    submitting: 'Enviando consulta...',
    reset: 'Limpiar Formulario',
    honeypotLabel: 'Sitio web (dejar en blanco)',
    submittedBanner: '¡Gracias! Quesillo Studios recibió tu consulta de prensa.',
    errorBanner: 'Revisa los campos marcados e inténtalo de nuevo.',
    networkError: 'Error de red al enviar tu consulta. Inténtalo de nuevo en unos instantes.',
    inquiryTypes: [
      { value: 'review-key', label: 'Solicitud de Clave de Reseña' },
      { value: 'interview', label: 'Entrevista con el Estudio' },
      { value: 'press-assets', label: 'Material Gráfico y Ficha' },
      { value: 'other', label: 'Otra Consulta de Prensa' },
    ],
  },
} as const;

export default function PressInquiryForm({ locale, games, initialStatus = null }: PressInquiryFormProps) {
  const copy = COPY[locale];
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>(
    initialStatus === 'submitted' ? copy.submittedBanner : '',
  );
  const [errorBanner, setErrorBanner] = useState<string>(
    initialStatus === 'error' ? copy.errorBanner : '',
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    const formData = new FormData(form);

    const payload = {
      name: String(formData.get('name') ?? '').trim(),
      email: String(formData.get('email') ?? '').trim(),
      outlet: String(formData.get('outlet') ?? '').trim(),
      inquiryType: String(formData.get('inquiryType') ?? 'review-key'),
      game: String(formData.get('game') ?? games[0] ?? 'General Studio'),
      message: String(formData.get('message') ?? '').trim(),
      website: String(formData.get('website') ?? ''),
      locale,
    };

    const clientErrors: Record<string, string> = {};
    if (payload.name.length < 2) {
      clientErrors.name =
        locale === 'es' ? 'Ingresa tu nombre (mínimo 2 caracteres).' : 'Please enter your name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(payload.email)) {
      clientErrors.email =
        locale === 'es' ? 'Ingresa un correo electrónico válido.' : 'Please enter a valid email address.';
    }
    if (payload.outlet.length < 2) {
      clientErrors.outlet =
        locale === 'es' ? 'Indica tu medio o canal.' : 'Please enter your publication or channel.';
    }
    if (payload.message.length < 15) {
      clientErrors.message =
        locale === 'es'
          ? 'Escribe un mensaje de al menos 15 caracteres.'
          : 'Please write a message of at least 15 characters.';
    }

    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setErrorBanner(copy.errorBanner);
      setStatusMessage('');
      return;
    }

    setSubmitting(true);
    setFieldErrors({});
    setErrorBanner('');
    setStatusMessage('');

    try {
      const response = await fetch('/api/press-inquiry', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
        errors?: Record<string, string>;
      };

      if (!response.ok || !data.ok) {
        setFieldErrors(data.errors ?? {});
        setErrorBanner(data.error ?? copy.errorBanner);
      } else {
        setStatusMessage(data.message ?? copy.submittedBanner);
        form.reset();
      }
    } catch {
      setErrorBanner(copy.networkError);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      class="qs-press-form"
      method="post"
      action="/api/press-inquiry"
      noValidate
      onSubmit={handleSubmit}
    >
      <input type="hidden" name="locale" value={locale} />

      {/* Honeypot anti-spam field hidden from human users and assistive tech */}
      <div class="qs-honeypot" aria-hidden="true">
        <label htmlFor="press-website">{copy.honeypotLabel}</label>
        <input id="press-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {statusMessage && (
        <p class="qs-form-banner qs-form-banner--success" role="status" aria-live="polite">
          {statusMessage}
        </p>
      )}

      {errorBanner && (
        <p class="qs-form-banner qs-form-banner--error" role="alert">
          {errorBanner}
        </p>
      )}

      <div class="qs-press-form__row">
        <div class="qs-press-field">
          <label class="qs-press-field__label" htmlFor="press-name">
            {copy.nameLabel}{' '}
            <span class="qs-press-field__req" aria-hidden="true">
              {copy.requiredText}
            </span>
          </label>
          <input
            id="press-name"
            name="name"
            type="text"
            class="qs-press-field__control"
            placeholder={copy.namePlaceholder}
            autoComplete="name"
            required
            aria-invalid={fieldErrors.name ? 'true' : undefined}
            aria-describedby={fieldErrors.name ? 'press-name-error' : undefined}
          />
          {fieldErrors.name && (
            <p id="press-name-error" class="qs-press-field__error" role="alert">
              {fieldErrors.name}
            </p>
          )}
        </div>

        <div class="qs-press-field">
          <label class="qs-press-field__label" htmlFor="press-email">
            {copy.emailLabel}{' '}
            <span class="qs-press-field__req" aria-hidden="true">
              {copy.requiredText}
            </span>
          </label>
          <input
            id="press-email"
            name="email"
            type="email"
            class="qs-press-field__control"
            placeholder={copy.emailPlaceholder}
            autoComplete="email"
            required
            aria-invalid={fieldErrors.email ? 'true' : undefined}
            aria-describedby={fieldErrors.email ? 'press-email-error' : undefined}
          />
          {fieldErrors.email && (
            <p id="press-email-error" class="qs-press-field__error" role="alert">
              {fieldErrors.email}
            </p>
          )}
        </div>
      </div>

      <div class="qs-press-form__row">
        <div class="qs-press-field">
          <label class="qs-press-field__label" htmlFor="press-outlet">
            {copy.outletLabel}{' '}
            <span class="qs-press-field__req" aria-hidden="true">
              {copy.requiredText}
            </span>
          </label>
          <input
            id="press-outlet"
            name="outlet"
            type="text"
            class="qs-press-field__control"
            placeholder={copy.outletPlaceholder}
            autoComplete="organization"
            required
            aria-invalid={fieldErrors.outlet ? 'true' : undefined}
            aria-describedby={fieldErrors.outlet ? 'press-outlet-error' : undefined}
          />
          {fieldErrors.outlet && (
            <p id="press-outlet-error" class="qs-press-field__error" role="alert">
              {fieldErrors.outlet}
            </p>
          )}
        </div>

        <div class="qs-press-field">
          <label class="qs-press-field__label" htmlFor="press-type">
            {copy.inquiryTypeLabel}
          </label>
          <select id="press-type" name="inquiryType" class="qs-press-field__control">
            {copy.inquiryTypes.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div class="qs-press-field">
        <label class="qs-press-field__label" htmlFor="press-game">
          {copy.gameLabel}
        </label>
        <select id="press-game" name="game" class="qs-press-field__control">
          {games.map((gameTitle) => (
            <option key={gameTitle} value={gameTitle}>
              {gameTitle}
            </option>
          ))}
        </select>
      </div>

      <div class="qs-press-field">
        <label class="qs-press-field__label" htmlFor="press-message">
          {copy.messageLabel}{' '}
          <span class="qs-press-field__req" aria-hidden="true">
            {copy.requiredText}
          </span>
        </label>
        <textarea
          id="press-message"
          name="message"
          rows={5}
          class="qs-press-field__control qs-press-field__textarea"
          placeholder={copy.messagePlaceholder}
          required
          aria-invalid={fieldErrors.message ? 'true' : undefined}
          aria-describedby={fieldErrors.message ? 'press-message-error' : undefined}
        />
        {fieldErrors.message && (
          <p id="press-message-error" class="qs-press-field__error" role="alert">
            {fieldErrors.message}
          </p>
        )}
      </div>

      <div class="qs-press-form__actions">
        <button type="submit" class="qs-press-submit" disabled={submitting}>
          {submitting ? copy.submitting : copy.submit}
        </button>
        <button
          type="reset"
          class="qs-press-reset"
          onClick={() => {
            setFieldErrors({});
            setErrorBanner('');
            setStatusMessage('');
          }}
        >
          {copy.reset}
        </button>
      </div>
    </form>
  );
}
