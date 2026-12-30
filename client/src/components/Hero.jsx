import {useContext,useState} from 'react';
import {Link} from 'react-router-dom';
import {AppContext} from '../context/AppContext';
export default function Hero(){
 const {setSearchFilter,setIsSearched,jobs,jobsStatus,savedJobs,userApplications}=useContext(AppContext);
 const [title,setTitle]=useState(''),[location,setLocation]=useState('');
 function search(e){e?.preventDefault();setSearchFilter({title:title.trim(),location:location.trim()});setIsSearched(true);document.getElementById('job-list')?.scrollIntoView({behavior:'smooth'});}
 return <section className="portal-hero">
  <div className="portal-hero-copy"><p className="portal-eyebrow">YOUR NEXT CHAPTER</p><h1>Find work that<br/>fits your <em>future.</em></h1><p>Find the right opportunities, connect with hiring teams, and track every application in one place.</p>
    <form className="portal-search" onSubmit={search}><label>What<input aria-label="Job title or skill" placeholder="Job title or skill" value={title} onChange={e=>setTitle(e.target.value)}/></label><label>Where<input aria-label="Location" placeholder="City or remote" value={location} onChange={e=>setLocation(e.target.value)}/></label><button className="portal-primary">Search jobs →</button></form>
    <div className="portal-popular"><span>Explore:</span>{['Programming','Data Science','Designing'].map(term=><button key={term} onClick={()=>{setTitle(term);setSearchFilter({title:term,location:''});setIsSearched(true);document.getElementById('job-list')?.scrollIntoView({behavior:'smooth'});}}>{term}</button>)}</div>
  </div>
  <div className="portal-hero-art"><div className="portal-orbit"/><div className="portal-snapshot"><div className="portal-snapshot-head"><span className="portal-logo"><i/><i/><i/></span><span>Career workspace</span><span className="portal-ready-dot"/></div><div className="portal-snapshot-total"><span>Published opportunities</span><strong>{jobsStatus==='ready'?jobs.length:'—'}</strong><small>{jobsStatus==='error'?'Listings unavailable':jobsStatus==='loading'?'Checking listings':'Live openings'}</small></div><div className="portal-snapshot-links"><Link to="/saved"><strong>{savedJobs.length}</strong><span>Saved roles ↗</span></Link><Link to="/applications"><strong>{userApplications.length}</strong><span>Applications ↗</span></Link></div></div><div className="portal-floating"><span>✓</span><div><strong>Find your next move</strong><small>Explore your career workspace</small></div></div></div>
 </section>
}
