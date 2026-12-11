# UHAS Fleet System — Design System & Visual Direction

## Direction
An Apple-inspired, high-craft operational web application grounded in the **University of Health and Allied Sciences (UHAS), Ho** brand identity. Calm luminous surfaces, disciplined whitespace, frosted glass navigation chrome, tactile mobile-first controls for drivers in bright sunlight, and crisp tabular precision for Fleet Officers and Management.

---

## 1. Three-Layer Color Tokens

### Primitives (UHAS Brand + Botanical Neutrals)
| Token | Hex | Role |
| :--- | :--- | :--- |
| `--uhas-forest-950` | `#02280E` | Deepest institutional anchor |
| `--uhas-forest-900` | `#023C14` | Official UHAS dark green (hero stage, dark instrument cards, brand emblem) |
| `--uhas-emerald-700` | `#0A5C2E` | Primary action hover / pressed authority |
| `--uhas-emerald-600` | `#0E743B` | Accessible primary interactive green on light surfaces |
| `--uhas-leaf-300` | `#9BE6A1` | Official UHAS light green accent on dark surfaces |
| `--uhas-leaf-50` | `#EAF6EE` | Soft botanical tint for positive badges and GPS confirmation |
| `--uhas-gold-500` | `#D4B106` | Refined accessible gold for borders, icons, and highlights on light surfaces |
| `--uhas-gold-400` | `#F3EC18` | Official UHAS gold/yellow used sparingly on dark forest surfaces |
| `--uhas-canvas` | `#F4F7F5` | Cool botanical-tinted light canvas (Apple grouped-surface model) |
| `--uhas-surface` | `#FFFFFF` | Pure elevated sheets and interactive rows |
| `--uhas-ink-900` | `#0B1A10` | Primary body ink (high contrast, >15:1 on white) |
| `--uhas-ink-600` | `#465B4E` | Secondary metadata and muted copy |
| `--uhas-danger-600` | `#C82829` | Destructive actions and high-severity flags |

### Semantic Aliases
* `--bg-canvas`: `var(--uhas-canvas)`
* `--bg-surface`: `var(--uhas-surface)`
* `--bg-glass`: `rgba(255, 255, 255, 0.78)` with `backdrop-filter: blur(20px) saturate(180%)`
* `--bg-hero`: `var(--uhas-forest-900)`
* `--text-primary`: `var(--uhas-ink-900)`
* `--text-secondary`: `var(--uhas-ink-600)`
* `--border-hairline`: `rgba(2, 60, 20, 0.09)`
* `--accent-primary`: `var(--uhas-emerald-600)`
* `--accent-gold`: `var(--uhas-gold-500)`

---

## 2. Typography
* **Family:** `Montserrat` loaded via `next/font/google` (`--font-montserrat`, weights `400, 500, 600, 700, 800`).
* **Display scale:** Tight negative tracking (`-0.03em`) and crisp `1.08` line-height on hero headlines; sentence case everywhere (avoid ALL-CAPS eyebrow spam).
* **Tabular numerals:** `.num` applies `font-variant-numeric: tabular-nums` to all odometers, trip distances, fuel litres, `km/L`, and GHS totals.

---

## 3. Component & Motion Principles
* **Radius hierarchy:** `24px` hero/feature stages, `18px` elevated sheets, `12px` inputs & buttons, `999px` status capsules and navigation pills.
* **Motion:** Single subtle entrance reveal on hero; crisp `180ms cubic-bezier(0.22, 1, 0.36, 1)` transitions on tactile controls (`scale(0.985)` active press); full `@media (prefers-reduced-motion: reduce)` support.
* **Data-first admin layouts:** Registration forms live inside clean collapsible drawers/panels so live fleet tables stay immediately scannable.

