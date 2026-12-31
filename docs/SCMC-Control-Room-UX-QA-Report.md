# Smile Care Control Room — Team Experience & UX/QA Report

**Date:** 31 December 2026  
**Target:** `https://control.smilecare.ae` (commit `89ac25b` on `main`)  
**Role Perspective:** Non-technical SCMC team member (`Editor` / `Marketing` / `Owner` workflows)  
**Reference Manual:** [`docs/SCMC-Control-Room-User-Manual.html`](SCMC-Control-Room-User-Manual.html)  
**Scope & Safety:** Read-only UX, accessibility, responsive CSS, RBAC, and white-label audit. Zero application source code modified. Zero production records created, altered, or deleted. Zero credentials, tokens, or gate codes recorded.

---

## Testing Methodology & Scope Disclosure

To stay strictly within safety boundaries (no production data mutation, no auth bypass, no source changes):
- **Live HTTPS Verification (Unauthenticated):** Tested `https://control.smilecare.ae` directly in headless Chromium (`390×844` mobile & `curl` headers), verifying the exact first-visit screen, status code, viewport meta, and absence of leaks.
- **Component & Server Action Audit:** Walked every Control Room route, modal, form handler, permission check, and responsive CSS rule line-by-line against all 8 simulated team tasks and the User Manual.
- **Rendered DOM/CSS Inspection:** Verified desktop (`1440px`) and mobile (`390px`) layouts built from the real `control-room.module.css` and `login.module.css` stylesheets via headless Chrome. *(Note: Live authenticated roundtrips — such as submitting a wrong password, creating/deleting a `[QA-TEST]` item in Sanity, and measuring live `Editor` vs `Marketing` server responses — should be run once in a staging/preview environment with a dedicated test account before final sign-off.)*

---

## 1. Executive Score

| Dimension | Score | Summary |
| :--- | :---: | :--- |
| **Ease of Use** | **7.8 / 10** | Calm, refined UI with clear navigation, centered modals, inline delete confirmation, and pending button states (`Saving...` / `Deleting...`). Docked for missing `#new` auto-open, no inline required-field validation, and the stealth 404 gate confusing first-time staff. |
| **Mobile Usability (`390px`)** | **6.4 / 10** | Sidebar collapses cleanly and modals fit the viewport, **but** `.bookingUpdate` uses `flex-direction: row` on `<=760px` (cramping the status dropdown, notes textarea, and `Update` button), tap targets drop to `35px–36px`, and `.liveLink` clips to `38px` between `420px–760px`. |
| **Clarity of Arabic / English** | **8.0 / 10** | Great RTL support (`dir="rtl"`), clean `EN`/`AR` badges, and mounted SEO tabs that never lose edits on switch. Docked for missing Arabic article excerpt (`excerptAr`), mixed side-by-side layout on core Catalog fields, and developer jargon/env-var names left in SEO & Sitemap cards. |
| **Overall Readiness** | **7.4 / 10** | Ready for controlled internal handoff to a trained team **once the Top 5 Quick Wins** (especially env-var hiding, `#new` modal fix, required validation, and Marketing permission on Sitemap) are addressed. |

---

## 2. Task-by-Task Walkthrough

### Task 1 — Login & First Impression
- **What worked smoothly:**
  - The login card (`ControlRoomLoginForm.tsx`) is calm, clean, has a working show/hide password eye toggle, dark/light theme toggle, and clear `Sign in securely` button with pending state (`Signing in…`).
  - The `Overview` dashboard greets staff warmly with live counts (`Total Doctors`, `Medical Services`, `Articles & Offers`, `Patient Bookings`), a reassuring green `Synced with CMS` badge, and quick action cards.
- **Friction / confusion:**
  - **First-time visit shock (Live verified):** Opening `https://control.smilecare.ae` without a gate cookie renders a stealth **`404 — Page not found`** screen with a tiny, low-contrast **`Developer Access`** `<details>` trigger under `Return home`. A non-technical staff member will assume the site is broken unless briefed explicitly.
  - **Dead `#new` shortcut (Extra click):** On `Overview`, clicking `New Doctor`, `New Service`, or `New Article` navigates to `/control-room/doctors#new` (etc.), **but `CatalogWorkspace` never checks `window.location.hash`**. Staff land on the list page and must click `+ New Doctor` a second time.
  - **Wrong-password copy:** Generic `Invalid username or password.` is clear and safe (no account enumeration), though there is no `"Forgot password? Contact your clinic Owner"` hint for staff.

