import { useContext,useState } from 'react';
import { Link } from 'react-router-dom';
import {useClerk,useUser} from '@clerk/clerk-react';
import {toast} from 'react-toastify';
import { AppContext } from '../context/AppContext';
import { descriptionText,errorMessage } from '../utils/jobs';
import { assets } from '../assets/assets';

export default function JobCard({job}){
 const {savedJobs,toggleSavedJob}=useContext(AppContext);
 const {user}=useUser();const {openSignIn}=useClerk();
 const [busy,setBusy]=useState(false);
 const saved=savedJobs.some(j=>j._id===job._id);
 async function save(){if(!user)return openSignIn();if(busy)return;setBusy(true);try{await toggleSavedJob(job,!saved);toast.success(saved?'Removed from shortlist':'Saved to shortlist');}catch(e){toast.error(errorMessage(e,'Could not update shortlist.'));}finally{setBusy(false);}}
 return <article className="portal-job">
  <div className="portal-job-top"><img src={job.companyId?.image||assets.company_icon} alt="" className="portal-company-logo"/><div><strong>{job.companyId?.name||'Company'}</strong><small>{job.category}</small></div><button className={'portal-save'+(saved?' saved':'')} disabled={busy} onClick={save} aria-label={(saved?'Remove saved ':'Save ')+job.title} aria-pressed={saved}>{saved?'★':'☆'}</button></div>
  <Link className="portal-job-title" to={'/apply-job/'+job._id}>{job.title}</Link><p className="portal-location">{job.location} · {job.mode||'On-site'}</p>
  <div className="portal-tags"><span>{job.employmentType||'Full-time'}</span><span>{job.level}</span></div>
  <p className="portal-description">{descriptionText(job.description)}</p>
  {!!job.skills?.length&&<div className="portal-skills">{job.skills.slice(0,4).map(skill=><span key={skill}>{skill}</span>)}</div>}
  <div className="portal-job-bottom"><div><small>Annual salary</small><strong>{Number.isFinite(Number(job.salary))?'₹'+Number(job.salary).toLocaleString('en-IN'):'Not listed'}</strong></div><Link to={'/apply-job/'+job._id} className="portal-outline">View role →</Link></div>
 </article>
}
