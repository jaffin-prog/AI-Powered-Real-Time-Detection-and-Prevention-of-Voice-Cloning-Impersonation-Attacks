import { useState } from 'react'
import { Loader2, Download } from 'lucide-react'
import AudioPicker from '../components/common/AudioPicker'
import type { AudioInfo } from '../components/common/AudioPicker'
import { PageHeader } from '../components/common/ui'
import { DemoTag, RiskBadge } from '../components/common/Badge'
import { analyzeAudio } from '../services/analysisService'
import { ApiError } from '../services/api'
import { actionsFor, download, toCsv, fmtDur } from '../utils'
import { toast } from '../store'
import type { AnalysisResult } from '../types'
export default function AudioAnalysisPage(){
  const [audio,setAudio]=useState<AudioInfo|null>(null); const [busy,setBusy]=useState(false); const [res,setRes]=useState<AnalysisResult|null>(null); const [err,setErr]=useState('')
  const run=async()=>{ if(!audio) return; setBusy(true); setErr(''); setRes(null)
    try{ setRes(await analyzeAudio(audio.file)) }catch(e){ setErr(e instanceof ApiError?e.message:'Analysis failed') } finally{ setBusy(false) } }
  const report=()=>{ if(!res||!audio) return
    download('voiceguard-report.csv',toCsv([['VOICEGUARD AI analysis report'],['Source',res.source==='demo'?'SIMULATED DEMO – not an AI prediction':'Backend'],['File',audio.file.name],['Duration',fmtDur(audio.duration)],['Sample rate',`${audio.sampleRate}${audio.rateEstimated?' (decoder rate)':''}`],['Channels',audio.channels],
      ['Synthetic score',res.syntheticScore],['Genuine score',res.genuineScore],['Risk',res.risk],['Model',res.modelVersion],['Processing ms',res.processingMs]])); toast('Report downloaded') }
  return(<div className="space-y-6 max-w-5xl"><PageHeader title="Audio Analysis" desc="Upload a recording to assess synthetic speech risk."/>
    <div className="grid lg:grid-cols-2 gap-4">
      <section className="panel space-y-3"><h3 className="font-semibold">Upload</h3><AudioPicker onChange={a=>{setAudio(a);setRes(null)}}/>
        <button className="btn" disabled={!audio||busy} onClick={()=>void run()}>{busy&&<Loader2 size={16} className="animate-spin"/>}{busy?'Analysing…':'Analyze Audio'}</button>
        {err&&<p role="alert" className="text-danger text-sm">{err}</p>}</section>
      <section className="panel space-y-3"><h3 className="font-semibold">Results</h3>
        {busy&&<div className="space-y-2" aria-busy="true">{[70,90,50].map(w=><div key={w} className="h-4 bg-elev rounded animate-pulse" style={{width:`${w}%`}}/>)}</div>}
        {!busy&&!res&&<p className="text-sm text-muted">Upload a file and run analysis. Results appear here.</p>}
        {res&&<>{res.source==='demo'&&<DemoTag text="SIMULATED – NOT A REAL AI PREDICTION"/>}
          <p>Synthetic probability <b className="font-display">{(res.syntheticScore*100).toFixed(0)}%</b> · Genuine <b className="font-display">{(res.genuineScore*100).toFixed(0)}%</b></p>
          <p className="text-sm">Speaker verification: {res.verification}</p><RiskBadge risk={res.risk}/>
          <p className="text-sm text-muted">{res.explanation}</p>
          <ul className="text-sm list-disc pl-5">{actionsFor(res.risk).map(a=><li key={a}>{a}</li>)}</ul>
          <p className="text-xs text-muted">Model: {res.modelVersion} · Processing: {res.processingMs} ms</p>
          <button className="btn-ghost" onClick={report}><Download size={16}/>Download report (CSV)</button></>}
      </section></div></div>)
}
