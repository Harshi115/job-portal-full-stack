import Job from "../models/Job.js"



// Get All Jobs
export const getJobs = async (req, res) => {
    try {

        const jobs = await Job.find({ visible: true })
            .populate({ path: 'companyId', select: 'name image' })
            .sort({ date: -1 })

        res.json({ success: true, jobs: jobs.filter(job => job.companyId) })

    } catch (error) {
        res.status(error.name === 'CastError' ? 404 : 500).json({ success: false, message: error.name === 'CastError' ? 'Job not found' : 'Unable to load jobs.' })
    }
}

// Get Single Job Using JobID
export const getJobById = async (req, res) => {
    try {

        const { id } = req.params

        const job = await Job.findOne({ _id: id, visible: true })
            .populate({
                path: 'companyId',
                select: 'name image'
            })

        if (!job || !job.companyId) {
            return res.status(404).json({
                success: false,
                message: 'Job not found'
            })
        }

        res.json({
            success: true,
            job
        })

    } catch (error) {
        res.status(error.name === 'CastError' ? 404 : 500).json({ success: false, message: error.name === 'CastError' ? 'Job not found' : 'Unable to load jobs.' })
    }
}