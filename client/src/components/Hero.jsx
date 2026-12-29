import { useContext, useRef } from 'react';
import { Link } from 'react-router-dom';
import { AppContext } from '../context/AppContext';

export default function Hero() {
  const { setSearchFilter, setIsSearched, jobs, jobsStatus } = useContext(AppContext);
  const titleRef=useRef(null), locationRef=useRef(null);
  const onSearch=e=>{e.preventDefault();setSearchFilter({title:titleRef.current.value.trim(),location:locationRef.current.value.trim()});setIsSearched(true);document.getElementById('job-list')?.scrollIntoView({behavior:'smooth'});};
  return <section className="container 2xl:px-20 mx-auto my-8 px-4">
    <div className="tl-live-hero"><div><p className="tl-kicker">LIVE JOB PORTAL</p><h1>Find the work<br/>that moves you.</h1><p>Explore published job openings and submit applications using your candidate account.</p><form onSubmit={onSearch} className="tl-live-search"><label><span>Role</span><input aria-label="Job title" placeholder="Search by job title" ref={titleRef}/></label><label><span>Location</span><input aria-label="Location" placeholder="City or region" ref={locationRef}/></label><button type="submit" className="tl-btn tl-primary">Search jobs →</button></form></div><div className="tl-live-summary"><strong>{jobsStatus==='ready'?jobs.length:jobsStatus==='error'?'Unavailable':'Loading'}</strong><span>{jobsStatus==='ready'?'Published jobs':jobsStatus==='error'?'Live listings are temporarily offline':'Checking live listings'}</span><Link to="/demo" className="tl-btn tl-secondary">Explore interactive demo →</Link></div></div>
  </section>
}
