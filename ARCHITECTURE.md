# Architecture
- `electron/main.ts` — window, validated IPC handlers (every handler returns `{ok,data|error}`), backup/restore, PDF export.
- `electron/preload.ts` — the only bridge (`window.rc`); no Node APIs reach the renderer.
- `electron/db.ts` — schema, versioned migrations (`PRAGMA user_version`), targets and overview stats.
- `electron/crud.ts` — whitelist-based entity definitions (column names never come from the renderer), validation, status history, import, analytics, demo data.
- `src/` — React UI. `config.ts` describes each page; `Generic.tsx` renders list/form/filters/export for them.
Security: contextIsolation on, nodeIntegration off, sandbox on, CSP, parameterized SQL, navigation blocked, CSV export neutralises spreadsheet formulas.
