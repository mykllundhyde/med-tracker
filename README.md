# Meds tracker (Ward Medication Manager)

A mobile-first, personal-use ward medication schedule and administration tracker. It is a static site (plain HTML, CSS and JavaScript, no build step) that works offline as an installable PWA.

**Current version:** 1.7.0 (shown in the app footer and set by `APP_VERSION` in `app.js`).

## Features

### Sessions
- A **session chooser** appears after the loading screen. Pick a saved ward session, create a new one, or **Skip & continue in an untitled session**.
- Switch sessions at any time from the bottom bar (mobile) or the **Sessions** button (desktop). Each session keeps its own beds, doses and schedule.

### Adding a dose
- Tap **＋ Add meds** (or **New** in the bottom bar). Step 1 selects an existing bed or creates a new one; step 2 captures the medication and schedule. There is no separate Beds page.
- **Drug name autocomplete:** as you type, suggestions from the active drug library appear (name, preparation and concentration). Choose one with a tap or the arrow keys and Enter to autofill concentration, unit and route. If the typed drug is not in the library, the dropdown shows a single **Custom drug** option; pick it to keep the typed name and carry on. Custom drugs can optionally be saved to the library.
- **Volume calculation:** dose (converted to mg, or MU) ÷ concentration (mg/mL or MU/mL), shown live.
- **Scheduling:** choose a first dose date, a first dose time (tap the time box to open the AM/PM wheel picker), a frequency (12-hourly, 8-hourly, 6-hourly or custom hours) and the number of doses. A preview lists every administration before saving. Dates and times are always explicit; the app never infers them.
- The × button, **Cancel** button, backdrop tap and Esc key all close the Add meds and Add drug product forms without entering anything.

### Overview
- A header progress bar of 7 segments that fill as meds are marked Given (hover for the exact count).
- A large live 12-hour clock tile, plus tiles for Given, Pending and Documented.
- **Due in the next 2 hours** shows only pending administrations that are overdue or due within 2 hours. Overdue items are marked in red with how long they are overdue; upcoming items show a countdown.
- Tick **Given** on a row when it is administered. It then moves to Pending docs.
- Rows read **Bed / Drug · dose · volume**, with the bed name first.

### Other pages
- **All Meds (Schedule):** every administration, filterable by date, bed and status. Use **Update** to set Pending, Given, Not Given, Withheld or Cancelled, add notes and set documentation status.
- **Signed (Pending docs):** meds marked Given but not yet documented, with a **Mark documented** button and a badge count in the navigation.
- **Meds:** every medication entry for the session, with edit and delete. Open it from the Meds tab on desktop, or from the **Edit or delete meds** link at the top of All Meds on mobile.
- **Druglist (Drug library):** the default **nha-epu** list, add/edit/delete products, or upload your own JSON list.

### App behaviour
- Bottom bar (mobile): Home, All Meds, Signed, New, Druglist, Session.
- Light and dark themes follow the device setting, with a toggle at the top right. Colours follow GitHub's palette.
- Typography: Inter for body text, Geist for interface elements and Space Grotesk for headings. The loading screen keeps its Courier Prime wordmark.
- Installable PWA with a **network-first service worker**: the newest files load when online, and the last saved copy is used offline. Google Fonts are cached for offline use.
- JSON **backup and restore** from the top-right button.

## Drug library JSON format

Upload a JSON array, or an object with a `libraryName` and a `drugs` array:

```json
{
  "libraryName": "my-ward-list",
  "drugs": [
    {
      "name": "Ceftriaxone",
      "description": "1 g reconstituted to 10 mL",
      "concentration": 100,
      "concUnit": "mg/mL",
      "route": "IV",
      "notes": ""
    }
  ]
}
```

`name` and a `concentration` greater than 0 are required. Use `"concUnit": "MU/mL"` (and `"defaultUnit": "MU"`) for products dosed in million units. Uploading replaces the current library after confirmation.

## Run locally

Open `index.html` in a modern browser, or serve this folder with any static web server. For service worker and PWA support, use `localhost` or HTTPS.

## Deploy

There is no build step. Host the repository root on any static host (Cloudflare Pages, GitHub Pages, Netlify and similar): leave the build command empty and publish the root folder. This repository is deployed from GitHub, so pushing to the main branch publishes a new version.

### Publishing an update
1. Change `APP_VERSION` in `app.js` (for example `1.7.1`).
2. If you changed the list of cached files in `sw.js`, bump the `CACHE` name there as well.
3. Commit and push. Installed copies fetch the new files on the next online load, and the version number in the footer confirms which one is running.

## Data and privacy limitations

Data is stored in the browser's `localStorage` on the current device. It is not synced between devices and there is no account authentication or server-side backup. Export JSON backups regularly. Do not store patient names, hospital numbers, dates of birth or other identifiable health information.

## Safety

This is not an official medication chart, prescribing system or clinical decision-support tool. The volume calculation is arithmetic only. Verify the prescribed dose, actual product concentration, reconstitution, dilution, route, infusion instructions and local policy independently before administration. The app does not determine whether a dose is clinically appropriate.

## Next engineering milestone

Move persistence from local storage to a secured backend (for example Supabase with authentication and access controls), add audit history and server-side validation, then complete testing before any clinical deployment.