### Task 2 — Mobile (`390px`) & Desktop (`1440px`) Check
- **Desktop (`1440px`):** Spacious, sharp typography, sleek thin emerald scrollbars, crisp glassmorphic cards, zero horizontal clipping across all modules.
- **Mobile (`390px`) — real CSS findings:**
  - `.sidebar` hides cleanly at `<=760px` and the hamburger drawer (`mobileMenu`) opens an animated slide-in menu.
  - **Broken row stacking on Patient Bookings (`control-room.module.css:415`):** On `<=760px`, `.bookingUpdate` switches to `flex-direction: row` while containing `<select style="min-width:130px">`, `<textarea style="width:100%">`, and `<button>Update</button>` — crowding all three horizontally and risking overflow or unreadable status labels.
  - **Undersized tap targets:** `.bookingUpdate select` (`36px`), `.bookingUpdate textarea` (`35px`), `.bookingUpdate button` (`35px`), `.closeNav` (`38px`), and `.mobileMenu` (`40px`) sit below the recommended `44px × 44px` mobile tap target.
  - **Awkward button truncation (`421px–760px`):** `.liveLink` (`View Live Site ↗`) is forced to `max-width: 38px; overflow: hidden;`, slicing the text awkwardly on large phones/small tablets (whereas `<=420px` cleanly hides it).
  - **Wide tables:** `.seoTable` (`SeoOverviewClient.tsx`) and `.auditTable` (`audit-log/page.tsx`) require horizontal scrolling on phones; usable, though there is no subtle `"Swipe to view more →"` cue.

### Task 3 — Update Stats ("Smile Care in Numbers")
- **What worked smoothly:**
  - `Pages Manager → Home Page → 02 · Clinic Numbers (Stats)` clearly explains where the band appears on the live page, offers a direct `View on live page ↗` link, and cleanly separates `Value / Number / Extra Info` (`53000`) from `Suffix (optional)` (`+`).
  - `About Page` links straight back to `homePage&section=statsItems`, and `ClinicNumbers.tsx` now reads `homePage.statsItems` for **both** Home and About automatically.
  - Save/delete feedback (`Saving...` / inline `Confirm delete`) and auto-close work cleanly.
- **Friction / confusion:**
  - **Empty-state trap for first-time edits:** Because the live CMS currently has **0** custom `homePage.statsItems` documents, staff opening this step see **`No custom items yet`** rather than 4 editable cards. Clicking `+ Add item` creates **only 1** row (`statsItems[0]` = `Smiles Delivered`), which leaves items `#2–#4` on built-in defaults (`Editable · 1 item` vs `4` visible counters on the live site!). That feels fragile and unintuitive to non-technical staff.
  - **Numeric placeholder vs live formatting:** Typing `53,000+` into `Value` is now safely parsed by `parseCmsStatValue()`, which is great — though staff still won't know whether to enter `53000` or `53,000` without a brief example beside the field.

### Task 4 — Bilingual Content Editing (EN/AR)
- **What worked smoothly:**
  - `EN` and `AR` SEO tabs in `CatalogWorkspace` and `PageSectionsManager` stay mounted (`hidden={...}`), so switching languages **never loses typed edits**.
  - Arabic inputs consistently apply `dir="rtl"`, and the open-ended keyword guidance (accepting Latin `,` and Arabic `،`) is clear and welcoming.
- **Friction / confusion:**
  - **No image preview before or after upload:** In `CatalogWorkspace`, `PageSectionsManager`, and `SingletonField`, the file picker only shows `"Current image remains in place unless a replacement is selected"` — **there is zero thumbnail preview** of either the existing photo or the newly picked file before clicking `Save changes`.
  - **No client-side `required` validation (silent blank records!):** `CatalogWorkspace` modal inputs lack `required` attributes, and `actions.ts:441` falls back to `'New Doctor'` / `'New Service'` / `'New Article'` if left blank! A stray double-click or blank submit creates junk records instead of warning the user inline.
  - **Missing Arabic excerpt on Articles (`ControlRoomModules.tsx:222`):** `kind === 'post'` includes `excerptEn`, `categories`, and `categoriesAr`, **but completely omits `excerptAr`**, leaving Arabic blog summaries uneditable in the Control Room.
  - **Timestamp pollution in new slugs (`actions.ts:443`):** Newly created Doctors, Services, and Articles get `-<13-digit-timestamp>` appended to their URL slug (e.g. `/services/teeth-whitening-1798560123456`), which is unfriendly for SEO and sharing.
  - **Inconsistent EN/AR layout inside modals:** Core fields (`titleEn`/`titleAr`, `descriptionEn`/`descriptionAr`) sit side-by-side in a 2-column grid, while only the SEO box below uses `EN`/`AR` tabs — making tall Service modals require extra scrolling.

