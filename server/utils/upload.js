import { v2 as cloudinary } from 'cloudinary';

export function uploadFile(file, options) {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(options, (error, result) => error ? reject(error) : resolve(result));
        stream.end(file.buffer);
    });
}

// Authenticated assets cannot be fetched by their unsigned delivery URL.
export function resumeDelivery(user) {
    if (!user) return user;
    const data = typeof user.toObject === 'function' ? user.toObject() : { ...user };
    if (data.resumePublicId) {
        data.resume = cloudinary.url(data.resumePublicId, { resource_type: 'raw', type: 'authenticated', secure: true, sign_url: true });
    }
    delete data.resumePublicId;
    return data;
}
