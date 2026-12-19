export default function DateRange({from,to,onChange}:{from:string;to:string;onChange:(f:string,t:string)=>void}){
  const bad=!!from&&!!to&&from>to
  return(<div className="flex flex-wrap items-center gap-2 text-xs text-muted">
    <label>From <input type="date" className="input !w-auto" aria-label="From date" value={from} onChange={e=>onChange(e.target.value,to)}/></label>
    <label>To <input type="date" className="input !w-auto" aria-label="To date" value={to} onChange={e=>onChange(from,e.target.value)}/></label>
    {(from||to)&&<button className="underline" onClick={()=>onChange('','')}>Clear</button>}
    {bad&&<span role="alert" className="text-danger">Start date must be on or before the end date.</span>}</div>)
}
