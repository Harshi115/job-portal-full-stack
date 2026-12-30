import {useContext,useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import axios from 'axios';
import {AppContext} from '../context/AppContext';

export default function RecruiterAnalytics(){
 const {backendUrl,companyToken}=useContext(AppContext);
 const [days,setDays]=useState(30),[result,setResult]=useState(null),[error,setError]=useState(false),[revision,reload]=useState(0);
 useEffect(()=>{let active=true;setResult(null);setError(false);axios.get(backendUrl+'/api/company/analytics',{params:{days},headers:{token:companyToken}}).then(({data})=>{if(!data.success)throw Error(data.message);if(active)setResult(data);}).catch(()=>{if(active)setError(true);});return()=>{active=false;};},[backendUrl,companyToken,days,revision]);
 const total=result?Object.values(result.stages).reduce((sum,count)=>sum+count,0):0;
 return <div className="portal-recruiter-content"><div className="portal-section-heading"><div className="portal-page-head"><h1>Recruiter analytics</h1><p>Understand your published roles and application pipeline.</p></div><Link to="/dashboard/add-job" className="portal-primary">+ Post a job</Link></div>
 <div className="portal-row mb-5"><label className="portal-field">Application window<select value={days} onChange={e=>setDays(Number(e.target.value))}><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option></select></label><button className="portal-outline" onClick={()=>reload(x=>x+1)}>Refresh</button></div>
 {error?<div className="portal-panel" role="alert">Could not load analytics. <button className="portal-outline" onClick={()=>reload(x=>x+1)}>Retry</button></div>:!result?<p role="status">Loading analytics…</p>:<>
 <div className="portal-stat-grid">{[['Published roles',result.listings.published],['Closed / drafts',result.listings.total-result.listings.published],['Applications in window',total],['Currently interviewing',result.stages.Interview]].map(([label,value])=><div key={label} className="portal-panel"><small>{label}</small><h2>{value}</h2></div>)}</div>
 <div className="portal-analytics-grid"><section className="portal-panel"><h2>Current application stages</h2><p className="portal-quiet">Applications submitted in the last {days} days.</p><div className="portal-stage-bars">{Object.entries(result.stages).map(([label,count])=><div key={label}><div className="portal-bar-label"><span>{label}</span><strong>{count}</strong></div><div className="portal-bar-track" role="meter" aria-label={label} aria-valuenow={count} aria-valuemin={0} aria-valuemax={Math.max(1,total)}><span style={{width:(total?100*count/total:0)+'%'}}/></div></div>)}</div></section>
 <section className="portal-panel"><h2>Applications by role</h2><p className="portal-quiet">Select a listing to open its candidate pipeline.</p>{!result.byJob.length?<div className="portal-empty-mini"><p>No listings yet. Publish your first role to start tracking applications.</p><Link to="/dashboard/add-job" className="portal-primary">Create listing</Link></div>:<div className="portal-analytics-list">{result.byJob.map(j=><Link to={'/dashboard/view-applications?job='+j.id} key={j.id}><div><strong>{j.title}</strong><small>{j.visible?'Published':'Closed / draft'}</small></div><span>{j.count} →</span></Link>)}</div>}</section></div>
 </>}</div>
}
