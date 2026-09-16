# Design system

Goal: a premium, minimal Salesforce intelligence aesthetic — neutral canvas, near-white surfaces, charcoal type, muted secondary text, restrained indigo accent, subtle borders and shadows, restrained motion. Inspired by modern developer and analytics tools without copying any one product; not a Lightning clone.

## Tokens

All colours are CSS variables in `app/globals.css` (HSL channels) mapped through `tailwind.config.ts`. Components never hardcode colours.

| Token | Role |
|---|---|
| `--background` / `--foreground` | Page canvas (cool light grey) / primary text (charcoal) |
| `--card`, `--popover`, `--surface` | Near-white surfaces |
| `--muted`, `--muted-foreground` | Subtle fills and secondary text |
| `--primary` (+ `-soft`) | Indigo accent for actions, active states, key numbers |
| `--secondary`, `--accent` | Quiet fills for secondary controls and hover |
| `--success`, `--warning`, `--danger`, `--info` (+ `-soft`) | Semantic states, always paired with text or icon (never colour alone) |
| `--border`, `--border-strong`, `--input`, `--ring` | Hairlines, inputs, focus ring |
| `--sidebar*` | Dark navy sidebar palette |
| `--series-1…6` | Chart series (distinct in hue and lightness) |
| `--radius`, `--shadow-card`, `--shadow-raised`, `--shadow-overlay` | Shape and elevation |
| `--font-sans` (Inter), `--font-mono` (JetBrains Mono) | Typography |

Dark mode is defined under `.dark` for every token; the shell applies it from user settings (`system`, `light`, `dark`) and a pre-paint script avoids flashes. Charts and progress bars use tokens so they adapt.

## Typography and utilities

`hq-h1`, `hq-h2`, `hq-h3` (tight tracking), `hq-eyebrow` (uppercase, letter-spaced labels), `hq-numeral` (tabular numerals for every metric), `hq-kbd`, `hq-page` (max 1200px content column with responsive gutters). Font features enable Inter's alternate glyphs.

## Components

`components/ui` holds shadcn-style primitives built on Radix (`Button`, `Card`, `Badge`, `Progress`, `Dialog`, `DropdownMenu`, `Tooltip`, `Input/Textarea/Select/Label`, `TabsNav`, and `misc`: `PageHeader`, `SectionHeader`, `Stat`, `Breadcrumbs`, `Callout`, `EmptyState`, `Skeleton`, `Kbd`, `Separator`). Product components compose these; see `docs/architecture.md`.

Rules of thumb used throughout:
- Information density over decoration; one accent colour; borders at 1px; shadows only to lift interactive cards.
- Metrics use tabular numerals; labels use the eyebrow style; the most important number on a page is the largest.
- The primary action on every page is obvious (Today's Focus CTA, Start session, Check answer, Submit).
- Progress tones are semantic and derived from the value (`toneForScore`), not chosen per component.

## Responsive

Desktop (≥1024px): fixed sidebar (248px, collapsible to 64px), content column. Tablet: sidebar hidden, drawer navigation. Mobile (390px): compact header, drawer, bottom navigation (Home · Certify · Knowledge · Ask · Notes), stacked cards, 44px touch targets on answer options and rating buttons. Verified at 1440, 768 and 390 widths.

## Accessibility

Semantic landmarks (`header`, `nav`, `main`, `aside`), `aria-current` on navigation, `role="radio"/"checkbox"` on answer options with `aria-checked`, radiogroups for confidence, keyboard support for the command palette (⌘K / Ctrl+K) and flashcards (space to flip, 1–4 to rate), visible focus rings, dialogs via Radix with focus trapping, colour never the only signal (badges carry text).
