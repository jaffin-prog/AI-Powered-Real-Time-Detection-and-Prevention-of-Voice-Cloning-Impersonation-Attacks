import { useState } from 'react'
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom'
import { ShieldCheck, Menu, PanelLeftClose, X } from 'lucide-react'
import Toaster from '../common/Toaster'
import SearchBox from './SearchBox'
import NotificationMenu from './NotificationMenu'
import UserMenu from './UserMenu'
import { navGroups, navItems } from './nav'
import { isDemo } from '../../services/api'
export default function AppShell(){
  const [collapsed,setCollapsed]=useState(false); const [drawer,setDrawer]=useState(false)
  const loc=useLocation(); const cur=navItems.find(n=>n.to===loc.pathname); const grp=navGroups.find(g=>g.items.some(i=>i.to===loc.pathname))
  const side=(compact:boolean)=>(
    <nav className="flex flex-col gap-1 p-3" aria-label="Main navigation">
      <Link to="/" className="flex items-center gap-2 px-2 py-3 font-display font-bold"><ShieldCheck className="text-cyan"/>{!compact&&'VOICEGUARD AI'}</Link>
      {navGroups.map(g=><div key={g.g} className="flex flex-col gap-1">{!compact&&<p className="px-2 pt-3 text-[11px] tracking-widest text-muted">{g.g}</p>}
        {g.items.map(n=><NavLink key={n.to} to={n.to} end={n.end} title={n.label} onClick={()=>setDrawer(false)}
          className={({isActive})=>`flex items-center gap-3 px-3 py-2 rounded-lg text-sm ${isActive?'bg-brand/15 text-electric':'text-muted hover:bg-elev'}`}>
          <n.icon size={18}/>{!compact&&n.label}</NavLink>)}</div>)}
    </nav>)
  return(<div className="min-h-screen flex">
    <aside className={`hidden md:block shrink-0 bg-bg2 border-r border-slate-400/15 transition-all ${collapsed?'w-16':'w-60'}`}>{side(collapsed)}</aside>
    {drawer&&<div className="fixed inset-0 z-40 md:hidden"><div className="absolute inset-0 bg-black/60" onClick={()=>setDrawer(false)}/>
      <aside className="relative w-64 h-full bg-bg2 overflow-auto">{side(false)}</aside></div>}
    <div className="flex-1 min-w-0">
      <header className="flex items-center gap-2 sm:gap-3 px-3 md:px-8 h-16 border-b border-slate-400/15 bg-bg2">
        <button aria-label="Open menu" className="md:hidden p-1" onClick={()=>setDrawer(d=>!d)}>{drawer?<X/>:<Menu/>}</button>
        <button aria-label="Collapse sidebar" className="hidden md:block text-muted" onClick={()=>setCollapsed(c=>!c)}><PanelLeftClose size={18}/></button>
        <div className="hidden lg:block shrink-0"><p className="text-[11px] text-muted">VOICEGUARD / {grp?.g??'APP'}</p><h1 className="font-display font-bold leading-tight">{cur?.label??'Dashboard'}</h1></div>
        <h1 className="sr-only lg:hidden">{cur?.label??'Dashboard'}</h1>
        <div className="ml-auto flex items-center gap-1 sm:gap-3 flex-1 justify-end min-w-0"><SearchBox/>
          <span className="hidden xl:flex items-center gap-2 text-xs text-muted shrink-0"><span className="w-2 h-2 rounded-full bg-warn"/>{isDemo?'Demo mode · backend not connected':'Backend mode'}</span>
          <NotificationMenu/><UserMenu/></div>
      </header>
      <main className="p-4 md:p-8"><Outlet/></main><Toaster/>
    </div></div>)
}
