const BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000'
export const isDemo = (import.meta.env.VITE_APP_MODE ?? 'demo') === 'demo'
export const LIVE_URL = BASE.replace(/^http/,'ws')+'/ws/live-detection'
export class ApiError extends Error { constructor(public kind:'network'|'timeout'|'auth'|'invalid', msg:string){super(msg)} }
export async function request<T>(path:string, init: RequestInit = {}, timeoutMs = 15000): Promise<T> {
  const ctl = new AbortController(); const t = setTimeout(()=>ctl.abort(), timeoutMs)
  try {
    const r = await fetch(BASE+path, { ...init, signal: ctl.signal })
    if (r.status===401||r.status===403) throw new ApiError('auth','Authentication required')
    if (!r.ok) throw new ApiError('invalid',`Server returned ${r.status}`)
    return await r.json() as T
  } catch (e) {
    if (e instanceof ApiError) throw e
    if ((e as Error).name==='AbortError') throw new ApiError('timeout','Backend timed out')
    if (e instanceof SyntaxError) throw new ApiError('invalid','Backend returned an invalid response')
    throw new ApiError('network','Backend disconnected')
  } finally { clearTimeout(t) }
}
export type LiveStatus='disconnected'|'connecting'|'connected'|'reconnecting'|'error'
export interface LiveSocket{ close():void; send(d:Blob|string):boolean }
export function connectLiveSocket(onMsg:(d:unknown)=>void, onStatus:(s:LiveStatus)=>void):LiveSocket{
  let ws:WebSocket|null=null, retries=0, closed=false, timer=0
  const open=()=>{ onStatus(retries?'reconnecting':'connecting')
    try{ ws=new WebSocket(LIVE_URL) }catch{ onStatus('error'); return }
    ws.onopen=()=>{ retries=0; onStatus('connected') }
    ws.onmessage=e=>{ try{ onMsg(JSON.parse(String(e.data))) }catch{ onMsg(undefined) } }
    ws.onerror=()=>onStatus('error')
    ws.onclose=()=>{ if(closed) return; onStatus('reconnecting'); timer=window.setTimeout(open,Math.min(1000*2**retries++,15000)) } }
  open()
  return { close(){ closed=true; clearTimeout(timer); ws?.close(); onStatus('disconnected') }, send(d){ if(ws?.readyState===WebSocket.OPEN){ ws.send(d); return true } return false } }
}
