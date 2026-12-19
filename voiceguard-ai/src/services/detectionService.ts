import { request, isDemo } from './api'
import { mockService } from './mockService'
import { riskOf } from '../utils'
import type { PredictResponse, Risk } from '../types'
export async function predict(audio:Blob):Promise<PredictResponse>{
  if(isDemo) return mockService.demoPredict()
  const fd=new FormData(); fd.append('audio',audio)
  return request<PredictResponse>('/api/detection/predict',{method:'POST',body:fd})
}
/** Validates a WebSocket message. Returns null for anything that is not a well-formed result. */
export function parseLiveResult(d:unknown):PredictResponse|null{
  if(typeof d!=='object'||d===null) return null
  const o=d as Record<string,unknown>; const s=o.syntheticScore, g=o.genuineScore
  if(typeof s!=='number'||typeof g!=='number'||s<0||s>1||g<0||g>1) return null
  const risk:Risk=o.risk==='LOW'||o.risk==='MEDIUM'||o.risk==='HIGH'?o.risk:riskOf(s)
  return {syntheticScore:s,genuineScore:g,risk,modelVersion:typeof o.modelVersion==='string'?o.modelVersion:'unknown',source:'backend'}
}
