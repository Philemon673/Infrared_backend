const cloudinary = require('../config/cloudinary');

// Upload a file buffer to Cloudinary (auto-detects image vs video)
function uploadBuffer(buffer, options = {}) {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { resource_type: 'auto', folder: 'posts', ...options },
            (err, result) => {
                if (err) return reject(err);
                resolve({
                    url: result.secure_url,
                    publicId: result.public_id,
                    resourceType: result.resource_type, // 'image' or 'video'
                });
            }
        );
        stream.end(buffer);
    });
}

// Delete assets. Cloudinary needs the resource type to find the file.
async function deleteAssets(media = []) {
    const results = await Promise.allSettled(
        media.map((m) =>
            cloudinary.uploader.destroy(m.publicId, { resource_type: m.resourceType || 'image' })
        )
    );
    results.forEach((r, i) => {
        if (r.status === 'rejected') {
            console.error('Cloudinary delete failed for', media[i].publicId, r.reason?.message);
        }
    });
}

module.exports = { uploadBuffer, deleteAssets };