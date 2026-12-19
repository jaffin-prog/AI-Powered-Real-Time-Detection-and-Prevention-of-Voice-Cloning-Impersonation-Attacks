import { request, isDemo } from './api'
import { wait, riskOf } from '../utils'
import type { AnalysisResult } from '../types'
export async function analyzeAudio(file:File):Promise<AnalysisResult>{
  if(isDemo){ const t=performance.now(); await wait(2200); const s=+(Math.random()).toFixed(2)
    return {source:'demo',syntheticScore:s,genuineScore:+(1-s).toFixed(2),risk:riskOf(s),verification:'Not run (no claimed speaker)',modelVersion:'SIMULATED',processingMs:Math.round(performance.now()-t),
      explanation:'Randomly generated demonstration score for UI testing. It reflects nothing about the uploaded audio.'} }
  const fd=new FormData(); fd.append('audio',file); return request<AnalysisResult>('/api/audio/analyze',{method:'POST',body:fd},60000)
}
