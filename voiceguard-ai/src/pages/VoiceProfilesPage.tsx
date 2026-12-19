import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import AudioPicker from '../components/common/AudioPicker'
import type { AudioInfo } from '../components/common/AudioPicker'
import { PageHeader, Empty } from '../components/common/ui'
import { DemoTag } from '../components/common/Badge'
import { profiles, toast, verifications } from '../store'
import { uid, fmtDur } from '../utils'
export default function VoiceProfilesPage(){
  const list=profiles.use(); const [form,setForm]=useState(false); const [editId,setEditId]=useState<string|null>(null)
  const [name,setName]=useState(''); const [desc,setDesc]=useState(''); const [consent,setConsent]=useState(false); const [audio,setAudio]=useState<AudioInfo|null>(null)
  const [sel,setSel]=useState<string|null>(null); const [sp]=useSearchParams();
  useEffect(()=>{ const id=sp.get('id'); if(id) setSel(id) },[sp]); const [key,setKey]=useState(0)
  const reset=()=>{ setForm(false); setEditId(null); setName(''); setDesc(''); setConsent(false); setAudio(null); setKey(k=>k+1) }
  const save=()=>{ if(!name.trim()) return toast('Speaker name is required')
    if(editId){ profiles.set(p=>p.map(x=>x.id===editId?{...x,name:name.trim(),description:desc,...(audio?{refFile:audio.file.name,refDuration:audio.duration}:{})}:x)); toast('Profile updated'); return reset() }
    if(!consent) return toast('Consent confirmation is required'); if(!audio) return toast('A reference recording is required')
    profiles.set(p=>[{id:uid('SPK'),name:name.trim(),description:desc,enrolledAt:new Date().toISOString().slice(0,10),lastVerification:null,refFile:audio.file.name,refDuration:audio.duration},...p]); toast('Profile registered (demo state, no biometric data stored)'); reset() }
  const edit=(id:string)=>{ const p=list.find(x=>x.id===id); if(!p) return; setEditId(id); setName(p.name); setDesc(p.description); setForm(true) }
  const del=(id:string)=>{ if(!window.confirm('Delete this voice profile and its verification history?')) return
    profiles.set(l=>l.filter(x=>x.id!==id)); verifications.set(v=>v.filter(r=>r.profileId!==id)); if(sel===id) setSel(null); toast('Profile deleted') }
  const s=list.find(x=>x.id===sel)
  return(<div className="space-y-6 max-w-6xl"><div className="flex flex-wrap justify-between gap-3"><PageHeader title="Voice Profiles" desc="Register and manage authorised speaker identities." demo/>
    <button className="btn" onClick={()=>setForm(true)}><Plus size={16}/>Register speaker</button></div>
    {form&&<section className="panel space-y-3"><h3 className="font-semibold">{editId?'Edit profile':'Register new speaker'}</h3>
      <input className="input" placeholder="Speaker name" aria-label="Speaker name" value={name} onChange={e=>setName(e.target.value)}/>
      <textarea className="input" placeholder="Description" aria-label="Description" value={desc} onChange={e=>setDesc(e.target.value)}/>
      <AudioPicker key={key} allowRecord onChange={setAudio}/>
      {!editId&&<label className="flex gap-2 text-sm"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/>The speaker has given explicit consent to voice enrolment and can request deletion at any time.</label>}
      <div className="flex gap-2"><button className="btn" onClick={save}>{editId?'Save changes':'Enrol speaker'}</button><button className="btn-ghost" onClick={reset}>Cancel</button></div></section>}
    {list.length===0?<Empty text="No voice profiles yet. Register a speaker to begin."/>:
    <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">{list.map(p=><div key={p.id} className={`panel space-y-1 cursor-pointer ${sel===p.id?'border-brand':''}`} onClick={()=>setSel(p.id)}>
      <p className="font-semibold">{p.name}</p><p className="text-xs text-muted">{p.id} · Enrolled {p.enrolledAt}</p><p className="text-xs text-ok">ENROLLED</p>
      <p className="text-xs text-muted">Last verification: {p.lastVerification??'never'}</p>
      <div className="flex gap-2 pt-2"><button aria-label="Edit profile" className="btn-ghost" onClick={e=>{e.stopPropagation();edit(p.id)}}><Pencil size={14}/></button>
        <button aria-label="Delete profile" className="btn-ghost" onClick={e=>{e.stopPropagation();del(p.id)}}><Trash2 size={14}/></button></div></div>)}</div>}
    {s&&<section className="panel text-sm space-y-1"><h3 className="font-semibold">Profile details <DemoTag/></h3><p>Name: {s.name}</p><p>ID: {s.id}</p><p>Description: {s.description||'—'}</p>
      <p>Reference: {s.refFile} ({fmtDur(s.refDuration)})</p><p className="text-muted">Voice embeddings are never exposed in the frontend.</p></section>}
  </div>)
}
