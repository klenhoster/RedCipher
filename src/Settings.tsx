import { download, setDateFmt } from './lib'
import { PALETTES, Palette } from './themes'
const ACC: [string, string][] = [['Palette default', ''], ['Crimson', '200 16 46'], ['Orange', '234 88 12'], ['Blue', '37 99 235'], ['Violet', '168 85 247'], ['Silver', '148 163 184']]
const Swatch = ({ p, on, pick }: { p: Palette; on: boolean; pick: () => void }) => (<button onClick={pick} className="text-left group"><div className="h-16 rounded-2xl border transition-all" style={{ background: `radial-gradient(ellipse 80% 60% at 50% 125%, rgb(${p.g1}/.85), transparent 70%), ${p.bg}`, borderColor: on ? `rgb(${p.accent})` : 'rgba(128,128,128,.3)', boxShadow: on ? `0 0 0 2px rgb(${p.accent}/.5)` : 'none' }}/><div className="text-xs mt-1 opacity-80">{p.name}</div></button>)
export default function Settings({ s, setS, toast, pal, choose }: { s: Record<string, string>; setS: (x: Record<string, string>) => void; toast: (m: string) => void; pal: string; choose: (id: string) => void }) {
  const set = (k: string, v: string) => { window.rc.setSetting(k, v); setS({ ...s, [k]: v }); if (k === 'dateFormat') setDateFmt(v) }
  const run = async (p: Promise<Res>, ok: string) => { const r = await p; toast(r.ok ? (r.data === null ? 'Cancelled' : ok) : r.error); return r }
  const row = 'flex items-center justify-between gap-4'
  return (<div className="card p-6 max-w-2xl space-y-5 text-sm">
    {(['dark', 'light'] as const).map(m => (<div key={m}><div className="eyebrow mb-2">{m} themes</div><div className="grid grid-cols-5 gap-3">{PALETTES.filter(p => p.mode === m).map(p => <Swatch key={p.id} p={p} on={pal === p.id} pick={() => choose(p.id)}/>)}</div></div>))}
    <div className={row}>Accent colour<select className="inp !w-auto" value={s.accent ?? ''} onChange={e => set('accent', e.target.value)}>{ACC.map(([n, v]) => <option key={n} value={v}>{n}</option>)}</select></div>
    <div className={row}>Preferred currency<select className="inp !w-auto" value={s.currency ?? 'USD'} onChange={e => set('currency', e.target.value)}>{['INR', 'USD', 'EUR', 'GBP'].map(c => <option key={c}>{c}</option>)}</select></div>
    <div className={row}>Date format<select className="inp !w-auto" value={s.dateFormat ?? 'YYYY-MM-DD'} onChange={e => set('dateFormat', e.target.value)}>{['YYYY-MM-DD', 'DD/MM/YYYY', 'MM/DD/YYYY'].map(c => <option key={c}>{c}</option>)}</select></div>
    <hr className="opacity-20"/><div className="flex flex-wrap gap-2">
      <button className="btn-g" onClick={() => run(window.rc.backup(), 'Backup saved')}>Back up database</button>
      <button className="btn-g" onClick={async () => { if (confirm('Restore replaces current data (a safety copy is kept). Continue?')) { const r = await run(window.rc.restore(), 'Restored — reloading'); if (r.ok && r.data) setTimeout(() => location.reload(), 800) } }}>Restore backup…</button>
      <button className="btn-g" onClick={async () => { const r = await window.rc.exportAll(); if (r.ok) download('redcipher-export.json', JSON.stringify(r.data, null, 2), 'application/json') }}>Export all data</button>
      <button className="btn-g" onClick={async () => { if (confirm('Import replaces ALL current data with the export (a safety copy is kept). Continue?')) { const r = await run(window.rc.importAll(), 'Imported — reloading'); if (r.ok && r.data) setTimeout(() => location.reload(), 800) } }}>Import full export…</button>
      <button className="btn-g" onClick={async () => { await run(window.rc.loadDemo(), 'Demo data loaded') }}>Load demo data</button>
      <button className="btn-g" onClick={async () => { if (confirm('Remove demo data?')) await run(window.rc.clearDemo(), 'Demo data removed') }}>Remove demo data</button></div>
    <p className="text-xs opacity-60">REDCIPHER v0.3.1 · MIT License © 2026 Klen · all data stays on this computer. Import CSV/JSON from the Recon Workspace.</p></div>)
}
