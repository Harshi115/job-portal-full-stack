import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    _id: { type: String, required: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    resume: { type: String },
    resumePublicId: { type: String, select: false },
    image: { type: String, required: true },
    headline: { type: String, default: '', maxlength: 120 },
    skills: { type: [String], default: [] },
    savedJobs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Job' }]
})

const User = mongoose.model('User', userSchema)

export default User;