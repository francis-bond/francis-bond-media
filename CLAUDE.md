# Francis Bond Media — Portfolio Website

## Rules
- **Keep README.md current:** Whenever code changes add, remove, or modify a feature, integration, or structural element (e.g., form handlers, APIs, new sections, deployment changes), update `README.md` to reflect the change.

## Purpose
Showcase hospitality photography and videography by Francis Bond Media. Target audience: luxury hotels, boutique properties, and short-term rental operators looking to hire a photographer.

## Tech Stack
- Static HTML/CSS/JS site (no framework, no build step)
- `sharp` for image optimization (`npm run optimize`)
- Deployed via **GitHub Pages** with custom domain
- Contact form powered by **Formspree** (endpoint: `https://formspree.io/f/mpqjdnpq`)

## Deployment
- **Repo:** https://github.com/francis-bond/francis-bond-media
- **Domain:** francisbondmedia.com (DNS via Cloudflare, proxy OFF / DNS only)
- **Hosting:** GitHub Pages, deploys automatically on push to `main`
- CNAME file in repo root maps the custom domain
- GitHub Pages serves from `main` branch, root `/`

## Project Structure
```
index.html          - Home page (hero, stats, portfolio preview, services, about, CTA with Book a Call + Get in Touch)
portfolio.html      - Portfolio listing (desktop: hover-to-preview background; mobile: image strips behind each row)
contact.html        - Contact form (Formspree) + phone/email
projects/           - Individual project pages (one per property); each ends with a Book a Call CTA section and has its own OG meta tags (see README)
  willow-house.html
  portola.html
  halcyon.html
  lucky-arrow.html
  riu-mexico.html
  ramons-village.html
  four-seasons.html
journey.html        - Western Loop road trip follow-along page (map, stop cards, stop panel with gallery and social embeds); not in nav yet
js/journey.js       - Journey page: map, stop list, panel, justified gallery, lightbox, Instagram/TikTok/YouTube embeds
journey/stops.json  - Public journey data, written only by scripts/publish-journey.js
assets/journey/     - us-states-10m.json map outline (us-atlas)
scripts/publish-journey.js - Publishes stops at least 7 days old from the gitignored `Journey content/` folder, strips EXIF
css/style.css       - All styles (single file)
js/main.js          - Shared JS (nav toggle, scroll animations, hero slideshow, gallery layout, lightbox)
js/portfolio.js     - Portfolio page: desktop hover background effect; mobile image strip assignment
assets/images/      - Optimized images, organized by project name
  <slug>/
    01-full.jpg, 01-thumb.jpg ...
    manifest.json   - Per-project image metadata (width, height, orientation)
scripts/optimize-images.js - Sharp-based image optimization script
CNAME               - GitHub Pages custom domain config
```

## Portfolio Page Order (portfolio.html)
1. Willow House (Terlingua, TX) - Desert, Remote, Big Bend
2. Portola Hotel & Spa - Coastal, Elegant, Relaxed
3. Motel Marfa - Desert, Retro, West Texas
4. Halcyon - Urban, Boutique, Vibrant
5. Lucky Arrow Retreat - Rustic, Glamping, Hill Country
6. Riu Mexico - Tropical, Resort, Paradise
7. Ramon's Village Resort (San Pedro, Belize) - Caribbean, Barefoot, Belize
8. Four Seasons Austin - Luxury, Refined, Iconic

## Homepage Selected Work Grid (index.html)
Four featured projects (2x2): Willow House, Halcyon, Riu Mexico, Lucky Arrow

## Image System
- Source images live in `Website Formated Hotel content/` (gitignored)
- `npm run optimize` reads source images, sorts alphabetically, outputs numbered files
- Output: `assets/images/<slug>/01-full.jpg`, `01-thumb.jpg`, etc.
- Full: 2400px wide, 80% quality | Thumb: 1200px wide, 75% quality
- **IMPORTANT:** Optimize script reads dimensions from OUTPUT files (not source), so EXIF rotation is correctly applied. Sharp 0.33.5 auto-rotates on resize.
- Each project gets a `manifest.json` with `{ "01": { width, height, orientation } ... }`
- Orientation is "portrait" (height > width) or "landscape" (width >= height)

