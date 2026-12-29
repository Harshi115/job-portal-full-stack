import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { demoJobs, filterDemoJobs, readDemoState } from '../utils/demoJobs';
import './demo.css';

const unique = key => [...new Set(demoJobs.map(job => job[key]))].sort();
const initials = name => name.split(' ').slice(0, 2).map(word => word[0]).join('');
const colors = ['#eee7ff', '#d9f3ec', '#ffe6dd', '#e2eaff'];
export default function Demo({ liveAvailable = true }) {
    const [state, setState] = useState(() => readDemoState(localStorage));
    const [query, setQuery] = useState('');
    const [location, setLocation] = useState('');
    const [category, setCategory] = useState('');
    const [mode, setMode] = useState('');
    const [tab, setTab] = useState('discover');
    const detailRef = useRef(null);
    const [selected, setSelected] = useState(null);
    const [notice, setNotice] = useState('');
    useEffect(() => {
        try { localStorage.setItem('job-portal-demo-v1', JSON.stringify(state)); } catch { /* session remains usable */ }
    }, [state]);
    const filtered = filterDemoJobs(demoJobs, { query, location, category, mode, savedOnly: tab === 'saved', saved: state.saved })
        .filter(job => tab !== 'applied' || state.applied.includes(job.id));
    useEffect(() => { if (selected) { detailRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' }); detailRef.current?.focus({ preventScroll: true }); } }, [selected]);
    const detail = demoJobs.find(job => job.id === selected);
    const toggleSave = id => setState(previous => ({ ...previous, saved: previous.saved.includes(id) ? previous.saved.filter(item => item !== id) : [...previous.saved, id] }));
    const submitPractice = id => {
        setState(previous => ({ ...previous, applied: [...new Set([...previous.applied, id])] }));
        setNotice('Practice application recorded in this browser. Nothing was sent to an employer.');
    };
    const clear = () => { setQuery(''); setLocation(''); setCategory(''); setMode(''); };
    return <div className="demo-shell">
        <header className="demo-nav"><Link to={liveAvailable ? '/' : '/demo'} className="demo-brand"><span className="demo-mark">J</span> Job Portal</Link><span className="demo-tag">Portfolio demo</span>{liveAvailable && <Link className="demo-live" to="/">Live portal ↗</Link>}</header>
        <main className="demo-main">
            <section className="demo-hero"><div><p className="demo-eyebrow">CAREERS • SAMPLE WORKSPACE</p><h1>Your next chapter<br/>starts here.</h1><p>Discover roles, build your shortlist and practice an application. These are fictional listings, and no personal information is collected.</p></div><div className="demo-metrics"><div><strong>{demoJobs.length}</strong><span>Sample roles</span></div><div><strong>{state.saved.length}</strong><span>Saved jobs</span></div><div><strong>{state.applied.length}</strong><span>Practice applications</span></div></div></section>
            <div className="demo-tabs" aria-label="Job views">{[['discover','Discover'],['saved','Saved jobs'],['applied','Practice applications']].map(([id,label]) => <button key={id} aria-pressed={tab === id} className={tab === id ? 'active' : ''} onClick={() => { setTab(id); setSelected(null); clear(); }}>{label}{id === 'saved' ? ' (' + state.saved.length + ')' : id === 'applied' ? ' (' + state.applied.length + ')' : ''}</button>)}</div>
            <div className="demo-filters"><label>Search<input value={query} onChange={event => setQuery(event.target.value)} placeholder="Role, skill or company"/></label><label>Location<select value={location} onChange={event => setLocation(event.target.value)}><option value="">All locations</option>{unique('location').map(item => <option key={item}>{item}</option>)}</select></label><label>Category<select value={category} onChange={event => setCategory(event.target.value)}><option value="">All categories</option>{unique('category').map(item => <option key={item}>{item}</option>)}</select></label><label>Work style<select value={mode} onChange={event => setMode(event.target.value)}><option value="">Any work style</option>{unique('mode').map(item => <option key={item}>{item}</option>)}</select></label><button onClick={clear}>Clear filters</button></div>
            <section className="demo-results"><div className="demo-section-heading"><h2>{tab === 'discover' ? 'Explore opportunities' : tab === 'saved' ? 'Your shortlist' : 'Practice applications'}</h2><span>{filtered.length} {filtered.length === 1 ? 'role' : 'roles'}</span></div>
            <p role="status" className="demo-notice">{notice}</p>
            {filtered.length ? <div className="demo-grid">{filtered.map((job, index) => <article key={job.id} className="demo-job">
                <div className="demo-job-top"><span className="demo-company-icon" style={{ background: colors[index % colors.length] }}>{initials(job.company)}</span><div><span className="demo-company">{job.company}</span><span className="demo-sample">Sample company</span></div><button className="demo-save" aria-label={(state.saved.includes(job.id) ? 'Unsave ' : 'Save ') + job.title} aria-pressed={state.saved.includes(job.id)} onClick={() => toggleSave(job.id)}>{state.saved.includes(job.id) ? '★' : '☆'}</button></div>
                <h3>{job.title}</h3><p className="demo-location">{job.location} · {job.mode} · {job.level}</p><p className="demo-description">{job.description}</p><div className="demo-skills">{job.skills.map(skill => <span key={skill}>{skill}</span>)}</div><div className="demo-job-bottom"><strong>{job.salary}</strong><button onClick={() => { setSelected(job.id); setNotice(''); }}>{state.applied.includes(job.id) ? 'View practice' : 'View role'} →</button></div>
            </article>)}</div> : <div className="demo-empty"><h3>No roles in this view</h3><p>Try clearing your filters or discover more sample roles.</p><button onClick={() => { clear(); setTab('discover'); }}>Discover roles</button></div>}
            </section>
            {detail && <section ref={detailRef} tabIndex={-1} className="demo-detail" aria-label="Selected role"><div className="demo-section-heading"><div><span className="demo-tag">Fictional listing</span><h2>{detail.title}</h2><p>{detail.company} · {detail.location} · {detail.mode}</p></div><button onClick={() => setSelected(null)} aria-label="Close role">×</button></div><p>{detail.description}</p><h3>Skills in this role</h3><div className="demo-skills">{detail.skills.map(skill => <span key={skill}>{skill}</span>)}</div><p className="demo-detail-note">This practice flow does not require your CV, credentials or contact information.</p><div className="demo-detail-actions"><button disabled={state.applied.includes(detail.id)} onClick={() => submitPractice(detail.id)}>{state.applied.includes(detail.id) ? 'Practice application saved' : 'Practice applying'}</button><button onClick={() => toggleSave(detail.id)}>{state.saved.includes(detail.id) ? 'Remove from saved jobs' : 'Save job'}</button></div><span role="status" className="demo-confirm">{notice}</span></section>}
        </main><footer className="demo-footer">Job Portal · Portfolio demonstration. Sample data only. <button onClick={() => { setState({saved:[],applied:[]}); setNotice('Demo history cleared.'); }}>Reset demo history</button></footer>
    </div>;
}
