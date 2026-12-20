export type Palette = { id: string; name: string; mode: 'dark' | 'light'; bg: string; fg: string; g1: string; g1a: string; sa: string; accent: string }
const D = (id: string, name: string, bg: string, g1: string, accent: string): Palette => ({ id, name, mode: 'dark', bg, fg: '#f5f5f7', g1, g1a: '.60', sa: '.13', accent })
const L = (id: string, name: string, top: string, bot: string, accent: string): Palette => ({ id, name, mode: 'light', bg: `linear-gradient(${top},${bot})`, fg: '#1d1d1f', g1: accent, g1a: '.24', sa: '.07', accent })
export const PALETTES: Palette[] = [
  D('obsidian', 'Obsidian', '#000', '255 255 255', '200 16 46'),
  D('midnight', 'Midnight', '#02040d', '140 170 255', '99 130 255'),
  D('ember', 'Ember', '#0a0504', '255 190 140', '255 106 40'),
  D('aurora', 'Aurora', '#030807', '120 255 220', '45 212 191'),
  D('violet', 'Violet Noir', '#07040d', '200 160 255', '168 85 247'),
  L('pearl', 'Pearl', '#fbfbfd', '#ececf1', '200 16 46'),
  L('sand', 'Sand', '#faf6ef', '#ece3d3', '180 83 9'),
  L('sky', 'Sky', '#f5f9ff', '#dfeaf8', '37 99 235'),
  L('rose', 'Rose Quartz', '#fff7f8', '#f6dfe4', '225 29 72'),
  L('mint', 'Mint', '#f4fbf8', '#d9efe6', '13 148 136'),
]
export function applyPalette(p: Palette, accent?: string) {
  const r = document.documentElement; r.classList.toggle('dark', p.mode === 'dark')
  const v: Record<string, string> = { '--bg': p.bg, '--fg': p.fg, '--g1': p.g1, '--g1a': p.g1a, '--sa': p.sa, '--accent': accent || p.accent }
  for (const k in v) r.style.setProperty(k, v[k])
}
