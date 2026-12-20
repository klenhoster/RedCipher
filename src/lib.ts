export type Col = { k: string; label: string }
const q = (v: any) => { let s = v == null ? '' : String(v); if (/^[=+\-@]/.test(s)) s = "'" + s; return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s }
export const toCSV = (rows: any[], cols: Col[]) => [cols.map(c => q(c.label)).join(','), ...rows.map(r => cols.map(c => q(r[c.k])).join(','))].join('\n')
const cell = (v: any) => String(v ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ')
export const toMD = (title: string, rows: any[], cols: Col[]) => `# REDCIPHER — ${title}\n_Generated ${new Date().toLocaleString()}_\n\n| ${cols.map(c => c.label).join(' | ')} |\n|${cols.map(() => '---').join('|')}|\n${rows.map(r => `| ${cols.map(c => cell(r[c.k])).join(' | ')} |`).join('\n')}\n`
const esc = (v: any) => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!))
export const toHTML = (title: string, rows: any[], cols: Col[]) => `<!doctype html><meta charset="utf-8"><style>body{font:12px Segoe UI,Arial;margin:32px;color:#1c1c1e}h1{font-size:20px;margin:0}.b{color:#c8102e;letter-spacing:.2em;font-weight:700;font-size:11px}table{border-collapse:collapse;width:100%;margin-top:16px}th,td{border-bottom:1px solid #ddd;padding:6px;text-align:left;vertical-align:top}th{background:#f3f3f5}</style><div class="b">REDCIPHER</div><h1>${esc(title)}</h1><div>Generated ${esc(new Date().toLocaleString())}</div><table><tr>${cols.map(c => `<th>${esc(c.label)}</th>`).join('')}</tr>${rows.map(r => `<tr>${cols.map(c => `<td>${esc(r[c.k])}</td>`).join('')}</tr>`).join('')}</table>`
export function download(name: string, text: string, mime: string) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: mime })); a.download = name; a.click(); URL.revokeObjectURL(a.href) }
export async function exportRows(title: string, rows: any[], cols: Col[], fmt: 'csv' | 'json' | 'md' | 'pdf', toast: (m: string) => void) {
  const base = title.toLowerCase().replace(/\W+/g, '-')
  if (fmt === 'csv') download(base + '.csv', toCSV(rows, cols), 'text/csv'); else if (fmt === 'json') download(base + '.json', JSON.stringify(rows, null, 2), 'application/json')
  else if (fmt === 'md') download(base + '.md', toMD(title, rows, cols), 'text/markdown')
  else { const r = await window.rc.pdf(toHTML(title, rows, cols), base); toast(r.ok ? (r.data ? 'PDF saved' : 'Cancelled') : r.error); return }
  toast('Exported ' + fmt.toUpperCase())
}
export function parseCSV(t: string): any[] {
  const rows: string[][] = []; let r: string[] = [], c = '', inQ = false
  for (let i = 0; i < t.length; i++) { const ch = t[i]
    if (inQ) { if (ch === '"' && t[i + 1] === '"') { c += '"'; i++ } else if (ch === '"') inQ = false; else c += ch }
    else if (ch === '"') inQ = true; else if (ch === ',') { r.push(c); c = '' } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; r.push(c); c = ''; if (r.some(x => x !== '')) rows.push(r); r = [] } else c += ch }
  r.push(c); if (r.some(x => x !== '')) rows.push(r)
  const [h, ...b] = rows; return b.map(x => Object.fromEntries((h || []).map((k, i) => [k.trim(), x[i] ?? ''])))
}
let FMT = 'YYYY-MM-DD'; export const setDateFmt = (f?: string) => { if (f) FMT = f }
export const fmtDate = (v: any) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v ?? '')); if (!m) return String(v ?? ''); const [, y, mo, d] = m; return FMT === 'DD/MM/YYYY' ? `${d}/${mo}/${y}` : FMT === 'MM/DD/YYYY' ? `${mo}/${d}/${y}` : `${y}-${mo}-${d}` }
export const fmtCell = (k: string, v: any) => (k === 'date' || k.endsWith('_at') ? fmtDate(v) : String(v ?? ''))
export const md = (s: string) => { const e = s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!)); return e.split('\n').map(l => { const m = /^(#{1,3}) (.*)$/.exec(l); if (m) return `<h${m[1].length} style="font-weight:600;margin:6px 0">${m[2]}</h${m[1].length}>`; return /^\s*[-*] /.test(l) ? '• ' + l.replace(/^\s*[-*] /, '') + '<br>' : l + '<br>' }).join('').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>') }
