import { DB } from './db'
const INV = 'enum:Planned,In Progress,Interesting,Ruled Out,Needs Revisit,Completed'
const SUB = 'enum:New,Submitted,Triaged,Duplicate,Informative,Not Applicable,Resolved,Accepted,Paid,Rejected'
export const ENT: Record<string, { table: string; ts: boolean; f: Record<string, string> }> = {
  scope: { table: 'target_scope', ts: false, f: { target_id: 'int!', asset: 'str!', in_scope: 'bool', notes: 'str' } },
  recon: { table: 'recon_observations', ts: true, f: { target_id: 'int!', type: 'enum:Subdomain,IP Address,Technology,Web Server,Framework,Path,Service,DNS,Certificate,Note,Evidence!', value: 'str!', source: 'str', discovered_at: 'str', status: 'str', notes: 'str' } },
  investigations: { table: 'investigations', ts: true, f: { target_id: 'int!', title: 'str!', date: 'str', category: 'str', tested: 'str', methodology: 'str', tools: 'str', observations: 'str', ruled_out: 'str', revisit: 'str', potential_vuln: 'str', status: INV + '!', minutes_spent: 'int0' } },
  endpoints: { table: 'endpoints', ts: true, f: { target_id: 'int!', investigation_id: 'int', method: 'enum:GET,POST,PUT,PATCH,DELETE,HEAD,OPTIONS!', path: 'str!', params: 'str', auth_required: 'bool', content_type: 'str', behavior: 'str', vuln_category: 'str', status: 'enum:Untested,Testing,Interesting,Ruled Out,Needs Revisit!', notes: 'str', discovered_at: 'str' } },
  submissions: { table: 'submissions', ts: true, f: { target_id: 'int', investigation_id: 'int', title: 'str!', category: 'str', program: 'str', platform: 'str', reference_id: 'str', submitted_at: 'str', severity: 'enum:None,Low,Medium,High,Critical', cvss: 'num', description: 'str', minutes_finding: 'int0', minutes_reporting: 'int0', expected_payout: 'num', actual_payout: 'num', currency: 'enum:INR,USD,EUR,GBP!', triaged_at: 'str', resolved_at: 'str', paid_at: 'str', status: SUB + '!', notes: 'str' } },
}
function parse(spec: string, v: any, k: string): any {
  const req = spec.endsWith('!'); const b = spec.replace(/!$/, '')
  if (b === 'bool') return v ? 1 : 0
  const empty = v === undefined || v === null || v === ''
  if (b === 'int0') { if (empty) return 0 }
  else if (empty) { if (req) throw new Error(`${k} is required`); return null }
  if (b === 'int' || b === 'int0') { const n = Number(v); if (!Number.isInteger(n) || n < 0) throw new Error(`${k} must be a whole number`); return n }
  if (b === 'num') { const n = Number(v); if (!Number.isFinite(n) || n < 0) throw new Error(`${k} must be a number`); return n }
  if (b.startsWith('enum:')) { if (!b.slice(5).split(',').includes(String(v))) throw new Error(`Invalid ${k}`); return String(v) }
  return String(v).slice(0, 20000)
}
const ent = (e: unknown) => { const x = typeof e === 'string' ? ENT[e] : undefined; if (!x) throw new Error('Unknown entity'); return x }
export function list(db: DB, e: unknown) { const x = ent(e); const extra = e === 'investigations' ? ", (SELECT group_concat(tag, ', ') FROM investigation_tags WHERE investigation_id=t.id) AS tags" : ''; return db.prepare(`SELECT t.*, g.name AS target_name${extra} FROM ${x.table} t LEFT JOIN targets g ON g.id=t.target_id ORDER BY t.id DESC`).all() }
export function save(db: DB, e: unknown, raw: any): number {
  const x = ent(e); if (!raw || typeof raw !== 'object') throw new Error('Invalid data')
  const p: any = {}; for (const [k, s] of Object.entries(x.f)) p[k] = parse(s, raw[k], k)
  const cols = Object.keys(x.f); const id = raw.id === undefined || raw.id === null ? null : Number(raw.id)
  if (id !== null && !Number.isInteger(id)) throw new Error('Invalid id')
  return db.transaction(() => {
    let rid: number
    if (id !== null) {
      const old: any = db.prepare(`SELECT status FROM ${x.table} WHERE id=?`).get(id)
      db.prepare(`UPDATE ${x.table} SET ${cols.map(c => `${c}=@${c}`).join(',')}${x.ts ? ',updated_at=CURRENT_TIMESTAMP' : ''} WHERE id=@id`).run({ ...p, id }); rid = id
      if (e === 'submissions' && old && old.status !== p.status) db.prepare('INSERT INTO submission_status_history(submission_id,status) VALUES(?,?)').run(id, p.status)
    } else {
      rid = Number(db.prepare(`INSERT INTO ${x.table}(${cols.join(',')}) VALUES(${cols.map(c => '@' + c).join(',')})`).run(p).lastInsertRowid)
      if (e === 'submissions') db.prepare('INSERT INTO submission_status_history(submission_id,status) VALUES(?,?)').run(rid, p.status)
    }
    if (e === 'investigations') {
      db.prepare("UPDATE targets SET last_investigated=COALESCE(?,date('now')) WHERE id=?").run(p.date, p.target_id)
      if (typeof raw.tags === 'string') { db.prepare('DELETE FROM investigation_tags WHERE investigation_id=?').run(rid)
        for (const t of [...new Set(raw.tags.split(',').map((x: string) => x.trim().slice(0, 40)).filter(Boolean))].slice(0, 20)) db.prepare('INSERT INTO investigation_tags(investigation_id,tag) VALUES(?,?)').run(rid, t) }
    }
    return rid
  })()
}
export function remove(db: DB, e: unknown, id: unknown) { const x = ent(e); if (!Number.isInteger(id)) throw new Error('Invalid id'); db.prepare(`DELETE FROM ${x.table} WHERE id=?`).run(id) }
export function history(db: DB, id: unknown) { if (!Number.isInteger(id)) throw new Error('Invalid id'); return db.prepare('SELECT status,changed_at FROM submission_status_history WHERE submission_id=? ORDER BY id').all(id) }
export function importRows(db: DB, e: unknown, rows: unknown) {
  if (!Array.isArray(rows) || rows.length > 20000) throw new Error('Expected a list of up to 20000 rows')
  return db.transaction(() => { rows.forEach((r, i) => { try { const { id, ...rest } = r ?? {}; save(db, e, rest) } catch (err: any) { throw new Error(`Row ${i + 1}: ${err.message}`) } }); return rows.length })()
}
export function exportAll(db: DB) {
  const o: any = {}; for (const t of ['targets', 'target_scope', 'recon_observations', 'investigations', 'investigation_tags', 'endpoints', 'submissions', 'submission_status_history', 'evidence_references', 'payments', 'settings']) o[t] = db.prepare(`SELECT * FROM ${t}`).all()
  return { app: 'REDCIPHER', exported_at: new Date().toISOString(), data: o }
}
const days = (a?: string, b?: string) => { if (!a || !b) return null; const d = (Date.parse(b) - Date.parse(a)) / 864e5; return Number.isFinite(d) && d >= 0 ? d : null }
const avg = (x: number[]) => (x.length ? x.reduce((s, v) => s + v, 0) / x.length : null)
export function analytics(db: DB) {
  const subs = db.prepare('SELECT s.*, g.platform AS tplat FROM submissions s LEFT JOIN targets g ON g.id=s.target_id').all() as any[]
  const invs = db.prepare('SELECT date,created_at,minutes_spent FROM investigations').all() as any[]
  const mins = invs.reduce((s, i) => s + i.minutes_spent, 0) + subs.reduce((s, x) => s + x.minutes_finding + x.minutes_reporting, 0)
  const hours = mins / 60
  const paid = subs.filter(s => s.actual_payout != null)
  const currencies = [...new Set(subs.map(s => s.currency))]
  const group = (keyFn: (s: any) => string) => { const m: Record<string, number> = {}; for (const s of paid) { const k = keyFn(s) + '\u0000' + s.currency; m[k] = (m[k] || 0) + s.actual_payout } return Object.entries(m).map(([k, total]) => { const [key, currency] = k.split('\u0000'); return { key, currency, total } }) }
  const per = currencies.map(c => { const p = paid.filter(s => s.currency === c).map(s => s.actual_payout); const total = p.reduce((a, b) => a + b, 0)
    return { currency: c, total, average: p.length ? total / p.length : 0, highest: p.length ? Math.max(...p) : 0, perHour: hours > 0 ? total / hours : null } })
  const mh: Record<string, number> = {}
  for (const i of invs) { const m = (i.date || i.created_at || '').slice(0, 7); if (m) mh[m] = (mh[m] || 0) + i.minutes_spent / 60 }
  for (const s of subs) { const m = (s.submitted_at || s.created_at || '').slice(0, 7); if (m) mh[m] = (mh[m] || 0) + (s.minutes_finding + s.minutes_reporting) / 60 }
  const decided = subs.filter(s => !['New', 'Submitted'].includes(s.status)); const good = decided.filter(s => ['Accepted', 'Resolved', 'Paid'].includes(s.status))
  const cnt = (st: string) => subs.filter(s => s.status === st).length
  return { currencies, hours: Math.round(hours * 10) / 10, per, paidCount: cnt('Paid'), acceptedCount: cnt('Accepted'),
    avgTriageDays: avg(subs.map(s => days(s.submitted_at, s.triaged_at)).filter((d): d is number => d !== null)),
    avgResolutionDays: avg(subs.map(s => days(s.submitted_at, s.resolved_at)).filter((d): d is number => d !== null)),
    acceptanceRate: decided.length ? good.length / decided.length : null, duplicateRate: decided.length ? decided.filter(s => s.status === 'Duplicate').length / decided.length : null,
    monthly: group(s => (s.paid_at || s.submitted_at || s.created_at || '').slice(0, 7)).sort((a, b) => a.key.localeCompare(b.key)),
    byPlatform: group(s => s.platform || s.tplat || 'Unknown'), bySeverity: group(s => s.severity || 'Unrated'), byProgram: group(s => s.program || 'Unknown'),
    monthlyHours: Object.entries(mh).sort().map(([month, h]) => ({ month, hours: Math.round(h * 10) / 10 })) }
}
export function loadDemo(db: DB) {
  db.transaction(() => {
    const t = db.prepare("INSERT INTO targets(name,domain,program,platform,priority,status,notes) VALUES(?,?,'DEMO',?,?,?,'[demo]')")
    const a = Number(t.run('Demo Shop', 'shop.example.com', 'HackerOne', 'High', 'Active').lastInsertRowid), b = Number(t.run('Demo API', 'api.example.org', 'Bugcrowd', 'Medium', 'Paused').lastInsertRowid)
    db.prepare("INSERT INTO target_scope(target_id,asset,in_scope,notes) VALUES(?,?,?,'[demo]')").run(a, '*.example.com', 1); db.prepare("INSERT INTO target_scope(target_id,asset,in_scope,notes) VALUES(?,?,?,'[demo]')").run(a, 'admin.example.com', 0)
    save(db, 'investigations', { target_id: a, title: 'Demo: checkout logic', date: '2026-11-03', status: 'Needs Revisit', revisit: 'Retry coupon stacking', minutes_spent: 120, observations: '[demo]' })
    save(db, 'endpoints', { target_id: a, method: 'POST', path: '/api/cart/coupon', status: 'Interesting', notes: '[demo]' })
    save(db, 'submissions', { target_id: a, title: 'Demo: IDOR on orders', platform: 'HackerOne', severity: 'High', currency: 'USD', status: 'Paid', actual_payout: 500, submitted_at: '2026-11-05', triaged_at: '2026-11-07', resolved_at: '2026-11-20', paid_at: '2026-11-25', minutes_finding: 300, minutes_reporting: 60, notes: '[demo]' })
    save(db, 'submissions', { target_id: b, title: 'Demo: reflected XSS', platform: 'Bugcrowd', severity: 'Medium', currency: 'INR', status: 'Submitted', expected_payout: 20000, submitted_at: '2026-12-01', notes: '[demo]' })
  })()
}
export function clearDemo(db: DB) { db.transaction(() => { db.prepare("DELETE FROM submissions WHERE notes='[demo]'").run(); db.prepare("DELETE FROM targets WHERE notes='[demo]'").run() })() }

