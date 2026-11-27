const Post = require('../models/Post');
const { uploadBuffer, deleteAssets } = require('../utils/cloudinaryUpload');

exports.list = async (req, res, next) => {
  try {
    const posts = await Post.find().populate('author', 'name').sort({ createdAt: -1 });
    res.json({ posts });
  } catch (err) {
    next(err);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).populate('author', 'name');
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json({ post });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  let uploaded = [];
  try {
    const { title, content } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: 'title and content are required' });
    }

    // Upload all files to Cloudinary in parallel
    const files = req.files || [];
    const results = await Promise.allSettled(files.map((f) => uploadBuffer(f.buffer)));
    uploaded = results.filter((r) => r.status === 'fulfilled').map((r) => r.value);

    if (uploaded.length !== files.length) {
      // One or more uploads failed: remove the ones that succeeded, then report
      await deleteAssets(uploaded);
      uploaded = [];
      return res.status(502).json({ message: 'Media upload failed, please try again' });
    }

    const post = await Post.create({
      title,
      content,
      media: uploaded,
      author: req.user._id,
    });
    res.status(201).json({ post });
  } catch (err) {
    // Don't leave orphaned files in Cloudinary if saving the post failed
    if (uploaded.length) await deleteAssets(uploaded);
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const post = await Post.findByIdAndDelete(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    await deleteAssets(post.media); // also remove files from Cloudinary
    res.json({ message: 'Post deleted' });
  } catch (err) {
    next(err);
  }
};