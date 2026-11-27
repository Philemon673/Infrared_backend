const multer = require('multer');

const maxMB = Number(process.env.MAX_FILE_MB) || 50;

const upload = multer({
    storage: multer.memoryStorage(), // keep in memory, then stream to Cloudinary
    limits: { fileSize: maxMB * 1024 * 1024, files: 5 },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
            return cb(null, true);
        }
        const err = new Error('Only image and video files are allowed');
        err.status = 400;
        cb(err);
    },
});

// Accepts up to 5 files in the form field "media"
module.exports = { uploadMedia: upload.array('media', 5) };