import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, CartesianGrid } from 'recharts'
import { Activity, AlertTriangle, UserCheck, ShieldAlert } from 'lucide-react'
import { mockService } from '../services/mockService'
import { DemoTag, RiskBadge } from '../components/common/Badge'
import { incidents } from '../store'
import type { DetectionRow, Kpi } from '../types'
const icons=[Activity,AlertTriangle,UserCheck,ShieldAlert]
export default function DashboardPage(){
  const inc=incidents.use().slice(0,3); const [kpis,setKpis]=useState<Kpi[]|null>(null); const [range,setRange]=useState<'hourly'|'daily'>('daily')
  const [data,setData]=useState<{label:string;genuine:number;suspicious:number}[]>([])
  const [risk,setRisk]=useState<{name:string;value:number;color:string}[]>([]); const [rows,setRows]=useState<DetectionRow[]|null>(null)
  useEffect(()=>{mockService.kpis().then(setKpis);mockService.risk().then(setRisk);mockService.recent().then(setRows)},[])
  useEffect(()=>{mockService.activity(range).then(setData)},[range])
  return(<div className="space-y-6 max-w-7xl">
    <div><h2 className="font-display text-2xl font-bold">Security Overview <DemoTag/></h2>
      <p className="text-muted text-sm">Monitor voice security, detect synthetic speech and manage impersonation threats.</p></div>
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {kpis?kpis.map((k,i)=>{const I=icons[i];return <motion.div key={k.label} whileHover={{y:-2}} className="panel">
        <I className="text-cyan" size={20}/><p className="font-display text-3xl font-bold mt-3">{k.value.toLocaleString()}</p>
        <p className="text-sm text-muted">{k.label}</p><p className="text-xs mt-1"><span className="text-electric">{k.trend}</span> <span className="text-muted">{k.period}</span></p></motion.div>})
      :Array.from({length:4}).map((_,i)=><div key={i} className="panel h-32 animate-pulse"/>)}
    </div>
    <div className="grid lg:grid-cols-3 gap-4">
      <div className="panel lg:col-span-2"><div className="flex justify-between mb-3"><h3 className="font-semibold">Threat Activity</h3>
        <div className="flex gap-1">{(['hourly','daily'] as const).map(r=><button key={r} onClick={()=>setRange(r)} className={`px-3 py-1 text-xs rounded ${range===r?'bg-brand':'bg-elev text-muted'}`}>{r}</button>)}</div></div>
        <div className="h-64"><ResponsiveContainer><LineChart data={data}><CartesianGrid stroke="rgba(148,163,184,.12)"/><XAxis dataKey="label" stroke="#94A3B8" fontSize={12}/><YAxis stroke="#94A3B8" fontSize={12}/>
          <Tooltip contentStyle={{background:'#172338',border:'none'}}/><Line dataKey="genuine" stroke="#22D3EE" dot={false}/><Line dataKey="suspicious" stroke="#EF4444" dot={false}/></LineChart></ResponsiveContainer></div></div>
      <div className="panel"><h3 className="font-semibold mb-3">Risk Distribution</h3><div className="h-56"><ResponsiveContainer><PieChart>
        <Pie data={risk} dataKey="value" innerRadius={55} outerRadius={80}>{risk.map(r=><Cell key={r.name} fill={r.color}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer></div>
        <div className="flex justify-center gap-3 text-xs text-muted">{risk.map(r=><span key={r.name}>● {r.name} {r.value}%</span>)}</div></div>
    </div>
    <div className="panel overflow-x-auto"><h3 className="font-semibold mb-3">Recent Detection Activity <DemoTag/></h3>
      <table className="w-full text-sm min-w-[560px]"><thead className="text-muted text-left"><tr><th>Session</th><th>Speaker</th><th>Type</th><th>Synthetic score</th><th>Risk</th><th>Time</th></tr></thead>
      <tbody>{(rows??[]).map(r=><tr key={r.id} className="border-t border-slate-400/10"><td className="py-2">{r.id}</td><td>{r.speaker}</td><td>{r.type}</td><td>{r.score.toFixed(2)}</td><td><RiskBadge risk={r.risk}/></td><td className="text-muted">{r.time}</td></tr>)}</tbody></table>
      {!rows&&<p className="text-muted text-sm py-4">Loading…</p>}</div>
    <div className="grid lg:grid-cols-2 gap-4">
      <section className="panel"><h3 className="font-semibold mb-3">Quick Actions</h3><div className="flex flex-wrap gap-2">
        <Link to="/app/live" className="btn">Start live detection</Link><Link to="/app/audio" className="btn-ghost">Upload audio</Link>
        <Link to="/app/profiles" className="btn-ghost">Register speaker</Link><Link to="/app/incidents" className="btn-ghost">View incidents</Link></div></section>
      <section className="panel"><h3 className="font-semibold mb-3">Security Alerts <DemoTag/></h3>{inc.length===0?<p className="text-sm text-muted">No incidents recorded.</p>:
        <ul className="space-y-2 text-sm">{inc.map(i=><li key={i.id} className="flex justify-between gap-2"><Link className="hover:text-electric" to={`/app/incidents?id=${i.id}`}>{i.id} · {i.category}</Link><RiskBadge risk={i.risk}/></li>)}</ul>}</section></div>
  </div>)
}
