import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ShieldCheck, PhoneCall, Banknote, Building2, UserX, AudioLines, Fingerprint, Radar, FileSearch, ClipboardList, BarChart3 } from 'lucide-react'
const bars=Array.from({length:28},(_,i)=>({x:20+i*9,h:14+Math.abs(Math.sin(i*0.7))*52,d:(i%7)*0.15}))
const Hero=()=><svg viewBox="0 0 300 200" className="w-full max-w-md mx-auto" role="img" aria-label="Illustration: audio waveform protected by a shield">
  <circle cx="150" cy="100" r="92" fill="none" stroke="#3B82F6" strokeOpacity=".25"/><circle cx="150" cy="100" r="70" fill="none" stroke="#22D3EE" strokeOpacity=".2" strokeDasharray="4 6"/>
  {bars.map((b,i)=><rect key={i} className="wave-bar" style={{animationDelay:`${b.d}s`}} x={b.x-10} y={100-b.h/2} width="4" height={b.h} rx="2" fill="#22D3EE" fillOpacity=".75"/>)}
  <path d="M150 38 L198 56 V104 C198 134 176 152 150 164 C124 152 102 134 102 104 V56 Z" fill="#0D1421" stroke="#60A5FA" strokeWidth="2" fillOpacity=".88"/>
  <path d="M128 100 h8 l5 -16 l8 32 l6 -22 l4 6 h11" fill="none" stroke="#22D3EE" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>
const steps=[[AudioLines,'Capture','Audio arrives from a live stream or an uploaded file.'],[Radar,'Analyse','A synthetic-speech model scores the audio (backend required).'],[Fingerprint,'Verify','The voice is compared with an enrolled, consented profile.'],[ShieldCheck,'Protect','Risk is assessed and an incident workflow is started.']] as const
const caps=[[Radar,'Synthetic voice detection'],[Fingerprint,'Speaker verification'],[AudioLines,'Real-time monitoring'],[FileSearch,'Risk assessment'],[ClipboardList,'Incident management'],[BarChart3,'Detection analytics']] as const
const uses=[[Banknote,'Banking & payments','Challenge voice-authorised transfers.'],[Building2,'Enterprise','Counter executive-impersonation calls.'],[PhoneCall,'Contact centres','Flag suspicious callers early.'],[UserX,'Families','Reduce emergency-call scams.']] as const
export default function LandingPage(){
  return(<div className="min-h-screen overflow-x-hidden">
    <header className="flex items-center justify-between px-5 md:px-10 h-16 border-b border-slate-400/15"><span className="flex items-center gap-2 font-display font-bold"><ShieldCheck className="text-cyan"/>VOICEGUARD AI</span>
      <nav className="hidden md:flex gap-6 text-sm text-muted"><a href="#problem">Problem</a><a href="#how">How it works</a><a href="#capabilities">Capabilities</a><a href="#technology">Technology</a></nav>
      <Link to="/app" className="btn">Open dashboard</Link></header>
    <section className="px-5 md:px-10 py-16 grid lg:grid-cols-2 gap-10 items-center max-w-7xl mx-auto">
      <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} className="space-y-5"><p className="text-cyan text-sm tracking-widest">DETECT. VERIFY. PROTECT.</p>
        <h1 className="font-display text-4xl md:text-5xl font-bold leading-tight">TRUST EVERY VOICE. VERIFY EVERY IDENTITY.</h1>
        <p className="text-muted max-w-xl">Advanced AI-powered voice cloning detection and impersonation prevention for secure digital communication.</p>
        <div className="flex flex-wrap gap-3"><Link to="/app" className="btn">Launch Security Dashboard</Link><a href="#technology" className="btn-ghost">Explore Technology</a></div>
        <p className="text-xs text-warn">Prototype: all detection results are simulated until the FastAPI backend and trained models are connected.</p></motion.div><Hero/></section>
    <section id="problem" className="px-5 md:px-10 py-14 bg-bg2"><div className="max-w-5xl mx-auto space-y-4"><h2 className="font-display text-2xl font-bold">The voice impersonation problem</h2>
      <p className="text-muted">Voice cloning can reproduce a person's voice from a short sample. Attackers use it for financial fraud, social engineering, fake emergency calls and corporate impersonation. A familiar voice is no longer proof of identity.</p></div></section>
    <section id="how" className="px-5 md:px-10 py-14 max-w-6xl mx-auto"><h2 className="font-display text-2xl font-bold mb-6">How VOICEGUARD AI works</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{steps.map(([I,t,d],i)=><div key={t} className="panel"><I className="text-cyan mb-2"/><p className="text-xs text-muted">STEP {i+1}</p><p className="font-semibold">{t}</p><p className="text-sm text-muted">{d}</p></div>)}</div></section>
    <section id="capabilities" className="px-5 md:px-10 py-14 bg-bg2"><div className="max-w-6xl mx-auto"><h2 className="font-display text-2xl font-bold mb-6">Core security capabilities</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{caps.map(([I,t])=><div key={t} className="panel flex items-center gap-3"><I className="text-electric"/>{t}</div>)}</div></div></section>
    <section className="px-5 md:px-10 py-14 max-w-6xl mx-auto"><h2 className="font-display text-2xl font-bold mb-6">Detection architecture</h2>
      <div className="panel text-sm text-muted">React frontend → FastAPI (REST + WebSocket) → synthetic-speech model + speaker-embedding model → risk engine → incidents & analytics. Only the frontend exists today; the backend interfaces are defined and awaiting integration.</div></section>
    <section className="px-5 md:px-10 py-14 bg-bg2"><div className="max-w-6xl mx-auto"><h2 className="font-display text-2xl font-bold mb-6">Security use cases</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{uses.map(([I,t,d])=><div key={t} className="panel"><I className="text-cyan mb-2"/><p className="font-semibold">{t}</p><p className="text-sm text-muted">{d}</p></div>)}</div></div></section>
    <section id="technology" className="px-5 md:px-10 py-14 max-w-6xl mx-auto scroll-mt-4"><h2 className="font-display text-2xl font-bold mb-4">Technology overview</h2>
      <div className="flex flex-wrap gap-2 text-sm">{['React','TypeScript','Vite','Tailwind CSS','Recharts','Web Audio API','MediaDevices','FastAPI (planned)'].map(x=><span key={x} className="px-3 py-1 rounded-full bg-elev border border-slate-400/15">{x}</span>)}</div></section>
    <footer className="px-5 md:px-10 py-8 border-t border-slate-400/15 text-xs text-muted flex flex-wrap justify-between gap-2"><span>© VOICEGUARD AI · Intelligent Voice Security & Impersonation Prevention</span><span>Frontend prototype · demo data</span></footer></div>)
}
