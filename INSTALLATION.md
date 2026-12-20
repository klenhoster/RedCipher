# Installation
1. Install Node.js 20 LTS (https://nodejs.org).
2. Run the app: double-click `START-REDCIPHER.bat`.
3. Build the installer: double-click `BUILD-REDCIPHER.bat`. Output: `release/REDCIPHER Setup.exe` and `REDCIPHER Portable.exe`.
Your data lives in `%APPDATA%\REDCIPHER\redcipher.db` (separate from the install folder). Use Settings → Back up database regularly.
Requirements: Node.js 22 or newer (Node 24 works). No Visual Studio or Python needed.
Why `.npmrc` has `ignore-scripts=true`: better-sqlite3 v13 ships a ready-made Windows binary, but npm would still try to compile it with node-gyp (which needs Visual Studio). The .bat files therefore skip install scripts and download the Electron binary explicitly (`node node_modules\electron\install.js`). If you run npm manually, do the same.
Troubleshooting: delete `node_modules` and `package-lock.json`, then run the .bat again. If it still fails, send the full error text.
