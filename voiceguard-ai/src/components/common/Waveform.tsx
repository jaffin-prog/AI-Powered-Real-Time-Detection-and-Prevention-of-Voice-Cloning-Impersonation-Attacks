import { useEffect, useRef } from 'react'
import type { MutableRefObject } from 'react'
import type { Buf } from '../../hooks/useMicrophone'
interface P{ buf:MutableRefObject<Buf|null>; active:boolean }
// Draws ONLY real microphone samples. When inactive it shows a flat idle line.
export default function Waveform({buf,active}:P){
  const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{ const c=ref.current; if(!c) return; const g=c.getContext('2d')!; let id=0
    const draw=()=>{ g.clearRect(0,0,c.width,c.height); g.strokeStyle='#22D3EE'; g.lineWidth=2; g.beginPath()
      const b=buf.current; const n=b?.length??0
      for(let x=0;x<c.width;x++){ const v=active&&b&&n?b[Math.floor(x/c.width*n)]:0; const y=c.height/2+v*c.height/2; if(x){g.lineTo(x,y)}else{g.moveTo(x,y)} }
      g.stroke(); id=requestAnimationFrame(draw) }
    draw(); return()=>cancelAnimationFrame(id) },[active,buf])
  return <canvas ref={ref} width={600} height={120} className="w-full h-28 rounded-lg bg-bg2" aria-label="Microphone waveform"/>
}
