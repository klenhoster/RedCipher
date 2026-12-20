import { exportRows } from './lib'
import { INVEST, RECON, ENDPT, SUBM } from './config'
const REPORTS: { name: string; load: () => Promise<{ rows: any[]; cols: { k: string; label: string }[] }> }[] = [
  ...([['Target investigation report', INVEST], ['Recon summary', RECON], ['Endpoint inventory', ENDPT], ['Vulnerability submission summary', SUBM]] as const).map(([name, c]) => ({ name, load: async () => { const r = await window.rc.list(c.key); return { rows: r.ok ? r.data : [], cols: c.fields.map(f => ({ k: f.k === 'target_id' ? 'target_name' : f.k, label: f.label })) } } })),
  { name: 'Monthly earnings report', load: async () => { const r = await window.rc.analytics(); return { rows: r.ok ? r.data.monthly.map((m: any) => ({ month: m.key, currency: m.currency, total: m.total })) : [], cols: [{ k: 'month', label: 'Month' }, { k: 'currency', label: 'Currency' }, { k: 'total', label: 'Total' }] } } },
  { name: 'Productivity report', load: async () => { const r = await window.rc.analytics(); return { rows: r.ok ? r.data.monthlyHours : [], cols: [{ k: 'month', label: 'Month' }, { k: 'hours', label: 'Hours' }] } } },
]
export default function Reports({ toast }: { toast: (m: string) => void }) {
  return (<div className="grid md:grid-cols-2 gap-4">{REPORTS.map(r => (<div key={r.name} className="card p-5"><div className="font-medium mb-3">{r.name}</div><div className="flex gap-2">{(['pdf', 'csv', 'json', 'md'] as const).map(f => <button key={f} className="btn-g uppercase" onClick={async () => { const d = await r.load(); if (!d.rows.length) return toast('No data to export yet'); exportRows(r.name, d.rows, d.cols, f, toast) }}>{f}</button>)}</div></div>))}</div>)
}