### Task 5 — Bookings CRM & Filters
- **What worked smoothly:**
  - Status pills (`All`, `New`, `Contacted`, `Confirmed`, `Completed`, `Cancelled`) show live counts.
  - Search bar + `All` / `EN` / `AR` toggle + colored `EN`/`AR` badges make triaging Arabic vs English patient inquiries effortless.
  - `getControlRoomBookings()` bypasses CDN cache (`useCdn: false`, `cache: 'no-store'`), so updates reflect immediately.
- **Friction / confusion:**
  - **No visual save confirmation:** After clicking `Update` on a booking card, there is no inline toast/checkmark confirmation (unlike Settings/Pages which show `Settings were saved`).
  - **Mobile row layout cramping:** As noted in Task 2, `.bookingUpdate` becomes cramped at `<=760px`.
  - **Read-only fallback message leaks dev jargon:** `bookings/page.tsx:15` says `"Configure the server write token and Control Room access key..."` instead of neutral staff messaging.

### Task 6 — SEO & Sitemap
- **What worked smoothly:**
  - `Top Services & Bilingual SEO Keywords` (`SeoOverviewClient.tsx`) offers a super helpful `Both EN/AR | EN | AR` toggle and `4/4` completion pills per language.
  - `Sitemap & Search Console` (`SitemapConsoleClient.tsx`) displays clean totals, a one-click `Copy URL` button, `Open live sitemap ↗`, `Refresh / Revalidate Sitemap`, and a clear 2-step Google Search Console guide.
- **Friction / confusion:**
  - **Raw developer/env-var jargon exposed to Marketing staff (High Priority):**
    - `SeoOverviewClient.tsx:166-168`: Shows `service_view`, `service_click`, `booking_cta_click`, `service_slug`, `locale`, `page_path`, `GA4_PROPERTY_ID`, and `GSC_SITE_URL` directly to non-technical staff!
    - `SitemapConsoleClient.tsx:174-177`: Shows `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION not set` and `GSC_SITE_URL not set (optional API sync)`!
  - **Technical priority/change-frequency numbers:** The Sitemap table shows `Priority` (`0.8`, `1.0`) without explaining what it means (or hiding it for non-technical users).
  - **`itemsSignature` omits SEO fields (`ControlRoomModules.tsx:180`):** Editing *only* SEO keywords relies on the `?saved=1` query watcher to close the modal; adding SEO fields to `itemsSignature` makes state syncing safer.

### Task 7 — Permissions Check (`Editor` / `Marketing` vs `Owner`)
- **What worked smoothly:**
  - Sidebar navigation dynamically filters links by role and module permissions (`control-room-permissions.ts`).
  - `Users` tab and `Activity Log` are strictly `Owner`-only (`notFound()` for non-owners).
  - Deactivating a user preserves audit history and prevents owners from deactivating themselves.
- **Friction / unexpected behavior:**
  - **`Marketing` role locked out of `Sitemap & Search Console`!** `sitemap/page.tsx:14` checks `requireControlRoomPermission('pages')`, whereas the default `Marketing` role only has `['articles', 'settings_marketing']`. Even though Sitemap is a core SEO/Marketing screen, a Marketing Coordinator gets blocked unless an Owner manually grants `Pages Manager` access.
  - **`Overview` SEO widget link mismatch:** `Overview` shows `SeoOverviewWidget` whenever the user has `services` **or** `pages` — so an `Editor` with `services` only sees the `Sitemap & Search Console` link inside `SeoOverviewClient.tsx:172` and hits a **404/Access Denied** if they don't also have `pages`!
  - **Inconsistent `Create` vs `Edit` notice for Marketing on Services:** `Marketing` users typically write SEO keywords for Services, yet default `Marketing` permissions exclude `services`. Worth confirming with Taima whether `Marketing` should have `services` + `pages` or if a dedicated `seo` permission is needed.

