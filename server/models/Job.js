import mongoose from "mongoose";

const jobSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    location: { type: String, required: true },
    category: { type: String, required: true },
    level: { type: String, required: true },
    salary: { type: Number, required: true },
    mode: { type: String, enum: ['On-site','Hybrid','Remote'], default: 'On-site' },
    employmentType: { type: String, enum: ['Full-time','Part-time','Contract','Internship'], default: 'Full-time' },
    skills: { type: [String], default: [] },
    date: { type: Number, required: true },
    visible: { type: Boolean, default: true },
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true }
})

const Job = mongoose.model('Job', jobSchema)

export default Job