import mongoose from "mongoose";

const JobApplicationSchema = new mongoose.Schema({
    userId: { type: String, ref: 'User', required: true },
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    status: { type: String, enum: ['Pending','In review','Interview','Accepted','Rejected','Withdrawn'], default: 'Pending' },
    coverMessage: { type: String, default: '', maxlength: 1500 },
    candidateNote: { type: String, default: '', maxlength: 1000, select: false },
    followUpDate: { type: String, default: null, select: false },
    history: { type: [{status:String,date:Number,_id:false}], default: [] },
    date: { type: Number, required: true }
})

// Enforce one application per job and account; deduplicate matching records before creating this index on an existing database.
JobApplicationSchema.index({ userId: 1, jobId: 1 }, { unique: true });

const JobApplication = mongoose.model('JobApplication', JobApplicationSchema)

export default JobApplication