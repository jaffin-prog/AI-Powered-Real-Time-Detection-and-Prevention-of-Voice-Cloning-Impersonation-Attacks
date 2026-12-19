import { request, isDemo } from './api'
import { wait } from '../utils'
import type { Outcome } from '../types'
export interface VerifyResult{ score:number; outcome:Outcome; source:'demo'|'backend' }
export const outcomeOf=(s:number):Outcome=>s>=0.75?'VERIFIED':s<0.5?'NOT VERIFIED':'INCONCLUSIVE'
export async function verifySpeaker(profileId:string,file:File):Promise<VerifyResult>{
  if(isDemo){ await wait(1500); const score=+Math.random().toFixed(2); return {score,outcome:outcomeOf(score),source:'demo'} }
  const fd=new FormData(); fd.append('audio',file); fd.append('profileId',profileId); return request<VerifyResult>('/api/voice/verify',{method:'POST',body:fd},60000)
}
