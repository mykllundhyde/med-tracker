# Ward Medication Manager

A mobile-first, personal-use ward medication schedule and administration tracker.

## Current MVP
- Create and switch between ward sessions.
- Add, edit and remove an arbitrary number of named beds.
- Maintain a drug-product library with preparation description and concentration in mg/mL.
- Create medication orders for a bed and calculate volume as dose (converted to mg) ÷ concentration (mg/mL).
- Add each administration with an explicitly selected date and time. The app never infers dates from AM/PM or frequency.
- Track administration status and documentation independently.
- Dashboard, schedule filters, JSON backup/restore, and installable PWA shell with offline asset caching.

## Run locally
Open `index.html` in a modern browser, or serve this directory with any static web server. For service-worker/PWA support, use localhost or HTTPS.

## Deploy
This is a static app and can be hosted on GitHub Pages. Enable Pages for the repository's main branch and root folder. GitHub Pages does not provide a database or user authentication.

## Data and privacy limitations
The MVP stores data in browser `localStorage` on the current device. It is not synced between devices and does not have account authentication or server-side backups. Export JSON backups regularly. Do not store patient names, hospital numbers, dates of birth, or other identifiable health information.

## Safety
This is not an official medication chart, prescribing system, or clinical decision-support tool. The volume calculation is arithmetic only. Verify the prescribed dose, actual product concentration, reconstitution, dilution, route, infusion instructions, and local policy independently before administration. The app does not determine whether a dose is clinically appropriate.

## Next engineering milestone
Move persistence from local storage to a secured backend (e.g. Supabase with authentication and access controls), add audit history and server-side validation, then complete testing before any clinical deployment.
