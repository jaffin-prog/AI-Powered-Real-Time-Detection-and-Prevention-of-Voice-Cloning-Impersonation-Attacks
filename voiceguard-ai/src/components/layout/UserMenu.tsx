import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { settings } from '../../store'
import { useDismiss } from '../../hooks/useDismiss'
export default function UserMenu(){
  const [open,setOpen]=useState(false); const ref=useRef<HTMLDivElement>(null); const go=useNavigate(); const s=settings.use(); useDismiss(ref,()=>setOpen(false))
  return(<div ref={ref} className="relative"><button aria-label="User menu" aria-expanded={open} onClick={()=>setOpen(o=>!o)} className="w-8 h-8 rounded-full bg-brand/30 text-xs font-semibold">{s.email.slice(0,2).toUpperCase()}</button>
    {open&&<div className="absolute right-0 z-30 mt-1 w-56 bg-elev border border-slate-400/20 rounded-lg shadow-lg text-sm"><p className="px-3 py-2 text-xs text-muted truncate">{s.email}<br/>Local demo profile (no authentication)</p>
      <Link to="/app/settings" onClick={()=>setOpen(false)} className="block px-3 py-2 hover:bg-card">Settings</Link>
      <button className="w-full text-left px-3 py-2 hover:bg-card" onClick={()=>go('/')}>Log out</button></div>}</div>)
}
