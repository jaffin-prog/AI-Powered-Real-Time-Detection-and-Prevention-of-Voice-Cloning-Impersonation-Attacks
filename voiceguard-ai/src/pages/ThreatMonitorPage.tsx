import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import DateRange from '../components/common/DateRange'
import { inRange } from '../utils'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from 'recharts'
import { PageHeader, Stat, Empty } from '../components/common/ui'
import { RiskBadge, DemoTag } from '../components/common/Badge'
import { threats } from '../services/threatService'
import type { Risk } from '../types'
const colors={HIGH:'#EF4444',MEDIUM:'#F59E0B',LOW:'#22C55E'}
export default function ThreatMonitorPage(){
  const [q,setQ]=useState(''); const [sev,setSev]=useState<Risk|'ALL'>('ALL'); const [sel,setSel]=useState<string|null>(null); const [from,setFrom]=useState(''); const [to,setTo]=useState(''); const [sp]=useSearchParams()
  useEffect(()=>{ const id=sp.get('id'); if(id) setSel(id) },[sp])
  const rows=useMemo(()=>threats.filter(t=>(sev==='ALL'||t.severity===sev)&&inRange(t.time,from,to)&&(`${t.id} ${t.session} ${t.category}`.toLowerCase().includes(q.toLowerCase()))),[q,sev,from,to])
  const byCat=Object.entries(threats.reduce<Record<string,number>>((a,t)=>({...a,[t.category]:(a[t.category]??0)+1}),{})).map(([name,value])=>({name:name.split(' ').slice(0,2).join(' '),value}))
  const bySev=(['HIGH','MEDIUM','LOW'] as const).map(s=>({name:s,value:threats.filter(t=>t.severity===s).length}))
  const t=threats.find(x=>x.id===sel)
  return(<div className="space-y-6 max-w-7xl"><PageHeader title="Threat Monitor" desc="Track suspicious voice sessions and investigate threats." demo/>
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4"><Stat tag label="Total threats" value={threats.length}/><Stat tag label="High severity" value={bySev[0].value}/><Stat tag label="Medium severity" value={bySev[1].value}/><Stat tag label="Open" value={threats.filter(x=>x.status!=='Resolved').length}/></div>
    <div className="grid lg:grid-cols-2 gap-4"><div className="panel h-64"><ResponsiveContainer><BarChart data={byCat}><XAxis dataKey="name" stroke="#94A3B8" fontSize={11}/><YAxis stroke="#94A3B8" fontSize={12}/><Tooltip contentStyle={{background:'#172338',border:'none'}}/><Bar dataKey="value" fill="#3B82F6"/></BarChart></ResponsiveContainer></div>
      <div className="panel h-64"><ResponsiveContainer><PieChart><Pie data={bySev} dataKey="value" innerRadius={50} outerRadius={80} label>{bySev.map(s=><Cell key={s.name} fill={colors[s.name]}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer></div></div>
    <div className="grid xl:grid-cols-3 gap-4"><section className="panel xl:col-span-2 overflow-x-auto space-y-3"><div className="flex flex-wrap gap-2">
      <input className="input max-w-xs" placeholder="Search threats…" aria-label="Search threats" value={q} onChange={e=>setQ(e.target.value)}/>
      <DateRange from={from} to={to} onChange={(a,b)=>{setFrom(a);setTo(b)}}/>
      {(['ALL','HIGH','MEDIUM','LOW'] as const).map(s=><button key={s} onClick={()=>setSev(s)} className={`px-3 py-1 text-xs rounded ${sev===s?'bg-brand':'bg-elev text-muted'}`}>{s}</button>)}</div>
      {rows.length===0?<Empty text="No threats match your filters."/>:<table className="w-full text-sm min-w-[620px]"><thead className="text-muted text-left"><tr><th>ID</th><th>Session</th><th>Category</th><th>Score</th><th>Severity</th><th>Status</th><th/></tr></thead>
        <tbody>{rows.map(r=><tr key={r.id} className="border-t border-slate-400/10"><td className="py-2">{r.id}</td><td>{r.session}</td><td>{r.category}</td><td>{r.score}</td><td><RiskBadge risk={r.severity}/></td><td>{r.status}</td><td><button className="text-electric" onClick={()=>setSel(r.id)}>Details</button></td></tr>)}</tbody></table>}</section>
      <section className="panel text-sm space-y-1"><h3 className="font-semibold">Threat details <DemoTag/></h3>{!t?<Empty text="Select a threat to view details."/>:<>
        <p>{t.id} · {t.session}</p><p>{t.category}</p><p>Synthetic score: {t.score}</p><p>Speaker mismatch: {t.mismatch?'Yes':'No'}</p><p>Time: {t.time}</p><p>Status: {t.status}</p><p className="text-muted">{t.detail}</p></>}</section></div></div>)
}
