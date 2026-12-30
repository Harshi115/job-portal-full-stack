import test from 'node:test';
import assert from 'node:assert/strict';
import Job from '../models/Job.js';
import JobApplication from '../models/JobApplication.js';
import User from '../models/User.js';
import {normalizeListing} from '../utils/jobFields.js';
import {updateJob,ChangeJobApplicationsStatus,getCompanyAnalytics,postJob} from '../controllers/companyController.js';
import {setSavedJob,withdrawApplication,updateCandidateProfile,updateApplicationPlanner} from '../controllers/userController.js';
const res=()=>({code:200,body:null,status(code){this.code=code;return this;},json(body){this.body=body;return this;}});
const sample={title:'Frontend engineer',description:'Build accessible apps.',location:'Remote',category:'Programming',level:'Intermediate level',salary:'900000',mode:'Remote',employmentType:'Full-time',skills:[' React ','React','CSS']};
test('listing fields normalize valid inputs and reject invalid salary or work styles',()=>{
 const result=normalizeListing(sample);
 assert.equal(result.fields.salary,900000);assert.deepEqual(result.fields.skills,['React','CSS']);
 assert.ok(normalizeListing({...sample,salary:-10}).error);
 assert.ok(normalizeListing({...sample,mode:'Invalid'}).error);
});
test('recruiters can edit only owned jobs, not change company or publish state',async t=>{
 t.mock.method(Job,'findOneAndUpdate',async(query,update)=>{
  assert.deepEqual(query,{_id:'job-1',companyId:'owned'});
  assert.equal(update.$set.title,sample.title);assert.equal(update.$set.companyId,undefined);assert.equal(update.$set.visible,undefined);
  return null;
 });
 const r=res();await updateJob({company:{_id:'owned'},params:{id:'job-1'},body:{...sample,companyId:'other',visible:true}},r);assert.equal(r.code,404);
});
test('saved jobs update only signed-in user, with idempotent add/remove',async t=>{
 t.mock.method(User,'findById',()=>({select:async()=>({_id:'candidate'})}));
 t.mock.method(Job,'exists',async()=>true);
 const updates=[];t.mock.method(User,'updateOne',async (filter,update)=>{updates.push({filter,update});return {matchedCount:1};});
 for(const saved of [true,false]){const r=res();await setSavedJob({auth:{userId:'candidate'},body:{jobId:'job',saved,userId:'other'}},r);assert.equal(r.body.success,true);}
 assert.deepEqual(updates,[{filter:{_id:'candidate'},update:{$addToSet:{savedJobs:'job'}}},{filter:{_id:'candidate'},update:{$pull:{savedJobs:'job'}}}]);
});
test('only owner can withdraw a non-finalized application and history is recorded',async t=>{
 t.mock.method(JobApplication,'findOneAndUpdate',async(query,update)=>{
  assert.equal(query.userId,'candidate');assert.deepEqual(query.status.$in,['Pending','In review','Interview']);
  assert.equal(update.$set.status,'Withdrawn');assert.equal(update.$push.history.status,'Withdrawn');return {};
 });
 const r=res();await withdrawApplication({auth:{userId:'candidate'},params:{id:'application'}},r);assert.equal(r.body.success,true);
});
test('recruiter stage changes append history and cannot resurrect withdrawn applications',async t=>{
 t.mock.method(JobApplication,'findOneAndUpdate',async(query,update)=>{
  assert.deepEqual(query.status,{$ne:'Withdrawn'});assert.equal(query.companyId,'company');
  assert.equal(update.$set.status,'Interview');assert.equal(update.$push.history.status,'Interview');return {};
 });
 const r=res();await ChangeJobApplicationsStatus({company:{_id:'company'},body:{id:'application',status:'Interview'}},r);assert.equal(r.body.success,true);
});
test('profile input validation rejects oversized skill lists before any database write',async()=>{
 const r=res();await updateCandidateProfile({auth:{userId:'candidate'},body:{headline:'Engineer',skills:Array(21).fill('React')}},r);assert.equal(r.code,400);
});

test('planner validates dates, limits notes, and updates only the owning candidate',async t=>{
 const writes=[];t.mock.method(JobApplication,'updateOne',async (query,update)=>{writes.push([query,update]);return {matchedCount:1};});
 const req={auth:{userId:'candidate'},params:{id:'app'},body:{note:'  Prep interview  ',followUpDate:'2027-02-29',userId:'someone-else',status:'Accepted'}};
 let r=res();await updateApplicationPlanner(req,r);assert.equal(r.code,400);assert.equal(writes.length,0);
 req.body.followUpDate='2028-02-29';r=res();await updateApplicationPlanner(req,r);assert.equal(r.body.success,true);
 assert.deepEqual(writes,[[{_id:'app',userId:'candidate'},{$set:{candidateNote:'Prep interview',followUpDate:'2028-02-29'}}]]);
 assert.equal(JobApplication.schema.path('candidateNote').options.select,false);
 assert.equal(JobApplication.schema.path('followUpDate').options.select,false);
});
test('recruiter analytics restricts both queries to the authenticated company and returns aggregates only',async t=>{
 t.mock.method(Job,'find',query=>{assert.deepEqual(query,{companyId:'own'});return {select:()=>({lean:async()=>[{_id:'job1',title:'React',visible:true}]})};});
 t.mock.method(JobApplication,'aggregate',async plan=>{assert.equal(plan[0].$match.companyId,'own');assert.ok(Number.isFinite(plan[0].$match.date.$gte));return [{_id:{jobId:'job1',status:'Interview'},count:2}];});
 const r=res();await getCompanyAnalytics({company:{_id:'own'},query:{days:'30'}},r);
 assert.equal(r.body.success,true);assert.equal(r.body.stages.Interview,2);assert.equal(r.body.byJob[0].count,2);
 const invalid=res();await getCompanyAnalytics({company:{_id:'own'},query:{days:'100'}},invalid);assert.equal(invalid.code,400);
});
test('new recruiter drafts are hidden by default only when explicitly chosen',async t=>{
 const visibility=[];t.mock.method(Job.prototype,'save',async function(){visibility.push(this.visible);return this;});
 for(const publish of [false,true,undefined]){const r=res();await postJob({company:{_id:'507f1f77bcf86cd799439011'},body:{...sample,publish}},r);assert.equal(r.body.success,true);}
 assert.deepEqual(visibility,[false,true,true]);
});
