---
trigger: model_decision
description: Apply when creating, styling, or reviewing web UI/UX components, layouts, CSS, or HTML in CDSS_Standalone.
---

# CDSS Clinical UI/UX Standards

When designing, modifying, or auditing any UI in `CDSS_Standalone`, consult the `uiux-designer` skill (`.agents/skills/uiux-designer/SKILL.md`) and `.agents/skills/uiux-designer/references/cdss-design-system.md`, and enforce:

1. **WCAG Contrast (AA/AAA):** Light mode body text `#0f172a`, muted text `#475569` minimum, and Teal text/links `#0f766e` (`--color-primary-text`) so contrast is always ≥ 4.5:1.
2. **Visible Focus & Keyboard Nav:** Preserve `:focus-visible` rings on every interactive element, associate every form input with `<label for="...">`, and support `Escape` + focus restoration in modals/dialogs.
3. **Touch Ergonomics:** Interactive buttons and chips must meet ≥ 44×44px touch targets on mobile (`≤ 768px`) with ≥ 8px spacing between adjacent controls.
4. **No Emoji UI Icons:** Always use vector icons (FontAwesome / Lucide / SVG) with `aria-hidden="true"` on decorative icons and `aria-label` on icon-only buttons.
5. **Respect Reduced Motion:** Keep transitions within 150–250ms, avoid layout-shifting hover transforms, and honor `@media (prefers-reduced-motion: reduce)`.
6. **Tabular Clinical Numbers:** Use `font-variant-numeric: tabular-nums` and `--cdss-font-mono` for calculated clinical scores, doses, and lab metrics.
