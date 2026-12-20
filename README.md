<div align="center">

<img src="assets/banner.svg" alt="REDCIPHER — Bug Bounty & Red Team Operations Platform" width="100%"/>

<br/>

**A private, local-first workspace for bug bounty hunters, pentesters and red teamers.**
Organise targets, document recon, remember every investigation, track reports and measure your earnings — all offline, on your own machine.

![Version](https://img.shields.io/badge/version-0.3.1-c8102e?style=flat-square)
![Platform](https://img.shields.io/badge/platform-Windows-1d1d1f?style=flat-square)
![Electron](https://img.shields.io/badge/Electron-38-1d1d1f?style=flat-square)
![React](https://img.shields.io/badge/React-18-1d1d1f?style=flat-square)
![SQLite](https://img.shields.io/badge/SQLite-local-1d1d1f?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-c8102e?style=flat-square)

</div>

---

## Download

> **Just want to use it? You do not need Node.js or npm.**

1. Open the **[latest release](https://github.com/klenhoster/redcipher/releases/latest)**.
2. Download **`REDCIPHER-Setup-x.y.z.exe`** (installer) or **`REDCIPHER-Portable-x.y.z.exe`** (no install).
3. Run it.

**Windows SmartScreen warning:** the app is not code-signed yet, so Windows may show *"Windows protected your PC"*. Click **More info → Run anyway**. Your data stays on your computer.

---

## Table of contents

1. [Download](#download)
2. [Features](#features)
3. [Run from source (developers)](#run-from-source-developers)
4. [Build the installer](#build-the-installer)
5. [Using REDCIPHER](#using-redcipher)
6. [Keyboard shortcuts](#keyboard-shortcuts)
7. [Themes](#themes)
8. [Your data and backups](#your-data-and-backups)
9. [Troubleshooting](#troubleshooting)
10. [Development](#development)
11. [Project structure](#project-structure)
12. [Security](#security)
13. [Responsible use](#responsible-use)
14. [Status and roadmap](#status-and-roadmap)
15. [License](#license)

---

## Features

| Module | What it does |
| --- | --- |
| **Overview** | Live dashboard: targets, investigations, submissions, earnings, hours, recent activity and charts. Every number comes from your own records. |
| **Target Manager** | Programs and assets with platform, priority and status, plus separate **in-scope / out-of-scope** lists and a detail page per target. |
| **Recon Workspace** | Record subdomains, IPs, technologies, paths, DNS and certificates. Import from CSV or JSON. |
| **Hunt Notebook** | A history of everything you tested, with methodology, what you ruled out and ideas to revisit. Markdown notes, tags, templates and per-investigation Markdown/PDF export. |
| **Ideas to Revisit** | One page collecting every note you flagged to come back to. |
| **Endpoint Vault** | Document endpoints with method, parameters, auth and status. Flags duplicates and copies details in one click. |
| **Submission Tracker** | Report details, severity, CVSS, payouts and a status timeline for every submission. |
| **Earnings Analytics** | Earnings per currency (INR, USD, EUR, GBP — never silently mixed), earnings per hour, triage and resolution times, acceptance and duplicate rates. |
| **Reports** | Export investigations, recon, endpoints, submissions, earnings and productivity as **PDF, CSV, JSON or Markdown**. |
| **Settings** | 10 themes, accent colour, date format, backup, restore, full export and import, demo mode. |

REDCIPHER is a **documentation and organisation tool**. It does not scan, probe or attack anything.

---

## Run from source (developers)

### 1. Install Node.js
*(Only needed to run from source.)* Download **Node.js 22 or newer** (Node 24 works) from <https://nodejs.org>. Visual Studio and Python are **not** needed.

### 2. Run the app
1. Unzip the project, for example to `D:\redcipher`.
2. Double-click **`START-REDCIPHER.bat`**.
3. The first run downloads dependencies (a few minutes), then REDCIPHER opens.

Prefer the terminal?

```bash
npm install --ignore-scripts
node node_modules/electron/install.js
npm start
```

> **Why the extra `node …/install.js` step?** The project's `.npmrc` sets `ignore-scripts=true` so npm never tries to compile SQLite (which would need Visual Studio). That also skips Electron's own binary download, so it is run explicitly. The `.bat` files do this for you.

---

## Build the installer

Most people should use the [prebuilt release](#download). To build it yourself, double-click **`BUILD-REDCIPHER.bat`**, or run:

```bash
npm install --ignore-scripts
node node_modules/electron/install.js
npm run dist
```

Output appears in the `release` folder:

- `REDCIPHER-Setup-<version>.exe` — standard installer
- `REDCIPHER-Portable-<version>.exe` — runs without installing

---

## Using REDCIPHER

1. **Add a target** — Target Manager → *Add target*. Then add its **scope** (in-scope and out-of-scope assets) in the scope section on the same page.
2. **Record recon** — Recon Workspace → *New*, or *Import* a CSV/JSON file. CSV needs a header row with at least `type` and `value` (and optionally `target_id`, `source`, `discovered_at`, `status`, `notes`).
3. **Log investigations** — Hunt Notebook → *New*. Pick a template, write notes in Markdown, add tags, set *Needs Revisit* and it appears under **Ideas to Revisit**. Every form shows the target's scope before you save.
4. **Save endpoints** — Endpoint Vault. Duplicate target + method + path combinations are flagged.
5. **Track reports** — Submission Tracker. Changing a status adds an entry to the report's timeline. Set the currency per report.
6. **Watch the numbers** — Earnings Analytics and Overview update automatically.
7. **Export** — Reports page, or the export buttons on any list.

Want to look around first? **Settings → Load demo data** adds sample records; **Remove demo data** deletes them again.

---

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl` + `K` | Global search |
| `Ctrl` + `N` | Quick create menu |
| `Ctrl` + `B` | Collapse / expand sidebar |
| `Ctrl` + `1` … `9` | Jump to a section |
| `Esc` | Close menus and search |

---

## Themes

Pick one in **Settings**. The sun/moon button in the top bar flips between your last dark and last light theme.

- **Dark:** Obsidian · Midnight · Ember · Aurora · Violet Noir
- **Light:** Pearl · Sand · Sky · Rose Quartz · Mint

You can also override the accent colour independently of the theme.

---

## Your data and backups

Everything is stored locally in a single SQLite file:

```
%APPDATA%\REDCIPHER\redcipher.db
```

It lives outside the install folder, so updating or reinstalling the app never touches it. REDCIPHER makes no network calls for your data.

| Task | Where |
| --- | --- |
| Back up | Settings → **Back up database** |
| Restore | Settings → **Restore backup…** (a safety copy of the current data is kept first) |
| Export everything | Settings → **Export all data** (JSON) |
| Import an export | Settings → **Import full export…** (replaces current data, with a safety copy) |

Back up regularly, especially before upgrading.

---

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `node-gyp` / *Could not find any Visual Studio installation* | Use the latest project files. Delete `node_modules` and `package-lock.json`, then run the `.bat` again. Make sure `.npmrc` contains `ignore-scripts=true`. |
| `tsc is not recognized` | The install failed earlier. Scroll up for the first error, fix it, and re-run. |
| Electron window never opens | Run `node node_modules/electron/install.js`, then `npm start`. |
| Node version errors | Install Node.js 22 or newer and check with `node -v`. |
| Installer build fails | Run `BUILD-REDCIPHER.bat` again from a normal (non-restricted) folder such as `D:\redcipher`, and send the full error text. |
| Start fresh | Close the app and delete `%APPDATA%\REDCIPHER\redcipher.db`. This erases all data. |

---

## Development

```bash
npm install --ignore-scripts
node node_modules/electron/install.js

npm run dev         # hot-reloading development mode
npm run typecheck   # TypeScript checks (renderer and main process)
npm test            # database and analytics tests
npm run build:app   # production build without packaging
npm run dist        # Windows installer + portable build
```

**Stack:** Electron · React · TypeScript · Vite · Tailwind CSS · SQLite (better-sqlite3) · Recharts · Lucide.

---

## Project structure

```
redcipher/
├─ electron/        Main process: window, IPC handlers, database, analytics
│  ├─ main.ts       Window, secure IPC, backup/restore, PDF export
│  ├─ preload.ts    The only bridge exposed to the interface
│  ├─ db.ts         Schema, migrations, targets, overview stats
│  └─ crud.ts       Validated entities, import, analytics, demo data
├─ src/             React interface
│  ├─ config.ts     Describes each page's fields and columns
│  ├─ Generic.tsx   Shared list / form / filter / export view
│  ├─ themes.ts     The 10 palettes
│  └─ …             Overview, Analytics, Reports, Settings, Target pages
├─ test/            Database tests
├─ assets/          Logo and banner
├─ build/           App icon
├─ START-REDCIPHER.bat
└─ BUILD-REDCIPHER.bat
```

See `ARCHITECTURE.md` for more detail.

---

## Security

- `contextIsolation` on, `nodeIntegration` off, renderer sandboxed.
- A small preload bridge; no unrestricted Node.js access in the interface.
- Every request from the interface is validated in the main process.
- Parameterised SQL only; column names never come from the interface.
- Content-Security-Policy set; in-app navigation is blocked.
- CSV exports neutralise spreadsheet formula injection.
- No accounts, no cloud, no telemetry.

---

## Responsible use

REDCIPHER stores notes and records only. Test **only** systems you own or have explicit written permission to test, and follow each program's scope and rules. Always check the scope shown in the app before you record or test anything.

---

## Status and roadmap

**Working now:** all sections listed above, with themes, backup/restore, import/export and demo mode.

**Not built yet:**
- A screen for evidence references (for now, put evidence links in the notes fields)
- Linting setup and automated interface tests

---

## License

Released under the [MIT License](LICENSE). © 2026 Klen.

<div align="center">
<sub>Built by Klen · REDCIPHER</sub>
</div>
