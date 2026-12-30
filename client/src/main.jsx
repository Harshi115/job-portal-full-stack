import { lazy, Suspense, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import Demo from './pages/Demo';
import './index.css';

const LivePortal = lazy(() => import('./LivePortal'));
const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

function LiveRoute() {
  if (!PUBLISHABLE_KEY) return <main className="tl-shell"><div className="tl-main"><div className="tl-panel"><h1>Live portal is not configured</h1><p>Use the interactive demo without authentication.</p><Link to="/demo" className="tl-btn tl-primary mt-5">Open demo</Link></div></div></main>;
  return <Suspense fallback={<div className="tl-main"><p role="status">Loading live portal…</p></div>}><LivePortal publishableKey={PUBLISHABLE_KEY}/></Suspense>;
}
function HomeRoute() {
  const [health, setHealth] = useState(PUBLISHABLE_KEY ? 'loading' : 'unconfigured');
  useEffect(() => {
    if (!PUBLISHABLE_KEY) return;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);
    let active = true;
    const backend = (import.meta.env.VITE_BACKEND_URL || (import.meta.env.DEV ? 'http://localhost:5000' : 'https://job-portal-full-stack-theta.vercel.app')).trim().replace(/\/+$/, '');
    fetch(backend + '/health', { signal: controller.signal, cache: 'no-store' })
      .then(async response => response.ok && (await response.json()).database === 'connected')
      .then(connected => { if (active) setHealth(connected ? 'connected' : 'offline'); })
      .catch(() => { if (active) setHealth('offline'); })
      .finally(() => clearTimeout(timeout));
    return () => { active = false; clearTimeout(timeout); controller.abort(); };
  }, []);
  if (health === 'connected') return <LiveRoute/>;
  if (health === 'loading') return <main className="tl-shell"><div className="tl-main"><div className="tl-panel"><h1>TalentLane</h1><p role="status">Connecting to the job portal…</p><Link to="/demo" className="tl-btn tl-primary mt-5">Explore the demo</Link></div></div></main>;
  return <Demo liveAvailable={Boolean(PUBLISHABLE_KEY)} liveOffline={health === 'offline'}/>;
}
createRoot(document.getElementById('root')).render(
  <BrowserRouter><Routes>
    <Route path="/" element={<HomeRoute/>}/>
    <Route path="/demo" element={<Demo liveAvailable={Boolean(PUBLISHABLE_KEY)}/>}/>
    <Route path="*" element={<LiveRoute/>}/>
  </Routes></BrowserRouter>
);
