import { lazy, Suspense } from 'react';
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
createRoot(document.getElementById('root')).render(
  <BrowserRouter><Routes>
    <Route path="/" element={<Demo liveAvailable={Boolean(PUBLISHABLE_KEY)}/>}/>
    <Route path="/demo" element={<Demo liveAvailable={Boolean(PUBLISHABLE_KEY)}/>}/>
    <Route path="*" element={<LiveRoute/>}/>
  </Routes></BrowserRouter>
);
