# Quesillo Design — Generated Design Tokens

> AUTO-GENERATED from `tokens/quesillo-design.tokens.json` by `scripts/build-tokens.mjs`.
> Single source of truth for Astro CSS custom properties and Stitch documentation.

## Typography Tokens

| Token | CSS Custom Property | Value |
| --- | --- | --- |
| `font.family.heading` | `--font-family-heading` | `'Outfit', 'Outfit Fallback', system-ui, -apple-system, sans-serif` |
| `font.family.body` | `--font-family-body` | `'Inter', 'Inter Fallback', system-ui, -apple-system, sans-serif` |
| `font.family.label` | `--font-family-label` | `'Inter', 'Inter Fallback', system-ui, -apple-system, sans-serif` |
| `font.size.displayLg` | `--font-size-display-lg` | `clamp(2.5rem, 5vw, 3.5rem)` |
| `font.size.headlineLg` | `--font-size-headline-lg` | `2rem` |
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

## Motion Tokens

| Token | CSS Custom Property | Value | Description |
| --- | --- | --- | --- |
| `motion.duration.fast` | `--motion-duration-fast` | `150ms` | Fast interactive micro-transition duration for buttons, inputs, and links. |
| `motion.duration.normal` | `--motion-duration-normal` | `180ms` | Standard interactive surface transition duration for cards and containers. |
| `motion.easing.standard` | `--motion-easing-standard` | `ease` | Standard easing curve for UI state transitions. |

## Color, Surface & Semantic Tokens

