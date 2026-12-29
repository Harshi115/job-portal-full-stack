import mongoose from 'mongoose';

let connection;
export default async function connectDB() {
    if (mongoose.connection.readyState === 1) return mongoose;
    if (!process.env.MONGODB_URI) throw new Error('Database not configured');
    if (!connection) {
        connection = mongoose.connect(process.env.MONGODB_URI, {
            dbName: process.env.MONGODB_DB_NAME || 'job-portal',
            serverSelectionTimeoutMS: 5000,
            maxPoolSize: 5,
            bufferCommands: false
        }).catch(error => {
            connection = undefined;
            throw error;
        });
    }
    try {
        const client = await connection;
        if (mongoose.connection.readyState !== 1) {
            connection = undefined;
            throw new Error('Database unavailable');
        }
        return client;
    } finally {
        if (mongoose.connection.readyState !== 2) connection = undefined;
    }
}
