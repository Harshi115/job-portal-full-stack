import Job from '../models/Job.js';
import JobApplication from '../models/JobApplication.js';
import User from '../models/User.js';
import { uploadFile, resumeDelivery } from '../utils/upload.js';
import { clerkClient } from '@clerk/express';

async function findOrCreateUser(userId) {
    const existing = await User.findById(userId).select('+resumePublicId');
    if (existing) return existing;
    // Recover if the account was created before its webhook reached the API.
    const user = await clerkClient.users.getUser(userId);
    const email = (user.emailAddresses.find(item => item.id === user.primaryEmailAddressId) ?? user.emailAddresses[0])?.emailAddress;
    if (!email) return null;
    return User.findOneAndUpdate({ _id: userId }, { $setOnInsert: {
        email, name: [user.firstName, user.lastName].filter(Boolean).join(' ') || email, image: user.imageUrl, resume: ''
    } }, { upsert: true, new: true, runValidators: true }).select('+resumePublicId');
}
export async function getUserData(req, res) {
    try {
        const user = await findOrCreateUser(req.auth.userId);
        if (!user) return res.status(404).json({ success: false, message: 'Profile not ready. Please sign in again.' });
        res.json({ success: true, user: resumeDelivery(user) });
    } catch {
        res.status(500).json({ success: false, message: 'Unable to load profile.' });
    }
}
export async function applyForJob(req, res) {
    try {
        const userId = req.auth.userId;
        const { jobId, coverMessage = '' } = req.body;
        if (typeof coverMessage !== 'string' || coverMessage.trim().length > 1500) return res.status(400).json({success:false,message:'Cover message must be 1,500 characters or fewer.'});
        const user = await findOrCreateUser(userId);
        if (!user?.resume) return res.status(400).json({ success: false, message: 'Upload a résumé before applying.' });
        const job = await Job.findOne({ _id: jobId, visible: true });
        if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });
        const result = await JobApplication.updateOne({ userId, jobId }, {
            $setOnInsert: { companyId: job.companyId, date: Date.now(), status: 'Pending', coverMessage: coverMessage.trim(), history: [{status:'Pending',date:Date.now()}] }
        }, { upsert: true, runValidators: true });
        if (result.upsertedCount === 0) return res.status(409).json({ success: false, message: 'Already applied.' });
        res.status(201).json({ success: true, message: 'Applied successfully.' });
    } catch (error) {
        if (error.code === 11000) return res.status(409).json({ success: false, message: 'Already applied.' });
        res.status(error.name === 'CastError' ? 400 : 500).json({ success: false, message: 'Unable to submit application.' });
    }
}
export async function getUserJobApplications(req, res) {
    try {
        const applications = await JobApplication.find({ userId: req.auth.userId })
            .select('+candidateNote +followUpDate')
            .populate('companyId', 'name image')
            .populate('jobId', 'title description location category level salary mode employmentType skills visible')
            .sort({ date: -1 });
        res.json({ success: true, applications: applications.filter(item => item.companyId && item.jobId) });
    } catch {
        res.status(500).json({ success: false, message: 'Unable to load applications.' });
    }
}
export async function updateUserResume(req, res) {
    try {
        const file = req.file;
        if (!file || file.buffer.subarray(0, 5).toString() !== '%PDF-') return res.status(400).json({ success: false, message: 'Choose a valid PDF résumé.' });
        const user = await findOrCreateUser(req.auth.userId);
        if (!user) return res.status(404).json({ success: false, message: 'Profile not ready.' });
        const uploaded = await uploadFile(file, { resource_type: 'raw', type: 'authenticated', folder: 'job-portal/resumes' });
        user.resume = uploaded.secure_url;
        user.resumePublicId = uploaded.public_id;
        await user.save();
        res.json({ success: true, message: 'Résumé updated.' });
    } catch {
        res.status(500).json({ success: false, message: 'Unable to update résumé.' });
    }
}

