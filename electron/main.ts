import { app, BrowserWindow, ipcMain, dialog, shell } from 'electron'
import path from 'path'; import fs from 'fs'
import Database from 'better-sqlite3'
import { openDb, DB, listTargets, saveTarget, deleteTarget, overviewStats, SCHEMA_VERSION } from './db'
import { dashboard, search, targetDetail, importAll, list, save, remove, history, importRows, exportAll, analytics, loadDemo, clearDemo } from './crud'

let db: DB; let dbFile = ''
const SETTING_KEYS = ['accent', 'theme', 'palette', 'paletteDark', 'paletteLight', 'currency', 'dateFormat']
const wrap = (fn: (...a: any[]) => any) => async (_e: unknown, ...a: any[]) => { try { return { ok: true, data: await fn(...a) } } catch (e: any) { return { ok: false, error: String(e?.message ?? e) } } }
const h = (ch: string, fn: (...a: any[]) => any) => ipcMain.handle(ch, wrap(fn))

function register() {
  h('targets:list', () => listTargets(db)); h('targets:save', t => saveTarget(db, t)); h('targets:delete', id => deleteTarget(db, id))
  h('crud:list', e => list(db, e)); h('crud:save', (e, r) => save(db, e, r)); h('crud:remove', (e, id) => remove(db, e, id))
  h('crud:history', id => history(db, id)); h('crud:import', (e, rows) => importRows(db, e, rows))
  h('stats:overview', () => overviewStats(db)); h('stats:analytics', () => analytics(db)); h('db:exportAll', () => exportAll(db))
  h('stats:dashboard', () => dashboard(db)); h('search:all', q => search(db, q)); h('targets:detail', id => targetDetail(db, id))
  h('db:importAll', async () => {
    const r = await dialog.showOpenDialog({ properties: ['openFile'], filters: [{ name: 'REDCIPHER export', extensions: ['json'] }] }); if (r.canceled || !r.filePaths[0]) return null
    if (fs.statSync(r.filePaths[0]).size > 50e6) throw new Error('File too large')
    const j = JSON.parse(fs.readFileSync(r.filePaths[0], 'utf8')); await db.backup(`${dbFile}.pre-import-${Date.now()}`); importAll(db, j); return r.filePaths[0]
  })
  h('demo:load', () => loadDemo(db)); h('demo:clear', () => clearDemo(db))
  h('settings:all', () => Object.fromEntries((db.prepare('SELECT key,value FROM settings').all() as any[]).map(r => [r.key, r.value])))
  h('settings:set', (k, v) => { if (!SETTING_KEYS.includes(k) || typeof v !== 'string' || v.length > 50) throw new Error('Invalid setting'); db.prepare('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(k, v) })
  h('db:backup', async () => { const r = await dialog.showSaveDialog({ defaultPath: `redcipher-backup-${new Date().toISOString().slice(0, 10)}.db` }); if (r.canceled || !r.filePath) return null; await db.backup(r.filePath); return r.filePath })
  h('db:restore', async () => {
    const r = await dialog.showOpenDialog({ properties: ['openFile'], filters: [{ name: 'REDCIPHER database', extensions: ['db'] }] }); if (r.canceled || !r.filePaths[0]) return null
    const src = r.filePaths[0]; const t = new Database(src, { readonly: true, fileMustExist: true })
    try { t.prepare('SELECT 1 FROM targets LIMIT 1').get(); if ((t.pragma('user_version', { simple: true }) as number) > SCHEMA_VERSION) throw new Error('Backup is from a newer REDCIPHER version') } catch (e: any) { throw new Error('Not a valid REDCIPHER backup: ' + e.message) } finally { t.close() }
    await db.backup(`${dbFile}.pre-restore-${Date.now()}`); db.close()
    fs.copyFileSync(src, dbFile); for (const s of ['-wal', '-shm']) fs.rmSync(dbFile + s, { force: true })
    db = openDb(dbFile); return src
  })
  h('export:pdf', async (html: unknown, name: unknown) => {
    if (typeof html !== 'string' || html.length > 8e6) throw new Error('Invalid report')
    const w = new BrowserWindow({ show: false, webPreferences: { javascript: false, sandbox: true } })
    try { await w.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html)); const pdf = await w.webContents.printToPDF({ printBackground: true, pageSize: 'A4' })
      const r = await dialog.showSaveDialog({ defaultPath: String(name || 'report').replace(/[^\w.-]/g, '_') + '.pdf' }); if (r.canceled || !r.filePath) return null; fs.writeFileSync(r.filePath, pdf); return r.filePath } finally { w.destroy() }
  })
  h('app:info', () => ({ version: app.getVersion(), dataDir: app.getPath('userData') }))
}
function createWindow() {
  const win = new BrowserWindow({ width: 1360, height: 860, minWidth: 980, minHeight: 640, backgroundColor: '#0b0b0d', title: 'REDCIPHER', icon: path.join(__dirname, '../build/icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true } })
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' } })
  win.webContents.on('will-navigate', e => e.preventDefault())
  const dev = process.env.VITE_DEV_SERVER_URL; if (dev) win.loadURL(dev); else win.loadFile(path.join(__dirname, '../dist/index.html'))
}
app.whenReady().then(() => { dbFile = path.join(app.getPath('userData'), 'redcipher.db'); db = openDb(dbFile); register(); createWindow() })
app.on('window-all-closed', () => { db?.close(); app.quit() })
