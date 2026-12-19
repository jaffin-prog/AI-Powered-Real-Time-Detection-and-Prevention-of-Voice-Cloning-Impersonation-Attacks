import { useEffect, useRef, useState } from 'react'
import { Upload, Mic, Square, X } from 'lucide-react'
import { fmtDur } from '../../utils'
export interface AudioInfo{ file:File; url:string; duration:number; sampleRate:number; rateEstimated:boolean; channels:number; peaks:number[] }
const MAX=20*1024*1024
export default function AudioPicker({onChange,allowRecord}:{onChange:(a:AudioInfo|null)=>void;allowRecord?:boolean}){
  const [info,setInfo]=useState<AudioInfo|null>(null); const [err,setErr]=useState(''); const [drag,setDrag]=useState(false)
  const [rec,setRec]=useState<MediaRecorder|null>(null); const input=useRef<HTMLInputElement>(null); const urlRef=useRef<string|null>(null)
  useEffect(()=>()=>{ if(urlRef.current) URL.revokeObjectURL(urlRef.current) },[])
  const clear=()=>{ urlRef.current=null; setInfo(p=>{ if(p) URL.revokeObjectURL(p.url); return null }); onChange(null); if(input.current) input.current.value='' }
  const load=async(file:File)=>{ setErr('')
    if(!(/^audio\//.test(file.type)||/\.(wav|mp3|ogg|m4a|webm)$/i.test(file.name))) return setErr('Unsupported format. Use WAV, MP3, OGG, M4A or WebM.')
    if(file.size===0) return setErr('File is empty.')
    if(file.size>MAX) return setErr('File exceeds the 20 MB limit.')
    try{ const ab=await file.arrayBuffer(); const tag=(o:number)=>ab.byteLength>o+4?String.fromCharCode(...new Uint8Array(ab,o,4)):''
      // decodeAudioData resamples to the AudioContext rate, so read the file's own rate from the WAV header when possible
      const native=tag(0)==='RIFF'&&tag(8)==='WAVE'&&tag(12)==='fmt '&&ab.byteLength>=28?new DataView(ab).getUint32(24,true):0
      const ctx=new AudioContext(); const buf=await ctx.decodeAudioData(ab); void ctx.close()
      const d=buf.getChannelData(0); const n=120, step=Math.floor(d.length/n)||1
      const peaks=Array.from({length:n},(_,i)=>{ let m=0; for(let j=i*step;j<(i+1)*step&&j<d.length;j++) m=Math.max(m,Math.abs(d[j])); return m })
      const a:AudioInfo={file,url:URL.createObjectURL(file),duration:buf.duration,sampleRate:native||buf.sampleRate,rateEstimated:!native,channels:buf.numberOfChannels,peaks}
      urlRef.current=a.url; setInfo(p=>{ if(p) URL.revokeObjectURL(p.url); return a }); onChange(a)
    }catch{ setErr('Could not decode this audio file. It may be corrupt or unsupported by this browser.') } }
  const toggleRec=async()=>{ if(rec){ rec.stop(); return }
    try{ const s=await navigator.mediaDevices.getUserMedia({audio:true}); const chunks:Blob[]=[]; const r=new MediaRecorder(s)
      r.ondataavailable=e=>chunks.push(e.data)
      r.onstop=()=>{ s.getTracks().forEach(t=>t.stop()); setRec(null); void load(new File(chunks,'recording.webm',{type:r.mimeType||'audio/webm'})) }
      r.start(); setRec(r) }catch{ setErr('Microphone permission denied or unavailable.') } }
  const max=Math.max(0.01,...(info?.peaks??[]))
  return(<div className="space-y-3">
    {!info&&<div onDragOver={e=>{e.preventDefault();setDrag(true)}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);const f=e.dataTransfer.files[0]; if(f) void load(f)}}
      className={`border-2 border-dashed rounded-xl p-6 text-center ${drag?'border-cyan bg-cyan/5':'border-slate-400/25'}`}>
      <Upload className="mx-auto text-cyan mb-2"/><p className="text-sm">Drag and drop audio here</p><p className="text-xs text-muted mb-3">WAV, MP3, OGG, M4A, WebM · max 20 MB</p>
      <div className="flex gap-2 justify-center flex-wrap"><button type="button" className="btn-ghost" onClick={()=>input.current?.click()}>Choose file</button>
        {allowRecord&&<button type="button" className="btn-ghost" onClick={()=>void toggleRec()}>{rec?<><Square size={14}/>Stop recording</>:<><Mic size={14}/>Record</>}</button>}</div>
      {rec&&<p className="text-xs text-danger mt-2">● Recording… (kept in your browser only)</p>}</div>}
    <input ref={input} type="file" accept="audio/*,.wav,.mp3" hidden onChange={e=>{const f=e.target.files?.[0]; if(f) void load(f)}}/>
    {err&&<p role="alert" className="text-danger text-sm">{err}</p>}
    {info&&<div className="space-y-2"><div className="flex justify-between text-sm"><span className="truncate">{info.file.name}</span><button aria-label="Remove file" onClick={clear}><X size={16}/></button></div>
      <svg viewBox="0 0 120 40" preserveAspectRatio="none" className="w-full h-20 bg-bg2 rounded-lg" aria-label="Audio waveform">{info.peaks.map((p,i)=><rect key={i} x={i} y={20-(p/max)*18} width={0.7} height={Math.max(0.5,(p/max)*36)} fill="#22D3EE"/>)}</svg>
      <audio controls src={info.url} className="w-full"/>
      <p className="text-xs text-muted">{fmtDur(info.duration)} · {info.sampleRate} Hz{info.rateEstimated?' (decoder rate)':''} · {info.channels} ch · {(info.file.size/1024).toFixed(0)} KB</p></div>}
  </div>)
}