| Token | CSS Custom Property | Value | Description |
| --- | --- | --- | --- |
| `color.surface` | `--color-surface` | `#131022` | Base infinite deep-blue dark canvas (Quesillo Studios institutional deep blue anchor, never pure #000000). |
| `color.surfaceDim` | `--color-surface-dim` | `#131022` | Dimmed deep-blue canvas surface. |
| `color.surfaceBright` | `--color-surface-bright` | `#45414d` | Brightest elevated dark slate surface (slate neutral anchor). |
| `color.surfaceContainerLowest` | `--color-surface-container-lowest` | `#0d0b18` | Deepest recessed midnight-blue container surface. |
| `color.surfaceContainerLow` | `--color-surface-container-low` | `#1b182c` | Section-level tonal deep-blue container surface. |
| `color.surfaceContainer` | `--color-surface-container` | `#221f35` | Default elevated deep-blue container surface. |
| `color.surfaceContainerHigh` | `--color-surface-container-high` | `#2b283d` | Floating card and interactive module surface bridging deep blue and slate. |
| `color.surfaceContainerHighest` | `--color-surface-container-highest` | `#363248` | Hover and active selection container surface. |
| `color.surfaceVariant` | `--color-surface-variant` | `#45414d` | Slate neutral variant container surface for subtle elevation. |
| `color.surfaceTint` | `--color-surface-tint` | `#e6ca86` | Warm caramel-cream tint applied to ambient elevations. |
| `color.background` | `--color-background` | `#131022` | Document background alias of deep-blue surface. |
| `color.onBackground` | `--color-on-background` | `#e9eced` | Primary high-contrast slate-neutral foreground text on background (15.72:1). |
| `color.onSurface` | `--color-on-surface` | `#e9eced` | Primary slate-neutral foreground text on dark surfaces (15.72:1 on #131022). |
| `color.onSurfaceVariant` | `--color-on-surface-variant` | `#c8cdd2` | Secondary body and metadata slate text on dark surfaces (11.66:1 on #131022). |
| `color.inverseSurface` | `--color-inverse-surface` | `#e9eced` | Light slate-neutral inverse surface. |
| `color.inverseOnSurface` | `--color-inverse-on-surface` | `#45414d` | Dark slate foreground text on inverse surface (8.80:1). |
| `color.inversePrimary` | `--color-inverse-primary` | `#bb2b25` | Vibrant institutional crimson accent hover fill (5.07:1 with #e9eced). |
| `color.primary` | `--color-primary` | `#e6ca86` | Primary warm caramel-cream fill and focus accent inspired by Venezuelan quesillo. |
| `color.onPrimary` | `--color-on-primary` | `#131022` | Deep midnight-blue text on solid caramel-cream primary fill (11.70:1). |
| `color.primaryContainer` | `--color-primary-container` | `#9e2521` | High-emphasis institutional crimson accent container fill. |
| `color.onPrimaryContainer` | `--color-on-primary-container` | `#e9eced` | High-contrast slate-neutral text on crimson accent container (6.45:1). |
| `color.primaryFixed` | `--color-primary-fixed` | `#ede0af` | Pastel cream hover fill for primary CTA (14.12:1 with #131022). |
| `color.onPrimaryFixed` | `--color-on-primary-fixed` | `#131022` | Deep blue text on pastel cream fixed surface. |
| `color.primaryFixedDim` | `--color-primary-fixed-dim` | `#d8b768` | Pressed/dimmed caramel-cream tone for active CTA state (9.65:1 with #131022). |
| `color.onPrimaryFixedVariant` | `--color-on-primary-fixed-variant` | `#a8742a` | Rich toasted caramel brand anchor tone. |
| `color.secondary` | `--color-secondary` | `#76bad7` | Luminous sky-blue accent from the deep-blue family for links and secondary actions. |
| `color.onSecondary` | `--color-on-secondary` | `#131022` | Deep-blue foreground text on luminous sky-blue fill (8.69:1). |
| `color.secondaryContainer` | `--color-secondary-container` | `#1f4f6b` | Mid deep-blue secondary container surface. |
| `color.onSecondaryContainer` | `--color-on-secondary-container` | `#d4ecf5` | Light sky-blue foreground text on secondary container (7.16:1). |
| `color.secondaryFixed` | `--color-secondary-fixed` | `#a5d5e9` | Light luminous sky-blue hover tone for links and tertiary controls. |
| `color.onSecondaryFixed` | `--color-on-secondary-fixed` | `#131022` | Deep-blue foreground text on secondary fixed surface. |
| `color.secondaryFixedDim` | `--color-secondary-fixed-dim` | `#76bad7` | Dimmed secondary fixed sky-blue tone. |
| `color.onSecondaryFixedVariant` | `--color-on-secondary-fixed-variant` | `#1f4f6b` | Mid deep-blue variant foreground on secondary fixed surface. |
| `color.tertiary` | `--color-tertiary` | `#e4bfac` | Soft warm terracotta editorial accent for kickers, eyebrows, and form labels. |
| `color.onTertiary` | `--color-on-tertiary` | `#131022` | Deep-blue foreground text on soft terracotta fill (10.98:1). |
| `color.tertiaryContainer` | `--color-tertiary-container` | `#733a34` | Deep roasted terracotta container fill and active accent press state. |
| `color.onTertiaryContainer` | `--color-on-tertiary-container` | `#f5e3d9` | Warm light foreground text on roasted terracotta container (7.08:1). |
| `color.tertiaryFixed` | `--color-tertiary-fixed` | `#e4bfac` | Fixed soft terracotta highlight tone. |
| `color.onTertiaryFixed` | `--color-on-tertiary-fixed` | `#131022` | Deep-blue foreground text on tertiary fixed. |
| `color.tertiaryFixedDim` | `--color-tertiary-fixed-dim` | `#cfa08a` | Dimmed mid-terracotta tone. |
| `color.onTertiaryFixedVariant` | `--color-on-tertiary-fixed-variant` | `#733a34` | Deep roasted terracotta variant foreground. |
| `color.error` | `--color-error` | `#f0a69b` | Accessible coral-crimson error accent on dark surfaces (9.69:1 on #131022). |
| `color.onError` | `--color-on-error` | `#511214` | Deep burgundy-crimson foreground text on error fill. |
| `color.errorContainer` | `--color-error-container` | `#511214` | Deep burgundy-crimson error container background (accent anchor). |
| `color.onErrorContainer` | `--color-on-error-container` | `#f6ddd8` | High-contrast foreground text on error container (11.24:1). |
| `color.outline` | `--color-outline` | `#9694a1` | Standard structural slate outline tone. |
| `color.outlineVariant` | `--color-outline-variant` | `#45414d` | Slate neutral subtle divider tone (non-interactive only). |
| `color.neutral` | `--color-neutral` | `#131022` | Base deep-blue neutral seed tone. |
| `border.interactive` | `--border-interactive` | `#8f8c9a` | Accessible slate-neutral interactive control border. Passes WCAG 2.2 SC 1.4.11 across all dark surface containers (5.68:1 on #131022, 5.26:1 on #1b182c, 4.85:1 on #221f35, 4.33:1 on #2b283d). |
| `border.subtle` | `--border-subtle` | `#45414d` | Non-interactive decorative border token. |
| `focus.ring.color` | `--focus-ring-color` | `#e6ca86` | High-contrast warm caramel-cream keyboard focus outline color (11.70:1 on #131022, 8.93:1 on #2b283d). |
| `component.cta.primary.bg` | `--component-cta-primary-bg` | `#e6ca86` | Solid caramel-cream primary CTA fill. |
| `component.cta.primary.bgHover` | `--component-cta-primary-bg-hover` | `#ede0af` | Pastel cream hover fill for solid primary CTA. |
| `component.cta.primary.fg` | `--component-cta-primary-fg` | `#131022` | Deep-blue primary CTA label text (11.70:1 contrast). |
| `component.cta.accent.bg` | `--component-cta-accent-bg` | `#9e2521` | High-emphasis institutional crimson accent CTA fill. |
| `component.cta.accent.bgHover` | `--component-cta-accent-bg-hover` | `#bb2b25` | Vibrant crimson hover fill for high-emphasis accent CTA. |
| `component.cta.accent.fg` | `--component-cta-accent-fg` | `#e9eced` | High-contrast slate-neutral label text on accent CTA (6.45:1 default, 5.07:1 hover). |
| `component.cta.secondary.bg` | `--component-cta-secondary-bg` | `#2b283d` | Secondary button surface fill. |
| `component.cta.secondary.bgHover` | `--component-cta-secondary-bg-hover` | `#363248` | Secondary button hover fill. |
| `component.cta.secondary.fg` | `--component-cta-secondary-fg` | `#e9eced` | Secondary button label color. |
| `component.cta.secondary.border` | `--component-cta-secondary-border` | `#8f8c9a` | Accessible interactive border on secondary button. |
| `component.cta.tertiary.fg` | `--component-cta-tertiary-fg` | `#76bad7` | Luminous sky-blue tertiary ghost link/button text color on dark surfaces. |
| `component.cta.tertiary.fgHover` | `--component-cta-tertiary-fg-hover` | `#a5d5e9` | Light sky-blue tertiary hover text color. |
| `component.input.bg` | `--component-input-bg` | `#1b182c` | Input field fill on dark canvas. |
| `component.input.fg` | `--component-input-fg` | `#e9eced` | Input value text color. |
| `component.input.placeholder` | `--component-input-placeholder` | `#c8cdd2` | Accessible input placeholder text color. |
| `component.input.label` | `--component-input-label` | `#e4bfac` | Technical metadata label color in soft terracotta. |
| `component.input.border` | `--component-input-border` | `#8f8c9a` | WCAG 2.2 SC 1.4.11 compliant input boundary. |
| `component.input.borderFocus` | `--component-input-border-focus` | `#e6ca86` | Active focus highlight border. |
| `component.input.error` | `--component-input-error` | `#f0a69b` | Accessible error message color on dark surfaces. |
| `component.brandMark.bg` | `--component-brand-mark-bg` | `#9e2521` | Quesillo Studios brand monogram badge background fill. |
| `component.brandMark.fg` | `--component-brand-mark-fg` | `#e9eced` | High-contrast slate-neutral monogram text on brand mark fill (6.45:1). |
| `component.card.bg` | `--component-card-bg` | `#2b283d` | Floating tonal card fill. |
| `component.card.bgHover` | `--component-card-bg-hover` | `#363248` | Interactive card hover surface. |
| `component.card.border` | `--component-card-border` | `#8f8c9a` | Neutral slate hairline border separating card and nav surfaces from dark backgrounds. |
| `component.card.borderHover` | `--component-card-border-hover` | `#9694a1` | Elevated neutral slate border highlight on interactive card hover. |
| `component.card.fg` | `--component-card-fg` | `#e9eced` | Primary card text color. |
| `component.card.fgMuted` | `--component-card-fg-muted` | `#c8cdd2` | Secondary card copy color. |
| `component.link.fg` | `--component-link-fg` | `#76bad7` | Accessible luminous sky-blue inline link color on dark surfaces. |
| `component.link.fgHover` | `--component-link-fg-hover` | `#a5d5e9` | Light sky-blue link hover color. |

## WCAG 2.2 AA Contrast Verification

| Pair ID | Foreground | Background | Ratio | Threshold | WCAG | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `cta-primary-text` | `#131022` | `#e6ca86` | **11.70:1** | >= 4.5:1 | SC 1.4.3 / G18 | PASS |
| `cta-primary-hover-text` | `#131022` | `#ede0af` | **14.12:1** | >= 4.5:1 | SC 1.4.3 / G18 | PASS |
| `cta-primary-active-text` | `#131022` | `#d8b768` | **9.68:1** | >= 4.5:1 | SC 1.4.3 / G18 | PASS |
| `cta-accent-text` | `#e9eced` | `#9e2521` | **6.45:1** | >= 4.5:1 | SC 1.4.3 / G18 | PASS |
| `cta-accent-hover-text` | `#e9eced` | `#bb2b25` | **5.07:1** | >= 4.5:1 | SC 1.4.3 / G18 | PASS |
| `cta-accent-active-text` | `#e9eced` | `#733a34` | **7.42:1** | >= 4.5:1 | SC 1.4.3 / G18 | PASS |
| `brand-mark-text` | `#e9eced` | `#9e2521` | **6.45:1** | >= 4.5:1 | SC 1.4.3 / G18 | PASS |
| `cta-secondary-text` | `#e9eced` | `#2b283d` | **12.00:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `cta-secondary-hover-text` | `#e9eced` | `#363248` | **10.36:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `cta-secondary-active-text` | `#e9eced` | `#221f35` | **13.44:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `cta-tertiary-on-surface` | `#76bad7` | `#131022` | **8.69:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `body-on-surface` | `#e9eced` | `#131022` | **15.72:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `body-variant-on-surface` | `#c8cdd2` | `#131022` | **11.66:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `body-on-card` | `#e9eced` | `#2b283d` | **12.00:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `body-muted-on-card` | `#c8cdd2` | `#2b283d` | **8.90:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `input-text-on-input-bg` | `#e9eced` | `#1b182c` | **14.57:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `input-placeholder-on-input-bg` | `#c8cdd2` | `#1b182c` | **10.81:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `input-label-on-surface` | `#e4bfac` | `#131022` | **10.98:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `input-label-on-card` | `#e4bfac` | `#2b283d` | **8.38:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `input-error-on-surface` | `#f0a69b` | `#131022` | **9.45:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `input-error-on-card` | `#f0a69b` | `#2b283d` | **7.22:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `error-container-text` | `#f6ddd8` | `#511214` | **11.24:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `link-on-card` | `#76bad7` | `#2b283d` | **6.63:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `link-hover-on-card` | `#a5d5e9` | `#2b283d` | **9.02:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `inverse-surface-text` | `#45414d` | `#e9eced` | **8.36:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `border-interactive-on-surface` | `#8f8c9a` | `#131022` | **5.68:1** | >= 3.0:1 | SC 1.4.11 | PASS |
| `border-interactive-on-surface-container-low` | `#8f8c9a` | `#1b182c` | **5.26:1** | >= 3.0:1 | SC 1.4.11 | PASS |
| `border-interactive-on-surface-container` | `#8f8c9a` | `#221f35` | **4.85:1** | >= 3.0:1 | SC 1.4.11 | PASS |
| `border-interactive-on-surface-container-high` | `#8f8c9a` | `#2b283d` | **4.33:1** | >= 3.0:1 | SC 1.4.11 | PASS |
| `card-border-on-surface` | `#8f8c9a` | `#131022` | **5.68:1** | >= 3.0:1 | SC 1.4.11 | PASS |
| `card-border-on-card` | `#8f8c9a` | `#2b283d` | **4.33:1** | >= 3.0:1 | SC 1.4.11 | PASS |
| `card-border-hover-on-card-hover` | `#9694a1` | `#363248` | **4.13:1** | >= 3.0:1 | SC 1.4.11 | PASS |
| `focus-ring-on-surface` | `#e6ca86` | `#131022` | **11.70:1** | >= 3.0:1 | SC 1.4.11 / SC 2.4.7 / G195 | PASS |
| `focus-ring-on-surface-container-low` | `#e6ca86` | `#1b182c` | **10.84:1** | >= 3.0:1 | SC 1.4.11 / SC 2.4.7 / G195 | PASS |
| `focus-ring-on-surface-container-high` | `#e6ca86` | `#2b283d` | **8.93:1** | >= 3.0:1 | SC 1.4.11 / SC 2.4.7 / G195 | PASS |
