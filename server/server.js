import './config/instrument.js';
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import * as Sentry from '@sentry/node';
import { clerkMiddleware } from '@clerk/express';
import connectDB from './config/db.js';
import connectCloudinary from './config/cloudinary.js';
import { clerkWebhooks } from './controllers/webhooks.js';
import companyRoutes from './routes/companyRoutes.js';
import jobRoutes from './routes/jobRoutes.js';
import userRoutes from './routes/userRoutes.js';
import { protectUser } from './middleware/authMiddleware.js';

const app = express();
app.disable('x-powered-by');
const allowedOrigins = new Set([...(process.env.FRONTEND_ORIGIN || 'https://job-portal-full-stack-gute.vercel.app,http://localhost:5173').split(',').map(origin => origin.trim()), 'https://talentlane-harshita.vercel.app']);
app.use(cors({ origin: (origin, callback) => callback(null, !origin || allowedOrigins.has(origin)) }));
app.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
});

connectCloudinary();

async function database(req, res, next) {
    try {
        await connectDB();
        next();
    } catch (error) {
        console.error('Database connection failed', error.name, error.code ?? '');
        res.status(503).json({ success: false, message: 'Job portal database is temporarily unavailable.' });
    }
}

// These routes do not require a live database or Clerk session.
app.get('/', (req, res) => res.send('API Working'));
app.get('/health', async (req, res) => {
    try {
        await connectDB();
        res.json({ status: 'ok', database: 'connected' });
    } catch {
        res.status(503).json({ status: 'degraded', database: 'unavailable' });
    }
});

// Signature verification requires the original bytes, before express.json().
app.post('/webhooks', express.raw({ type: 'application/json', limit: '256kb' }), clerkWebhooks);
app.use(express.json({ limit: '256kb' }));
app.use('/api/company', database, companyRoutes);
app.use('/api/jobs', database, jobRoutes);
app.use('/api/users', clerkMiddleware(), protectUser, database, userRoutes);
app.use((req, res) => res.status(404).json({ success: false, message: 'Endpoint not found.' }));
if (process.env.SENTRY_DSN) Sentry.setupExpressErrorHandler(app);
app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ success: false, message: 'File exceeds 3 MB.' });
    if (error.code === 'INVALID_UPLOAD') return res.status(400).json({ success: false, message: error.message });
    console.error('Request failed', error.name, error.code ?? '');
    res.status(error.status === 400 ? 400 : 500).json({ success: false, message: error.status === 400 ? 'Invalid request.' : 'Request could not be completed.' });
});

export default app;
