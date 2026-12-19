import { useCallback, useEffect, useRef, useState } from 'react'
import { settings } from '../store'
// Typed via inference so it compiles on TS 5.5 (non-generic) and newer (generic) lib.dom typings.
const makeBuf=(n:number)=>new Float32Array(new ArrayBuffer(n*4))
export type Buf=ReturnType<typeof makeBuf>
export function useMicrophone(){
  const [status,setStatus]=useState<'idle'|'requesting'|'active'|'denied'|'error'>('idle')
  const [level,setLevel]=useState(0); const [seconds,setSeconds]=useState(0); const [devices,setDevices]=useState<MediaDeviceInfo[]>([])
  const analyser=useRef<AnalyserNode|null>(null), stream=useRef<MediaStream|null>(null), ctx=useRef<AudioContext|null>(null)
  const raf=useRef(0), timer=useRef(0), buf=useRef<Buf|null>(null)
  const stop=useCallback(()=>{ cancelAnimationFrame(raf.current); clearInterval(timer.current)
    stream.current?.getTracks().forEach(t=>t.stop()); void ctx.current?.close(); stream.current=null; ctx.current=null; analyser.current=null
    setLevel(0); setStatus(s=>s==='active'?'idle':s) },[])
  const start=useCallback(async(deviceId?:string)=>{
    if(!navigator.mediaDevices?.getUserMedia){setStatus('error');return}
    setStatus('requesting')
    try{ const {noiseSuppression,echoCancel,sensitivity}=settings.get()
      const s=await navigator.mediaDevices.getUserMedia({audio:{deviceId:deviceId?{exact:deviceId}:undefined,noiseSuppression,echoCancellation:echoCancel}}); stream.current=s
      const c=new AudioContext(); ctx.current=c; const a=c.createAnalyser(); a.fftSize=1024; c.createMediaStreamSource(s).connect(a)
      analyser.current=a; buf.current=makeBuf(a.fftSize); setSeconds(0); setStatus('active')
      void navigator.mediaDevices.enumerateDevices().then(d=>setDevices(d.filter(x=>x.kind==='audioinput')))
      timer.current=window.setInterval(()=>setSeconds(x=>x+1),1000)
      const tick=()=>{ if(analyser.current&&buf.current){ analyser.current.getFloatTimeDomainData(buf.current)
        let sum=0; for(const v of buf.current) sum+=v*v; setLevel(Math.min(1,Math.sqrt(sum/buf.current.length)*4*(sensitivity/60))) }
        raf.current=requestAnimationFrame(tick)}; tick()
    }catch(e){ setStatus((e as DOMException).name==='NotAllowedError'?'denied':'error') } },[])
  useEffect(()=>stop,[stop])
  return {status,level,seconds,start,stop,analyser,buf,stream,devices}
}
