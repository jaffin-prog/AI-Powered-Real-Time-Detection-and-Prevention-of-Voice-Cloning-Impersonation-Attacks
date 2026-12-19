import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import DateRange from '../components/common/DateRange'
import { Download } from 'lucide-react'
import { PageHeader, Empty } from '../components/common/ui'
import { RiskBadge, DemoTag } from '../components/common/Badge'
import { incidents, toast, pushNotification, settings } from '../store'
import { download, toCsv, inRange } from '../utils'
import type { Status } from '../types'
const statuses:Status[]=['New','Investigating','Resolved','Dismissed']
export default function IncidentsPage(){
  const list=incidents.use(); const [q,setQ]=useState(''); const [f,setF]=useState<Status|'All'>('All'); const [sel,setSel]=useState<string|null>(null); const [note,setNote]=useState(''); const [from,setFrom]=useState(''); const [to,setTo]=useState(''); const [sp]=useSearchParams()
  useEffect(()=>{ const id=sp.get('id'); if(id) setSel(id) },[sp])
  const rows=useMemo(()=>list.filter(i=>(f==='All'||i.status===f)&&inRange(i.time,from,to)&&`${i.id} ${i.session} ${i.category} ${i.description}`.toLowerCase().includes(q.toLowerCase())),[list,q,f,from,to])
  const s=list.find(i=>i.id===sel)
  const setStatus=(id:string,status:Status)=>{ incidents.set(l=>l.map(i=>i.id===id?{...i,status}:i)); toast(`Status updated to ${status}`); if(settings.get().incidentUpdates) pushNotification(`${id} moved to ${status}`,`/app/incidents?id=${id}`) }
  const addNote=()=>{ if(!s||!note.trim()) return; incidents.set(l=>l.map(i=>i.id===s.id?{...i,notes:[...i.notes,note.trim()]}:i)); setNote(''); toast('Note added') }
  const exp=()=>{ download('incidents.csv',toCsv([['ID','Time','Session','Risk','Category','Status'],...rows.map(i=>[i.id,i.time,i.session,i.risk,i.category,i.status])])); toast('Incidents exported') }
  return(<div className="space-y-6 max-w-7xl"><div className="flex flex-wrap justify-between gap-3"><PageHeader title="Incident Management" desc="Investigate and resolve voice impersonation incidents." demo/><button className="btn-ghost" onClick={exp}><Download size={16}/>Export CSV</button></div>
    <div className="grid xl:grid-cols-5 gap-4"><section className="panel xl:col-span-3 space-y-3"><div className="flex flex-wrap gap-2"><input className="input max-w-xs" placeholder="Search incidents…" aria-label="Search incidents" value={q} onChange={e=>setQ(e.target.value)}/>
      <DateRange from={from} to={to} onChange={(a,b)=>{setFrom(a);setTo(b)}}/>
      {(['All',...statuses] as const).map(x=><button key={x} onClick={()=>setF(x)} className={`px-3 py-1 text-xs rounded ${f===x?'bg-brand':'bg-elev text-muted'}`}>{x}</button>)}</div>
      {rows.length===0?<Empty text="No incidents match your filters."/>:rows.map(i=><button key={i.id} onClick={()=>setSel(i.id)} className={`w-full text-left p-3 rounded-lg border ${sel===i.id?'border-brand':'border-slate-400/15'} hover:bg-elev`}>
        <div className="flex justify-between gap-2"><span className="font-semibold text-sm">{i.id} · {i.category}</span><RiskBadge risk={i.risk}/></div><p className="text-xs text-muted">{i.time} · {i.session} · {i.status}</p></button>)}</section>
      <section className="panel xl:col-span-2 text-sm space-y-2"><h3 className="font-semibold">Incident details <DemoTag/></h3>{!s?<Empty text="Select an incident."/>:<>
        <p>{s.description}</p><p className="text-muted">Evidence: {s.evidence.join(', ')||'none attached'}</p><p>Recommended: {s.action}</p>
        <label className="block">Status <select className="input mt-1" value={s.status} onChange={e=>setStatus(s.id,e.target.value as Status)}>{statuses.map(x=><option key={x}>{x}</option>)}</select></label>
        <div><p className="font-semibold">Investigation notes</p>{s.notes.length===0?<p className="text-muted">No notes yet.</p>:<ul className="list-disc pl-5">{s.notes.map((n,k)=><li key={k}>{n}</li>)}</ul>}</div>
        <textarea className="input" aria-label="New note" placeholder="Add a note…" value={note} onChange={e=>setNote(e.target.value)}/><button className="btn" onClick={addNote}>Add note</button></>}</section></div></div>)
}
