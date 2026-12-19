import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import AudioPicker from '../components/common/AudioPicker'
import type { AudioInfo } from '../components/common/AudioPicker'
import { PageHeader, Empty } from '../components/common/ui'
import { DemoTag } from '../components/common/Badge'
import { profiles, verifications, toast } from '../store'
import { verifySpeaker } from '../services/speakerService'
import type { VerifyResult } from '../services/speakerService'
import { uid, nowStr } from '../utils'
const col={'VERIFIED':'text-ok','NOT VERIFIED':'text-danger','INCONCLUSIVE':'text-warn'}
export default function VerificationPage(){
  const list=profiles.use(); const hist=verifications.use(); const [id,setId]=useState(''); const [audio,setAudio]=useState<AudioInfo|null>(null); const [busy,setBusy]=useState(false); const [res,setRes]=useState<VerifyResult|null>(null)
  const run=async()=>{ const p=list.find(x=>x.id===id); if(!p||!audio) return; setBusy(true); setRes(null)
    try{ const r=await verifySpeaker(p.id,audio.file); setRes(r); const time=nowStr()
      verifications.set(v=>[{id:uid('VER'),profileId:p.id,speaker:p.name,score:r.score,outcome:r.outcome,time,source:r.source},...v]); profiles.set(l=>l.map(x=>x.id===p.id?{...x,lastVerification:new Date().toISOString().slice(0,10)}:x))
    }catch{ toast('Verification failed: backend unavailable') } finally{ setBusy(false) } }
  return(<div className="space-y-6 max-w-5xl"><PageHeader title="Speaker Verification" desc="Compare a recording against an enrolled voice profile." demo/>
    {list.length===0?<div className="panel"><Empty text="No enrolled speakers."/><p className="text-center"><Link to="/app/profiles" className="btn">Register a speaker</Link></p></div>:
    <div className="grid lg:grid-cols-2 gap-4"><section className="panel space-y-3"><select className="input" aria-label="Enrolled speaker" value={id} onChange={e=>setId(e.target.value)}><option value="">Select enrolled speaker…</option>{list.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
      <AudioPicker allowRecord onChange={a=>{setAudio(a);setRes(null)}}/>
      <button className="btn" disabled={!id||!audio||busy} onClick={()=>void run()}>{busy&&<Loader2 size={16} className="animate-spin"/>}Run demo verification</button></section>
      <section className="panel space-y-2"><h3 className="font-semibold">Result</h3>{!res?<p className="text-sm text-muted">No result yet.</p>:<>
        {res.source==='demo'&&<DemoTag text="SIMULATED SCORE"/>}<p className="font-display text-3xl">{(res.score*100).toFixed(0)}% similarity</p><p className={`font-bold ${col[res.outcome]}`}>{res.outcome}</p></>}
        <p className="text-xs text-muted">Voice similarity alone does not guarantee identity. Use it as one signal alongside other verification.</p></section></div>}
    <section className="panel overflow-x-auto"><h3 className="font-semibold mb-2">Verification history</h3>{hist.length===0?<Empty text="No verification attempts yet."/>:
      <table className="w-full text-sm min-w-[480px]"><thead className="text-muted text-left"><tr><th>Speaker</th><th>Similarity</th><th>Outcome</th><th>Time</th><th>Source</th></tr></thead>
      <tbody>{hist.map(h=><tr key={h.id} className="border-t border-slate-400/10"><td className="py-2">{h.speaker}</td><td>{(h.score*100).toFixed(0)}%</td><td className={col[h.outcome]}>{h.outcome}</td><td>{h.time}</td><td>{h.source==='demo'?'Simulated':'Backend'}</td></tr>)}</tbody></table>}</section></div>)
}
