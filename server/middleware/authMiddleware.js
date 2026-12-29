import jwt from 'jsonwebtoken';
import Company from '../models/Company.js';

export async function protectCompany(req, res, next) {
    const token = req.headers.token;
    if (typeof token !== 'string' || !process.env.JWT_SECRET) return res.status(401).json({ success: false, message: 'Please log in as a recruiter.' });
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
        req.company = await Company.findById(decoded.id).select('-password');
        if (!req.company) return res.status(401).json({ success: false, message: 'Please log in again.' });
        next();
    } catch {
        res.status(401).json({ success: false, message: 'Please log in again.' });
    }
}
export function protectUser(req, res, next) {
    if (!req.auth?.userId) return res.status(401).json({ success: false, message: 'Please sign in.' });
    next();
}
