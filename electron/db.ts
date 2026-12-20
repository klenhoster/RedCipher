import Database from 'better-sqlite3'

const MIGRATIONS: string[] = [`
CREATE TABLE targets(id INTEGER PRIMARY KEY, name TEXT NOT NULL, domain TEXT, program TEXT, platform TEXT NOT NULL DEFAULT 'Other', type TEXT, priority TEXT NOT NULL DEFAULT 'Medium', status TEXT NOT NULL DEFAULT 'Not Started', start_date TEXT, last_investigated TEXT, notes TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE target_scope(id INTEGER PRIMARY KEY, target_id INTEGER NOT NULL REFERENCES targets(id) ON DELETE CASCADE, asset TEXT NOT NULL, in_scope INTEGER NOT NULL DEFAULT 1, notes TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE recon_observations(id INTEGER PRIMARY KEY, target_id INTEGER NOT NULL REFERENCES targets(id) ON DELETE CASCADE, type TEXT NOT NULL, value TEXT NOT NULL, source TEXT, discovered_at TEXT, status TEXT, notes TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE investigations(id INTEGER PRIMARY KEY, target_id INTEGER NOT NULL REFERENCES targets(id) ON DELETE CASCADE, title TEXT NOT NULL, date TEXT, category TEXT, tested TEXT, methodology TEXT, tools TEXT, observations TEXT, ruled_out TEXT, revisit TEXT, potential_vuln TEXT, status TEXT NOT NULL DEFAULT 'Planned', minutes_spent INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE investigation_tags(investigation_id INTEGER NOT NULL REFERENCES investigations(id) ON DELETE CASCADE, tag TEXT NOT NULL, PRIMARY KEY(investigation_id, tag));
CREATE TABLE endpoints(id INTEGER PRIMARY KEY, target_id INTEGER NOT NULL REFERENCES targets(id) ON DELETE CASCADE, investigation_id INTEGER REFERENCES investigations(id) ON DELETE SET NULL, method TEXT NOT NULL DEFAULT 'GET', path TEXT NOT NULL, params TEXT, auth_required INTEGER NOT NULL DEFAULT 0, content_type TEXT, behavior TEXT, vuln_category TEXT, status TEXT NOT NULL DEFAULT 'Untested', notes TEXT, discovered_at TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE submissions(id INTEGER PRIMARY KEY, target_id INTEGER REFERENCES targets(id) ON DELETE SET NULL, investigation_id INTEGER REFERENCES investigations(id) ON DELETE SET NULL, title TEXT NOT NULL, category TEXT, program TEXT, platform TEXT, reference_id TEXT, submitted_at TEXT, severity TEXT, cvss REAL, description TEXT, minutes_finding INTEGER NOT NULL DEFAULT 0, minutes_reporting INTEGER NOT NULL DEFAULT 0, expected_payout REAL, actual_payout REAL, currency TEXT NOT NULL DEFAULT 'USD', triaged_at TEXT, resolved_at TEXT, paid_at TEXT, status TEXT NOT NULL DEFAULT 'New', notes TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE submission_status_history(id INTEGER PRIMARY KEY, submission_id INTEGER NOT NULL REFERENCES submissions(id) ON DELETE CASCADE, status TEXT NOT NULL, changed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, note TEXT);
CREATE TABLE evidence_references(id INTEGER PRIMARY KEY, owner_type TEXT NOT NULL, owner_id INTEGER NOT NULL, label TEXT, ref TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE payments(id INTEGER PRIMARY KEY, submission_id INTEGER NOT NULL REFERENCES submissions(id) ON DELETE CASCADE, amount REAL NOT NULL, currency TEXT NOT NULL, paid_at TEXT, notes TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE settings(key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE INDEX idx_scope_target ON target_scope(target_id); CREATE INDEX idx_recon_target ON recon_observations(target_id);
CREATE INDEX idx_inv_target ON investigations(target_id); CREATE INDEX idx_ep_target ON endpoints(target_id);
CREATE INDEX idx_sub_target ON submissions(target_id); CREATE INDEX idx_sub_status ON submissions(status);
CREATE INDEX idx_hist_sub ON submission_status_history(submission_id); CREATE INDEX idx_pay_sub ON payments(submission_id);
`]

export type DB = Database.Database

export function openDb(file: string): DB {
  const db = new Database(file)
  db.pragma('journal_mode = WAL'); db.pragma('foreign_keys = ON')
  const v = db.pragma('user_version', { simple: true }) as number
  for (let i = v; i < MIGRATIONS.length; i++) db.transaction(() => { db.exec(MIGRATIONS[i]); db.pragma(`user_version = ${i + 1}`) })()
  return db
}

