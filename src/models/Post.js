const mongoose = require('mongoose');

const mediaSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },        // Cloudinary URL stored in DB
    publicId: { type: String, required: true },   // needed to delete it later
    resourceType: { type: String, enum: ['image', 'video', 'raw'], default: 'image' },
  },
  { _id: false }
);

const postSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    media: { type: [mediaSchema], default: [] },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Post', postSchema);