export function dashboard(db: DB) {
  const all = (q: string) => db.prepare(q).all()
  return {
    recentInvestigations: all("SELECT i.id,i.title,i.status,i.date,g.name AS target_name FROM investigations i LEFT JOIN targets g ON g.id=i.target_id ORDER BY i.updated_at DESC LIMIT 5"),
    recentTargets: all("SELECT id,name,status,updated_at FROM targets ORDER BY updated_at DESC LIMIT 5"),
    triage: all("SELECT id,title,submitted_at,platform FROM submissions WHERE status IN ('New','Submitted') ORDER BY submitted_at"),
    revisit: all("SELECT g.id,g.name FROM targets g WHERE g.status!='Archived' AND (EXISTS(SELECT 1 FROM investigations i WHERE i.target_id=g.id AND i.status='Needs Revisit') OR EXISTS(SELECT 1 FROM endpoints e WHERE e.target_id=g.id AND e.status='Needs Revisit'))"),
    recentPayments: all("SELECT id,title,actual_payout,currency,paid_at FROM submissions WHERE actual_payout IS NOT NULL AND status='Paid' ORDER BY COALESCE(paid_at,updated_at) DESC LIMIT 5"),
  }
}
export function search(db: DB, q: unknown) {
  if (typeof q !== 'string' || q.trim().length < 2) return []
  const like = '%' + q.trim().slice(0, 100).replace(/[\\%_]/g, '\\$&') + '%'
  const run = (type: string, sql: string) => (db.prepare(sql).all({ q: like }) as any[]).map(r => ({ type, ...r }))
  return [
    ...run('Target', "SELECT id,name AS title,domain AS sub FROM targets WHERE name LIKE @q ESCAPE '\\' OR domain LIKE @q ESCAPE '\\' LIMIT 8"),
    ...run('Investigation', "SELECT id,title,status AS sub FROM investigations WHERE title LIKE @q ESCAPE '\\' OR observations LIKE @q ESCAPE '\\' OR methodology LIKE @q ESCAPE '\\' OR revisit LIKE @q ESCAPE '\\' OR ruled_out LIKE @q ESCAPE '\\' LIMIT 8"),
    ...run('Recon', "SELECT id,value AS title,type AS sub FROM recon_observations WHERE value LIKE @q ESCAPE '\\' OR notes LIKE @q ESCAPE '\\' LIMIT 8"),
    ...run('Endpoint', "SELECT id,path AS title,method AS sub FROM endpoints WHERE path LIKE @q ESCAPE '\\' OR notes LIKE @q ESCAPE '\\' LIMIT 8"),
    ...run('Submission', "SELECT id,title,status AS sub FROM submissions WHERE title LIKE @q ESCAPE '\\' OR description LIKE @q ESCAPE '\\' LIMIT 8")]
}
export function targetDetail(db: DB, id: unknown) {
  if (!Number.isInteger(id)) throw new Error('Invalid id')
  const target = db.prepare('SELECT * FROM targets WHERE id=?').get(id); if (!target) throw new Error('Target not found')
  const g = (t: string) => db.prepare(`SELECT * FROM ${t} WHERE target_id=? ORDER BY id DESC`).all(id)
  return { target, scope: g('target_scope'), investigations: g('investigations'), recon: g('recon_observations'), endpoints: g('endpoints'), submissions: g('submissions') }
}
const ORDER = ['targets', 'target_scope', 'investigations', 'investigation_tags', 'recon_observations', 'endpoints', 'submissions', 'submission_status_history', 'evidence_references', 'payments', 'settings']
export function importAll(db: DB, j: any) {
  if (!j || j.app !== 'REDCIPHER' || typeof j.data !== 'object' || !j.data) throw new Error('Not a REDCIPHER export file')
  db.pragma('foreign_keys = OFF')
  try { db.transaction(() => {
    for (const t of [...ORDER].reverse()) db.prepare(`DELETE FROM ${t}`).run()
    for (const t of ORDER) { const rows = j.data[t]; if (!Array.isArray(rows)) continue; const cols = (db.pragma(`table_info(${t})`) as any[]).map(c => c.name)
      for (const r of rows) { const use = cols.filter(c => r && r[c] !== undefined); if (use.length) db.prepare(`INSERT INTO ${t}(${use.join(',')}) VALUES(${use.map(() => '?').join(',')})`).run(use.map(c => r[c])) } }
    if ((db.pragma('foreign_key_check') as any[]).length) throw new Error('Export contains broken references')
  })() } finally { db.pragma('foreign_keys = ON') }
}
