import test from 'node:test';
import assert from 'node:assert/strict';
import { initialWorkspace, readWorkspace, STORAGE_KEY, selectJobs, toggleSaved, applyForJob, updateApplication, saveJob, toggleVisibility, saveDemoPlanner } from '../src/utils/demoWorkspace.js';
test('candidate discovers, filters and saves sample jobs',()=>{
 let s=initialWorkspace();
 assert.equal(selectJobs(s,{mode:'Remote',query:'React'})[0].id,'fullstack');
 s=toggleSaved(s,'fullstack');
 assert.deepEqual(selectJobs(s,{tab:'saved'}).map(j=>j.id),['fullstack']);
 s=toggleSaved(s,'fullstack');assert.equal(s.saved.length,0);
});
test('application is synchronized across roles; no duplicate; candidate can withdraw and reapply',()=>{
 let s=initialWorkspace();s=applyForJob(s,'frontend','I would love to apply.');
 const id=s.applications.find(a=>a.own).id;
 assert.equal(applyForJob(s,'frontend','Duplicate'),s);
 s=updateApplication(s,id,'Interview');assert.equal(s.applications.find(a=>a.id===id).status,'Interview');
 s=updateApplication(s,id,'Withdrawn',{candidate:true});assert.equal(s.applications.find(a=>a.id===id).status,'Withdrawn');
 assert.equal(updateApplication(s,id,'Offer'),s);
 s=applyForJob(s,'frontend','I would like to reapply.');assert.equal(s.applications.filter(a=>a.own).length,1);
});
test('recruiter can publish, edit and close jobs; closed jobs no longer take applications',()=>{
 let s=initialWorkspace();const input={title:'QA Engineer',company:'Orbit Foundry',category:'Programming',location:'Remote',mode:'Remote',level:'Entry level',type:'Full-time',salary:'₹6–9 LPA',description:'Test software',skills:'Testing, JavaScript'};
 assert.equal(saveJob(s,{...input,title:''}),s);
 s=saveJob(s,input);const id=s.jobs[0].id;
 assert.equal(selectJobs(s,{query:'QA Engineer'})[0].id,id);
 s=saveJob(s,{...input,title:'QA Analyst'},id);assert.equal(s.jobs[0].title,'QA Analyst');
 s=toggleVisibility(s,id);assert.equal(applyForJob(s,id,'Practice'),s);assert.equal(selectJobs(s,{query:'QA Analyst'}).length,0);
 s=toggleVisibility(s,id);assert.equal(selectJobs(s,{query:'QA Analyst'}).length,1);
});
test('local persistence retains shared workspace and protects malformed data',()=>{
 const s=applyForJob(toggleSaved(initialWorkspace(),'backend'),'backend','Test');
 assert.deepEqual(readWorkspace({getItem:k=>k===STORAGE_KEY?JSON.stringify(s):null}),s);
 assert.deepEqual(readWorkspace({getItem:()=>'{bad'}),initialWorkspace());
});

test('sample planner is owned by the candidate and draft postings stay hidden',()=>{
 let s=initialWorkspace();
 assert.equal(saveDemoPlanner(s,'sample-1','Not mine','2027-01-01'),s);
 s=applyForJob(s,'frontend','Practice');const id=s.applications.find(a=>a.own).id;
 s=saveDemoPlanner(s,id,'Prepare questions','2027-01-01');
 assert.equal(s.applications.find(a=>a.id===id).candidateNote,'Prepare questions');
 const draft={title:'Draft QA',company:'Orbit Foundry',category:'Programming',location:'Remote',mode:'Remote',level:'Entry level',type:'Full-time',salary:'₹6–9 LPA',description:'Test software',skills:'Testing',publish:false};
 s=saveJob(s,draft);assert.equal(s.jobs[0].visible,false);assert.equal(selectJobs(s,{query:'Draft QA'}).length,0);
});