export const PLATFORMS = ['HackerOne', 'Bugcrowd', 'Intigriti', 'YesWeHack', 'Private Program', 'Other']
export const STATUSES = ['Not Started', 'Active', 'Paused', 'Completed', 'Archived']
export const PRIORITIES = ['Low', 'Medium', 'High', 'Critical']

export interface TargetInput { id?: number; name: string; domain?: string; program?: string; platform: string; type?: string; priority: string; status: string; start_date?: string; notes?: string }

const str = (v: unknown, max = 5000): string | null => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null)

export function validateTarget(raw: any): TargetInput {
  if (!raw || typeof raw !== 'object') throw new Error('Invalid target')
  const name = str(raw.name, 200); if (!name) throw new Error('Target name is required')
  if (!PLATFORMS.includes(raw.platform)) throw new Error('Invalid platform')
  if (!STATUSES.includes(raw.status)) throw new Error('Invalid status')
  if (!PRIORITIES.includes(raw.priority)) throw new Error('Invalid priority')
  const id = raw.id === undefined ? undefined : Number(raw.id)
  if (id !== undefined && !Number.isInteger(id)) throw new Error('Invalid id')
  return { id, name, domain: str(raw.domain, 300) ?? undefined, program: str(raw.program, 200) ?? undefined, platform: raw.platform, type: str(raw.type, 100) ?? undefined, priority: raw.priority, status: raw.status, start_date: str(raw.start_date, 30) ?? undefined, notes: str(raw.notes) ?? undefined }
}

export function listTargets(db: DB) { return db.prepare('SELECT * FROM targets ORDER BY updated_at DESC').all() }

export function saveTarget(db: DB, raw: unknown) {
  const t = validateTarget(raw)
  const p = { domain: null, program: null, type: null, start_date: null, notes: null, ...t, id: t.id ?? null } as any
  if (t.id) { db.prepare("UPDATE targets SET name=@name,domain=@domain,program=@program,platform=@platform,type=@type,priority=@priority,status=@status,start_date=@start_date,notes=@notes,updated_at=CURRENT_TIMESTAMP WHERE id=@id").run(p); return t.id }
  return Number(db.prepare('INSERT INTO targets(name,domain,program,platform,type,priority,status,start_date,notes) VALUES(@name,@domain,@program,@platform,@type,@priority,@status,@start_date,@notes)').run(p).lastInsertRowid)
}

export function deleteTarget(db: DB, id: unknown) {
  if (!Number.isInteger(id)) throw new Error('Invalid id')
  db.prepare('DELETE FROM targets WHERE id=?').run(id)
}

const n = (db: DB, sql: string): number => Number((db.prepare(sql).get() as any).c ?? 0)

export function overviewStats(db: DB) {
  const earn = db.prepare("SELECT currency, SUM(actual_payout) AS total FROM submissions WHERE actual_payout IS NOT NULL GROUP BY currency").all() as { currency: string; total: number }[]
  const pend = db.prepare("SELECT currency, SUM(expected_payout) AS total FROM submissions WHERE status NOT IN ('Paid','Rejected','Duplicate','Not Applicable','Informative') AND actual_payout IS NULL AND expected_payout IS NOT NULL GROUP BY currency").all() as { currency: string; total: number }[]
  const mins = n(db, 'SELECT COALESCE((SELECT SUM(minutes_spent) FROM investigations),0)+COALESCE((SELECT SUM(minutes_finding+minutes_reporting) FROM submissions),0) AS c')
  return {
    targets: n(db, 'SELECT COUNT(*) c FROM targets'), activeTargets: n(db, "SELECT COUNT(*) c FROM targets WHERE status='Active'"),
    investigations: n(db, 'SELECT COUNT(*) c FROM investigations'), interestingEndpoints: n(db, "SELECT COUNT(*) c FROM endpoints WHERE status='Interesting'"),
    submissions: n(db, 'SELECT COUNT(*) c FROM submissions'), accepted: n(db, "SELECT COUNT(*) c FROM submissions WHERE status='Accepted'"), paid: n(db, "SELECT COUNT(*) c FROM submissions WHERE status='Paid'"),
    earnings: earn, pending: pend, hours: Math.round((mins / 60) * 10) / 10,
  }
}
export const SCHEMA_VERSION = MIGRATIONS.length
