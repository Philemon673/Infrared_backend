const mongoose = require('mongoose');

const ROLES = ['user', 'admin'];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },

    // Optional: Google-only users have no password
    password: { type: String, select: false },

    // Google info
    googleId: { type: String, unique: true, sparse: true },
    picture: String,
    authProvider: { type: String, enum: ['local', 'google'], default: 'local' },

    role: { type: String, enum: ROLES, default: 'user' },

    // Email preferences: only email people who haven't opted out
    emailOptIn: { type: Boolean, default: true },
    lastLoginAt: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
module.exports.ROLES = ROLES;
