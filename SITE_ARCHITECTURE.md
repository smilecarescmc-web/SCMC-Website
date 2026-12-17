# Smile Care Website Architecture

## Current route structure

The repository builds a shared page tree and serves English and Arabic variants under `/en` and `/ar`. Locale selection is resolved through middleware and the public locale runtime, with RTL applied to Arabic. Principal route families are:

- `/en` and `/ar`
- `/en/services`, `/ar/services`, plus service details such as `/services/dental`
- `/en/doctors`, `/ar/doctors`, plus doctor profiles
- `/en/about`, `/ar/about`
- `/en/blog`, `/ar/blog`, plus article details
- `/en/contact`, `/ar/contact`
- Additional pages include FAQs, events, clinic gallery, and privacy policy.

`app/sitemap.ts` emits localized URL entries and language alternates for static pages and available Sanity services, doctors, and articles. `app/robots.ts` references the sitemap and excludes studio and API paths. Redirects in `next.config.ts` remain the authority for legacy URLs.

## Control Room ownership

The Sanity Studio is mounted at `/studio`.

- Site Settings stores clinic contact details, addresses, hours, maps, social links, navigation labels, and localized default SEO fields.
- Home Page stores localized hero fields, calls to action, statistics, section labels, offers, imagery, and SEO fields.
- About Page stores localized story, mission, vision, highlights, accreditations, gallery, and SEO fields.
- Contact Page stores localized intro, form labels, inquiry options, branch details, and SEO fields.
- Doctors, Medical Services, and Articles & Offers are Sanity collections with bilingual fields and ordering or publication controls.
- Patient Bookings is the Mini CRM collection with submission and follow-up status fields.

The existing public route tree still renders from local content modules and components. These singleton records are the editing foundation. Full public-page data binding and exact content migration remain follow-up work because it requires route/component integration and verified source copy.

## Booking workflow

The current appointment form submits the entered name, phone, service, contact preference, and locale to `/api/bookings`. The route validates and limits submissions in process memory, creates a `bookingLead` record using a server-side Sanity token, then returns a reference ID. If configured, a webhook receives the same summary asynchronously. The client places the reference ID in the WhatsApp message to `+971 7 228 2080`.

Set `SANITY_API_WRITE_TOKEN` or `SANITY_API_TOKEN` for lead persistence. Set `BOOKING_WEBHOOK_URL` only when a receiving endpoint is configured. Rate limiting is per process instance, so a distributed limiter is needed if deployment scales across independent server instances.

## Draft preview

Sanity Presentation Tool targets the production site origin. `/api/draft-mode/enable` uses `SANITY_API_READ_TOKEN` to establish signed Next.js Draft Mode, and `/api/draft-mode/disable` clears it. The visual-editing module is dynamically loaded only while Draft Mode is enabled. Public users do not render that component.

## SEO and measurement

`next.config.ts` contains the legacy 301 redirect map. The root layout emits MedicalClinic and WebSite JSON-LD. Locale metadata and canonical/hreflang generation live in the SEO helpers. Tracking is initialized in the root layout with GTM, GA4, Google Ads, Meta Pixel, and a route-aware GA page-view component. Any future changes should preserve these integrations and test locale changes for duplicate page views.

## Operational notes

The app depends on the existing Sanity project and its configured dataset. No credentials are committed. Sanity free-tier user count is controlled in the Sanity project, outside this repository. Booking records contain personal contact information and require appropriate access, retention, and privacy controls before production activation.
