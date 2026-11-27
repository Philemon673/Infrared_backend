// src/controllers/user.controller.js
/**
 * Admin‑only controller to expose user email addresses.
 * Returns only users that have opted‑in for emails (emailOptIn = true).
 */

const User = require('../models/User');

// GET /api/users/emails
exports.listEmails = async (req, res, next) => {
  try {
    const users = await User.find({ emailOptIn: true })
      .select('email name')
      .lean();
    const payload = users.map((u) => ({ email: u.email, name: u.name }));
    res.json({ count: payload.length, emails: payload });
  } catch (err) {
    next(err);
  }
};
