import { useState } from 'preact/hooks';
import type { Locale, RouteAlternates } from '../../lib/i18n';

export interface LanguageSwitcherProps {
  currentLocale: Locale;
  alternates: RouteAlternates;
  label: string;
}

export default function LanguageSwitcher({
  currentLocale,
  alternates,
  label,
}: LanguageSwitcherProps) {
  const [announced, setAnnounced] = useState('');

  function persistLocale(target: Locale) {
    try {
      document.cookie = `qs_lang=${target}; path=/; max-age=31536000; SameSite=Lax`;
      setAnnounced(target === 'es' ? 'Cambiando a Español' : 'Switching to English');
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  return (
    <div class="qs-lang-switcher" role="group" aria-label={label}>
      <a
        href={alternates.en}
        hrefLang="en"
        lang="en"
        aria-current={currentLocale === 'en' ? 'page' : undefined}
        class={`qs-lang-switcher__link ${currentLocale === 'en' ? 'qs-lang-switcher__link--active' : ''}`}
        onClick={() => persistLocale('en')}
      >
        EN
      </a>
      <a
        href={alternates.es}
        hrefLang="es"
        lang="es"
        aria-current={currentLocale === 'es' ? 'page' : undefined}
        class={`qs-lang-switcher__link ${currentLocale === 'es' ? 'qs-lang-switcher__link--active' : ''}`}
        onClick={() => persistLocale('es')}
      >
        ES
      </a>
      <span class="qs-sr-only" role="status" aria-live="polite">
        {announced}
      </span>
    </div>
  );
}
