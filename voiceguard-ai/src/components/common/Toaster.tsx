import { toasts } from '../../store'
export default function Toaster(){ const t=toasts.use()
  return <div className="fixed bottom-4 right-4 z-50 space-y-2" role="status" aria-live="polite">{t.map(x=><div key={x.id} className="bg-elev border border-slate-400/20 rounded-lg px-4 py-2 text-sm shadow">{x.msg}</div>)}</div> }
