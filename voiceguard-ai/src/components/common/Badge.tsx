import type { Risk } from '../../types'
const c:Record<Risk,string>={LOW:'bg-ok/15 text-ok',MEDIUM:'bg-warn/15 text-warn',HIGH:'bg-danger/15 text-danger'}
export const RiskBadge=({risk}:{risk:Risk})=><span className={`px-2 py-0.5 rounded text-xs font-semibold ${c[risk]}`}>{risk} RISK</span>
export const DemoTag=({text='DEMO DATA'}:{text?:string})=><span className="demo-tag">{text}</span>
