# Sand & Stone Real Estate — Website

Static, responsive website for Sand & Stone Real Estate (Belize), built from the Claude Design mockup.

- `index.html`: Homepage (desktop and mobile in one responsive page; phone layout below 900px)
- `css/tokens.css`: brand tokens and base components
- `css/site.css`: shared header, mobile menu, footer and forms
- `css/home.css`: homepage sections
- `js/main.js`: header-on-scroll, sticky Inquire, mobile menu, sliders, forms
- `images/`: site imagery

## Forms
Forms show their thank-you label but don't send anywhere yet. Paste a form-service or CRM endpoint into `FORM_ENDPOINT` in `js/main.js` to start receiving submissions.

## Hosting
Served by GitHub Pages from the `main` branch root. No build step.
