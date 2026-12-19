import { LayoutDashboard, Radio, FileAudio, Fingerprint, UserCheck, ShieldAlert, ClipboardList, BarChart3, Settings } from 'lucide-react'
export const navGroups=[
 {g:'OVERVIEW',items:[{to:'/app',label:'Dashboard',icon:LayoutDashboard,end:true}]},
 {g:'DETECTION',items:[{to:'/app/live',label:'Live Detection',icon:Radio,end:false},{to:'/app/audio',label:'Audio Analysis',icon:FileAudio,end:false}]},
 {g:'IDENTITY',items:[{to:'/app/profiles',label:'Voice Profiles',icon:Fingerprint,end:false},{to:'/app/verification',label:'Speaker Verification',icon:UserCheck,end:false}]},
 {g:'SECURITY',items:[{to:'/app/threats',label:'Threat Monitor',icon:ShieldAlert,end:false},{to:'/app/incidents',label:'Incident Management',icon:ClipboardList,end:false}]},
 {g:'INSIGHTS',items:[{to:'/app/analytics',label:'Analytics & Reports',icon:BarChart3,end:false}]},
 {g:'SYSTEM',items:[{to:'/app/settings',label:'Settings',icon:Settings,end:false}]}]
export const navItems=navGroups.flatMap(g=>g.items)
