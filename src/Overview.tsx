import { useEffect, useState } from 'react'
import { Crosshair } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { fmtDate } from './lib'
const money = (rows: { currency: string; total: number }[]) => rows.length ? rows.map(r => `${r.currency} ${r.total.toLocaleString()}`).join(' · ') : '0'
const List = ({ title, rows, render, empty }: { title: string; rows: any[]; render: (r: any) => any; empty: string }) => (<div className="card p-4"><div className="text-sm font-medium mb-2">{title}</div>{rows.length ? <ul className="space-y-1.5 text-sm">{rows.slice(0, 5).map((r, i) => <li key={i} className="flex justify-between gap-2">{render(r)}</li>)}</ul> : <p className="text-xs opacity-60">{empty}</p>}</div>)
const Mini = ({ title, data, x, y }: { title: string; data: any[]; x: string; y: string }) => (<div className="card p-4"><div className="text-sm font-medium mb-2">{title}</div>{data.length ? <div style={{ height: 180 }}><ResponsiveContainer><BarChart data={data}><CartesianGrid strokeOpacity={0.1}/><XAxis dataKey={x} fontSize={11}/><YAxis fontSize={11}/><Tooltip/><Bar dataKey={y} fill="rgb(var(--accent))" radius={[4, 4, 0, 0]}/></BarChart></ResponsiveContainer></div> : <p className="text-xs opacity-60 py-8 text-center">No data yet</p>}</div>)
export default function Overview({ go }: { go: (page: string, create?: boolean) => void }) {
  const [s, setS] = useState<any>(null); const [d, setD] = useState<any>(null); const [a, setA] = useState<any>(null); const [err, setErr] = useState('')
  useEffect(() => { window.rc.overview().then(r => r.ok ? setS(r.data) : setErr(r.error)); window.rc.dashboard().then(r => r.ok && setD(r.data)); window.rc.analytics().then(r => r.ok && setA(r.data)) }, [])
  if (err) return <p className="text-red-500">{err}</p>
  if (!s || !d || !a) return <p className="opacity-60">Loading…</p>
  const cur = a.currencies[0]; const cards: [string, string | number][] = [['Total targets', s.targets], ['Active targets', s.activeTargets], ['Investigations', s.investigations], ['Interesting endpoints', s.interestingEndpoints], ['Submissions', s.submissions], ['Accepted', s.accepted], ['Paid', s.paid], ['Earnings', money(s.earnings)], ['Pending payouts', money(s.pending)], ['Hours hunted', s.hours]]
  const Q = ([['New target', 'Target Manager'], ['New investigation', 'Hunt Notebook'], ['New endpoint', 'Endpoint Vault'], ['New submission', 'Submission Tracker']] as const)
  return (<div className="space-y-5">
    {s.targets === 0 && s.submissions === 0 && (<div className="card p-10 text-center"><Crosshair className="mx-auto mb-3 text-crimson" size={36}/><h2 className="text-lg font-semibold">Your workspace is empty</h2><p className="text-sm opacity-60 mt-1 mb-4">Add your first target to start documenting your hunt.</p><button className="btn-p" onClick={() => go('Target Manager', true)}>Add a target</button></div>)}
    <div className="pt-2 pb-1"><div className="eyebrow mb-2">Your hunting workspace</div><h2 className="text-4xl sm:text-5xl font-light tracking-tight leading-tight">Every hunt, <span className="serif">remembered.</span></h2><p className="text-sm opacity-60 mt-2 max-w-md">Targets, notes, endpoints and payouts — private, local, and always at hand.</p></div>
    <div className="flex flex-wrap gap-2">{Q.map(([l, p]) => <button key={l} className="btn-g" onClick={() => go(p, true)}>{l}</button>)}</div>
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">{cards.map(([l, v]) => (<div key={l} className="card p-4"><div className="text-xs opacity-60">{l}</div><div className="text-2xl font-light tracking-tight mt-1 break-words">{v}</div></div>))}</div>
    <div className="grid lg:grid-cols-2 gap-4"><Mini title={`Monthly earnings${cur ? ' (' + cur + ')' : ''}`} data={a.monthly.filter((r: any) => r.currency === cur).map((r: any) => ({ name: r.key, total: r.total }))} x="name" y="total"/><Mini title="Productivity (hours per month)" data={a.monthlyHours} x="month" y="hours"/></div>
    <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
      <List title="Recent investigations" rows={d.recentInvestigations} empty="No investigations yet" render={r => <><span className="truncate">{r.title} <span className="opacity-50">· {r.target_name}</span></span><span className="opacity-60 text-xs">{r.status}</span></>}/>
      <List title="Recently updated targets" rows={d.recentTargets} empty="No targets yet" render={r => <><span>{r.name}</span><span className="opacity-60 text-xs">{r.status}</span></>}/>
      <List title="Awaiting triage" rows={d.triage} empty="Nothing awaiting triage" render={r => <><span className="truncate">{r.title}</span><span className="opacity-60 text-xs">{fmtDate(r.submitted_at)}</span></>}/>
      <List title="Targets needing revisit" rows={d.revisit} empty="Nothing flagged for revisit" render={r => <span>{r.name}</span>}/>
      <List title="Recent payments" rows={d.recentPayments} empty="No payments recorded" render={r => <><span className="truncate">{r.title}</span><span className="text-xs">{r.currency} {r.actual_payout}</span></>}/>
    </div></div>)
}
