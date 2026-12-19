import { useEffect } from 'react'
import type { RefObject } from 'react'
export function useDismiss(ref:RefObject<HTMLElement>,onDismiss:()=>void){
  useEffect(()=>{ const m=(e:MouseEvent)=>{ if(ref.current&&!ref.current.contains(e.target as Node)) onDismiss() }; const k=(e:KeyboardEvent)=>{ if(e.key==='Escape') onDismiss() }
    document.addEventListener('mousedown',m); document.addEventListener('keydown',k); return()=>{ document.removeEventListener('mousedown',m); document.removeEventListener('keydown',k) } },[ref,onDismiss])
}
