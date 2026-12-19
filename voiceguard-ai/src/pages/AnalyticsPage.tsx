import { useMemo, useState } from 'react'
import type { ReactElement } from 'react'
import DateRange from '../components/common/DateRange'
import { ResponsiveContainer, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, CartesianGrid, Legend } from 'recharts'
import { Download } from 'lucide-react'
import { PageHeader, Stat } from '../components/common/ui'
import { DemoTag } from '../components/common/Badge'
import { download, toCsv } from '../utils'
import { toast } from '../store'
const ranges={'Today':8,'Last 7 days':7,'Last 30 days':30,'Custom':0} as const
type R=keyof typeof ranges
const iso=(d:Date)=>d.toISOString().slice(0,10)
const DAY=864e5
const tip={contentStyle:{background:'#172338',border:'none'}}
const Chart=({title,children}:{title:string;children:ReactElement})=><div className="panel"><h3 className="font-semibold mb-2">{title} <DemoTag/></h3><div className="h-56"><ResponsiveContainer>{children}</ResponsiveContainer></div></div>
export default function AnalyticsPage(){
  const [r,setR]=useState<R>('Last 7 days'); const today=iso(new Date()); const [from,setFrom]=useState(iso(new Date(Date.now()-13*DAY))); const [to,setTo]=useState(today)
  const span=r==='Custom'?Math.round((Date.parse(to)-Date.parse(from))/DAY)+1:ranges[r]
  const err=r==='Custom'?(!from||!to?'Choose a start and end date.':span<1?'Start date must be on or before the end date.':span>90?'Range is limited to 90 days.':''):''
  const data=useMemo(()=>{ if(err) return []; const start=r==='Custom'?Date.parse(from):Date.now()-(span-1)*DAY
    return Array.from({length:span},(_,i)=>{ const k=Math.floor((start+i*DAY)/DAY); return {d:r==='Today'?`${i*3}:00`:iso(new Date(start+i*DAY)).slice(5),genuine:300+(k*53)%120,synthetic:20+(k*17)%35,fp:+(1.2+(k%4)*0.3).toFixed(1),fn:+(0.8+(k%3)*0.4).toFixed(1),latency:180+(k*29)%90} }) },[r,from,to,span,err])
  const risk=[{name:'Low',v:68,c:'#22C55E'},{name:'Medium',v:24,c:'#F59E0B'},{name:'High',v:8,c:'#EF4444'}]
  const metrics=[['Accuracy','94.2%'],['Precision','92.8%'],['Recall','93.5%'],['F1-score','93.1%'],['EER','5.4%'],['FAR','4.1%'],['FRR','6.7%']]
  const exp=()=>{ if(err||!data.length) return toast('Choose a valid date range first'); download('analytics-demo.csv',toCsv([['DEMO DATA – illustrative only'],['Period','Genuine','Synthetic','FP %','FN %','Latency ms'],...data.map(x=>[x.d,x.genuine,x.synthetic,x.fp,x.fn,x.latency])])); toast('Report exported') }
  return(<div className="space-y-6 max-w-7xl"><div className="flex flex-wrap justify-between gap-3"><PageHeader title="Analytics & Reports" desc="Detection volume, model quality and latency." demo/>
    <div className="flex gap-2 flex-wrap items-start">{(Object.keys(ranges) as R[]).map(k=><button key={k} onClick={()=>setR(k)} className={`px-3 py-2 text-xs rounded ${r===k?'bg-brand':'bg-elev text-muted'}`}>{k}</button>)}<button className="btn-ghost" onClick={exp}><Download size={16}/>Export</button></div></div>
    {r==='Custom'&&<DateRange from={from} to={to} onChange={(a,b)=>{setFrom(a);setTo(b)}}/>}{err&&r==='Custom'&&from&&to&&<p role="alert" className="text-danger text-sm">{err}</p>}
    <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-3">{metrics.map(([l,v])=><Stat key={l} label={l} value={v} tag/>)}</div>
    <p className="text-xs text-muted">Model metrics are illustrative placeholders. Real values must come from actual evaluation results once the backend is connected.</p>
    <div className="grid lg:grid-cols-2 gap-4">
      <Chart title="Detection volume"><BarChart data={data}><CartesianGrid stroke="rgba(148,163,184,.12)"/><XAxis dataKey="d" stroke="#94A3B8" fontSize={11}/><YAxis stroke="#94A3B8" fontSize={11}/><Tooltip {...tip}/><Bar dataKey="genuine" stackId="a" fill="#22D3EE"/><Bar dataKey="synthetic" stackId="a" fill="#EF4444"/></BarChart></Chart>
      <Chart title="Risk distribution"><PieChart><Pie data={risk} dataKey="v" innerRadius={50} outerRadius={80} label>{risk.map(x=><Cell key={x.name} fill={x.c}/>)}</Pie><Tooltip/></PieChart></Chart>
      <Chart title="False positive / negative rate (%)"><LineChart data={data}><CartesianGrid stroke="rgba(148,163,184,.12)"/><XAxis dataKey="d" stroke="#94A3B8" fontSize={11}/><YAxis stroke="#94A3B8" fontSize={11}/><Tooltip {...tip}/><Legend/><Line dataKey="fp" stroke="#F59E0B" dot={false}/><Line dataKey="fn" stroke="#8B5CF6" dot={false}/></LineChart></Chart>
      <Chart title="Detection latency (ms)"><LineChart data={data}><CartesianGrid stroke="rgba(148,163,184,.12)"/><XAxis dataKey="d" stroke="#94A3B8" fontSize={11}/><YAxis stroke="#94A3B8" fontSize={11}/><Tooltip {...tip}/><Line dataKey="latency" stroke="#3B82F6" dot={false}/></LineChart></Chart></div></div>)
}
