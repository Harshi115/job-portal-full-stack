import Company from "../models/Company.js";
import bcrypt from 'bcrypt'
import { uploadFile, resumeDelivery } from '../utils/upload.js'
import generateToken from "../utils/generateToken.js";
import Job from "../models/Job.js";
import JobApplication from "../models/JobApplication.js";
import {normalizeListing,APPLICATION_STAGES} from "../utils/jobFields.js";

// Register a new company
export const registerCompany = async (req, res) => {

    const { name, password } = req.body
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : ""

    const imageFile = req.file;

    if (typeof name !== 'string' || !name.trim() || !email || typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72 || !imageFile) {
        return res.json({ success: false, message: "Enter a company name, email, password of 8–72 bytes, and logo." })
    }

    try {

        const companyExists = await Company.findOne({ email })

        if (companyExists) {
            return res.json({ success: false, message: 'Company already registered' })
        }

        const salt = await bcrypt.genSalt(10)
        const hashPassword = await bcrypt.hash(password, salt)

        const imageUpload = await uploadFile(imageFile, { resource_type: 'image', folder: 'job-portal/company-logos' })

        const company = await Company.create({
            name: name.trim(),
            email,
            password: hashPassword,
            image: imageUpload.secure_url
        })

        res.json({
            success: true,
            company: {
                _id: company._id,
                name: company.name,
                email: company.email,
                image: company.image
            },
            token: generateToken(company._id)
        })

    } catch (error) {
        res.json({ success: false, message: "Unable to complete recruiter request." })
    }
}

// Login Company
export const loginCompany = async (req, res) => {

    const { password } = req.body
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : ""

    try {

        const company = await Company.findOne({ email })

        if (company && typeof password === "string" && await bcrypt.compare(password, company.password)) {

            res.json({
                success: true,
                company: {
                    _id: company._id,
                    name: company.name,
                    email: company.email,
                    image: company.image
                },
                token: generateToken(company._id)
            })

        }
        else {
            res.status(401).json({ success: false, message: 'Invalid email or password' })
        }

    } catch (error) {
        res.json({ success: false, message: "Unable to complete recruiter request." })
    }

}

// Get Company Data
export const getCompanyData = async (req, res) => {

    try {

        const company = req.company

        res.json({ success: true, company })

    } catch (error) {
        res.json({
            success: false, message: "Unable to complete recruiter request."
        })
    }

}

// Post New Job
export const postJob = async (req, res) => {

    const companyId = req.company._id

    try {

        const {fields,error}=normalizeListing(req.body);
        if(error)return res.status(400).json({success:false,message:error});
        if(req.body.publish!==undefined && typeof req.body.publish!=='boolean')return res.status(400).json({success:false,message:'Choose whether to publish or save a draft.'});
        const visible=req.body.publish!==false;
        const newJob=new Job({...fields,companyId,date:Date.now(),visible});

        await newJob.save()

        res.json({ success: true, newJob, message: visible ? "Job posted" : "Draft saved" })

    } catch (error) {

        res.json({ success: false, message: "Unable to complete recruiter request." })

    }


}

// Get Company Job Applicants
export const getCompanyJobApplicants = async (req, res) => {
    try {

        const companyId = req.company._id

        // Find job applications for the user and populate related data
        const applications = await JobApplication.find({ companyId })
            .select('-candidateNote -followUpDate')
            .populate('userId', 'name image resume headline skills +resumePublicId')
            .populate('jobId', 'title location category level salary mode employmentType skills')
            .exec()

        return res.json({ success: true, applications: applications.map(application => ({ ...application.toObject(), userId: resumeDelivery(application.userId) })) })

    } catch (error) {
        res.json({ success: false, message: "Unable to complete recruiter request." })
    }
}

// Get Company Posted Jobs
export const getCompanyPostedJobs = async (req, res) => {
    try {

        const companyId = req.company._id

        const jobs = await Job.find({ companyId })

        // Adding No. of applicants info in data
        const jobsData = await Promise.all(jobs.map(async (job) => {
            const applicants = await JobApplication.countDocuments({ jobId: job._id, companyId });
            return { ...job.toObject(), applicants }
        }))

        res.json({ success: true, jobsData })

    } catch (error) {
        res.json({ success: false, message: "Unable to complete recruiter request." })
    }
}

// Change Job Application Status
export const ChangeJobApplicationsStatus = async (req, res) => {

    try {

        const { id, status } = req.body

        // Find Job application and update status
        if (!APPLICATION_STAGES.includes(status)) return res.status(400).json({ success: false, message: 'Invalid application status.' });
        const updated = await JobApplication.findOneAndUpdate({ _id: id, companyId: req.company._id, status: { $ne: 'Withdrawn' } }, { $set: { status }, $push: { history: { status, date: Date.now() } } }, { new: true, runValidators: true });
        if (!updated) return res.status(404).json({ success: false, message: 'Application not found.' });

        res.json({ success: true, message: 'Status Changed' })

    } catch (error) {

        res.json({ success: false, message: "Unable to complete recruiter request." })

    }
}

// Change Job Visiblity
export const changeVisiblity = async (req, res) => {
    try {

        const { id } = req.body

        const companyId = req.company._id

        const job = await Job.findOne({ _id: id, companyId })
        if (!job) return res.status(404).json({ success: false, message: "Job not found." });
        job.visible = !job.visible

        await job.save()

        res.json({ success: true, job, message: "Visibility updated" })

    } catch (error) {
        res.json({ success: false, message: "Unable to complete recruiter request." })
    }
}
export const updateJob = async (req,res)=>{
 try{
  const {fields,error}=normalizeListing(req.body);
  if(error)return res.status(400).json({success:false,message:error});
  const job=await Job.findOneAndUpdate({_id:req.params.id,companyId:req.company._id},{$set:fields},{new:true,runValidators:true});
  if(!job)return res.status(404).json({success:false,message:'Job not found.'});
  return res.json({success:true,job,message:'Listing updated.'});
 }catch(error){return res.status(error.name==='CastError'?400:500).json({success:false,message:'Unable to edit job.'});}
};

// Aggregate only this recruiter's listings and applications; no applicant details leave this endpoint.
export async function getCompanyAnalytics(req,res){
 try{
  const days=Number(req.query.days??30);
  if(![7,30,90].includes(days))return res.status(400).json({success:false,message:'Choose 7, 30 or 90 days.'});
  const companyId=req.company._id;
  const since=Date.now()-days*86400000;
  const [jobs,rows]=await Promise.all([
   Job.find({companyId}).select('title visible date').lean(),
   JobApplication.aggregate([{$match:{companyId,date:{$gte:since}}},{$group:{_id:{jobId:'$jobId',status:'$status'},count:{$sum:1}}}])
  ]);
  const stages=Object.fromEntries([...APPLICATION_STAGES,'Withdrawn'].map(s=>[s,0]));
  const byJob=new Map(jobs.map(job=>[String(job._id),{id:String(job._id),title:job.title,visible:job.visible,count:0}]));
  for(const row of rows){if(Object.hasOwn(stages,row._id.status))stages[row._id.status]+=row.count;const job=byJob.get(String(row._id.jobId));if(job)job.count+=row.count;}
  return res.json({success:true,days,stages,listings:{total:jobs.length,published:jobs.filter(j=>j.visible).length},byJob:[...byJob.values()].sort((a,b)=>b.count-a.count||a.title.localeCompare(b.title,'en'))});
 }catch{return res.status(500).json({success:false,message:'Unable to load recruiter analytics.'});}
}