// Shortlist records are owned by the signed-in account, not by a browser session.
export async function getSavedJobs(req,res){
 try{
  const user=await findOrCreateUser(req.auth.userId);
  if(!user)return res.status(404).json({success:false,message:'Profile not ready.'});
  await user.populate({path:'savedJobs',match:{visible:true},populate:{path:'companyId',select:'name image'}});
  return res.json({success:true,jobs:(user.savedJobs||[]).filter(j=>j.companyId)});
 }catch{return res.status(500).json({success:false,message:'Unable to load your shortlist.'});}
}
export async function setSavedJob(req,res){
 try{
  const {jobId,saved}=req.body;
  if(typeof jobId!=='string'||typeof saved!=='boolean')return res.status(400).json({success:false,message:'Choose a valid job and save state.'});
  const user=await findOrCreateUser(req.auth.userId);
  if(!user)return res.status(404).json({success:false,message:'Profile not ready.'});
  if(saved && !await Job.exists({_id:jobId,visible:true}))return res.status(404).json({success:false,message:'Job not found.'});
  const updated=await User.updateOne({_id:req.auth.userId},saved?{$addToSet:{savedJobs:jobId}}:{$pull:{savedJobs:jobId}});
  if(!updated.matchedCount)return res.status(404).json({success:false,message:'Profile not ready.'});
  return res.json({success:true,saved});
 }catch(error){return res.status(error.name==='CastError'?400:500).json({success:false,message:'Unable to update your shortlist.'});}
}
export async function updateCandidateProfile(req,res){
 try{
  const {headline='',skills=[]}=req.body;
  if(typeof headline!=='string'||headline.trim().length>120||!Array.isArray(skills)||skills.length>20||skills.some(s=>typeof s!=='string'||s.trim().length>50))return res.status(400).json({success:false,message:'Enter a headline and up to 20 skills.'});
  const user=await findOrCreateUser(req.auth.userId);
  if(!user)return res.status(404).json({success:false,message:'Profile not ready.'});
  user.headline=headline.trim();user.skills=[...new Set(skills.map(s=>s.trim()).filter(Boolean))];await user.save();
  return res.json({success:true,user:resumeDelivery(user)});
 }catch{return res.status(500).json({success:false,message:'Unable to update your profile.'});}
}
export async function withdrawApplication(req,res){
 try{
  const id=req.params.id;
  const app=await JobApplication.findOneAndUpdate({_id:id,userId:req.auth.userId,status:{$in:['Pending','In review','Interview']}},{$set:{status:'Withdrawn'},$push:{history:{status:'Withdrawn',date:Date.now()}}},{new:true,runValidators:true});
  if(!app)return res.status(404).json({success:false,message:'Application unavailable or already finalized.'});
  return res.json({success:true,message:'Application withdrawn.'});
 }catch(error){return res.status(error.name==='CastError'?400:500).json({success:false,message:'Unable to withdraw application.'});}
}

// Private planning data is never included in recruiter queries.
export async function updateApplicationPlanner(req,res){
 try{
  const {note,followUpDate}=req.body;
  if(typeof note!=='string'||note.trim().length>1000)return res.status(400).json({success:false,message:'Keep your private note under 1,000 characters.'});
  if(followUpDate!==null){
   if(typeof followUpDate!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(followUpDate))return res.status(400).json({success:false,message:'Choose a valid date.'});
   const date=new Date(followUpDate+'T00:00:00Z');
   if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==followUpDate)return res.status(400).json({success:false,message:'Choose a valid date.'});
  }
  const fields={candidateNote:note.trim(),followUpDate};
  const result=await JobApplication.updateOne({_id:req.params.id,userId:req.auth.userId},{$set:fields},{runValidators:true});
  if(!result.matchedCount)return res.status(404).json({success:false,message:'Application not found.'});
  return res.json({success:true,planner:fields});
 }catch(error){return res.status(error.name==='CastError'?400:500).json({success:false,message:'Unable to update your planner.'});}
}