### Source folder names (in `Website Formated Hotel content/`)
- `Willow House Final Website` → slug `willow-house`
- `Portola` → slug `portola`
- `Halcyon` → slug `halcyon`
- `Lucky Arrow Retreat` → slug `lucky-arrow`
- `Riu Mexico` → slug `riu-mexico`
- `Four Seasons Austin` → slug `four-seasons`
- `Motel Marfa Website finals` → slug `motel-marfa`
- `Ramon's Village Resort` → slug `ramons-village`

### Project tags
When adding a new portfolio project, generate 3 short descriptor tags that capture the property's location, aesthetic, and vibe. Use the existing tags as reference for tone and style (e.g., "Desert · Remote · Big Bend", "Coastal · Elegant · Relaxed"). Do not ask the user for tags.

### Highlight image mappings (source filename number → output file)
- 6213 → willow-house/04 (showcase/thumbnail for Willow House)
- DSCF3295 → four-seasons/01
- 4R5A5721 → halcyon/30
- 4R5A5552-HDR → halcyon/01
- 4R5A4148-HDR → lucky-arrow/08
- 4R5A5431 → portola/20
- 4R5A5100 → portola/06
- 4R5A6788-HDR → motel-marfa/20
- DSCF3012 → riu-mexico/04
- 4R5A8054 → ramons-village/03 (hero)

### Images removed from gallery pages (still exist in assets, just not referenced in HTML)
- Four Seasons: 06, 09, 11 (DSCF3309, DSCF3312, DSCF3315)
- Lucky Arrow: 13, 15 (4R5A4194-HDR, 4R5A4204-HDR) - redundancy pass, 16 to 14 images
- Halcyon: 10, 11, 15, 23 (4R5A5626, 4R5A5627, 4R5A5636 + later removals),
  plus 26 (4R5A5702) - redundancy pass, 26 to 25 images
