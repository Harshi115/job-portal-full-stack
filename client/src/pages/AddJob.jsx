import {useContext,useEffect,useState} from 'react';
import {useNavigate,useParams,Link} from 'react-router-dom';
import axios from 'axios';
import {toast} from 'react-toastify';
import {AppContext} from '../context/AppContext';
import {JobCategories} from '../assets/assets';
import {descriptionText,errorMessage} from '../utils/jobs';
const blank={title:'',description:'',category:'Programming',location:'Bangalore',level:'Beginner level',salary:'',mode:'On-site',employmentType:'Full-time',skills:''};
const choices={category:JobCategories,level:['Beginner level','Intermediate level','Senior level'],mode:['On-site','Hybrid','Remote'],employmentType:['Full-time','Part-time','Contract','Internship']};
export default function AddJob(){
 const {id}=useParams();const navigate=useNavigate();const {backendUrl,companyToken,fetchJobs}=useContext(AppContext);
 const [draft,setDraft]=useState(blank),[status,setStatus]=useState(id?'loading':'ready'),[busy,setBusy]=useState(false);
 useEffect(()=>{let active=true;if(!id){setDraft(blank);setStatus('ready');return;}setStatus('loading');axios.get(backendUrl+'/api/company/list-jobs',{headers:{token:companyToken}}).then(({data})=>{if(!active)return;const job=data.jobsData?.find(j=>j._id===id);if(!data.success||!job){setStatus('error');return;}setDraft({...blank,...job,description:descriptionText(job.description),skills:(job.skills||[]).join(', ')});setStatus('ready');}).catch(()=>active&&setStatus('error'));return()=>{active=false;};},[id,backendUrl,companyToken]);
 function change(key,value){setDraft(prev=>({...prev,[key]:value}));}
 async function submit(e){e.preventDefault();if(busy)return;setBusy(true);try{
  const payload=Object.fromEntries(Object.keys(blank).map(k=>[k,draft[k]]));payload.skills=draft.skills.split(',').map(x=>x.trim()).filter(Boolean);if(!id)payload.publish=e.nativeEvent.submitter?.value!=='draft';
  const options={headers:{token:companyToken}};
  const {data}=id?await axios.patch(backendUrl+'/api/company/jobs/'+id,payload,options):await axios.post(backendUrl+'/api/company/post-job',payload,options);
  if(!data.success)throw new Error(data.message);toast.success(data.message);fetchJobs();navigate('/dashboard/manage-jobs');
 }catch(e){toast.error(errorMessage(e,e.message||'Unable to save listing'));}finally{setBusy(false);}}
 if(status==='loading')return <p role="status">Loading listing…</p>;
 if(status==='error')return <div className="portal-panel"><p>Could not load this listing.</p><Link className="portal-outline" to="/dashboard/manage-jobs">Back to jobs</Link></div>;
 return <div className="portal-recruiter-content"><div className="portal-page-head"><h1>{id?'Edit listing':'Publish a job'}</h1><p>{id?'Update the details of your existing role.':'Publish immediately or save an unpublished draft to review later.'}</p></div><form className="portal-panel portal-form" onSubmit={submit}><div className="portal-form-grid"><label>Job title<input required maxLength={120} value={draft.title} onChange={e=>change('title',e.target.value)} placeholder="Frontend developer"/></label><label>Location<input required maxLength={100} value={draft.location} onChange={e=>change('location',e.target.value)}/></label>{Object.entries(choices).map(([key,options])=><label key={key}>{({category:'Category',level:'Experience level',mode:'Work style',employmentType:'Employment type'})[key]}<select value={draft[key]} onChange={e=>change(key,e.target.value)}>{[...new Set([...options,draft[key]])].map(o=><option key={o}>{o}</option>)}</select></label>)}<label>Annual salary (INR)<input required type="number" min="1" max="1000000000" value={draft.salary} onChange={e=>change('salary',e.target.value)} placeholder="800000"/></label><label>Skills (comma separated)<input value={draft.skills} maxLength={1000} onChange={e=>change('skills',e.target.value)} placeholder="React, Node.js, SQL"/></label></div><label>Job description<textarea required maxLength={12000} rows={9} value={draft.description} onChange={e=>change('description',e.target.value)} placeholder="Responsibilities, skills and benefits"/></label><div className="portal-row"><button value="publish" className="portal-primary" disabled={busy}>{busy?'Saving…':id?'Save changes':'Publish listing'}</button>{!id&&<button value="draft" className="portal-outline" disabled={busy}>Save draft</button>}<Link to="/dashboard/manage-jobs" className="portal-outline">Cancel</Link></div></form></div>
}
