# Dhahab Holdings Limited – 7-page website (preview)

Open `index.html` in any modern browser. No build step, server or internet connection is needed.

## Pages
| File | Page |
|---|---|
| index.html | Home |
| about.html | About Us |
| what-we-do.html | What We Do |
| where-we-operate.html | Where We Operate |
| gold-in-ghana.html | Gold in Ghana |
| compliance-policies.html | Compliance & Policies (AML, Anti-Bribery & Anti-Corruption, Modern Slavery Statement, Privacy Policy, Terms of Use, Report a Concern) |
| contact.html | Contact (registered office, placeholders, enquiry form) |

The footer legal links (Modern Slavery Statement, Privacy Policy, Terms of Use, Report a Concern) point to anchors on the Compliance & Policies page.

## Folder structure
```
*.html               The 7 finished pages (static, ready to open)
style.css            All styling. Tokens (colours, fonts, spacing) are in section 1
script.js            Vanilla JS: header, mobile menu, reveals, parallax, preloader, contact form (demo)
assets/fonts/        Montserrat + Inter, self-hosted (SIL Open Font Licence)
assets/images/       Photo slots + favicon;  assets/images/logo/ = logo files
partials/            header.html, footer.html, cta.html, layout.html (shared components)
src/                 Page bodies used by the optional builder
tools/build.py       Optional: rebuilds all pages from partials + src (python3 tools/build.py)
tools/make_placeholders.py   Regenerates the placeholder images (not needed once real photos are in)
```

## Shared header / footer
Header, footer and closing call-to-action are identical on every page. To change them, edit
`partials/header.html` / `footer.html` / `cta.html` and run `python3 tools/build.py` (Python 3 only, no packages).
The builder updates the 7 published pages from their matching `src/` page bodies; extra/older files in `src/`
are not published. The generated HTML stays static, so pages still work without JavaScript or a server.
In WordPress these map directly to the theme's header.php / footer.php (or Elementor header/footer templates).

## Brand system (style.css, section 1)
White #FFFFFF, Soft Ivory #FAF8F3 (alternating sections), Charcoal #1E1E1E (text, header, footer, buttons),
Solid Gold #C9A24C (thin rules, dividers, underlines, focus rings only; no gradients or metallic effects).
Headings: Montserrat. Body: Inter.

## Logo
Only ONE logo file was supplied with this brief (the white-on-dark version), so the header, footer and preloader
all use it: `assets/images/logo/Logo_Secondary_White.png` (transparent PNG of the supplied artwork, unaltered proportions
and colours; the untouched original is `logo-original-supplied.jpg`).
The three logo concepts were not attached. When the final logo is chosen:
1. Replace `assets/images/logo/Logo_Secondary_White.png` (keep the filename), or change `LOGO`, `LOGO_W`, `LOGO_H` at the top of `tools/build.py` and rebuild.
2. The header, footer and preloader sit on charcoal, so use a light/white version of the logo.

## IMPORTANT: photography
The images in `assets/images/` are **tonal placeholders, not photographs**. Real Unsplash/Pexels downloads
were not possible in the build environment. Replace each file with a real photo of the **same filename**.
Aim for under ~400 KB per image (JPG 75-80% or WebP), then update the `alt` text where noted.

| File | Size | Suggested subject |
|---|---|---|
| hero-gold-mine.jpg | 1920x1080 | Gold mining landscape, Ghana |
| intro-gold-bars.jpg | 1000x1250 | Gold bars |
| service-introductions.jpg | 800x1000 | Gold mining operation |
| service-matching.jpg | 800x1000 | Gold bullion |
| service-facilitation.jpg | 800x1000 | Mining machinery |
| audience-buyers.jpg | 1400x1400 | Gold bars, dark/neutral |
| audience-miners.jpg | 1400x900 | Mining site |
| approach-partnership.jpg | 1200x1500 | Gold nuggets |
| closing-contact.jpg | 1920x1080 | Dark, neutral landscape (used on every page's closing section) |
| page-about / page-what-we-do / page-where-we-operate / page-gold-in-ghana / page-compliance / page-contact .jpg | 1920x900 | Page banner images (dark overlay is applied) |
| about-overview.jpg | 1200x1400 | Gold bars / Ghana |
| where-ghana.jpg | 1200x1400 | Ghana (e.g. Accra skyline or landscape) |
| ghana-regions.jpg | 1400x1000 | Ghana mining landscape |
| ghana-mining-process.jpg | 1400x1000 | Currently unused; available for the mining-process section |

Hero/banner photos sit under a charcoal overlay, so choose images with enough contrast for white text.

## Content to confirm before launch
Nothing below was supplied, so it is either a visible placeholder or neutral draft wording for client approval:
- **Placeholders:** email, phone, office hours (Contact); operating locations (Where We Operate); all policy texts and the concerns-reporting channel (Compliance & Policies); the "" email domain note in the fraud warning (kept exactly as supplied).
- **Draft wording to approve:** the About Us vision and values (derived from the supplied "Our Approach" copy), the short "Background" and "Business purpose" paragraphs, and the "Gold in Ghana" page.
- **Gold in Ghana** is deliberately general: no production figures or statistics. Regional and regulatory statements were checked against public sources (including the Ghana Gold Board website) in December 2026. Ghana's gold-trading rules are changing, so please have the regulatory paragraph reviewed before launch.
- No licences, certifications, partnerships, approvals or statistics are stated anywhere.

## Contact form (demo)
The form validates fields in the browser, then shows a thank-you message. **It sends nothing.**
For WordPress, replace it with Contact Form 7, WPForms or Fluent Forms (fields: name, company, email, phone, I am a Buyer/Miner/Other, message, consent).
"Submit a Buyer Enquiry" and "Introduce Your Business" open the form with Buyer / Miner pre-selected.

## Behaviour notes
- Header is fixed on every page; solid charcoal once scrolled. Hamburger menu below 1360px.
- The preloader plays once per visit (first page opened) and waits for images; later pages open straight away.
- Animations respect `prefers-reduced-motion`. If JavaScript is off, all content is still visible.
- All classes are prefixed `dh-` and scoped under `.dh-site`; reset rules use `:where()` so they do not out-rank theme styles.
