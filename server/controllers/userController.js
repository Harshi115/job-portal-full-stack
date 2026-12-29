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
        const { jobId } = req.body;
        const user = await findOrCreateUser(userId);
        if (!user?.resume) return res.status(400).json({ success: false, message: 'Upload a résumé before applying.' });
        const job = await Job.findOne({ _id: jobId, visible: true });
        if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });
        const result = await JobApplication.updateOne({ userId, jobId }, {
            $setOnInsert: { companyId: job.companyId, date: Date.now(), status: 'Pending' }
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
            .populate('companyId', 'name image')
            .populate('jobId', 'title description location category level salary')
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
