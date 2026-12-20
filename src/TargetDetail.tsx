import { useEffect, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { exportRows, fmtCell } from './lib'
import { INVEST } from './config'
const Sec = ({ title, rows, cols }: { title: string; rows: any[]; cols: [string, string][] }) => (<div className="card overflow-auto"><div className="p-3 text-sm font-medium">{title} ({rows.length})</div>{rows.length ? <table className="w-full text-sm"><thead className="text-left text-xs opacity-60"><tr>{cols.map(([, l]) => <th key={l} className="px-3 py-1">{l}</th>)}</tr></thead><tbody>{rows.map(r => <tr key={r.id} className="border-t border-black/5 dark:border-white/5">{cols.map(([k]) => <td key={k} className="px-3 py-1.5 max-w-xs truncate">{fmtCell(k, r[k])}</td>)}</tr>)}</tbody></table> : <p className="px-3 pb-3 text-xs opacity-60">None recorded</p>}</div>)
export default function TargetDetail({ id, back, toast }: { id: number; back: () => void; toast: (m: string) => void }) {
  const [d, setD] = useState<any>(null)
  useEffect(() => { window.rc.targetDetail(id).then(r => r.ok ? setD(r.data) : toast(r.error)) }, [id])
  if (!d) return <p className="opacity-60">Loading…</p>
  const t = d.target
  return (<div className="space-y-4"><button className="btn-g flex items-center gap-1" onClick={back}><ArrowLeft size={14}/>All targets</button>
    <div className="card p-5"><h2 className="text-lg font-semibold">{t.name}</h2><p className="text-sm opacity-70">{[t.domain, t.program, t.platform, t.priority + ' priority', t.status].filter(Boolean).join(' · ')}</p>{t.last_investigated && <p className="text-xs opacity-60 mt-1">Last investigated {fmtCell('date', t.last_investigated)}</p>}{t.notes && <p className="text-sm mt-3 whitespace-pre-wrap">{t.notes}</p>}</div>
    <div className="card p-4 text-sm"><div className="font-medium mb-2">Scope</div>{d.scope.length ? d.scope.map((s: any) => <div key={s.id} className={s.in_scope ? 'text-green-500' : 'text-crimson'}>{s.in_scope ? '✓ In scope' : '✗ Out of scope'}: {s.asset}</div>) : <p className="text-xs opacity-60">No scope recorded — add assets under Target Manager → Scope.</p>}</div>
    <div className="flex gap-2 items-center text-xs"><span className="opacity-60">Export investigations:</span>{(['md', 'pdf', 'csv', 'json'] as const).map(f => <button key={f} className="btn-g uppercase" onClick={() => d.investigations.length ? exportRows(`${t.name} investigations`, d.investigations, INVEST.cols.filter(c => c.k !== 'target_name'), f, toast) : toast('No investigations yet')}>{f}</button>)}</div>
    <Sec title="Investigations" rows={d.investigations} cols={[['date', 'Date'], ['title', 'Title'], ['status', 'Status'], ['revisit', 'Revisit']]}/>
    <Sec title="Endpoints" rows={d.endpoints} cols={[['method', 'Method'], ['path', 'Path'], ['status', 'Status']]}/>
    <Sec title="Recon observations" rows={d.recon} cols={[['type', 'Type'], ['value', 'Value'], ['source', 'Source']]}/>
    <Sec title="Submissions" rows={d.submissions} cols={[['submitted_at', 'Submitted'], ['title', 'Title'], ['status', 'Status'], ['actual_payout', 'Payout']]}/></div>)
}