### Task 8 — White-Label Check
- **Zero visible mentions of `"Sanity"` remain** anywhere in the UI (`app/(control-room)/**` including `ControlRoomFrame.tsx`, `actions.ts`, and `control-room.ts` — confirmed via repo-wide grep and live gate check!).
- **Remaining non-Sanity developer jargon to clean up:**
  1. `SeoOverviewClient.tsx:166-168` — `service_view`, `service_click`, `booking_cta_click`, `service_slug`, `GA4_PROPERTY_ID`, `GSC_SITE_URL`
  2. `SitemapConsoleClient.tsx:174-177` & `sitemap/page.tsx:34-35` — `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, `GOOGLE_SITE_VERIFICATION`, `GSC_SITE_URL`
  3. `ControlRoomModules.tsx:542` — `"Passwords are protected with scrypt before they are stored."` (just say `"encrypted securely"`)
  4. `ControlRoomModules.tsx:477, 524, 551, 570` — `"access key"` / `"CMS write token"`
  5. `bookings/page.tsx:15` — `"server write token and Control Room access key"`
  6. `audit-log/page.tsx:46` — `"append-only"` (clearer as `"permanent and cannot be edited or deleted"`)
  7. `ControlRoomFrame.tsx:111` — `"bootstrap password"` (clearer as `"temporary password"`)

---

## 3. Friction Points & Bugs Summary

| Severity | Issue | Location | Impact on Staff |
| :--- | :--- | :--- | :--- |
| **Critical** | **Blank form submissions silently create placeholder records** (`"New Doctor"` / `"New Service"` / `"New Article"`) instead of validating required name/title fields. | `ControlRoomModules.tsx:301` & `actions.ts:441` | Causes accidental junk entries on the live website. |
| **Critical** | **Raw environment variable names & tracking event code displayed in UI** (`GA4_PROPERTY_ID`, `GSC_SITE_URL`, `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, `service_view`, etc.). | `SeoOverviewClient.tsx:166-168`, `SitemapConsoleClient.tsx:174-177` | Confuses Marketing team & exposes internal config names. |
| **Critical** | **Broken `Sitemap & Search Console` permission mismatch:** `Overview` shows the link to users with `services` only (and Marketing naturally expects access), but `sitemap/page.tsx` strictly requires `pages`. | `sitemap/page.tsx:14`, `page.tsx:15`, `SeoOverviewClient.tsx:172` | Dead-end 404/Access Denied for non-`pages` roles. |
| **Medium** | **Overview `#new` Quick Actions don't open the Create modal** (`/control-room/doctors#new`, etc.). | `ControlRoomModules.tsx:28-36` & `CatalogWorkspace` | Extra confusing click on the most common daily task. |
| **Medium** | **No image preview** (current thumbnail or selected file preview) inside any editor modal. | `ControlRoomModules.tsx:344`, `PageSectionsManager.tsx:680` | Staff can't visually verify which photo is live or chosen before saving. |
| **Medium** | **Mobile `.bookingUpdate` row layout cramped at `<=760px`** (`flex-direction: row` with `min-width: 130px` select + `width: 100%` textarea + button), plus `35px–36px` tap targets. | `control-room.module.css:309-313, 415` | Hard to update appointment statuses on a phone. |
| **Medium** | **`homePage.statsItems` starts empty (`0` items)** — adding just 1 stat leaves the other 3 on built-in defaults, making the UI look out of sync with the live site. | `PageSectionsManager.tsx:522` & live CMS | High risk of confusion when updating `53,000+` or `20`. |
| **Medium** | **Missing Arabic excerpt field (`excerptAr`) on Articles & Offers.** | `ControlRoomModules.tsx:222` | Arabic blog cards cannot have custom excerpts edited in Control Room. |
| **Medium** | **New slugs append 13-digit Unix timestamps** (`slugify(\`${titleValue}-${Date.now()}\`)`). | `actions.ts:443` | Ugly, non-SEO-friendly URLs for newly created items. |
| **Nice-to-have** | **No `"Updated"` confirmation toast** after updating a booking card status/note. | `ControlRoomModules.tsx:427` | Staff may click `Update` twice unsure if it saved. |
| **Nice-to-have** | **`.liveLink` clips at `max-width: 38px`** between `421px–760px`. | `control-room.module.css:461` | Awkward truncated header button on large phones. |
| **Nice-to-have** | **Inconsistent CTA labels** (`Create Doctor`, `Add item`, `Save changes`, `Save & Publish`) and developer crypto terms (`scrypt`, `append-only`, `bootstrap password`). | `ControlRoomModules.tsx`, `audit-log/page.tsx`, `ControlRoomFrame.tsx` | Mild polish/tone inconsistency for non-technical users. |
| **Nice-to-have** | **`itemsSignature` doesn't track SEO fields**, and tables lack a mobile `"Swipe horizontally →"` hint. | `ControlRoomModules.tsx:180`, `SeoOverviewClient.tsx`, `audit-log/page.tsx` | Minor polish opportunity. |

