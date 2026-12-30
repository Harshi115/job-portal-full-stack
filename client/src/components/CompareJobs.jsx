import {useState} from 'react';
import {Link} from 'react-router-dom';
import {skillOverlap} from '../utils/match';
export default function CompareJobs({jobs,profileSkills=[]}){
 const [left,setLeft]=useState(''),[right,setRight]=useState('');
 const a=jobs.find(j=>j._id===left)||jobs[0],b=jobs.find(j=>j._id===right&&j._id!==a?._id)||jobs.find(j=>j._id!==a?._id);
 if(!a||!b)return null;
 const money=j=>Number.isFinite(Number(j.salary))?'₹'+Number(j.salary).toLocaleString('en-IN'):'Not listed';
 const skill=j=>{const match=skillOverlap(j.skills,profileSkills);return match?match.matched.length+' of '+match.total+' listed skills in profile':'Add skills to your profile for an overlap check';};
 const rows=[['Company',j=>j.companyId?.name||'Company'],['Location',j=>j.location],['Work style',j=>j.mode||'On-site'],['Job type',j=>j.employmentType||'Full-time'],['Experience',j=>j.level],['Annual salary',money],['Required skills',j=>(j.skills||[]).join(', ')||'Not specified'],['Your skill overlap',skill]];
 return <section className="portal-panel portal-compare"><h2 className="text-lg font-semibold">Compare your shortlist</h2><p className="portal-quiet">Compare two saved roles side by side before deciding where to apply.</p><div className="portal-row mt-4"><label className="portal-field">First role<select value={a._id} onChange={e=>setLeft(e.target.value)}>{jobs.map(j=><option key={j._id} value={j._id}>{j.title} · {j.companyId?.name}</option>)}</select></label><label className="portal-field">Second role<select value={b._id} onChange={e=>setRight(e.target.value)}>{jobs.filter(j=>j._id!==a._id).map(j=><option key={j._id} value={j._id}>{j.title} · {j.companyId?.name}</option>)}</select></label></div><div className="overflow-x-auto mt-4"><table className="portal-table"><thead><tr><th>Compare</th><th>{a.title}</th><th>{b.title}</th></tr></thead><tbody>{rows.map(([label,format])=><tr key={label}><th scope="row">{label}</th><td>{format(a)}</td><td>{format(b)}</td></tr>)}<tr><th scope="row">Details</th><td><Link className="portal-outline" to={'/apply-job/'+a._id}>View role</Link></td><td><Link className="portal-outline" to={'/apply-job/'+b._id}>View role</Link></td></tr></tbody></table></div></section>;
}
