# CDSS Platform Suite — Clinical Web Design System

Generated with `uiux-designer` (`healthcare medical clinical dashboard minimal`) and adapted for the 9-module **CDSS Standalone Suite**.

## 1. Design Philosophy
- **Style:** Accessible & Ethical Clinical Minimalism (WCAG AA/AAA)
- **Core Goals:** Sub-second clinical scannability at the bedside, zero visual clutter, calm medical trust, instant keyboard & touch ergonomics.
- **Anti-Patterns to Avoid:** Emoji UI icons, neon colors, purple/pink AI gradients, layout-shifting scale hovers, low-contrast muted text (`#94a3b8` on light backgrounds), missing focus indicators.

## 2. Color System (Light & Dark)
| Token | Light Mode | Dark Mode | Purpose / Contrast |
|-------|------------|-----------|--------------------|
| `--color-bg` | `#f4f7f9` | `#0b1120` | Calm clinical canvas |
| `--color-surface` | `#ffffff` | `#162032` | Elevated cards & modals |
| `--color-surface-subtle` | `#f8fafc` | `#1e293b` | Secondary surfaces & panels |
| `--color-text` | `#0f172a` | `#f8fafc` | Primary ink (≥ 14:1) |
| `--color-text-muted` | `#475569` | `#94a3b8` | Secondary ink (≥ 7:1 light, ≥ 6.5:1 dark) |
| `--color-primary` | `#0d9488` | `#14b8a6` | Medical Teal brand fill & accents |
| `--color-primary-text` | `#0f766e` | `#2dd4bf` | Accessible Teal text/links (≥ 5.4:1 on white) |
| `--color-primary-hover` | `#0f766e` | `#2dd4bf` | Interactive hover fill |
| `--color-danger` | `#be123c` / `#e11d48` | `#fb7185` | STAT emergency badges & critical alerts |
| `--color-border` | `#dce4ec` | `rgba(148,163,184,0.18)` | Crisp visible borders in both themes |

## 3. Typography
- **Display / Headings:** `Plus Jakarta Sans`, system sans-serif
- **Body / UI:** `Inter`, system sans-serif (`line-height: 1.5`)
- **Clinical Numerics / Shortcuts:** `JetBrains Mono`, monospace (`font-variant-numeric: tabular-nums`)

## 4. Accessibility & Ergonomics Checklist
- **Focus States:** Always provide visible `:focus-visible` rings (`3px solid var(--color-focus-ring)` with `2px` offset). Never strip outline without a visible replacement.
- **Touch Targets:** Minimum `40px` desktop interactive height; `44×44px` minimum on mobile/touch (`≤ 768px`) with `≥ 8px` gap between adjacent targets.
- **Motion:** Transitions `150–220ms cubic-bezier(0.16, 1, 0.3, 1)`. Wrap all animations/transitions with `@media (prefers-reduced-motion: reduce)`.
- **Semantics:** Skip-to-content link, `<label for="...">` on every input, `aria-hidden="true"` on decorative icons, `aria-live="polite"` on dynamic results and toasts, `aria-pressed` on toggle controls.
- **Z-Index Scale:** `--z-sticky: 40`, `--z-fab: 45`, `--z-dock: 50`, `--z-modal: 60`, `--z-sheet: 70`, `--z-cmd: 80`, `--z-toast: 90`.
