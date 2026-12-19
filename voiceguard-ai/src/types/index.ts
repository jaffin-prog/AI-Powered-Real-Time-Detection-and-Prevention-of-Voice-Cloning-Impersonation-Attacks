export type Risk = 'LOW' | 'MEDIUM' | 'HIGH'
export type DetectionState = 'IDLE'|'WAITING_FOR_PERMISSION'|'READY'|'RECORDING'|'ANALYZING'|'RESULT_AVAILABLE'|'ERROR'
export interface PredictResponse { syntheticScore: number; genuineScore: number; risk: Risk; modelVersion: string; source: 'backend'|'demo' }
export interface DetectionRow { id:string; speaker:string; type:string; score:number; risk:Risk; time:string }
export interface Kpi { label:string; value:number; trend:string; period:string }
export type Status = 'New'|'Investigating'|'Resolved'|'Dismissed'
export type Outcome = 'VERIFIED'|'NOT VERIFIED'|'INCONCLUSIVE'
export interface Profile { id:string; name:string; description:string; enrolledAt:string; lastVerification:string|null; refFile:string; refDuration:number }
export interface VerificationRec { id:string; profileId:string; speaker:string; score:number; outcome:Outcome; time:string; source:'demo'|'backend' }
export interface Incident { id:string; time:string; session:string; risk:Risk; category:string; description:string; evidence:string[]; action:string; status:Status; notes:string[] }
export interface Threat { id:string; session:string; category:string; score:number; mismatch:boolean; severity:Risk; time:string; status:Status; detail:string }
export interface AnalysisResult { source:'demo'|'backend'; syntheticScore:number; genuineScore:number; risk:Risk; verification:string; modelVersion:string; processingMs:number; explanation:string }
export interface AppNotification { id:string; text:string; time:string; read:boolean; to:string }
