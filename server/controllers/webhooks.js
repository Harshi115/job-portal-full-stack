import { Webhook } from 'svix';
import User from '../models/User.js';
import connectDB from '../config/db.js';

export function profileFromClerk(data) {
    const emails = data.email_addresses ?? [];
    const email = (emails.find(item => item.id === data.primary_email_address_id) ?? emails[0])?.email_address;
    return { email, name: [data.first_name, data.last_name].filter(Boolean).join(' ') || data.username || email, image: data.image_url };
}

export async function clerkWebhooks(req, res) {
    if (!process.env.CLERK_WEBHOOK_SECRET) return res.status(503).json({ success: false, message: 'Webhook not configured.' });
    let event;
    try {
        if (!Buffer.isBuffer(req.body)) throw new Error('Missing raw body');
        event = new Webhook(process.env.CLERK_WEBHOOK_SECRET).verify(req.body.toString('utf8'), {
            'svix-id': req.headers['svix-id'],
            'svix-timestamp': req.headers['svix-timestamp'],
            'svix-signature': req.headers['svix-signature']
        });
    } catch {
        return res.status(400).json({ success: false, message: 'Invalid webhook signature.' });
    }
    try {
        const { type, data } = event;
        if (!['user.created', 'user.updated', 'user.deleted'].includes(type)) return res.json({ received: true });
        await connectDB();
        if (type === 'user.deleted') await User.findByIdAndDelete(data.id);
        else {
            const profile = profileFromClerk(data);
            if (!profile.email) return res.json({ received: true, skipped: true });
            await User.updateOne({ _id: data.id }, { $set: profile, $setOnInsert: { resume: '' } }, { upsert: true, runValidators: true });
        }
        res.json({ received: true });
    } catch (error) {
        console.error('Webhook processing failed', error.name, error.code ?? '');
        res.status(500).json({ success: false, message: 'Webhook processing failed.' });
    }
}
