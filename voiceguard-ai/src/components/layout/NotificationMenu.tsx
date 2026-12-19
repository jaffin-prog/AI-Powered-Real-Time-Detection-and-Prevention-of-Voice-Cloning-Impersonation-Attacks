import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { notifications } from '../../store'
import { useDismiss } from '../../hooks/useDismiss'
export default function NotificationMenu(){
  const list=notifications.use(); const [open,setOpen]=useState(false); const go=useNavigate(); const ref=useRef<HTMLDivElement>(null); useDismiss(ref,()=>setOpen(false))
  const unread=list.filter(n=>!n.read).length
  return(<div ref={ref} className="relative">
    <button aria-label={`Notifications, ${unread} unread`} aria-expanded={open} onClick={()=>setOpen(o=>!o)} className="relative p-2 text-muted hover:text-white"><Bell size={18}/>
      {unread>0&&<span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-danger text-[10px] leading-4 text-center text-white">{unread}</span>}</button>
    {open&&<div className="absolute right-0 z-30 mt-1 w-72 max-w-[calc(100vw-2rem)] bg-elev border border-slate-400/20 rounded-lg shadow-lg">
      <div className="flex justify-between px-3 py-2 text-xs text-muted border-b border-slate-400/15"><span>Notifications</span>
        <span className="flex gap-3"><button onClick={()=>notifications.set(l=>l.map(n=>({...n,read:true})))}>Mark all read</button><button onClick={()=>notifications.set(()=>[])}>Clear</button></span></div>
      {list.length===0?<p className="px-3 py-4 text-sm text-muted text-center">No notifications</p>:<ul className="max-h-72 overflow-auto">{list.map(n=><li key={n.id}>
        <button className={`w-full text-left px-3 py-2 text-sm hover:bg-card ${n.read?'text-muted':''}`} onClick={()=>{ notifications.set(l=>l.map(x=>x.id===n.id?{...x,read:true}:x)); setOpen(false); go(n.to) }}>{n.text}<span className="block text-xs text-muted">{n.time}</span></button></li>)}</ul>}</div>}
  </div>)
}
