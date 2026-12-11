---
paths:
  - "backend/src/website/**"
  - "frontend/src/lib/site-content*.ts"
  - "frontend/src/lib/team/website-content.ts"
  - "frontend/src/components/team/website-content.tsx"
  - "frontend/src/app/team/*/website-content/**"
  - "frontend/src/components/site/**"
---

## Website content (backend and website)
- **Who:** `website.manage`: super admins and admins (the Website content screen, `/team/website-content`).
- **Testimonials:** the `testimonials` table. Home shows the 3 newest with `showOnHome`; Case Studies the newest with `showOnCaseStudy`. Each section is hidden while it has none. Add, change and remove each get an audit entry (`testimonial.*`).
- **Partners:** the `partners` table, the logo kept in the row (PNG, JPEG or WebP, at most 1 MB, checked by name, type and first bytes; never SVG). Routes: `POST /team/website/partners` (multipart with `logo`), `/partners/:id` (logo only when it changes), `/partners/:id/move` (`up`/`down`), `/partners/:id/remove`; the public `GET /website/partners/:id/logo?v=…` (cached a year; `v` changes on every save). `GET /website` gives the shown ones by `position`. Each change gets an audit entry (`partner.*`). The website: `components/site/partners.tsx` (Home's `PartnersStrip`, About Us's `PartnersCards`), motion in `globals.css` ("Our partners"); the logos load from the backend, so the website's `img-src` allows `NEXT_PUBLIC_API_URL`. The first two came with the migration `partners`.
- **Live-project link:** the `website` setting (default `https://dev.flyconnect.co.uk`, `defaultWebsite` in `settings/defaults.ts`), saved with `SettingsService.saveWebsite()` and a `settings.changed` audit entry. Only full `https://`/`http://` addresses.
- **The website reads** `GET /website` (public) through `getSiteContent()`: `'use cache'` with the tag `site-content` and `cacheLife('minutes')`, so pages stay pre-built and refresh at least every minute. After a save the screen calls `refreshWebsite()` (`updateTag`), so the change shows at once. If the backend can't be reached (for example the GitHub build), pages use the default link, no testimonials and no partners.
