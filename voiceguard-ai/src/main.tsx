import React, { Suspense, lazy } from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AppShell from './components/layout/AppShell'
import ErrorBoundary from './components/common/ErrorBoundary'
import './index.css'
const Landing=lazy(()=>import('./pages/LandingPage')), Dash=lazy(()=>import('./pages/DashboardPage')), Live=lazy(()=>import('./pages/LiveDetectionPage'))
const Audio=lazy(()=>import('./pages/AudioAnalysisPage')), Prof=lazy(()=>import('./pages/VoiceProfilesPage')), Ver=lazy(()=>import('./pages/VerificationPage'))
const Thr=lazy(()=>import('./pages/ThreatMonitorPage')), Inc=lazy(()=>import('./pages/IncidentsPage')), Ana=lazy(()=>import('./pages/AnalyticsPage')), Set=lazy(()=>import('./pages/SettingsPage'))
ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><BrowserRouter><ErrorBoundary><Suspense fallback={<p className="p-8 text-muted">Loading…</p>}>
<Routes><Route path="/" element={<Landing/>}/><Route path="/app" element={<AppShell/>}><Route index element={<Dash/>}/><Route path="live" element={<Live/>}/><Route path="audio" element={<Audio/>}/><Route path="profiles" element={<Prof/>}/><Route path="verification" element={<Ver/>}/><Route path="threats" element={<Thr/>}/><Route path="incidents" element={<Inc/>}/><Route path="analytics" element={<Ana/>}/><Route path="settings" element={<Set/>}/></Route><Route path="*" element={<Navigate to="/"/>}/></Routes>
</Suspense></ErrorBoundary></BrowserRouter></React.StrictMode>)
