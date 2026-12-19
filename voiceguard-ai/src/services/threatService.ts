import type { Threat } from '../types'
const cats=['Suspected synthetic voice','Speaker identity mismatch','Possible replay attack','Multiple suspicious signals']
const sev=['HIGH','MEDIUM','LOW'] as const
const st=['New','Investigating','Resolved'] as const
export const threats:Threat[]=Array.from({length:14},(_,i)=>({id:`THR-${3000+i}`,session:`S-${1050-i*3}`,category:cats[i%4],score:+(0.95-i*0.05).toFixed(2),mismatch:i%3!==2,severity:sev[i%3],
  time:`2026-12-0${8-Math.floor(i/4)} ${String(8+i).padStart(2,'0')}:${String(i*7%60).padStart(2,'0')}`,status:st[i%3],detail:`Demo threat record. ${cats[i%4]} flagged on session S-${1050-i*3}. Illustrative data only.`}))
