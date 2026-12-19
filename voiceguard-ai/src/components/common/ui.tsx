import type { ReactNode } from 'react'
import { DemoTag } from './Badge'
export const PageHeader=({title,desc,demo}:{title:string;desc:string;demo?:boolean})=>
  <div><h2 className="font-display text-2xl font-bold">{title} {demo&&<DemoTag/>}</h2><p className="text-muted text-sm">{desc}</p></div>
export const Stat=({label,value,tag}:{label:string;value:ReactNode;tag?:boolean})=>
  <div className="panel"><p className="font-display text-3xl font-bold">{value}</p><p className="text-sm text-muted">{label} {tag&&<DemoTag/>}</p></div>
export const Toggle=({label,checked,onChange}:{label:string;checked:boolean;onChange:(v:boolean)=>void})=>
  <label className="flex items-center justify-between gap-4 py-2 text-sm">{label}
    <button type="button" role="switch" aria-checked={checked} onClick={()=>onChange(!checked)} className={`w-10 h-6 rounded-full p-0.5 transition-colors ${checked?'bg-brand':'bg-elev'}`}>
      <span className={`block w-5 h-5 rounded-full bg-white transition-transform ${checked?'translate-x-4':''}`}/></button></label>
export const Empty=({text}:{text:string})=><p className="text-sm text-muted py-6 text-center">{text}</p>
