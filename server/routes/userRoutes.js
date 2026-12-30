import express from 'express'
import { applyForJob, getUserData, getUserJobApplications, updateUserResume, getSavedJobs, setSavedJob, updateCandidateProfile, withdrawApplication, updateApplicationPlanner } from '../controllers/userController.js'
import upload from '../config/multer.js'


import { protectUser } from '../middleware/authMiddleware.js'

const router = express.Router()
router.use(protectUser)

// Get user Data
router.get('/user', getUserData)

// Apply for a job
router.post('/apply', applyForJob)

// Get applied jobs data
router.get('/applications', getUserJobApplications)

// Update user profile (resume)
router.post('/update-resume', upload.single('resume'), updateUserResume)

router.get('/saved-jobs', getSavedJobs)
router.put('/saved-jobs', setSavedJob)
router.patch('/profile', updateCandidateProfile)
router.post('/applications/:id/withdraw', withdrawApplication)
router.patch('/applications/:id/planner', updateApplicationPlanner)

export default router;