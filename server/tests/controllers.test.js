import test from 'node:test';
import assert from 'node:assert/strict';
import Job from '../models/Job.js';
import JobApplication from '../models/JobApplication.js';
import { getJobById } from '../controllers/jobController.js';
import { ChangeJobApplicationsStatus, changeVisiblity, loginCompany } from '../controllers/companyController.js';
import Company from '../models/Company.js';
import { protectUser } from '../middleware/authMiddleware.js';
import { clerkWebhooks, profileFromClerk } from '../controllers/webhooks.js';

function response() {
    return { code:200, body:null, status(code){ this.code=code;return this; }, json(body){this.body=body;return this;} };
}
test('unauthenticated applicant cannot reach protected route', () => {
    const res=response();protectUser({},res,()=>assert.fail('unexpected next'));assert.equal(res.code,401);
});
test('unknown recruiter login returns generic 401 rather than null-password exception', async t => {
    t.mock.method(Company,'findOne',async()=>null);
    const res=response();await loginCompany({body:{email:'sample@example.com',password:'example'}},res);assert.equal(res.code,401);
});
test('recruiter cannot update a different company application', async t => {
    t.mock.method(JobApplication,'findOneAndUpdate',async query=>{assert.deepEqual(query,{_id:'application-a',companyId:'company-a',status:{$ne:'Withdrawn'}});return null;});
    const res=response();await ChangeJobApplicationsStatus({company:{_id:'company-a'},body:{id:'application-a',status:'Accepted'}},res);assert.equal(res.code,404);
});
test('unsupported application decision rejected', async () => {
    const res=response();await ChangeJobApplicationsStatus({company:{_id:'company-a'},body:{id:'application-a',status:'Unknown'}},res);assert.equal(res.code,400);
});
test('visibility toggle scoped to current company', async t => {
    t.mock.method(Job,'findOne',async query=>{assert.deepEqual(query,{_id:'job-a',companyId:'company-a'});return null;});
    const res=response();await changeVisiblity({company:{_id:'company-a'},body:{id:'job-a'}},res);assert.equal(res.code,404);
});
test('hidden jobs cannot be read by ID', async t => {
    t.mock.method(Job,'findOne',query=>{assert.deepEqual(query,{_id:'job-a',visible:true});return {populate:async()=>null};});
    const res=response();await getJobById({params:{id:'job-a'}},res);assert.equal(res.code,404);
});
test('Clerk primary email chosen with no null name', () => {
    assert.deepEqual(profileFromClerk({first_name:null,last_name:null,primary_email_address_id:'2',email_addresses:[{id:'1',email_address:'other@example.com'},{id:'2',email_address:'primary@example.com'}],image_url:'https://example.com/avatar'}),{email:'primary@example.com',name:'primary@example.com',image:'https://example.com/avatar'});
});
test('invalid webhook signature rejected before database access', async t => {
    const original=process.env.CLERK_WEBHOOK_SECRET;
    process.env.CLERK_WEBHOOK_SECRET='whsec_dGVzdC1zaWduaW5nLXNlY3JldA==';
    t.after(()=>{ if(original===undefined) delete process.env.CLERK_WEBHOOK_SECRET;else process.env.CLERK_WEBHOOK_SECRET=original; });
    const res=response();await clerkWebhooks({body:Buffer.from('{}'),headers:{}},res);assert.equal(res.code,400);
});
