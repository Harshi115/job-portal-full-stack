import multer from 'multer';
export default multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 3 * 1024 * 1024, files: 1, fields: 10 },
    fileFilter(req, file, callback) {
        const allowed = file.fieldname === 'resume' ? ['application/pdf'] : ['image/jpeg', 'image/png', 'image/webp'];
        if (allowed.includes(file.mimetype)) return callback(null, true);
        const error = new Error(file.fieldname === 'resume' ? 'Choose a PDF résumé.' : 'Choose a JPEG, PNG or WebP logo.');
        error.code = 'INVALID_UPLOAD';
        callback(error);
    }
});
