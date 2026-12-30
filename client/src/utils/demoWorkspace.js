// Isolated, fictional workspace. No data is transmitted to an employer or live API.
import { demoJobs } from './demoJobs.js';

export const STORAGE_KEY = 'job-portal-workspace-v2';
export const STATUSES = ['Submitted', 'In review', 'Interview', 'Offer', 'Rejected', 'Withdrawn'];
export const CATEGORIES = ['Programming','Data Science','Designing','Networking','Management','Marketing','Cybersecurity'];
export const MODES = ['Remote','Hybrid','On-site'];
export const LEVELS = ['Entry level','Intermediate','Senior'];
const profile = { name: 'Taylor Morgan', headline: 'Full-stack developer', skills: 'React, JavaScript, Node.js, SQL', resume: 'Sample résumé', summary: 'I enjoy building accessible web applications and practical software solutions.' };
const SEED_TIME = Date.now();
const DAY = 86400000;
export const seedJobs = demoJobs.map((job, i) => ({
  ...job, type: i === 6 ? 'Internship' : 'Full-time', visible: true, createdAt: SEED_TIME - i * DAY,
}));
const sampleApplicants = [
  { id:'sample-1', jobId:'frontend', person:'Jamie Chen', headline:'Frontend developer', skills:'React, CSS, TypeScript', message:'I enjoy creating accessible interfaces and have experience building reusable components.', resume:'Sample résumé', status:'In review', date:SEED_TIME-3*DAY, own:false },
  { id:'sample-2', jobId:'fullstack', person:'Jordan Patel', headline:'Software engineer', skills:'Node.js, React, MongoDB', message:'I have built API-backed projects and enjoy working across the stack.', resume:'Sample résumé', status:'Interview', date:SEED_TIME-2*DAY, own:false },
  { id:'sample-3', jobId:'analyst', person:'Casey Brooks', headline:'Data analyst', skills:'SQL, Python, dashboards', message:'I am interested in transforming data into useful business insights.', resume:'Sample résumé', status:'Submitted', date:SEED_TIME-DAY, own:false },
];
export function initialWorkspace() {
  return { jobs:seedJobs.map(j=>({...j,skills:[...j.skills]})), saved:[], applications:sampleApplicants.map(a=>({...a})), profile:{...profile} };
}
export function readWorkspace(storage) {
  const initial=initialWorkspace();
  try {
    const raw=storage.getItem(STORAGE_KEY);
    if(!raw) {
      const legacy=JSON.parse(storage.getItem('job-portal-demo-v1')||'{}');
      initial.saved=Array.isArray(legacy.saved)?[...new Set(legacy.saved.filter(id=>initial.jobs.some(j=>j.id===id)))]:[];
      for(const id of Array.isArray(legacy.applied)?new Set(legacy.applied):[]) {
        if(initial.jobs.some(j=>j.id===id)) initial.applications.push(makeApplication(initial,id,'Practiced applying in the previous demo.'));
      }
      return initial;
    }
    const s=JSON.parse(raw);
    if(!Array.isArray(s.jobs)||!s.jobs.length||!Array.isArray(s.applications)||!Array.isArray(s.saved)||!s.profile) return initial;
    const jobs=s.jobs.filter(j=>j&&typeof j.id==='string'&&typeof j.title==='string'&&typeof j.company==='string'&&Array.isArray(j.skills)&&j.skills.every(x=>typeof x==='string')&&typeof j.description==='string'&&typeof j.location==='string');
    if(!jobs.length) return initial;
    const ids=new Set(jobs.map(j=>j.id));
    return {jobs,saved:[...new Set(s.saved.filter(id=>ids.has(id)))],applications:s.applications.filter(a=>a&&ids.has(a.jobId)&&STATUSES.includes(a.status)&&typeof a.id==='string'&&typeof a.person==='string'),profile:{...profile,...Object.fromEntries(Object.entries(s.profile).filter(([k,v])=>k in profile&&typeof v==='string'))}};
  } catch { return initial; }
}
export function newId(prefix) { return prefix+'-'+(globalThis.crypto?.randomUUID?.() || (Date.now().toString(36)+Math.random().toString(36).slice(2))); }
export function toggleSaved(state,id) {
  if(!state.jobs.some(j=>j.id===id)) return state;
  return {...state,saved:state.saved.includes(id)?state.saved.filter(i=>i!==id):[...state.saved,id]};
}
function makeApplication(state,id,message) {
  const p=state.profile;
  return {id:newId('app'),jobId:id,person:p.name,headline:p.headline,skills:p.skills,message:message.trim(),resume:p.resume,status:'Submitted',date:Date.now(),own:true};
}
export function applyForJob(state,id,message) {
  const job=state.jobs.find(j=>j.id===id);
  if(!job?.visible || !state.profile.name.trim() || !state.profile.resume || typeof message!=='string' || !message.trim()) return state;
  const previous=state.applications.find(a=>a.own&&a.jobId===id);
  if(previous&&previous.status!=='Withdrawn') return state;
  const application=makeApplication(state,id,message);
  return {...state,applications:previous?state.applications.map(a=>a.id===previous.id?{...application,id:a.id}:a):[...state.applications,application]};
}
export function updateApplication(state,id,status,{candidate=false}={}) {
  const a=state.applications.find(a=>a.id===id);
  if(!a||!STATUSES.includes(status)||a.status==='Withdrawn') return state;
  if(candidate&&(!a.own||status!=='Withdrawn'||['Offer','Rejected'].includes(a.status))) return state;
  if(!candidate&&status==='Withdrawn') return state;
  return {...state,applications:state.applications.map(a=>a.id===id?{...a,status}:a)};
}
export function toggleVisibility(state,id) {
  return {...state,jobs:state.jobs.map(j=>j.id===id?{...j,visible:!j.visible}:j)};
}
export function validateJob(input) {
  const required=['title','company','category','location','mode','level','type','salary','description','skills'];
  if(required.some(key=>!String(input[key]??'').trim())) return 'Complete all required fields.';
  if(!CATEGORIES.includes(input.category)||!MODES.includes(input.mode)||!LEVELS.includes(input.level)||!['Full-time','Part-time','Contract','Internship'].includes(input.type)) return 'Select a valid category, work style, level and employment type.';
  return '';
}
export function saveJob(state,input,id) {
  if(validateJob(input)) return state;
  const fields=Object.fromEntries(['title','company','category','location','mode','level','type','salary','description'].map(key=>[key,String(input[key]).trim()]));
  fields.skills=String(input.skills).split(',').map(x=>x.trim()).filter(Boolean).slice(0,10);
  if(!fields.skills.length) return state;
  if(id) return {...state,jobs:state.jobs.map(j=>j.id===id?{...j,...fields}:j)};
  return {...state,jobs:[{...fields,visible:input.publish!==false,id:newId('job'),createdAt:Date.now()},...state.jobs]};
}
export function selectJobs(state,filters={}) {
  const {query='',location='',category='',mode='',level='',type='',tab='discover',sort='recent'}=filters;
  const q=query.trim().toLowerCase();
  const matches=state.jobs.filter(j=>(tab==='saved'?state.saved.includes(j.id):j.visible)
    && (!q||[j.title,j.company,j.description,j.category,...j.skills].some(x=>String(x).toLowerCase().includes(q)))
    && (!location||j.location===location)&&(!category||j.category===category)&&(!mode||j.mode===mode)&&(!level||j.level===level)&&(!type||j.type===type));
  return matches.sort((a,b)=>sort==='title'?a.title.localeCompare(b.title):sort==='company'?a.company.localeCompare(b.company):(b.createdAt||0)-(a.createdAt||0));
}

export function saveDemoPlanner(state,id,note,followUpDate){
 const a=state.applications.find(a=>a.id===id);
 if(!a?.own||typeof note!=='string'||note.length>1000)return state;
 if(followUpDate){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(followUpDate))return state;
  const d=new Date(followUpDate+'T00:00:00Z');
  if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==followUpDate)return state;
 }
 return {...state,applications:state.applications.map(x=>x.id===id?{...x,candidateNote:note.trim(),followUpDate:followUpDate||null}:x)};
}
