# Sand & Stone Real Estate — Website

Static, responsive website for Sand & Stone Real Estate (Belize), built from the design mockup. No build step and no dependencies: plain HTML, CSS and JavaScript, served by GitHub Pages.

Each page has one breakpoint at 900px: the desktop layout above it and the phone layout below.

## Pages

| Page | File |
|---|---|
| Home | `index.html` |
| About Sand & Stone | `about.html` |
| About Belize | `about-belize.html` |
| Getting Here | `getting-to-belize.html` |
| Duna (teal theme) | `duna.html` |
| At Duna | `at-duna.html` |
| Gallery | `gallery.html` |
| Journal | `journal.html` |
| Journal article (template) | `journal-post.html` |
| Jade Estates | `jade-estates.html` |
| Property listing | `listing.html` |
| VIP Stay | `vip-stay.html` |
| FAQ | `faq.html` |
| Career Opportunities | `careers.html` |
| Contact | `contact.html` |

## Structure

- `css/tokens.css`: brand colours, type and base components (from the design spec).
- `css/site.css`: header, mobile menu, footer, forms and components shared by several pages.
- `css/property.css`: availability map, gallery carousel, Live/Invest panels and amenities rows (Duna and Jade).
- `css/home.css`, `css/pages/*.css`: styles for one page each.
- `js/main.js`: every interaction (header on scroll, sticky Inquire, mobile menu, sliders, carousels, team carousel, map hotspots, FAQ accordion, lightbox, forms).
- `images/`: site imagery, named by what each image shows.

## Shared header, menu, contact form and footer

The header, mobile menu, contact form and footer are shared. Edit them once in `_partials/`, then copy them into all pages:

```
node tools/sync-partials.mjs
```

Each page marks where they go with `<!-- partial:header -->` … `<!-- /partial:header -->` comments. The Inquire button's target comes from the page's `<body data-inquire="…">`.

The **Contact Us form** (`_partials/contact-form.html`, `id="contact"`) sits above the footer on Home, Gallery, Journal, About, About Belize, Getting Here, Duna, At Duna, Jade Estates, Listing and VIP Stay. FAQ, Careers and Contact keep their own forms. Each page sets the preselected property and button style in its marker, for example `<!-- partial:contact-form property="Duna" button="btn btn-t" -->`.

## Differences from the mockup (by request)

- **Real Estate menu:** Beach and Jungle are nested dropdowns (Real Estate → Beach → DUNA, Real Estate → Jungle → Jade Estates) rather than the plain labels shown in the mockup. Desktop opens them as flyouts on hover or keyboard focus (`.nav-fly`); the phone menu shows them as nested +/− rows (`.m-sacc`). The desktop rows carry the mockup's light "+" (Sync 13). Both live in `_partials/`.
- **Gallery menu item:** Gallery is its own top-level item (after Lifestyle) in the desktop menu and the phone menu, rather than sitting under the Lifestyle dropdown as in the mockup. The desktop menu gap shrinks from 36px to 20px on narrower screens so all six items fit above 900px.
- **Header on scroll:** after the first 80px the header fades out and the filled Inquire button stays in the corner (as in the mockup). Scrolling **up** brings the header back as a fixed white bar with dark links, the normal (dark) logo and the Inquire button in its filled scrolled colours. The bar hides again on scroll down or after 1 second without scrolling (it stays open while the mouse or keyboard focus is in it), and the page returns to the default transparent header at the very top. Logic in `js/main.js`, styles at the `.nav-solid` / `.nav-shown` block in `css/site.css`.
- **New Developments (Home):** the section fills exactly one screen height, also on phone.

## Before publishing changes

Run these two commands from the site folder, then commit:

```
node tools/sync-partials.mjs   # copy the shared header, menu and footer into every page
node tools/stamp-assets.mjs    # version-stamp CSS/JS links so browsers load the new files
```

The stamp is a fingerprint of each file, so visitors never see a page with an old, cached stylesheet.

## Updating content

- **Duna villa availability / Jade lot availability:** edit the JSON block under the map in `duna.html` or `jade-estates.html`. Each unit is `[name, x, y, status]` with status `sold`, `available` or `contract`, plus optional `{ "price", "kind", "specs", "href" }`. The data is sample data from the mockup.
- **Jade site plan:** when the image is ready, set it as the `.jade-map` background and add `"image": { "w": …, "h": … }` to the JSON to place lots by pixel position.
- **Team portraits (About):** add `style="background-image:url('images/…')"` to each team card's `.img`.
- **Gallery photos:** each photo is a `<figure class="gx-i" data-cat="…">` in `gallery.html`; `data-cat` is `design` (Architecture & Design), `beach` (The Coast) or `life` (Lifestyle). Add, remove or reorder figures there; the staggered layout pattern and the filters adjust on their own. The caption "The coast at Hopkins" on the first photo (an aerial of rainforest lodges) still needs confirming.
- **Journal posts:** each post is an `<a class="jr-card">` in `journal.html` (image, meta line, title). The page shows the first 15 and "Load More" reveals 9 more per click (`data-first` / `data-step` on the grid). Every card links to the sample article `journal-post.html`. The meta lines ("D/M/Y · Author/Media Coverage Type") are placeholders, and each card should link to its own post once there are real articles; in WordPress this becomes the posts archive.
- **Journal article:** `journal-post.html` is the single-post template (dark header, no contact form). Copy it for each new article: date, title, byline, hero image and caption, body paragraphs and photos (`.ar-img`, `.ar-pair` for side by side, `.ar-stack` for stacked), and two Continue Reading cards. In WordPress it becomes the single-post template.
- **Listing photos:** the lightbox photo list is the JSON block at the bottom of `listing.html`.
- Placeholders such as `[Price]`, `[Full Name]`, `[Partner Logo]` and grey image blocks still need real content.

## Forms

All forms (the shared Contact Us form, contact page, FAQ question, careers, VIP stay, listing inquiry and the footer newsletter) show their thank-you label but don't send anywhere yet. To start receiving submissions, paste a form-service or CRM endpoint into `FORM_ENDPOINT` at the top of `js/main.js` (or set `data-endpoint="…"` on a single form). Submissions are sent as `FormData` with a `form` field naming which form it was.
