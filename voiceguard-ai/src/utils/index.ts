import { settings } from '../store'
import type { Risk } from '../types'
export const fmtDur=(s:number)=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`
export const wait=(ms:number)=>new Promise(r=>setTimeout(r,ms))
export const uid=(p:string)=>`${p}-${Date.now().toString(36).slice(-4).toUpperCase()}${Math.floor(Math.random()*90+10)}`
export const toCsv=(rows:(string|number)[][])=>rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n')
export function download(name:string,text:string,type='text/csv'){ const u=URL.createObjectURL(new Blob([text],{type})); const a=document.createElement('a'); a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),1000) }
export const riskOf=(s:number):Risk=>{ const {medium,high}=settings.get(); return s*100>=high?'HIGH':s*100>=medium?'MEDIUM':'LOW' }
export const actionsFor=(r:Risk)=>r==='HIGH'?['Do not act on this voice request','Verify the speaker via a separate trusted channel','Open an incident and preserve the evidence']:r==='MEDIUM'?['Request additional verification before sensitive actions','Flag the session for analyst review']:['No action needed','Continue normal monitoring']
export const nowStr=()=>{ try{ return new Date().toLocaleString('en-IN',{timeZone:settings.get().timezone}) }catch{ return new Date().toLocaleString() } }
export const dayOf=(t:string)=>t.slice(0,10)
export const inRange=(t:string,from:string,to:string)=>{ if(from&&to&&from>to) return true; const d=dayOf(t); return (!from||d>=from)&&(!to||d<=to) }
