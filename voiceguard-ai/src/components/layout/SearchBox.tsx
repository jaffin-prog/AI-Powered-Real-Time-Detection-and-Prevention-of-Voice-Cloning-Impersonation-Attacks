import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { navItems } from './nav'
import { incidents, profiles } from '../../store'
import { threats } from '../../services/threatService'
import { useDismiss } from '../../hooks/useDismiss'
export default function SearchBox(){
  const [q,setQ]=useState(''); const [open,setOpen]=useState(false); const go=useNavigate(); const ref=useRef<HTMLDivElement>(null)
  const inc=incidents.use(), pro=profiles.use(); useDismiss(ref,()=>setOpen(false))
  const items=useMemo(()=>{ const s=q.trim().toLowerCase(); if(!s) return []
    const all=[...navItems.map(p=>({label:p.label,sub:'Page',to:p.to})),...inc.map(i=>({label:`${i.id} · ${i.category}`,sub:'Incident',to:`/app/incidents?id=${i.id}`})),
      ...pro.map(p=>({label:p.name,sub:`Profile ${p.id}`,to:`/app/profiles?id=${p.id}`})),...threats.map(t=>({label:`${t.id} · ${t.category}`,sub:'Threat',to:`/app/threats?id=${t.id}`}))]
    return all.filter(x=>`${x.label} ${x.sub}`.toLowerCase().includes(s)).slice(0,8) },[q,inc,pro])
  const pick=(to:string)=>{ go(to); setQ(''); setOpen(false) }
  return(<div ref={ref} className="relative flex-1 min-w-0 max-w-sm">
    <Search size={16} className="absolute left-3 top-2.5 text-muted"/>
    <input className="input pl-9" placeholder="Search pages, incidents, profiles…" aria-label="Global search" value={q}
      onChange={e=>{setQ(e.target.value);setOpen(true)}} onFocus={()=>setOpen(true)} onKeyDown={e=>{ if(e.key==='Enter'&&items[0]) pick(items[0].to) }}/>
    {open&&q.trim()&&<ul role="listbox" className="absolute z-30 mt-1 w-full min-w-[16rem] bg-elev border border-slate-400/20 rounded-lg shadow-lg overflow-hidden">
      {items.length===0?<li className="px-3 py-2 text-sm text-muted">No results</li>:items.map(i=><li key={i.to} role="option" aria-selected="false">
        <button className="w-full text-left px-3 py-2 text-sm hover:bg-card" onClick={()=>pick(i.to)}>{i.label}<span className="block text-xs text-muted">{i.sub}</span></button></li>)}</ul>}
  </div>)
}
