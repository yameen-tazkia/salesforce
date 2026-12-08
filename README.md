# Tazkia Intelligence - Website

Marketing site for **Tazkia Intelligence**, a Salesforce and AI transformation partner helping
Gulf enterprises define their AI vision, establish governance, and deploy
trusted Agentforce solutions that deliver measurable business outcomes.
Built with vanilla HTML, CSS, and JavaScript - no build step, no
framework, no JS dependencies.

This repository also contains:

- **`platform/`** — the interactive Tazkia Intelligence Platform (Next.js),
  the public pre-sales tool suite. See `platform/README.md`.
- **`taip/`** — the **Tazkia Account Intelligence Platform (TAIP)**, an
  internal Next.js application for identifying and researching Salesforce &
  Agentforce opportunities across the GCC: evidence-based Salesforce
  confidence scoring, product detection, AI-readiness estimation,
  stakeholder mapping, outreach briefings and executive reports.
  See `taip/README.md`.

## Project structure

```
.
├── index.html            # Home
├── services.html         # Services
├── about.html            # About Us
├── contact.html          # Contact
├── faq.html              # FAQs (linked from the footer and contact page)
├── robots.txt            # Crawler rules (search engines and AI assistants welcome)
├── sitemap.xml           # Page list for search engines
├── llms.txt              # Plain-language site summary for AI assistants
├── assets/
│   ├── css/styles.css    # Global styles + responsive layout
│   ├── js/main.js        # Nav, hero canvas, reveal-on-scroll, contact form
│   └── img/              # Brand marks, favicons, og-image.png (link previews)
└── README.md
```

Each page carries a canonical URL, Open Graph/Twitter tags and schema.org
JSON-LD (Organization, WebSite, WebPage; Service items on Services; FAQPage
on FAQs). Update `sitemap.xml` dates when page content changes.

All pages share the same navigation and footer markup and are fully responsive
(desktop, tablet, mobile). Visuals use inline SVG and CSS so the site stays
lightweight and crisp at any resolution.

## Run locally

The site is static. Open `index.html` in a browser, or serve the folder with
any static server. The latter is recommended so relative asset paths and the
contact form work consistently.

### Option 1 - Python (no install required on most systems)

```bash
python3 -m http.server 8080
```

Then open <http://localhost:8080>.

### Option 2 - Node (if you have Node installed)

```bash
npx --yes serve -l 8080 .
```

### Option 3 - VS Code

Install the **Live Server** extension and click *Go Live* from the status bar.

## Customisation

- **Colours / typography**: tweak the CSS custom properties at the top of
  `assets/css/styles.css` (`--accent`, `--accent-2`, `--accent-3`, `--bg-0`).
  The current palette is dark navy with electric blue, teal, and subtle gold
  accents that pick up the brand logo.
- **Logo**: drop your logo into `assets/img/logo.png` (PNG with transparent
  background works best on the dark navy theme; ~600px wide is plenty). The
  nav and footer reference it as `assets/img/logo.png`. If the file is
  missing, a fallback gradient "T" mark and wordmark is shown automatically.
- **Contact form**: client-side validation only. Wire `assets/js/main.js`
  (`#contact-form` submit handler) to your preferred backend or form provider
  (e.g. Formspree, HubSpot, Salesforce Web-to-Lead).

## Browser support

Modern evergreen browsers (Chrome, Edge, Firefox, Safari). Uses
`backdrop-filter`, `IntersectionObserver`, CSS custom properties, and
`offset-path` for the orchestration animation. A `prefers-reduced-motion` rule
disables animations for users who request it.
