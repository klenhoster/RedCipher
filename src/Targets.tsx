import { useEffect, useMemo, useState } from 'react'
import { Plus, Trash2, Archive, Pencil } from 'lucide-react'
const PLATFORMS = ['HackerOne', 'Bugcrowd', 'Intigriti', 'YesWeHack', 'Private Program', 'Other']
const STATUSES = ['Not Started', 'Active', 'Paused', 'Completed', 'Archived']
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical']
const blank = { name: '', domain: '', program: '', platform: 'HackerOne', type: '', priority: 'Medium', status: 'Not Started', start_date: '', notes: '' }
export default function Targets({ toast, onOpen, newSignal, onConsumed }: { toast: (m: string) => void; onOpen: (id: number) => void; newSignal?: number; onConsumed?: () => void }) {
  const [rows, setRows] = useState<any[]>([]); const [q, setQ] = useState(''); const [fp, setFp] = useState(''); const [fs, setFs] = useState('')
  const [form, setForm] = useState<any | null>(null); const [loading, setLoading] = useState(true)
  const load = () => window.rc.listTargets().then(r => { if (r.ok) setRows(r.data); setLoading(false) })
  useEffect(() => { load() }, [])
  useEffect(() => { if (newSignal) { setForm({ ...blank }); onConsumed?.() } }, [newSignal])
  const shown = useMemo(() => rows.filter(r => (!fp || r.platform === fp) && (!fs || r.status === fs) && (`${r.name} ${r.domain ?? ''} ${r.program ?? ''}`.toLowerCase().includes(q.toLowerCase()))), [rows, q, fp, fs])
  const save = async () => { const r = await window.rc.saveTarget(form); if (r.ok) { toast('Target saved'); setForm(null); load() } else toast(r.error) }
  const del = async (t: any) => { if (!confirm(`Delete "${t.name}" and all its data? This cannot be undone.`)) return; const r = await window.rc.deleteTarget(t.id); toast(r.ok ? 'Target deleted' : r.error); load() }
  const archive = async (t: any) => { await window.rc.saveTarget({ ...t, status: 'Archived' }); toast('Target archived'); load() }
  const sel = (v: string, set: (x: string) => void, opts: string[], all: string) => (<select className="inp !w-auto" value={v} onChange={e => set(e.target.value)}><option value="">{all}</option>{opts.map(o => <option key={o}>{o}</option>)}</select>)
  if (form) return (<div className="card p-5 max-w-2xl space-y-3"><h2 className="font-semibold">{form.id ? 'Edit target' : 'New target'}</h2>
    {(['name', 'domain', 'program', 'type', 'start_date'] as const).map(k => (<label key={k} className="block text-xs opacity-80 capitalize">{k.replace('_', ' ')}<input className="inp mt-1" type={k === 'start_date' ? 'date' : 'text'} value={form[k] ?? ''} onChange={e => setForm({ ...form, [k]: e.target.value })}/></label>))}
    <div className="grid grid-cols-3 gap-3">{([['platform', PLATFORMS], ['priority', PRIORITIES], ['status', STATUSES]] as const).map(([k, o]) => (<label key={k} className="text-xs opacity-80 capitalize">{k}<select className="inp mt-1" value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })}>{o.map(x => <option key={x}>{x}</option>)}</select></label>))}</div>
    <label className="block text-xs opacity-80">Notes<textarea className="inp mt-1" rows={4} value={form.notes ?? ''} onChange={e => setForm({ ...form, notes: e.target.value })}/></label>
    <div className="flex gap-2"><button className="btn-p" onClick={save}>Save</button><button className="btn-g" onClick={() => setForm(null)}>Cancel</button></div></div>)
  return (<div className="space-y-4"><div className="flex flex-wrap gap-2"><input className="inp !w-64" placeholder="Search targets…" value={q} onChange={e => setQ(e.target.value)}/>{sel(fp, setFp, PLATFORMS, 'All platforms')}{sel(fs, setFs, STATUSES, 'All statuses')}<button className="btn-p ml-auto flex items-center gap-1" onClick={() => setForm({ ...blank })}><Plus size={14}/>Add target</button></div>
    <div className="card overflow-hidden">{loading ? <p className="p-6 opacity-60">Loading…</p> : shown.length === 0 ? <p className="p-8 text-center opacity-60 text-sm">{rows.length ? 'No targets match your filters.' : 'No targets yet.'}</p> : (
      <table className="w-full text-sm"><thead className="text-left text-xs opacity-60"><tr><th className="p-3">Name</th><th>Domain</th><th>Platform</th><th>Priority</th><th>Status</th><th/></tr></thead><tbody>
        {shown.map(t => (<tr key={t.id} className="border-t border-black/5 dark:border-white/5"><td className="p-3 font-medium"><button className="hover:text-crimson" onClick={() => onOpen(t.id)}>{t.name}</button></td><td>{t.domain}</td><td>{t.platform}</td><td>{t.priority}</td><td>{t.status}</td>
          <td className="text-right pr-3 space-x-2 whitespace-nowrap"><button title="Edit" onClick={() => setForm({ ...t })}><Pencil size={15}/></button><button title="Archive" onClick={() => archive(t)}><Archive size={15}/></button><button title="Delete" className="text-crimson" onClick={() => del(t)}><Trash2 size={15}/></button></td></tr>))}
      </tbody></table>)}</div></div>)
}
