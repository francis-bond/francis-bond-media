# Francis Bond Media

Portfolio website for Francis Bond Media — hospitality photography and videography for luxury hotels, boutique properties, and short-term rentals.

**Live site:** [francisbondmedia.com](https://francisbondmedia.com)

## Features

- **Hero slideshow** — Rotating highlight images across projects
- **Stats section** — Data-driven case for professional photography
- **Portfolio preview** — 2x2 grid linking to individual project galleries (Lucky Arrow, Halcyon, Riu Mexico, Willow House)
- **Services** — Photography, Videography, and Drone & Aerial (drone row uses an autoplay looping video)
- **About** — Bio and headshot
- **CTA** — Call-to-action leading to contact page
- **Contact form** — Powered by [Formspree](https://formspree.io) with phone/email displayed. Fields: property, name, email (required; Formspree uses it as reply-to), message. Contact page also links the discovery call booking page
- **Instagram** — @francisbondmedia linked in footer across all pages
- **Gallery layout** — Project pages build justified rows from each image's real aspect ratio, balancing portrait and landscape images so neither orientation clusters at the end of the page
- **Lightbox** — Tap/click any gallery image to view fullscreen; navigate between images with arrows or swipe; close via button, backdrop tap, or Escape key
- **Responsive** — Mobile hamburger nav with close-on-outside-click

## Tech Stack

- Static HTML/CSS/JS (no framework, no build step)
- [Sharp](https://sharp.pixelplumbing.com/) for image optimization
- GitHub Pages hosting with custom domain via Cloudflare DNS
- Formspree for contact form submissions
- [Cloudflare R2](https://www.cloudflare.com/developer-platform/r2/) for video hosting (no egress fees); see `VIDEO_WORKFLOW.md` for upload process

## Local Development

1. Clone the repo:
   ```
   git clone https://github.com/francis-bond/francis-bond-media.git
   cd francis-bond-media
   ```

2. Open `index.html` in your browser, or serve it locally:
   ```
   npx serve .
   ```

### Image Optimization (optional)

If you need to re-optimize images from source files in `Website Formated Hotel content/`:

```
npm install
npm run optimize
```

This generates full-size (2400px) and thumbnail (1200px) versions into `assets/images/`.

## Journey Page (journey.html)

A follow-along page for the Western Loop road trip (April to July 2027). It is not linked from the nav yet.

- **Map:** lower-48 outline from `assets/journey/us-states-10m.json` (us-atlas, ISC license), drawn with d3-geo and topojson-client from jsDelivr. The route line runs only through published stops.
- **Stops:** cards, newest first. Each opens a panel with dates, a note, a justified photo gallery with its own lightbox (all screen sizes), a link to the full-resolution album, and Instagram, TikTok and YouTube embeds. Each stop has a shareable `#slug` link.
- **Data:** `journey/stops.json`, written only by the publish script. It starts empty, which shows a "we set off in April" message.

### Privacy: posts run a week behind

The public site never holds where we are now or where we're going. `scripts/publish-journey.js` publishes a stop only once its end date is at least 7 days in the past (`delayDays` in the source file), and it refuses to write anything newer. Photos are re-encoded without EXIF, so camera GPS and capture times are stripped. Coordinates are rounded to about 1 km. Post to social media on the same delay.

### Publishing an update

1. Put the private source in `Journey content/` (gitignored, never pushed):
   - `Journey content/stops.json`: every stop, including future ones
   - `Journey content/<slug>/`: that stop's photos, any size
2. Run `npm run journey` (add `-- --today 2027-05-01` to test a date).
3. Check `journey/stops.json` and `assets/images/journey/`, then commit and push.

Source format:

```json
{
  "delayDays": 7,
  "stops": [
    {
      "slug": "big-bend",
      "name": "Big Bend",
      "region": "Texas",
      "start": "2027-04-04",
      "end": "2027-04-09",
      "lat": 29.33,
      "lon": -103.4,
      "note": "A short line about the stop.",
      "album": "https://link-to-full-resolution-album",
      "cover": "4R5A1234.jpg",
      "photos": { "4R5A1234.jpg": "Descriptive alt text for this frame" },
      "posts": [
        { "type": "instagram", "url": "https://www.instagram.com/p/..." },
        { "type": "tiktok", "url": "https://www.tiktok.com/@francisbondmedia/video/..." },
        { "type": "youtube", "url": "https://youtu.be/..." }
      ]
    }
  ]
}
```

Photos publish as `assets/images/journey/<slug>/NN-full.jpg` (2400px) and `NN-thumb.jpg` (1200px), numbered in filename order, with a `manifest.json` like the project galleries.

## Booking & Sharing

- **Booking link:** Google Calendar appointment page (`https://calendar.app.google/JHwbpExEV4CYzfRPA`, 20-min discovery calls) linked from the homepage CTA ("Book a Call"), the contact page, and a CTA section at the bottom of every project page. If the link changes, search the repo for `calendar.app.google` and replace.
- **Link previews:** every page has Open Graph + Twitter card tags. Project pages use their hero image thumb (`<slug>/<hero>-thumb.jpg`, 1200x800); homepage, portfolio, and contact use `willow-house/04-thumb.jpg`. When adding a project page, copy the meta block from an existing one and point it at the new hero.
