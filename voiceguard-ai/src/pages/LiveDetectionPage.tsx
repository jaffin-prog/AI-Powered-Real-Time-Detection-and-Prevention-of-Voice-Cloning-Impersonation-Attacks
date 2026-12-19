import { useEffect, useRef, useState } from 'react'
import { Mic, Square, FlaskConical, Plug, Unplug } from 'lucide-react'
import { useMicrophone } from '../hooks/useMicrophone'
import Waveform from '../components/common/Waveform'
import { DemoTag, RiskBadge } from '../components/common/Badge'
import { predict, parseLiveResult } from '../services/detectionService'
import { connectLiveSocket, isDemo, LIVE_URL } from '../services/api'
import type { LiveSocket, LiveStatus } from '../services/api'
import { fmtDur } from '../utils'
import type { DetectionState, PredictResponse } from '../types'
const wsText:Record<LiveStatus,string>={disconnected:`Not connected. Live inference needs the FastAPI backend at ${LIVE_URL}.`,connecting:'Connecting to backend…',
  connected:'Connected. Results from the backend are labelled BACKEND RESULT.',reconnecting:'Backend disconnected or unreachable. Retrying with backoff…',error:'Connection error. Backend unreachable.'}
export default function LiveDetectionPage(){
  const mic=useMicrophone(); const [demoState,setDemoState]=useState<DetectionState|null>(null); const [result,setResult]=useState<PredictResponse|null>(null)
  const [ws,setWs]=useState<LiveStatus>('disconnected'); const sock=useRef<LiveSocket|null>(null); const [note,setNote]=useState(''); const [streamOn,setStreamOn]=useState(false); const [dev,setDev]=useState('')
  useEffect(()=>()=>sock.current?.close(),[])
  useEffect(()=>{ const s=mic.stream.current; if(!streamOn||mic.status!=='active'||ws!=='connected'||!s||typeof MediaRecorder==='undefined') return
    const r=new MediaRecorder(s); r.ondataavailable=e=>{ if(e.data.size) sock.current?.send(e.data) }; r.start(1000)
    return()=>{ if(r.state!=='inactive') r.stop() } },[streamOn,mic.status,mic.stream,ws])
  const connect=()=>{ setNote(''); sock.current?.close()
    sock.current=connectLiveSocket(d=>{ const r=parseLiveResult(d); if(r){ setResult(r); setDemoState(null); setNote('') } else setNote('Ignored an invalid message from the backend.') },setWs) }
  const disconnect=()=>{ sock.current?.close(); sock.current=null; setStreamOn(false) }
  const runDemo=async()=>{ setResult(null); setDemoState('ANALYZING'); setResult(await predict(new Blob())); setDemoState('RESULT_AVAILABLE') }
  const state:DetectionState=demoState??(result?'RESULT_AVAILABLE':mic.status==='requesting'?'WAITING_FOR_PERMISSION':mic.status==='active'?'RECORDING':mic.status==='idle'?(mic.devices.length?'READY':'IDLE'):'ERROR')
  const color=result?.risk==='HIGH'?'text-danger':result?.risk==='MEDIUM'?'text-warn':'text-ok'
  const live=ws==='connected'
  return(<div className="space-y-6 max-w-7xl">
    <div><h2 className="font-display text-2xl font-bold">Live Voice Detection</h2>
      <p className="text-muted text-sm">Analyse incoming speech streams and identify potential synthetic voice impersonation.</p></div>
    <section className="panel space-y-2" aria-label="Backend connection"><div className="flex flex-wrap items-center gap-3"><h3 className="font-semibold">Backend connection</h3>
      <span className={`text-xs px-2 py-0.5 rounded ${live?'bg-ok/15 text-ok':ws==='disconnected'?'bg-elev text-muted':'bg-danger/15 text-danger'}`}>{ws.toUpperCase()}</span>
      {isDemo&&<DemoTag text="APP MODE: DEMO"/>}
      {ws==='disconnected'?<button className="btn-ghost ml-auto" onClick={connect}><Plug size={16}/>Connect backend</button>:<button className="btn-ghost ml-auto" onClick={disconnect}><Unplug size={16}/>Disconnect</button>}</div>
      <p role="status" className={`text-sm ${live?'text-ok':ws==='disconnected'?'text-muted':'text-danger'}`}>{wsText[ws]}</p>
      <label className="flex gap-2 text-sm items-start"><input type="checkbox" checked={streamOn} disabled={!live||mic.status!=='active'} onChange={e=>setStreamOn(e.target.checked)}/>
        <span>Stream microphone audio to the backend (off by default; audio leaves this browser only while checked, connected and recording).</span></label>
      {note&&<p role="alert" className="text-warn text-sm">{note}</p>}</section>
    <div className="grid lg:grid-cols-3 gap-4">
      <section className="panel space-y-3"><h3 className="font-semibold">Audio Input</h3>
        {mic.devices.length>0&&<select className="input" aria-label="Input device" value={dev} disabled={mic.status==='active'} onChange={e=>setDev(e.target.value)}><option value="">Default microphone</option>{mic.devices.map(d=><option key={d.deviceId} value={d.deviceId}>{d.label||`Microphone ${d.deviceId.slice(0,6)}`}</option>)}</select>}
        <Waveform buf={mic.buf} active={mic.status==='active'}/>
        <div className="h-2 bg-elev rounded" role="meter" aria-label="Audio level" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(mic.level*100)}><div className="h-2 bg-cyan rounded transition-all" style={{width:`${mic.level*100}%`}}/></div>
        <p className="text-xs text-muted">{mic.status==='active'&&<span className="text-danger">● Recording · </span>}Level meter · {fmtDur(mic.seconds)} · state: <span data-testid="state">{state}</span></p>
        {mic.status==='denied'&&<p role="alert" className="text-danger text-sm">Microphone permission denied. Allow access in your browser settings.</p>}
        {mic.status==='error'&&<p role="alert" className="text-danger text-sm">Microphone unavailable on this device or browser.</p>}
        <div className="flex gap-2"><button className="btn" onClick={()=>{setDemoState(null);setResult(null);void mic.start(dev||undefined)}} disabled={mic.status==='active'||mic.status==='requesting'}><Mic size={16}/>Start microphone</button>
          <button className="btn-ghost" onClick={mic.stop} disabled={mic.status!=='active'}><Square size={16}/>Stop</button></div>
        <p className="text-xs text-muted">Audio is processed locally for visualisation. Nothing is uploaded or saved unless you enable streaming above.</p></section>
      <section className="panel space-y-3"><h3 className="font-semibold">AI Analysis</h3>
        {!result?<p className="text-sm text-muted">{mic.status==='active'?(live?'Waiting for a result from the backend…':'Microphone is live. Real-time inference requires the FastAPI backend (not connected).'):'Start the microphone or run demo mode.'}</p>:<>
          <div className="flex gap-2 items-center">{result.source==='demo'?<DemoTag text="SIMULATED RESULT"/>:<span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-ok/15 text-ok">BACKEND RESULT</span>}<span className="text-xs text-muted">model: {result.modelVersion}</span></div>
          <p>Synthetic probability <b className="font-display">{(result.syntheticScore*100).toFixed(0)}%</b></p>
          <p>Genuine probability <b className="font-display">{(result.genuineScore*100).toFixed(0)}%</b></p></>}
        <p className="text-sm text-muted">Speaker verification: awaiting backend. Audio quality: awaiting backend.</p></section>
      <section className="panel space-y-3"><h3 className="font-semibold">Risk Assessment</h3>
        {result?<><p className={`font-display text-4xl font-bold ${color}`}>{(result.syntheticScore*100).toFixed(0)}</p><RiskBadge risk={result.risk}/>
          <p className="text-sm text-muted">{result.source==='demo'?'Illustrative only. ':''}{result.risk==='HIGH'?'Recommended: verify the caller through a separate trusted channel.':'Recommended: continue to monitor.'}</p></>
          :<p className="text-sm text-muted">No result yet. Microphone capture alone does not produce a prediction until the backend is connected.</p>}
        <button className="btn-ghost" onClick={()=>void runDemo()} disabled={demoState==='ANALYZING'}><FlaskConical size={16}/>{demoState==='ANALYZING'?'Analysing (demo)…':'Run DEMO MODE'}</button></section>
    </div></div>)
}
