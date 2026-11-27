# Tazkia Intelligence — Website Redesign Spec

Source of direction: `ui-ux-pro-max` design-system search
(pattern **Trust & Authority + Conversion**, style **Accessible & Ethical**),
with colours and fonts overridden by the Tazkia brand guide so the site
matches client documents and decks.

## Typography

| Role | Font | Size (mobile → desktop) | Weight | Line height |
|---|---|---|---|---|
| H1 | Montserrat | 40 → 68px (`clamp`) | 600 | 1.08 |
| H2 | Montserrat | 32 → 48px | 600 | 1.15 |
| H3 | Montserrat | 22px | 600 | 1.3 |
| Lead | Inter | 20 → 22px | 400 | 1.55 |
| Body | Inter | 18px (17px < 480px) | 400 | 1.6 |
| Eyebrow | Montserrat | 14px, uppercase, +0.12em | 600 | 1.2 |
| Small / meta | Inter | 16px | 500 | 1.5 |

Running text is never below 16px; the only smaller text is uppercase labels (eyebrows, 14px) and the wordmark subtitle. Body text is capped at ~65 characters per line.
Both fonts are SIL Open Font License, loaded from Google Fonts.

## Spacing

8-point scale: 8 · 16 · 24 · 32 · 48 · 64 · 96 · 128.
Section padding `clamp(64px, 10vw, 128px)`; container 1200px max with
24px gutters (16px on phones); card padding 32px (24px on phones); grid gap 24px.

## Colour (brand tokens, contrast checked)

| Token | Hex | Use | Contrast |
|---|---|---|---|
| ink | `#0E1A2B` | Body text on white | 17.5:1 |
| slate | `#4F5966` | Secondary text on white (brand slate darkened slightly) | 7.1:1 |
| navy | `#004AAD` | Primary buttons, links, H2 accents | 8.1:1 on white |
| cover_ink | `#07142A` | Dark sections (hero, CTA, footer) | — |
| white on cover_ink | `#FFFFFF` | Text on dark | 18.4:1 |
| cyan | `#00E3F8` | Accents on dark only: eyebrows, rules, focus ring | 11.7:1 on cover_ink |
| gold | `#E4AA5C` | Sparing: key figures on dark | 8.9:1 on cover_ink |
| mist | `#F4F7FB` | Alternate section background | — |
| line | `#D9E1EC` | Hairline borders | — |

Brand blue `#1B86EA` is only 3.7:1 on white, so it is never used for text on light backgrounds.
Cyan never appears on white.

## Components (the whole set)

1. **Button**: primary (navy fill / cyan fill on dark) and secondary (outline). 52px tall, 3px focus ring.
2. **Eyebrow**: uppercase label with a short cyan→navy rule.
3. **Card**: white, 1px line border, 16px radius, icon tile + H3 + body.
4. **Stat**: big Montserrat figure + label.
5. **Quote**: mist panel, 4px cyan left border.
6. **Accordion**: FAQ rows, built on native `<details>` (structure adapted from the
   21st.dev "FAQ Accordion Section" block: heading and blurb beside the list, one open at a time).

## Page structure

1. Sticky nav: brain mark + wordmark · Services · Approach · Work · FAQ · **Book a call**
2. Hero (dark): eyebrow, H1, lead, two buttons, proof strip from the case study
3. Approach: four principles (cards)
4. Services: six cards
5. People + agents: two-column split
6. Selected work: case study with deliverables list
7. Client voices: two quotes
8. FAQ: accordion
9. Closing CTA (dark)
10. Footer: full logo (dark background only, per brand rules)

## Assets

Only the company's own logo (`assets/img/logo.png`, cropped) and inline SVG icons drawn
in the Lucide style. No stock photography, no third-party logos or trademarks as imagery.
