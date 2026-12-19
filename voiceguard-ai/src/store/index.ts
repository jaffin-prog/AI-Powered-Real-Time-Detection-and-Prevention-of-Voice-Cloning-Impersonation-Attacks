import { useSyncExternalStore } from 'react'
import type { AppNotification, Incident, Profile, VerificationRec } from '../types'
export function createStore<T>(initial:T){ let s=initial; const subs=new Set<()=>void>()
  return { get:()=>s, set:(f:(p:T)=>T)=>{s=f(s);subs.forEach(l=>l())},
    use:()=>useSyncExternalStore(l=>{subs.add(l);return()=>{subs.delete(l)}},()=>s) } }
export const toasts=createStore<{id:number;msg:string}[]>([])
export const toast=(msg:string)=>{ const id=Date.now()+Math.random(); toasts.set(t=>[...t,{id,msg}]); setTimeout(()=>toasts.set(t=>t.filter(x=>x.id!==id)),3000) }

/* ---- settings (preferences only; always stored locally) ---- */
const defaults={theme:'Dark',language:'English',timezone:'Asia/Kolkata',sensitivity:60,noiseSuppression:true,echoCancel:true,medium:40,high:75,autoIncident:true,persistData:true,critical:true,highRisk:true,incidentUpdates:true,email:'analyst@example.com'}
export type Settings=typeof defaults
const loadSettings=():Settings=>{ try{ return {...defaults,...JSON.parse(localStorage.getItem('vg-settings')??'{}')} }catch{ return defaults } }
export const settings=createStore<Settings>(loadSettings())
export const updateSettings=(p:Partial<Settings>)=>{ settings.set(s=>({...s,...p})); try{ localStorage.setItem('vg-settings',JSON.stringify(settings.get())) }catch{ /* storage unavailable */ } }

/* ---- persisted demo data (metadata only: never audio, never embeddings) ---- */
function persisted<T extends unknown[]>(key:string,seed:T){
  let init:T=seed
  if(settings.get().persistData){ try{ const p=JSON.parse(localStorage.getItem(key)??'null') as {v?:number;data?:unknown}|null; if(p&&p.v===1&&Array.isArray(p.data)) init=p.data as T }catch{ /* corrupt: use seed */ } }
  const st=createStore<T>(init)
  const save=()=>{ try{ if(settings.get().persistData) localStorage.setItem(key,JSON.stringify({v:1,data:st.get()})) }catch{ /* storage unavailable */ } }
  const wipe=()=>{ try{ localStorage.removeItem(key) }catch{ /* ignore */ } }
  return { get:st.get, use:st.use, set:(f:(p:T)=>T)=>{ st.set(f); save() }, save, wipe, seed }
}
export const profiles=persisted<Profile[]>('vg-profiles',[
  {id:'SPK-1001',name:'A. Sharma (demo)',description:'Executive – finance approvals',enrolledAt:'2026-11-02',lastVerification:'2026-12-05',refFile:'sample.wav',refDuration:14},
  {id:'SPK-1002',name:'R. Iyer (demo)',description:'Customer support lead',enrolledAt:'2026-11-18',lastVerification:null,refFile:'sample2.wav',refDuration:11}])
export const verifications=persisted<VerificationRec[]>('vg-verifications',[])
export const incidents=persisted<Incident[]>('vg-incidents',[
  {id:'INC-2001',time:'2026-12-08 09:14',session:'S-1042',risk:'HIGH',category:'Suspected synthetic voice',description:'Caller requested an urgent fund transfer; voice flagged as likely synthetic.',evidence:['S-1042 audio ref','Score log'],action:'Block the request and call back on a known number.',status:'New',notes:[]},
  {id:'INC-2002',time:'2026-12-07 17:40',session:'S-1039',risk:'HIGH',category:'Speaker identity mismatch',description:'Claimed executive identity did not match enrolled profile.',evidence:['S-1039 audio ref'],action:'Escalate to security team.',status:'Investigating',notes:['Contacted the real executive.']},
  {id:'INC-2003',time:'2026-12-06 11:02',session:'S-1031',risk:'MEDIUM',category:'Possible replay attack',description:'Channel artefacts consistent with replayed audio.',evidence:['S-1031 audio ref'],action:'Request live challenge phrase.',status:'Resolved',notes:[]},
  {id:'INC-2004',time:'2026-12-05 15:25',session:'S-1022',risk:'MEDIUM',category:'Unverified sensitive action',description:'Password reset requested by voice without verification.',evidence:[],action:'Require verification for sensitive actions.',status:'Dismissed',notes:[]}])
export const notifications=persisted<AppNotification[]>('vg-notifications',[
  {id:'N1',text:'High-risk incident INC-2001 needs review (demo)',time:'09:15',read:false,to:'/app/incidents?id=INC-2001'},
  {id:'N2',text:'Profile SPK-1002 has never been verified (demo)',time:'08:40',read:false,to:'/app/profiles?id=SPK-1002'},
  {id:'N3',text:'Backend not connected: running in demo mode',time:'08:00',read:false,to:'/app/live'}])
export const pushNotification=(text:string,to:string)=>notifications.set(l=>[{id:String(Date.now()),text,time:new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}),read:false,to},...l].slice(0,30))
const all=()=>[profiles,verifications,incidents,notifications]
export function setPersist(on:boolean){ updateSettings({persistData:on}); all().forEach(s=>on?s.save():s.wipe()) }
export function resetDemoData(){ profiles.set(()=>profiles.seed); verifications.set(()=>verifications.seed); incidents.set(()=>incidents.seed); notifications.set(()=>notifications.seed) }