---

## 4. Gaps Between the User Manual & Live UI

Update [`docs/SCMC-Control-Room-User-Manual.html`](SCMC-Control-Room-User-Manual.html) with these 6 exact clarifications before sending to the team:

1. **Stealth 404 entry gate (Section 1):** Explicitly explain that the first visit to `https://control.smilecare.ae` displays a **`404 Page not found`** screen and staff must click the small **`Developer Access`** text under `Return home` to enter the approved team access code. Without this note, staff will think the link is broken!
2. **First-time `statsItems` setup (Section 3):** Note that if `02 · Clinic Numbers (Stats)` shows **`No custom items yet`**, staff must add **all 4 items in order** (`#1 Smiles Delivered`, `#2 Doctors`, `#3 Specialists`, `#4 Years of Experience`) — not just a single row — or ask the Owner/tech team to seed all 4 once first.
3. **EN/AR editor layout distinction (Section 4):** Clarify that in `Medical Services`, `Doctors`, and `Articles`, basic fields (`Title`, `Description`, `Specialty`) appear side-by-side (`EN` + `AR`), while the **`SEO & Bilingual Keywords`** card below uses the `EN` / `AR` tab toggle.
4. **Arabic article excerpt limitation (Section 5.c):** Mention briefly that `Excerpt · English` (`excerptEn`) is currently editable in the Control Room; Arabic summaries (`excerptAr`) aren't yet exposed in the modal.
5. **Sitemap permission note (Section 6):** Note that `Sitemap & Search Console` currently requires `Pages Manager` permission — `Marketing` staff who don't see it should request it from the `Owner`.
6. **Button labels & Quick Actions (Sections 2 & 4):** Note exact button text (`Create Doctor` / `Create Service` / `Create Article` when adding, `Save changes` when editing, `Save & Publish` on Hero/Settings), and clarify that clicking `New Doctor` from `Overview` navigates to the Doctors directory where you click `+ New Doctor` to open the form.

---

## 5. Top 5 Quick Wins Before Full Team Handoff

1. **Remove internal env-var names & code jargon from UI copy** (`SeoOverviewClient.tsx`, `SitemapConsoleClient.tsx`, `ControlRoomModules.tsx`, `audit-log/page.tsx`, `bookings/page.tsx`). Replace `GA4_PROPERTY_ID` / `GSC_SITE_URL` / `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` / `scrypt` / `append-only` with plain, friendly English status pills (`"Analytics: Pending setup"`, `"Search verification: Active"`, `"Permanent read-only history"`).
2. **Add `required` validation + clean slugs + `excerptAr` in `CatalogWorkspace` / `actions.ts`.** Prevent accidental blank `"New Doctor"` / `"New Service"` records, strip `-${Date.now()}` from URL slugs (only append a suffix on collision), and expose `excerptAr` for Arabic blog posts.
3. **Fix mobile `.bookingUpdate` stacking & bump tap targets to `44px`.** Switch `.bookingUpdate` to `flex-direction: column` on `<=760px` with full-width `44px`-tall `select`, `textarea`, and `Update` button, and add an inline `"Saved ✓"` indicator on update.
4. **Seed the 4 `homePage.statsItems` rows once in CMS + wire `#new` hash auto-open.** Pre-populating `53000+`, `14`, `4`, `20` in `homePage.statsItems` lets staff edit existing cards immediately (no confusing empty state!), and reading `window.location.hash === '#new'` on mount makes `Overview` quick actions open the modal in 1 click.
5. **Align `Sitemap & Search Console` permission + add image previews inside modals.** Allow access if the user has `pages`, `services`, **or** `settings_marketing` (so Marketing staff never hit a dead end), and show a small thumbnail preview of the current image + selected upload inside `CatalogWorkspace` and `PageSectionsManager`.

---

*Prepared via read-only UX/QA simulation on `89ac25b`. Zero source files or production data were modified.*
