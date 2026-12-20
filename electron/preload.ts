import { contextBridge, ipcRenderer } from 'electron'
const c = (ch: string) => (...a: unknown[]) => ipcRenderer.invoke(ch, ...a)
contextBridge.exposeInMainWorld('rc', {
  listTargets: c('targets:list'), saveTarget: c('targets:save'), deleteTarget: c('targets:delete'),
  list: c('crud:list'), save: c('crud:save'), remove: c('crud:remove'), history: c('crud:history'), importRows: c('crud:import'),
  overview: c('stats:overview'), analytics: c('stats:analytics'), exportAll: c('db:exportAll'), loadDemo: c('demo:load'), clearDemo: c('demo:clear'),
  dashboard: c('stats:dashboard'), search: c('search:all'), targetDetail: c('targets:detail'), importAll: c('db:importAll'),
  settings: c('settings:all'), setSetting: c('settings:set'), backup: c('db:backup'), restore: c('db:restore'), pdf: c('export:pdf'), info: c('app:info'),
})
