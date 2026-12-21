import { useMemo, useState } from 'preact/hooks';
import type { Locale } from '../../lib/i18n';

export interface CatalogGameItem {
  slugKey: string;
  href: string;
  title: string;
  tagline: string;
  summary: string;
  genre: 'action' | 'adventure' | 'puzzle' | 'tools';
  genreLabel: string;
  platforms: string[];
  status: 'released' | 'in-development' | 'prototype' | 'open-source';
  statusLabel: string;
  releaseYear: number;
  coverSrc: string;
  coverAlt: string;
  coverWidth: number;
  coverHeight: number;
}

export interface GameCatalogFilterProps {
  locale: Locale;
  games: CatalogGameItem[];
}

const COPY = {
  en: {
    filtersLabel: 'Filter games catalog',
    platformLegend: 'Platform',
    statusLegend: 'Status',
    genreLegend: 'Genre',
    all: 'All',
    reset: 'Reset filters',
    viewDetails: 'View details',
    empty: 'No games match the selected filters.',
    showing: (shown: number, total: number) =>
      `Showing ${shown} of ${total} ${total === 1 ? 'project' : 'projects'}.`,
  },
  es: {
    filtersLabel: 'Filtrar catálogo de juegos',
    platformLegend: 'Plataforma',
    statusLegend: 'Estado',
    genreLegend: 'Género',
    all: 'Todos',
    reset: 'Restablecer filtros',
    viewDetails: 'Ver detalles',
    empty: 'Ningún proyecto coincide con los filtros seleccionados.',
    showing: (shown: number, total: number) =>
      `Mostrando ${shown} de ${total} ${total === 1 ? 'proyecto' : 'proyectos'}.`,
  },
} as const;

export default function GameCatalogFilter({ locale, games }: GameCatalogFilterProps) {
  const [selectedPlatform, setSelectedPlatform] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedGenre, setSelectedGenre] = useState<string>('all');

  const copy = COPY[locale];

  const platforms = useMemo(() => {
    const set = new Set<string>();
    for (const g of games) {
      for (const p of g.platforms) set.add(p);
    }
    return Array.from(set);
  }, [games]);

  const statuses = useMemo(() => {
    const map = new Map<string, string>();
    for (const g of games) {
      map.set(g.status, g.statusLabel);
    }
    return Array.from(map.entries());
  }, [games]);

  const genres = useMemo(() => {
    const map = new Map<string, string>();
    for (const g of games) {
      map.set(g.genre, g.genreLabel);
    }
    return Array.from(map.entries());
  }, [games]);

  const filteredGames = useMemo(() => {
    return games.filter((game) => {
      if (selectedPlatform !== 'all' && !game.platforms.includes(selectedPlatform)) {
        return false;
      }
      if (selectedStatus !== 'all' && game.status !== selectedStatus) {
        return false;
      }
      if (selectedGenre !== 'all' && game.genre !== selectedGenre) {
        return false;
      }
      return true;
    });
  }, [games, selectedPlatform, selectedStatus, selectedGenre]);

  const hasActiveFilters =
    selectedPlatform !== 'all' || selectedStatus !== 'all' || selectedGenre !== 'all';

  function resetFilters() {
    setSelectedPlatform('all');
    setSelectedStatus('all');
    setSelectedGenre('all');
  }

  return (
    <div class="qs-catalog">
      <section class="qs-catalog__controls" aria-label={copy.filtersLabel}>
        <fieldset class="qs-filter-group">
          <legend class="qs-filter-group__legend">{copy.platformLegend}</legend>
          <div class="qs-filter-pills">
            <button
              type="button"
              class={`qs-filter-pill ${selectedPlatform === 'all' ? 'qs-filter-pill--active' : ''}`}
              aria-pressed={selectedPlatform === 'all'}
              onClick={() => setSelectedPlatform('all')}
            >
              {copy.all}
            </button>
            {platforms.map((platform) => (
              <button
                key={platform}
                type="button"
                class={`qs-filter-pill ${selectedPlatform === platform ? 'qs-filter-pill--active' : ''}`}
                aria-pressed={selectedPlatform === platform}
                onClick={() => setSelectedPlatform(platform)}
              >
                {platform}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset class="qs-filter-group">
          <legend class="qs-filter-group__legend">{copy.statusLegend}</legend>
          <div class="qs-filter-pills">
            <button
              type="button"
              class={`qs-filter-pill ${selectedStatus === 'all' ? 'qs-filter-pill--active' : ''}`}
              aria-pressed={selectedStatus === 'all'}
              onClick={() => setSelectedStatus('all')}
            >
              {copy.all}
            </button>
            {statuses.map(([value, label]) => (
              <button
                key={value}
                type="button"
                class={`qs-filter-pill ${selectedStatus === value ? 'qs-filter-pill--active' : ''}`}
                aria-pressed={selectedStatus === value}
                onClick={() => setSelectedStatus(value)}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset class="qs-filter-group">
          <legend class="qs-filter-group__legend">{copy.genreLegend}</legend>
          <div class="qs-filter-pills">
            <button
              type="button"
              class={`qs-filter-pill ${selectedGenre === 'all' ? 'qs-filter-pill--active' : ''}`}
              aria-pressed={selectedGenre === 'all'}
              onClick={() => setSelectedGenre('all')}
            >
              {copy.all}
            </button>
            {genres.map(([value, label]) => (
              <button
                key={value}
                type="button"
                class={`qs-filter-pill ${selectedGenre === value ? 'qs-filter-pill--active' : ''}`}
                aria-pressed={selectedGenre === value}
                onClick={() => setSelectedGenre(value)}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>

        <div class="qs-catalog__status-row">
          <p class="qs-catalog__count" role="status" aria-live="polite" aria-atomic="true">
            {copy.showing(filteredGames.length, games.length)}
          </p>
          {hasActiveFilters && (
            <button type="button" class="qs-filter-reset" onClick={resetFilters}>
              {copy.reset}
            </button>
          )}
        </div>
      </section>

      {filteredGames.length === 0 ? (
        <div class="qs-catalog__empty" role="status">
          <p>{copy.empty}</p>
          <button type="button" class="qs-filter-reset" onClick={resetFilters}>
            {copy.reset}
          </button>
        </div>
      ) : (
        <div class="qs-catalog__grid">
          {filteredGames.map((game) => (
            <article key={game.slugKey} class="qs-game-card">
              <a class="qs-game-card__media" href={game.href} tabIndex={-1} aria-hidden="true">
                <img
                  src={game.coverSrc}
                  alt=""
                  width={game.coverWidth}
                  height={game.coverHeight}
                  loading="lazy"
                  decoding="async"
                />
              </a>
              <div class="qs-game-card__body">
                <div class="qs-game-card__meta">
                  <span class="qs-badge">{game.statusLabel}</span>
                  <span class="qs-game-card__year">
                    {game.genreLabel} · {game.releaseYear}
                  </span>
                </div>
                <h2 class="qs-game-card__title">
                  <a href={game.href}>{game.title}</a>
                </h2>
                <p class="qs-game-card__summary">{game.summary}</p>
                <ul class="qs-game-card__platforms" aria-label={copy.platformLegend}>
                  {game.platforms.map((platform) => (
                    <li key={platform} class="qs-platform-tag">
                      {platform}
                    </li>
                  ))}
                </ul>
                <div class="qs-game-card__actions">
                  <a class="qs-game-card__cta" href={game.href}>
                    {copy.viewDetails}
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