- Portola: 02, 08, 10 (4R5A5103, 4R5A5389 + later removals),
  plus 05, 09 (4R5A5082-HDR, 4R5A5384-HDR) - redundancy pass, 17 to 15 images
  (07 and 12 were cut then restored: they were 2 of Portola's 4 portraits and the page went too landscape-heavy without them)
- Riu Mexico: 01, 06, 17 (DSCF3005, DSCF3014, DSCF3141),
  plus 10, 13 (DSCF3114, DSCF3125) - redundancy pass, 18 to 16 images
- Willow House: 09, 11, 16, 27, 31, 33, 34, 42, 43 (4R5A6249, 4R5A6265, 4R5A6305, 4R5A6395, 4R5A6529 + later removals),
  plus 06, 20, 23, 30, 40, 45 (4R5A6232-HDR, 4R5A6368-HDR, 4R5A6384, 4R5A6403, 4R5A6485, 4R5A6539) - redundancy pass, 36 to 30 images
- Motel Marfa: excluded at optimize time via script (6656, 6681, 6687, 6766, 6793, 6820, DJI 0014, 0020, 0023, 0029, 0035),
  plus 01, 13, 16 (4R5A6652, 4R5A6726-HDR, 4R5A6754) removed from HTML - redundancy pass, 27 to 24 images
- Ramon's Village: 04, 08, 22, 27 (4R5A8057, 4R5A8070, 4R5A8171, 4R5A8207) - near-duplicates of 03/07/21/26

## Gallery Layout System (js/main.js)
Project gallery pages use a JS-driven row-based justified layout:
- Fetches `manifest.json` from the same image directory
- Builds rows using `buildRows(portraits, landscapes)` — deterministic algorithm
- **Rules:** max 3 portraits per row, max 2 landscapes per row, mixed rows (1P+1L) allowed
- **Pattern:** each step picks the row shape whose bucket is furthest behind, so portraits and
  landscapes run out at roughly the same point instead of one orientation piling up at the end.
  Portrait rows alternate 3/2 images. The same row shape never repeats more than twice in a row.
- **Why:** the previous version drained portraits ~5 per cycle and landscapes ~1, which left every
  page ending in a long block of identical landscape rows (Willow House had 8, Halcyon 7).
- **Row height:** calculated so images fill container width exactly at natural aspect ratio; capped at 700px desktop / 320px mobile
- **Centering:** `justify-content: center` on `.gallery-row` — rows with fewer images center naturally
- **No cropping:** `object-fit: cover` on images that perfectly match their container ratio
- CSS classes used: `.project-gallery` (column flex container), `.gallery-row` (row), `.gallery-row__item` (item)

## Hero Image (data-hero attribute)
- Any `.project-gallery__item` with `data-hero` is pulled out and placed alone on the first row
- The JS layout engine handles this before running the normal row-building algorithm
- Current hero images: Willow House 04, Portola 20, Motel Marfa 20, Halcyon 30, Lucky Arrow 08, Riu Mexico 19, Ramon's Village 03, Four Seasons 01

## Lightbox (js/main.js) — Mobile Only
- **Mobile only:** Only initializes on viewports under 768px; CSS wrapped in `@media (max-width: 767px)`
- Built dynamically on project gallery pages (pages with `.project-gallery`)
- Opens fullscreen overlay on image tap; close via x button, backdrop tap, Escape, or swipe down
- Left/right arrow buttons navigate all images in a loop; swipe left/right also supported
- Collects images after gallery layout builds, so it works with the row-based layout system
- CSS classes: `.lightbox`, `.lightbox__img`, `.lightbox__close`, `.lightbox__nav`, `.lightbox__nav--prev/--next`
- Body scroll is locked while lightbox is open

## Journey Page Privacy
- The public site must never show where we are now or where we're going next. Only `npm run journey` writes `journey/stops.json`, and it publishes a stop only once its end date is 7+ days past.
- Never commit `Journey content/` or hand-edit future stops into `journey/stops.json`.
- Photos for the journey go through the publish script so EXIF (GPS, capture time) is stripped.

## Conventions
- BEM-style CSS class naming (e.g., `hero__title`, `nav__links`, `stats__card`)
- Semantic HTML sections with fade-in/stagger animation classes
- Section background alternation: `section--muted` (#f3f1ee), `section--dark` (#eae7e2)
- Images stored in `assets/images/<project-name>/` with numbered filenames
- Page titles use `|` as separator (e.g., `Willow House | Francis Bond Media`)
- **Alt text:** every gallery image gets its own descriptive alt describing what is in the frame,
  not the property name repeated. No trailing period, no "photo of". Write new ones to match.
- No em dashes in any visible copy — use commas, periods, or colons instead
- Portfolio properties were self-initiated shoots, not clients: never write "trusted by", "clients include", or "worked with" copy for them
- Right-click on images is disabled site-wide (contextmenu listener in main.js)
- Favicon: `FBM_favicon_280x280.png`, Logo: `Minimalist_FBM_Logo_Transparent-2.png`

## Design Details
- Fonts: Playfair Display (serif headings), Inter (sans body)
- Accent color: `#b08d6e` (warm bronze); stats numbers use lighter `#d4b89a` over dark parallax bg
- Mobile nav: hamburger slides in from right; `.nav--hero` links switch to dark text when open
- Instagram: @francisbondmedia (link in footer of every page, SVG icon)

## Contact Info
- Phone: +1 (281) 203-4083
- Email: francis@francisbondmedia.com
- Instagram: @francisbondmedia
- Based in Austin, TX

## Original Reference
- Old Canva site: https://bondportfolio.my.canva.site/home
- Used as reference for content, highlights, and contact info
