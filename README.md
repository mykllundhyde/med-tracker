# Meds tracker (Ward Medication Manager)

A mobile-first, personal-use ward medication schedule and administration tracker. It is a static site (plain HTML, CSS and JavaScript, no build step) that works offline as an installable PWA.

**Current version:** 2.4.1 

## Features

### Sessions
- A **session chooser** appears after the loading screen. Pick a saved ward session, create a new one, or **Skip & continue in an untitled session**.
- Switch sessions at any time from the bottom bar (mobile) or the **Sessions** button (desktop). Each session keeps its own beds, doses and schedule.

### Adding meds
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


## Data and privacy limitations

Data is stored in the browser's `localStorage` on the current device. It is not synced between devices and there is no account authentication or server-side backup. Export JSON backups regularly. Do not store patient names, hospital numbers, dates of birth or other identifiable health information.

## Safety

This is not an official medication chart, prescribing system or clinical decision-support tool. The volume calculation is arithmetic only. Verify the prescribed dose, actual product concentration, reconstitution, dilution, route, infusion instructions and local policy independently before administration. The app does not determine whether a dose is clinically appropriate.

## New features

### Version 2.4.1

- Built-in NHA library: Caffeine citrate is now 20 mg/mL, and the four Artesunate products are removed. Devices that already hold the built-in library are updated automatically on load. Existing orders keep their drug name, and custom uploaded libraries are left alone.

### Version 2.4.0

- **Tools:** the dose calculator and drug library are no longer on Home or in the tabs. Open them from the wrench button (renamed from Settings), which also holds backup, restore and the walkthrough replay.
- **Central Add button:** opens a chooser listing your beds (tap one to add meds to it) plus a New bed button that opens the same form as the one on the Beds tab.
- **Congratulations:** a "Congratulations!" card fades in with the confetti and fades out with it.

### Version 2.3.0

- **Soft motion:** every transition uses one curve, cubic-bezier(0.16, 1, 0.3, 1). Headings, the tools row, stat tiles and panels fade in and rise 15px the first time they scroll into view (an IntersectionObserver adds the class, nothing is wrapped or moved in the layout).
- **Hover lift** (up 2px with a softer, wider shadow) on bed cards, tool buttons, stat tiles and library rows. Mouse and trackpad only, so touch screens never get stuck states.
- A ticked Given control fills green softly. Everything respects reduced-motion: no reveal, no lift, no transitions.

### Version 2.2.0

- **Scroll fix:** on phones the page now scrolls inside its own container, so the bottom bar stays fixed (including when the browser toolbar shows or hides).
- **First-time walkthrough:** a nine-step tour (session, beds, add meds, give, document, tools, alerts) that starts on first launch and can be replayed from Settings.
- **Dose calculator:** standalone, opened from Home, the desktop tabs or Settings. Three modes: volume from dose and concentration, weight-based dose, and infusion rate with drops per minute. It shows its working, warns on unusual results, and never writes to your records.
- **Drug library:** Drug library and Dose calculator buttons on Home. The library has search, and tapping any drug opens it for editing.
- **Pixel confetti** and a toast when every dose in the session has been given.

### Version 2.1.0

- **Login removed.** The app opens straight to session selection. Saved login details from earlier versions are cleared on first load.
- **Drug library bar removed** from the header and tabs. The library (used by drug-name autocomplete) is still there: open it from ⚙ Settings & backup.
- **Design pass:** due meds lead with the dose time, meds sit in grouped lists under each bed, section labels and arrows are gone, tab changes have no animation, and long bed or drug names no longer break the layout.

### Version 2.0.0

- **Beds tab:** a card per bed showing its meds, overdue/pending/given counts and the next due dose, most urgent bed first. Tap a bed to see its meds, mark doses Given with one tap, add meds straight to that bed, rename it or delete it (when empty).
- **Meds arranged by bed:** Home (due now), All meds, Signed and Edit meds all group under bed headers.
- **New navigation:** bottom tabs on phones (Home, Beds, Add, Meds, Signed), a tab row on desktop, session chip and drug library button in the header. The hamburger menu is gone.
- **Native-feeling mobile shell:** safe-area aware, no sticky hover, 16px inputs, press feedback, dialogs as bottom sheets.

### Version 1.10.0
- **☰ hamburger menu** at the top left of the header, listing Home, All Meds, Signed, Meds and Druglist. It replaces the old tab row, shows the pending count beside Signed, and a red dot on the button means meds are waiting under Signed. The phone bottom bar is still there.
- **Untitled session is reused:** choosing **Skip & continue in untitled session** now opens the untitled session you already have instead of creating another one.
- **Clearer Overview wording:** the Due in the next 2 hours banner now reads "Tick Given when administered, then mark it documented under Signed."

### Version 1.9.0
- **Alerts and alarms for due meds:** a bell button in the header turns on reminders before each med is due and a repeating alarm at the due time, with Given, Snooze 5 min and Dismiss actions, sound, vibration, background system notifications and a test alarm (see Alerts and alarms below).
