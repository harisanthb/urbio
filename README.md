# URBIO Studio

A zero-coding Progressive Web App (PWA) for building, previewing, and exporting responsive 3D glassmorphic link-in-bio folders ready to host under `https://ibafilms.com/urbio/<custom_name>/`.

## What's Inside

- **`/` (Root)** — **URBIO Studio PWA**:
  - Guided 7-step no-code editor (Identity & custom slug, Backdrop blur/opacity & theme, Interactive Links, Headline Stats & Craft Explorer, Brand Content YouTube hover videos, Milestones & vCard Contact, Review & Export).
  - Real-time Desktop & Mobile live preview switcher.
  - Client-side portrait & backdrop JPEG optimization via `<canvas>`.
  - Offline-ready PWA (`manifest.webmanifest` + `sw.js`) with relative (`./`) paths so it works in any subfolder (`/urbio/`).
  - Instant **`<custom_name>.zip`** folder export, standalone `index.html` export, and `.urbio.json` draft backup/restore.
- **`./harisanth/`** — Live example profile (`ibafilms.com/urbio/harisanth/`).

## Hosting on `ibafilms.com/urbio/`

1. Upload the contents of this repository to your domain folder `public_html/urbio/` (so `https://ibafilms.com/urbio/` opens **URBIO Studio**, and `https://ibafilms.com/urbio/harisanth/` opens the example page).
2. Anyone can open `https://ibafilms.com/urbio/`, fill in their details, review the Desktop and Mobile preview, and click **Download Folder ZIP** (`<custom_name>.zip`).
3. Extract `<custom_name>.zip` and upload its contents into `public_html/urbio/<custom_name>/` (or push the `<custom_name>/` folder to this repo).
4. The new page will immediately be live at `https://ibafilms.com/urbio/<custom_name>/`.
