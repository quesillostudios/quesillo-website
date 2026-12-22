# Quesillo Studios — Generated Design Tokens

> AUTO-GENERATED from `tokens/quesillo-brand.tokens.json` by `scripts/build-tokens.mjs`.
> Single source of truth for Astro CSS custom properties and Stitch documentation.

## Typography Tokens

| Token | CSS Custom Property | Value |
| --- | --- | --- |
| `font.family.heading` | `--font-family-heading` | `'Outfit', 'Outfit Fallback', system-ui, -apple-system, sans-serif` |
| `font.family.body` | `--font-family-body` | `'Inter', 'Inter Fallback', system-ui, -apple-system, sans-serif` |
| `font.family.label` | `--font-family-label` | `'Inter', 'Inter Fallback', system-ui, -apple-system, sans-serif` |
| `font.family.mono` | `--font-family-mono` | `ui-monospace, 'SFMono-Regular', Menlo, Monaco, Consolas, monospace` |
| `font.size.displayLg` | `--font-size-display-lg` | `clamp(2.5rem, 5vw, 3.5rem)` |
| `font.size.headlineLg` | `--font-size-headline-lg` | `2rem` |
| `font.size.metric` | `--font-size-metric` | `clamp(1.375rem, 1.8vw, 1.625rem)` |
| `font.size.headlineMd` | `--font-size-headline-md` | `1.5rem` |
| `font.size.headlineSm` | `--font-size-headline-sm` | `1.25rem` |
| `font.size.bodyLg` | `--font-size-body-lg` | `1.125rem` |
| `font.size.bodyMd` | `--font-size-body-md` | `1rem` |
| `font.size.bodySm` | `--font-size-body-sm` | `0.875rem` |
| `font.size.labelLg` | `--font-size-label-lg` | `0.875rem` |
| `font.size.labelMd` | `--font-size-label-md` | `0.75rem` |
| `font.size.labelSm` | `--font-size-label-sm` | `0.6875rem` |
| `font.lineHeight.displayLg` | `--font-line-height-display-lg` | `1.14` |
| `font.lineHeight.headlineLg` | `--font-line-height-headline-lg` | `1.25` |
| `font.lineHeight.headlineMd` | `--font-line-height-headline-md` | `1.33` |
| `font.lineHeight.headlineSm` | `--font-line-height-headline-sm` | `1.4` |
| `font.lineHeight.bodyLg` | `--font-line-height-body-lg` | `1.56` |
| `font.lineHeight.bodyMd` | `--font-line-height-body-md` | `1.5` |
| `font.lineHeight.bodySm` | `--font-line-height-body-sm` | `1.43` |
| `font.lineHeight.label` | `--font-line-height-label` | `1.33` |
| `font.letterSpacing.tight` | `--font-letter-spacing-tight` | `-0.02em` |
| `font.letterSpacing.snug` | `--font-letter-spacing-snug` | `-0.01em` |
| `font.letterSpacing.normal` | `--font-letter-spacing-normal` | `0em` |
| `font.letterSpacing.labelSm` | `--font-letter-spacing-label-sm` | `0.04em` |
| `font.letterSpacing.labelMd` | `--font-letter-spacing-label-md` | `0.05em` |
| `font.weight.regular` | `--font-weight-regular` | `400` |
| `font.weight.medium` | `--font-weight-medium` | `500` |
| `font.weight.semibold` | `--font-weight-semibold` | `600` |
| `font.weight.bold` | `--font-weight-bold` | `700` |
| `font.variantNumeric.tabular` | `--font-variant-numeric-tabular` | `tabular-nums` |

## Motion Tokens

| Token | CSS Custom Property | Value | Description |
| --- | --- | --- | --- |
| `motion.duration.fast` | `--motion-duration-fast` | `150ms` | Fast interactive micro-transition duration for buttons, inputs, and links. |
| `motion.duration.normal` | `--motion-duration-normal` | `180ms` | Standard interactive surface transition duration for cards and containers. |
| `motion.easing.standard` | `--motion-easing-standard` | `ease` | Standard easing curve for UI state transitions. |

## Color, Surface & Semantic Tokens

