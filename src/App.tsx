import { useEffect, useState } from 'react'
import { LayoutDashboard, Crosshair, Radar, NotebookPen, Route, Send, LineChart, FileText, Settings as Cog, PanelLeft, Sun, Moon, Search, Plus, Bell, RotateCcw } from 'lucide-react'
import Logo from './Logo'; import Overview from './Overview'; import Targets from './Targets'; import Generic from './Generic'; import Analytics from './Analytics'; import Reports from './Reports'; import TargetDetail from './TargetDetail'; import Settings from './Settings'; import { PALETTES, applyPalette } from './themes'
import { SCOPE, RECON, INVEST, ENDPT, SUBM } from './config'; import { setDateFmt } from './lib'
const NAV: [string, any][] = [['Overview', LayoutDashboard], ['Target Manager', Crosshair], ['Recon Workspace', Radar], ['Hunt Notebook', NotebookPen], ['Endpoint Vault', Route], ['Submission Tracker', Send], ['Earnings Analytics', LineChart], ['Reports', FileText], ['Settings', Cog], ['Ideas to Revisit', RotateCcw]]
const CREATE: [string, string][] = [['Target', 'Target Manager'], ['Investigation', 'Hunt Notebook'], ['Recon observation', 'Recon Workspace'], ['Endpoint', 'Endpoint Vault'], ['Submission', 'Submission Tracker']]
const TYPE_PAGE: Record<string, string> = { Target: 'Target Manager', Investigation: 'Hunt Notebook', Recon: 'Recon Workspace', Endpoint: 'Endpoint Vault', Submission: 'Submission Tracker' }
function Palette({ pick, close }: { pick: (r: any) => void; close: () => void }) {
  const [q, setQ] = useState(''); const [res, setRes] = useState<any[]>([])
  useEffect(() => { const t = setTimeout(() => window.rc.search(q).then(r => setRes(r.ok ? r.data : [])), 150); return () => clearTimeout(t) }, [q])
  return (<div className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center pt-24" onClick={close}><div className="pop w-full max-w-xl p-3" onClick={e => e.stopPropagation()}>
    <input autoFocus className="inp" placeholder="Search targets, notes, recon, endpoints, reports…" value={q} onChange={e => setQ(e.target.value)}/>
    <ul className="mt-2 max-h-80 overflow-auto text-sm">{res.map(r => <li key={r.type + r.id}><button className="w-full text-left px-2 py-1.5 rounded hover:bg-black/5 dark:hover:bg-white/5 flex gap-2" onClick={() => pick(r)}><span className="text-xs opacity-50 w-24 shrink-0">{r.type}</span><span className="truncate">{r.title}</span><span className="ml-auto opacity-50 text-xs">{r.sub}</span></button></li>)}{q.trim().length >= 2 && !res.length && <li className="p-2 opacity-60">No matches</li>}</ul></div></div>)
}
export default function App() {
  const [page, setPage] = useState('Overview'); const [slim, setSlim] = useState(false); const [pal, setPal] = useState('obsidian'); const [msg, setMsg] = useState(''); const [cfg, setCfg] = useState<Record<string, string>>({})
  const [detail, setDetail] = useState<number | null>(null); const [sig, setSig] = useState(0); const [pop, setPop] = useState<'' | 'search' | 'create' | 'bell'>(''); const [dash, setDash] = useState<any>(null)
  const toast = (m: string) => { setMsg(m); setTimeout(() => setMsg(''), 2500) }
  const go = (p: string, create = false, id: number | null = null) => { setPage(p); setDetail(id); setPop(''); if (create) setSig(n => n + 1) }
  const mode = PALETTES.find(p => p.id === pal)?.mode ?? 'dark'; const dark = mode === 'dark'
  const choose = (id: string) => { const m = PALETTES.find(p => p.id === id)!.mode; setPal(id); const upd = { palette: id, [m === 'dark' ? 'paletteDark' : 'paletteLight']: id }; setCfg(c => ({ ...c, ...upd })); Object.entries(upd).forEach(([k, v]) => window.rc.setSetting(k, v)) }
  const toggle = () => choose((dark ? cfg.paletteLight : cfg.paletteDark) ?? (dark ? 'pearl' : 'obsidian'))
  useEffect(() => { const p = PALETTES.find(x => x.id === pal)!; applyPalette(p, /^\d+ \d+ \d+$/.test(cfg.accent ?? '') ? cfg.accent : undefined) }, [pal, cfg.accent])
  useEffect(() => { window.rc.settings().then(r => { if (r.ok) { setCfg(r.data); setDateFmt(r.data.dateFormat); const id = r.data.palette ?? (r.data.theme === 'light' ? 'pearl' : 'obsidian'); if (PALETTES.some(p => p.id === id)) setPal(id) } }) }, [])
  useEffect(() => { window.rc.dashboard().then(r => r.ok && setDash(r.data)) }, [page, msg])
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') return setPop(''); if (!(e.ctrlKey || e.metaKey)) return
      const key = e.key.toLowerCase(); if (key === 'k') { e.preventDefault(); setPop('search') } else if (key === 'n') { e.preventDefault(); setPop(p => p === 'create' ? '' : 'create') } else if (key === 'b') { e.preventDefault(); setSlim(s => !s) } else if (/^[1-9]$/.test(key)) { e.preventDefault(); go(NAV[Number(key) - 1][0]) } }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [])
  const consumed = () => setSig(0); const sp = { newSignal: sig, onConsumed: consumed }
  const alerts = dash ? dash.triage.length + dash.revisit.length : 0
  return (<div className="flex h-screen"><div className="bg-glow" />
    <aside className={`${slim ? 'w-16' : 'w-60'} shrink-0 border-r border-black/10 dark:border-white/10 bg-white/50 dark:bg-white/[0.03] backdrop-blur-2xl p-3 transition-all`}>
      <div className="flex items-center gap-2 px-2 py-3"><Logo />{!slim && <span className="font-medium tracking-[0.25em] text-sm">REDCIPHER</span>}</div>
      <nav className="mt-3 space-y-1">{NAV.map(([n, I], i) => (<button key={n} onClick={() => go(n)} title={`${n}${i < 9 ? ' (Ctrl+' + (i + 1) + ')' : ''}`} className={`w-full flex items-center gap-3 rounded-full px-3 py-2 text-sm ${page === n ? 'bg-black/10 dark:bg-white/15 font-medium' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}><I size={17}/>{!slim && n}</button>))}</nav></aside>
    <div className="flex-1 flex flex-col min-w-0">
      <header className="h-14 shrink-0 flex items-center gap-3 px-5 border-b border-black/10 dark:border-white/10 bg-white/40 dark:bg-black/20 backdrop-blur-2xl relative z-30"><button onClick={() => setSlim(!slim)} title="Toggle sidebar (Ctrl+B)"><PanelLeft size={18}/></button><h1 className="text-lg font-medium tracking-tight">{page}</h1>
        <button className="btn-g ml-auto flex items-center gap-2 !py-1.5 opacity-80" onClick={() => setPop('search')}><Search size={14}/>Search<kbd className="text-xs opacity-60">Ctrl K</kbd></button>
        <button className="btn-p flex items-center gap-1 !py-1.5" title="Quick create (Ctrl+N)" onClick={() => setPop(pop === 'create' ? '' : 'create')}><Plus size={14}/>New</button>
        <button className="relative" title="Activity" onClick={() => setPop(pop === 'bell' ? '' : 'bell')}><Bell size={18}/>{alerts > 0 && <span className="absolute -top-1 -right-2 bg-crimson text-white text-[10px] rounded-full px-1">{alerts}</span>}</button>
        <button onClick={toggle} title="Theme">{dark ? <Sun size={18}/> : <Moon size={18}/>}</button><span className="text-xs opacity-60">Local profile</span>
        {pop === 'create' && <div className="pop absolute right-28 top-12 z-40 p-1 w-52">{CREATE.map(([l, p]) => <button key={l} className="block w-full text-left px-3 py-1.5 text-sm rounded hover:bg-black/5 dark:hover:bg-white/5" onClick={() => go(p, true)}>New {l.toLowerCase()}</button>)}</div>}
        {pop === 'bell' && <div className="pop absolute right-16 top-12 z-40 p-3 w-72 text-sm space-y-2">{alerts === 0 ? <p className="opacity-60">All caught up.</p> : <>{dash.triage.length > 0 && <button className="block text-left" onClick={() => go('Submission Tracker')}>{dash.triage.length} submission(s) awaiting triage</button>}{dash.revisit.length > 0 && <button className="block text-left" onClick={() => go('Ideas to Revisit')}>{dash.revisit.length} target(s) need a revisit</button>}</>}</div>}</header>
      <main className="flex-1 overflow-auto p-6">
        {page === 'Overview' && <Overview go={go} />}
        {page === 'Target Manager' && (detail !== null ? <TargetDetail id={detail} back={() => setDetail(null)} toast={toast} /> : <><Targets toast={toast} onOpen={id => setDetail(id)} {...sp} /><div className="mt-8 space-y-3"><h2 className="font-semibold">Scope (in-scope / out-of-scope assets)</h2><Generic cfg={SCOPE} toast={toast} /></div></>)}
        {page === 'Recon Workspace' && <Generic cfg={RECON} toast={toast} {...sp} />}
        {page === 'Hunt Notebook' && <Generic cfg={INVEST} toast={toast} {...sp} />}
        {page === 'Ideas to Revisit' && <Generic cfg={INVEST} toast={toast} title="Ideas to Revisit" where={r => r.status === 'Needs Revisit' || !!r.revisit} />}
        {page === 'Endpoint Vault' && <Generic cfg={ENDPT} toast={toast} {...sp} />}
        {page === 'Submission Tracker' && <Generic cfg={SUBM} toast={toast} {...sp} />}
        {page === 'Earnings Analytics' && <Analytics />}
        {page === 'Reports' && <Reports toast={toast} />}
        {page === 'Settings' && <Settings s={cfg} setS={setCfg} toast={toast} pal={pal} choose={choose} />}
      </main></div>
    {pop === 'search' && <Palette close={() => setPop('')} pick={r => go(TYPE_PAGE[r.type], false, r.type === 'Target' ? r.id : null)} />}
    {msg && <div className="fixed bottom-5 right-5 pop px-4 py-2 text-sm z-50">{msg}</div>}
  </div>)
}
