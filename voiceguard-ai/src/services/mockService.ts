import type { DetectionRow, Kpi, PredictResponse } from '../types'
import { wait, riskOf } from '../utils'
export const mockService = {
  async kpis(): Promise<Kpi[]> { await wait(400); return [
    {label:'Total Audio Analyses',value:12480,trend:'+8.2%',period:'vs last 7 days'},
    {label:'Suspicious Voices',value:342,trend:'+3.1%',period:'vs last 7 days'},
    {label:'Verified Speakers',value:1186,trend:'+12.4%',period:'vs last 7 days'},
    {label:'High-Risk Incidents',value:27,trend:'-5.0%',period:'vs last 7 days'}] },
  async activity(range:'hourly'|'daily'){ await wait(200)
    const n = range==='hourly'?12:7
    return Array.from({length:n},(_,i)=>({label: range==='hourly'?`${i*2}:00`:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i],
      genuine: 120+((i*37)%60), suspicious: 8+((i*13)%18)})) },
  async risk(){ return [{name:'Low',value:68,color:'#22C55E'},{name:'Medium',value:24,color:'#F59E0B'},{name:'High',value:8,color:'#EF4444'}] },
  async recent(): Promise<DetectionRow[]> { await wait(300); return [
    {id:'S-1042',speaker:'A. Sharma',type:'Live stream',score:0.91,risk:'HIGH',time:'2 min ago'},
    {id:'S-1041',speaker:'R. Iyer',type:'File upload',score:0.47,risk:'MEDIUM',time:'18 min ago'},
    {id:'S-1040',speaker:'M. Khan',type:'Live stream',score:0.06,risk:'LOW',time:'41 min ago'},
    {id:'S-1039',speaker:'Unknown',type:'File upload',score:0.78,risk:'HIGH',time:'1 hr ago'}] },
  async demoPredict(): Promise<PredictResponse> { await wait(1200)
    const s = +(0.05+Math.random()*0.9).toFixed(2)
    return {syntheticScore:s,genuineScore:+(1-s).toFixed(2),risk:riskOf(s),modelVersion:'SIMULATED',source:'demo'} },
}