| Token | CSS Custom Property | Value | Description |
| --- | --- | --- | --- |
| `color.surface` | `--color-surface` | `#131022` | Base infinite deep midnight-blue dark canvas (Quesillo Studios institutional deep blue anchor, never pure #000000). |
| `color.surfaceDim` | `--color-surface-dim` | `#131022` | Dimmed deep midnight-blue canvas surface. |
| `color.surfaceBright` | `--color-surface-bright` | `#45414d` | Brightest elevated dark slate surface (slate neutral anchor). |
| `color.surfaceContainerLowest` | `--color-surface-container-lowest` | `#0d0b18` | Deepest recessed midnight-blue container surface. |
| `color.surfaceContainerLow` | `--color-surface-container-low` | `#232038` | Section-level tonal deep-blue container surface. |
| `color.surfaceContainer` | `--color-surface-container` | `#2d2942` | Default elevated deep-blue container surface. |
| `color.surfaceContainerHigh` | `--color-surface-container-high` | `#2d2942` | Floating card and interactive module surface. |
| `color.surfaceContainerHighest` | `--color-surface-container-highest` | `#38344e` | Hover and active selection container surface. |
| `color.surfaceVariant` | `--color-surface-variant` | `#45414d` | Slate neutral variant container surface for subtle elevation. |
| `color.surfaceTint` | `--color-surface-tint` | `#ede0af` | Warm pastel-cream tint applied to ambient elevations. |
| `color.background` | `--color-background` | `#131022` | Document background alias of deep midnight-blue surface. |
| `color.onBackground` | `--color-on-background` | `#e9eced` | Primary high-contrast light-slate foreground text on background (15.72:1). |
| `color.onSurface` | `--color-on-surface` | `#e9eced` | Primary light-slate foreground text on dark surfaces (15.72:1 on #131022). |
| `color.onSurfaceVariant` | `--color-on-surface-variant` | `#c5c7cc` | Muted secondary body and metadata slate text on dark surfaces (11.04:1 on #131022). |
| `color.onSurfaceMuted` | `--color-on-surface-muted` | `#a0a2ad` | Muted slate-neutral text for eyebrows, section kickers, metric labels, and form labels (7.35:1 on #131022, 6.19:1 on #232038, 5.48:1 on #2d2942, 4.67:1 on #38344e). |
| `color.inverseSurface` | `--color-inverse-surface` | `#e9eced` | Light slate-neutral inverse surface. |
| `color.inverseOnSurface` | `--color-inverse-on-surface` | `#45414d` | Dark slate foreground text on inverse surface (8.80:1). |
| `color.inversePrimary` | `--color-inverse-primary` | `#8c4740` | Elevated roasted terracotta hover fill for high-emphasis secondary CTA (5.72:1 with #e9eced). |
| `color.primary` | `--color-primary` | `#ede0af` | Primary warm pastel-cream CTA fill inspired by Venezuelan quesillo (14.12:1 with #131022). |
| `color.onPrimary` | `--color-on-primary` | `#131022` | Deep midnight-blue text on solid pastel-cream primary fill (14.12:1). |
| `color.primaryContainer` | `--color-primary-container` | `#733a34` | High-emphasis deep terracotta container fill for secondary emphasis CTAs (7.42:1 with #e9eced). |
| `color.onPrimaryContainer` | `--color-on-primary-container` | `#e9eced` | High-contrast light-slate text on deep terracotta container (7.42:1). |
| `color.primaryFixed` | `--color-primary-fixed` | `#f6edd0` | Luminous pastel-cream hover fill for primary CTA (15.95:1 with #131022). |
| `color.onPrimaryFixed` | `--color-on-primary-fixed` | `#131022` | Deep midnight-blue text on pastel-cream fixed hover surface (15.95:1). |
| `color.primaryFixedDim` | `--color-primary-fixed-dim` | `#e0cf94` | Pressed/dimmed pastel-cream tone for active primary CTA state (12.14:1 with #131022). |
| `color.onPrimaryFixedVariant` | `--color-on-primary-fixed-variant` | `#a8742a` | Rich toasted caramel brand anchor tone (decorative only; fails AA text contrast with #e9eced and #232038). |
| `color.secondary` | `--color-secondary` | `#76bad7` | Luminous sky-blue accent for links, tertiary controls, and keyboard focus rings (8.69:1 on #131022). |
| `color.onSecondary` | `--color-on-secondary` | `#131022` | Deep midnight-blue foreground text on luminous sky-blue fill (8.69:1). |
| `color.secondaryContainer` | `--color-secondary-container` | `#1f4f6b` | Mid deep-blue secondary container surface. |
| `color.onSecondaryContainer` | `--color-on-secondary-container` | `#d4ecf5` | Light sky-blue foreground text on secondary container (7.16:1). |
| `color.secondaryFixed` | `--color-secondary-fixed` | `#a5d5e9` | Light luminous sky-blue hover tone for links and tertiary controls. |
| `color.onSecondaryFixed` | `--color-on-secondary-fixed` | `#131022` | Deep midnight-blue foreground text on secondary fixed surface. |
| `color.secondaryFixedDim` | `--color-secondary-fixed-dim` | `#76bad7` | Dimmed secondary fixed sky-blue tone. |
| `color.onSecondaryFixedVariant` | `--color-on-secondary-fixed-variant` | `#1f4f6b` | Mid deep-blue variant foreground on secondary fixed surface. |
| `color.tertiary` | `--color-tertiary` | `#e4bfac` | Soft warm terracotta editorial accent for kickers, eyebrows, and form labels (10.98:1 on #131022). |
| `color.onTertiary` | `--color-on-tertiary` | `#131022` | Deep midnight-blue foreground text on soft terracotta fill (10.98:1). |
| `color.tertiaryContainer` | `--color-tertiary-container` | `#5e2d28` | Deep roasted terracotta active press container fill (9.35:1 with #e9eced). |
| `color.onTertiaryContainer` | `--color-on-tertiary-container` | `#e9eced` | Light-slate foreground text on deep roasted terracotta container (9.35:1). |
| `color.tertiaryFixed` | `--color-tertiary-fixed` | `#e4bfac` | Fixed soft terracotta highlight tone. |
| `color.onTertiaryFixed` | `--color-on-tertiary-fixed` | `#131022` | Deep midnight-blue foreground text on tertiary fixed. |
| `color.tertiaryFixedDim` | `--color-tertiary-fixed-dim` | `#cfa08a` | Dimmed mid-terracotta tone. |
| `color.onTertiaryFixedVariant` | `--color-on-tertiary-fixed-variant` | `#733a34` | Deep terracotta variant foreground. |
| `color.error` | `--color-error` | `#f2a29b` | Accessible coral-crimson error accent on dark surfaces and #511214 error container (7.20:1 on #511214, 9.26:1 on #131022). |
| `color.onError` | `--color-on-error` | `#511214` | Deep burgundy-crimson foreground text on error fill (7.20:1). |
| `color.errorContainer` | `--color-error-container` | `#511214` | Deep burgundy-crimson error container background (institutional crimson anchor). |
| `color.onErrorContainer` | `--color-on-error-container` | `#f2a29b` | Accessible coral-crimson foreground text on burgundy error container (7.20:1). |
| `color.outline` | `--color-outline` | `#8a8594` | Standard structural slate outline tone. |
| `color.outlineVariant` | `--color-outline-variant` | `#45414d` | Slate neutral subtle divider tone (non-interactive only; 1.88:1 on #131022). |
| `color.neutral` | `--color-neutral` | `#131022` | Base deep midnight-blue neutral seed tone. |
| `border.interactive` | `--border-interactive` | `#8a8594` | Accessible slate-neutral interactive control border. Passes WCAG 2.2 SC 1.4.11 across all dark surface tiers (5.21:1 on #131022, 4.39:1 on #232038, 3.89:1 on #2d2942, 3.31:1 on #38344e). |
| `border.subtle` | `--border-subtle` | `#45414d` | Non-interactive decorative border token. |
| `focus.ring.color` | `--focus-ring-color` | `#ede0af` | High-contrast warm pastel-cream keyboard focus outline color (14.12:1 on #131022, 11.90:1 on #232038, 10.54:1 on #2d2942). |
| `component.cta.primary.bg` | `--component-cta-primary-bg` | `#ede0af` | Solid pastel-cream primary CTA fill (#ede0af). |
| `component.cta.primary.bgHover` | `--component-cta-primary-bg-hover` | `#f6edd0` | Luminous pastel-cream hover fill for solid primary CTA (#f6edd0). |
| `component.cta.primary.fg` | `--component-cta-primary-fg` | `#131022` | Deep midnight-blue primary CTA label text (14.12:1 default, 15.95:1 hover). |
| `component.cta.secondary.bg` | `--component-cta-secondary-bg` | `#232038` | Elevated deep-blue secondary button surface fill (#232038). |
| `component.cta.secondary.bgHover` | `--component-cta-secondary-bg-hover` | `#38344e` | Secondary button hover fill (#38344e). |
| `component.cta.secondary.fg` | `--component-cta-secondary-fg` | `#e9eced` | Secondary button label color (#e9eced, 13.25:1 on #232038). |
| `component.cta.secondary.border` | `--component-cta-secondary-border` | `#8a8594` | Accessible interactive border on secondary button (#8a8594, 4.39:1 on #232038, 5.21:1 on #131022). |
| `component.cta.tertiary.fg` | `--component-cta-tertiary-fg` | `#c5c7cc` | Quiet neutral slate tertiary ghost link/button text color on dark surfaces (#c5c7cc). |
| `component.cta.tertiary.fgHover` | `--component-cta-tertiary-fg-hover` | `#e9eced` | Bright neutral slate tertiary hover text color (#e9eced). |
| `component.input.bg` | `--component-input-bg` | `#232038` | Input field fill on dark canvas. |
| `component.input.fg` | `--component-input-fg` | `#e9eced` | Input value text color. |
| `component.input.placeholder` | `--component-input-placeholder` | `#c5c7cc` | Accessible input placeholder text color. |
| `component.input.label` | `--component-input-label` | `#a0a2ad` | Muted slate-neutral technical metadata label color (#a0a2ad). |
| `component.input.border` | `--component-input-border` | `#8a8594` | WCAG 2.2 SC 1.4.11 compliant input boundary. |
| `component.input.borderFocus` | `--component-input-border-focus` | `#ede0af` | Active warm pastel-cream focus highlight border. |
| `component.input.error` | `--component-input-error` | `#f2a29b` | Accessible error message color on dark surfaces. |
| `component.brandMark.bg` | `--component-brand-mark-bg` | `#733a34` | Quesillo Studios brand monogram badge background fill (#733a34). |
| `component.brandMark.fg` | `--component-brand-mark-fg` | `#e9eced` | High-contrast light-slate monogram text on brand mark fill (7.42:1). |
| `component.card.bg` | `--component-card-bg` | `#2d2942` | Floating tonal card fill. |
| `component.card.bgHover` | `--component-card-bg-hover` | `#38344e` | Interactive card hover surface. |
| `component.card.border` | `--component-card-border` | `#8a8594` | Neutral slate hairline border separating card and nav surfaces from dark backgrounds. |
| `component.card.borderHover` | `--component-card-border-hover` | `#8a8594` | Elevated neutral slate border highlight on interactive card hover. |
| `component.card.fg` | `--component-card-fg` | `#e9eced` | Primary card text color. |
| `component.card.fgMuted` | `--component-card-fg-muted` | `#c5c7cc` | Secondary card copy color. |
| `component.link.fg` | `--component-link-fg` | `#76bad7` | Accessible luminous sky-blue inline link color on dark surfaces. |
| `component.link.fgHover` | `--component-link-fg-hover` | `#a5d5e9` | Light sky-blue link hover color. |

## WCAG 2.2 AA Contrast Verification

| Pair ID | Foreground | Background | Ratio | Threshold | WCAG | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `cta-primary-text` | `#131022` | `#ede0af` | **14.12:1** | >= 4.5:1 | SC 1.4.3 / G18 | PASS |
| `cta-primary-hover-text` | `#131022` | `#f6edd0` | **15.95:1** | >= 4.5:1 | SC 1.4.3 / G18 | PASS |
| `cta-primary-active-text` | `#131022` | `#e0cf94` | **12.02:1** | >= 4.5:1 | SC 1.4.3 / G18 | PASS |
| `brand-mark-text` | `#e9eced` | `#733a34` | **7.42:1** | >= 4.5:1 | SC 1.4.3 / G18 | PASS |
| `cta-secondary-text` | `#e9eced` | `#232038` | **13.25:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `cta-secondary-hover-text` | `#e9eced` | `#38344e` | **10.00:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `cta-secondary-active-text` | `#e9eced` | `#2d2942` | **11.73:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `cta-secondary-border-on-surface` | `#8a8594` | `#131022` | **5.21:1** | >= 3.0:1 | SC 1.4.11 | PASS |
| `cta-secondary-border-on-secondary-bg` | `#8a8594` | `#232038` | **4.39:1** | >= 3.0:1 | SC 1.4.11 | PASS |
| `cta-tertiary-on-surface` | `#c5c7cc` | `#131022` | **11.04:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `cta-tertiary-on-surface-low` | `#c5c7cc` | `#232038` | **9.30:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `cta-tertiary-on-card` | `#c5c7cc` | `#2d2942` | **8.24:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `body-on-surface` | `#e9eced` | `#131022` | **15.72:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `body-variant-on-surface` | `#c5c7cc` | `#131022` | **11.04:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `on-surface-muted-on-surface` | `#a0a2ad` | `#131022` | **7.35:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `on-surface-muted-on-surface-low` | `#a0a2ad` | `#232038` | **6.19:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `on-surface-muted-on-surface-high` | `#a0a2ad` | `#2d2942` | **5.48:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `on-surface-muted-on-surface-highest` | `#a0a2ad` | `#38344e` | **4.67:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `body-on-card` | `#e9eced` | `#2d2942` | **11.73:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `body-muted-on-card` | `#c5c7cc` | `#2d2942` | **8.24:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `input-text-on-input-bg` | `#e9eced` | `#232038` | **13.25:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `input-placeholder-on-input-bg` | `#c5c7cc` | `#232038` | **9.30:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `input-label-on-surface` | `#a0a2ad` | `#131022` | **7.35:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `input-label-on-card` | `#a0a2ad` | `#2d2942` | **5.48:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `input-error-on-surface` | `#f2a29b` | `#131022` | **9.26:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `input-error-on-card` | `#f2a29b` | `#2d2942` | **6.91:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `error-container-text` | `#f2a29b` | `#511214` | **7.20:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `link-on-card` | `#76bad7` | `#2d2942` | **6.48:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `link-hover-on-card` | `#a5d5e9` | `#2d2942` | **8.82:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `inverse-surface-text` | `#45414d` | `#e9eced` | **8.36:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `border-interactive-on-surface` | `#8a8594` | `#131022` | **5.21:1** | >= 3.0:1 | SC 1.4.11 | PASS |
| `border-interactive-on-surface-container-low` | `#8a8594` | `#232038` | **4.39:1** | >= 3.0:1 | SC 1.4.11 | PASS |
| `border-interactive-on-surface-container` | `#8a8594` | `#2d2942` | **3.89:1** | >= 3.0:1 | SC 1.4.11 | PASS |
| `border-interactive-on-surface-container-high` | `#8a8594` | `#2d2942` | **3.89:1** | >= 3.0:1 | SC 1.4.11 | PASS |
| `border-interactive-on-surface-container-highest` | `#8a8594` | `#38344e` | **3.31:1** | >= 3.0:1 | SC 1.4.11 | PASS |
| `card-border-on-surface` | `#8a8594` | `#131022` | **5.21:1** | >= 3.0:1 | SC 1.4.11 | PASS |
| `card-border-on-card` | `#8a8594` | `#2d2942` | **3.89:1** | >= 3.0:1 | SC 1.4.11 | PASS |
| `card-border-hover-on-card-hover` | `#8a8594` | `#38344e` | **3.31:1** | >= 3.0:1 | SC 1.4.11 | PASS |
| `focus-ring-on-surface` | `#ede0af` | `#131022` | **14.12:1** | >= 3.0:1 | SC 1.4.11 / SC 2.4.7 / G195 | PASS |
| `focus-ring-on-surface-container-low` | `#ede0af` | `#232038` | **11.90:1** | >= 3.0:1 | SC 1.4.11 / SC 2.4.7 / G195 | PASS |
| `focus-ring-on-surface-container-high` | `#ede0af` | `#2d2942` | **10.54:1** | >= 3.0:1 | SC 1.4.11 / SC 2.4.7 / G195 | PASS |
