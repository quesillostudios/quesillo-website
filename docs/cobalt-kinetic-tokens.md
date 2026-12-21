# Cobalt Kinetic — Generated Design Tokens

> AUTO-GENERATED from `tokens/cobalt-kinetic.tokens.json` by `scripts/build-tokens.mjs`.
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
| `color.surface` | `--color-surface` | `#10131a` | Base infinite dark canvas (never pure #000000). |
| `color.surfaceDim` | `--color-surface-dim` | `#10131a` | Dimmed canvas surface. |
| `color.surfaceBright` | `--color-surface-bright` | `#363940` | Brightest elevated dark surface. |
| `color.surfaceContainerLowest` | `--color-surface-container-lowest` | `#0b0e14` | Deepest recessed container surface. |
| `color.surfaceContainerLow` | `--color-surface-container-low` | `#191c22` | Section-level tonal container surface. |
| `color.surfaceContainer` | `--color-surface-container` | `#1d2026` | Default elevated container surface. |
| `color.surfaceContainerHigh` | `--color-surface-container-high` | `#272a31` | Floating card and interactive module surface. |
| `color.surfaceContainerHighest` | `--color-surface-container-highest` | `#32353c` | Hover and active selection container surface. |
| `color.surfaceVariant` | `--color-surface-variant` | `#32353c` | Variant container surface for subtle glassmorphism. |
| `color.surfaceTint` | `--color-surface-tint` | `#bcc2ff` | Luminous tint applied to ambient elevations. |
| `color.background` | `--color-background` | `#10131a` | Document background alias of surface. |
| `color.onBackground` | `--color-on-background` | `#e1e2eb` | Primary high-contrast foreground text on background. |
| `color.onSurface` | `--color-on-surface` | `#e1e2eb` | Primary foreground text on dark surfaces. |
| `color.onSurfaceVariant` | `--color-on-surface-variant` | `#c4c5da` | Secondary body and metadata text on dark surfaces. |
| `color.inverseSurface` | `--color-inverse-surface` | `#e1e2eb` | Light inverse surface. |
| `color.inverseOnSurface` | `--color-inverse-on-surface` | `#2e3037` | Foreground text on inverse surface. |
| `color.inversePrimary` | `--color-inverse-primary` | `#2140ff` | Primary accent on inverse surface. |
| `color.primary` | `--color-primary` | `#bcc2ff` | Primary luminous periwinkle fill and focus accent. |
| `color.onPrimary` | `--color-on-primary` | `#001998` | Deep cobalt text on solid primary fill (7.72:1). |
| `color.primaryContainer` | `--color-primary-container` | `#0332ff` | High-emphasis brand cobalt container fill. |
| `color.onPrimaryContainer` | `--color-on-primary-container` | `#c4caff` | Light periwinkle text on primary container. |
| `color.primaryFixed` | `--color-primary-fixed` | `#dfe0ff` | High-contrast light text on solid cobalt CTA (5.59:1). |
| `color.onPrimaryFixed` | `--color-on-primary-fixed` | `#000c61` | Dark text on primary fixed surface. |
| `color.primaryFixedDim` | `--color-primary-fixed-dim` | `#bcc2ff` | Dimmed primary fixed tone. |
| `color.onPrimaryFixedVariant` | `--color-on-primary-fixed-variant` | `#0027d4` | Variant dark text on primary fixed surface. |
| `color.secondary` | `--color-secondary` | `#9cccef` | Secondary luminous sky accent. |
| `color.onSecondary` | `--color-on-secondary` | `#00344c` | Foreground text on secondary fill. |
| `color.secondaryContainer` | `--color-secondary-container` | `#124b69` | Secondary container surface. |
| `color.onSecondaryContainer` | `--color-on-secondary-container` | `#8abbdd` | Foreground text on secondary container. |
| `color.secondaryFixed` | `--color-secondary-fixed` | `#c7e7ff` | Fixed light secondary tone. |
| `color.onSecondaryFixed` | `--color-on-secondary-fixed` | `#001e2e` | Foreground text on secondary fixed. |
| `color.secondaryFixedDim` | `--color-secondary-fixed-dim` | `#9cccef` | Dimmed secondary fixed tone. |
| `color.onSecondaryFixedVariant` | `--color-on-secondary-fixed-variant` | `#124b69` | Variant foreground on secondary fixed. |
| `color.tertiary` | `--color-tertiary` | `#dec486` | Warm gold editorial accent for metadata and labels. |
| `color.onTertiary` | `--color-on-tertiary` | `#3e2e00` | Foreground text on tertiary fill. |
| `color.tertiaryContainer` | `--color-tertiary-container` | `#c1a96d` | Tertiary container fill. |
| `color.onTertiaryContainer` | `--color-on-tertiary-container` | `#4e3d0c` | Foreground text on tertiary container. |
| `color.tertiaryFixed` | `--color-tertiary-fixed` | `#fbe09f` | Fixed warm highlight tone. |
| `color.onTertiaryFixed` | `--color-on-tertiary-fixed` | `#241a00` | Foreground text on tertiary fixed. |
| `color.tertiaryFixedDim` | `--color-tertiary-fixed-dim` | `#dec486` | Dimmed tertiary fixed tone. |
| `color.onTertiaryFixedVariant` | `--color-on-tertiary-fixed-variant` | `#564513` | Variant foreground on tertiary fixed. |
| `color.error` | `--color-error` | `#ffb4ab` | Error accent on dark surfaces. |
| `color.onError` | `--color-on-error` | `#690005` | Foreground text on error fill. |
| `color.errorContainer` | `--color-error-container` | `#93000a` | Error container background. |
| `color.onErrorContainer` | `--color-on-error-container` | `#ffdad6` | Foreground text on error container. |
| `color.outline` | `--color-outline` | `#8e8fa3` | Standard structural outline tone. |
| `color.outlineVariant` | `--color-outline-variant` | `#444657` | Decorative subtle divider tone (non-interactive only). |
| `color.neutral` | `--color-neutral` | `#0b0e14` | Base neutral seed tone. |
| `border.interactive` | `--border-interactive` | `#7c7e93` | Accessible interactive control border replacing 15% outline_variant. Passes WCAG 2.2 SC 1.4.11 across all dark surface containers (4.66:1 on #10131a, 4.28:1 on #191c22, 4.09:1 on #1d2026, 3.60:1 on #272a31). |
| `border.subtle` | `--border-subtle` | `#444657` | Non-interactive decorative border token. |
| `focus.ring.color` | `--focus-ring-color` | `#bcc2ff` | High-contrast keyboard focus outline color (10.88:1 on #10131a, 8.41:1 on #272a31). |
| `component.cta.primary.bg` | `--component-cta-primary-bg` | `#bcc2ff` | Solid primary CTA fill replacing failing 135-deg gradient. |
| `component.cta.primary.bgHover` | `--component-cta-primary-bg-hover` | `#dfe0ff` | Hover fill for solid primary CTA. |
| `component.cta.primary.fg` | `--component-cta-primary-fg` | `#001998` | Solid primary CTA label text (7.72:1 contrast). |
| `component.cta.cobalt.bg` | `--component-cta-cobalt-bg` | `#0332ff` | Alternate high-emphasis solid cobalt CTA fill. |
| `component.cta.cobalt.bgHover` | `--component-cta-cobalt-bg-hover` | `#2140ff` | Hover fill for high-emphasis cobalt CTA. |
| `component.cta.cobalt.fg` | `--component-cta-cobalt-fg` | `#dfe0ff` | High-contrast label text on cobalt CTA (5.59:1 contrast). |
| `component.cta.secondary.bg` | `--component-cta-secondary-bg` | `#272a31` | Secondary button surface fill. |
| `component.cta.secondary.bgHover` | `--component-cta-secondary-bg-hover` | `#32353c` | Secondary button hover fill. |
| `component.cta.secondary.fg` | `--component-cta-secondary-fg` | `#e1e2eb` | Secondary button label color. |
| `component.cta.secondary.border` | `--component-cta-secondary-border` | `#7c7e93` | Accessible interactive border on secondary button. |
| `component.cta.tertiary.fg` | `--component-cta-tertiary-fg` | `#bcc2ff` | Tertiary ghost link/button text color on dark surfaces. |
| `component.cta.tertiary.fgHover` | `--component-cta-tertiary-fg-hover` | `#dfe0ff` | Tertiary hover text color. |
| `component.input.bg` | `--component-input-bg` | `#191c22` | Input field fill on dark canvas. |
| `component.input.fg` | `--component-input-fg` | `#e1e2eb` | Input value text color. |
| `component.input.placeholder` | `--component-input-placeholder` | `#c4c5da` | Accessible input placeholder text color. |
| `component.input.label` | `--component-input-label` | `#dec486` | Technical metadata label color in warm gold. |
| `component.input.border` | `--component-input-border` | `#7c7e93` | WCAG 2.2 SC 1.4.11 compliant input boundary. |
| `component.input.borderFocus` | `--component-input-border-focus` | `#bcc2ff` | Active focus highlight border. |
| `component.input.error` | `--component-input-error` | `#ffb4ab` | Accessible error message color on dark surfaces. |
| `component.card.bg` | `--component-card-bg` | `#272a31` | Floating tonal card fill. |
| `component.card.bgHover` | `--component-card-bg-hover` | `#32353c` | Interactive card hover surface. |
| `component.card.fg` | `--component-card-fg` | `#e1e2eb` | Primary card text color. |
| `component.card.fgMuted` | `--component-card-fg-muted` | `#c4c5da` | Secondary card copy color. |
| `component.link.fg` | `--component-link-fg` | `#bcc2ff` | Accessible inline link color on dark surfaces. |
| `component.link.fgHover` | `--component-link-fg-hover` | `#dfe0ff` | Link hover color. |

## WCAG 2.2 AA Contrast Verification

| Pair ID | Foreground | Background | Ratio | Threshold | WCAG | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `cta-primary-text` | `#001998` | `#bcc2ff` | **7.72:1** | >= 4.5:1 | SC 1.4.3 / G18 | PASS |
| `cta-primary-hover-text` | `#001998` | `#dfe0ff` | **10.20:1** | >= 4.5:1 | SC 1.4.3 / G18 | PASS |
| `cta-cobalt-text` | `#dfe0ff` | `#0332ff` | **5.59:1** | >= 4.5:1 | SC 1.4.3 / G18 | PASS |
| `cta-cobalt-hover-text` | `#dfe0ff` | `#2140ff` | **5.01:1** | >= 4.5:1 | SC 1.4.3 / G18 | PASS |
| `cta-secondary-text` | `#e1e2eb` | `#272a31` | **11.14:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `cta-tertiary-on-surface` | `#bcc2ff` | `#10131a` | **10.88:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `body-on-surface` | `#e1e2eb` | `#10131a` | **14.41:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `body-variant-on-surface` | `#c4c5da` | `#10131a` | **10.92:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `body-on-card` | `#e1e2eb` | `#272a31` | **11.14:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `body-muted-on-card` | `#c4c5da` | `#272a31` | **8.45:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `input-text-on-input-bg` | `#e1e2eb` | `#191c22` | **13.23:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `input-placeholder-on-input-bg` | `#c4c5da` | `#191c22` | **10.03:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `input-label-on-surface` | `#dec486` | `#10131a` | **10.92:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `input-label-on-card` | `#dec486` | `#272a31` | **8.45:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `input-error-on-surface` | `#ffb4ab` | `#10131a` | **10.94:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `link-on-card` | `#bcc2ff` | `#272a31` | **8.41:1** | >= 4.5:1 | SC 1.4.3 | PASS |
| `border-interactive-on-surface` | `#7c7e93` | `#10131a` | **4.66:1** | >= 3.0:1 | SC 1.4.11 | PASS |
| `border-interactive-on-surface-container-low` | `#7c7e93` | `#191c22` | **4.28:1** | >= 3.0:1 | SC 1.4.11 | PASS |
| `border-interactive-on-surface-container` | `#7c7e93` | `#1d2026` | **4.09:1** | >= 3.0:1 | SC 1.4.11 | PASS |
| `border-interactive-on-surface-container-high` | `#7c7e93` | `#272a31` | **3.60:1** | >= 3.0:1 | SC 1.4.11 | PASS |
| `focus-ring-on-surface` | `#bcc2ff` | `#10131a` | **10.88:1** | >= 3.0:1 | SC 1.4.11 / SC 2.4.7 / G195 | PASS |
| `focus-ring-on-surface-container-low` | `#bcc2ff` | `#191c22` | **9.99:1** | >= 3.0:1 | SC 1.4.11 / SC 2.4.7 / G195 | PASS |
| `focus-ring-on-surface-container-high` | `#bcc2ff` | `#272a31` | **8.41:1** | >= 3.0:1 | SC 1.4.11 / SC 2.4.7 / G195 | PASS |
