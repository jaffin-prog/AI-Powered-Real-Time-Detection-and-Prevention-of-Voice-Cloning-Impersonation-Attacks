import { Component } from 'react'
import type { ReactNode } from 'react'
export default class ErrorBoundary extends Component<{children:ReactNode},{err:Error|null}>{
  state={err:null as Error|null}
  static getDerivedStateFromError(err:Error){ return {err} }
  render(){ return this.state.err?<div role="alert" className="p-8 text-center space-y-3"><h2 className="font-display text-xl">Something went wrong</h2><p className="text-sm text-muted">{this.state.err.message}</p>
    <button className="btn" onClick={()=>{ this.setState({err:null}); window.location.assign('/app') }}>Back to dashboard</button></div>:this.props.children }
}
