type Res<T = any> = { ok: true; data: T } | { ok: false; error: string }
interface Window { rc: Record<string, (...a: any[]) => Promise<Res>> }
