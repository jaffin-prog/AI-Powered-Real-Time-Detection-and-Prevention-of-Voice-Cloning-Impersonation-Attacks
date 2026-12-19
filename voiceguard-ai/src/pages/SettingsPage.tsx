import { useNavigate } from 'react-router-dom'
import type { ReactNode } from 'react'
import { PageHeader, Toggle } from '../components/common/ui'
import { settings, updateSettings, profiles, verifications, incidents, notifications, setPersist, resetDemoData, toast } from '../store'
import type { Settings } from '../store'
const Sec=({t,children}:{t:string;children:ReactNode})=><section className="panel space-y-2"><h3 className="font-semibold">{t}</h3>{children}</section>
type SK='theme'|'language'|'timezone'
const Sel=({k,opts,label,note,v}:{k:SK;opts:string[];label:string;note?:string;v:Settings})=>
  <label className="block text-sm">{label}<select className="input mt-1" value={v[k]} onChange={e=>updateSettings({[k]:e.target.value})}>{opts.map(o=><option key={o}>{o}</option>)}</select>{note&&<span className="text-xs text-muted">{note}</span>}</label>
type RK='sensitivity'|'medium'|'high'
const Rng=({k,label,v}:{k:RK;label:string;v:Settings})=>{
  const change=(n:number)=>updateSettings(k==='medium'?{medium:Math.min(n,v.high-1)}:k==='high'?{high:Math.max(n,v.medium+1)}:{sensitivity:n})
  return <label className="block text-sm">{label}: {v[k]}<input type="range" className="w-full" min={0} max={100} value={v[k]} onChange={e=>change(+e.target.value)}/></label> }
export default function SettingsPage(){
  const s=settings.use(); const nav=useNavigate()
  const wipe=(what:string,fn:()=>void)=>{ if(window.confirm(`Delete ${what}? This cannot be undone.`)){ fn(); toast(`${what} deleted`) } }
  return(<div className="space-y-4 max-w-3xl"><PageHeader title="Settings" desc="Preferences are saved automatically in this browser."/>
    <Sec t="General"><Sel v={s} k="theme" label="Theme" opts={['Dark']} note="Only the dark theme is available."/><Sel v={s} k="language" label="Language" opts={['English','Hindi','Tamil']} note="Preference is stored; interface translation is not implemented."/>
      <Sel v={s} k="timezone" label="Timezone" opts={['Asia/Kolkata','UTC','America/New_York']} note="Used for timestamps on new verification records."/></Sec>
    <Sec t="Audio"><Rng v={s} k="sensitivity" label="Input sensitivity (level meter gain)"/><Toggle label="Noise suppression (browser)" checked={s.noiseSuppression} onChange={x=>updateSettings({noiseSuppression:x})}/>
      <Toggle label="Echo cancellation (browser)" checked={s.echoCancel} onChange={x=>updateSettings({echoCancel:x})}/><p className="text-xs text-muted">Applied the next time the microphone is started.</p></Sec>
    <Sec t="Detection"><Rng v={s} k="medium" label="Medium-risk threshold (%)"/><Rng v={s} k="high" label="High-risk threshold (%)"/>
      <Toggle label="Auto-create incidents for high risk (not yet implemented)" checked={s.autoIncident} onChange={x=>updateSettings({autoIncident:x})}/>
      <p className="text-xs text-muted">Thresholds map a synthetic-speech score to a risk level in the UI. They do not change any model.</p></Sec>
    <Sec t="Privacy & data"><Toggle label="Keep demo profiles, incidents and history in this browser" checked={s.persistData} onChange={setPersist}/>
      <p className="text-xs text-muted">Only metadata is stored (names, IDs, dates, notes). Audio files and voice embeddings are never stored by this prototype. Turning this off removes the saved copies.</p>
      <div className="flex flex-wrap gap-2">
        <button className="btn-ghost" onClick={()=>wipe('all voice profiles',()=>profiles.set(()=>[]))}>Delete profiles</button>
        <button className="btn-ghost" onClick={()=>wipe('verification history',()=>verifications.set(()=>[]))}>Delete verification history</button>
        <button className="btn-ghost" onClick={()=>wipe('all incidents',()=>incidents.set(()=>[]))}>Delete incidents</button>
        <button className="btn-ghost" onClick={()=>wipe('all notifications',()=>notifications.set(()=>[]))}>Delete notifications</button>
        <button className="btn-ghost" onClick={()=>{ resetDemoData(); toast('Demo data restored') }}>Restore demo data</button></div></Sec>
    <Sec t="Notifications"><Toggle label="Critical threat alerts" checked={s.critical} onChange={x=>updateSettings({critical:x})}/><Toggle label="High-risk warnings" checked={s.highRisk} onChange={x=>updateSettings({highRisk:x})}/>
      <Toggle label="Incident updates (adds an in-app notification on status change)" checked={s.incidentUpdates} onChange={x=>updateSettings({incidentUpdates:x})}/></Sec>
    <Sec t="Account"><label className="block text-sm">Email<input className="input mt-1" value={s.email} onChange={e=>updateSettings({email:e.target.value})}/></label>
      <div className="flex gap-2"><button className="btn-ghost" onClick={()=>toast('Password change needs the authentication backend')}>Change password</button><button className="btn" onClick={()=>nav('/')}>Log out</button></div>
      <p className="text-xs text-muted">No real authentication exists yet; this is a local demo profile.</p></Sec></div>)
}
