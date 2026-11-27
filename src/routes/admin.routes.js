const router = require('express').Router();
const User = require('../models/User');
const { sendToAllUsers } = require('../utils/mailer');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate, authorize('admin'));

// List registered users
router.get('/users', async (req, res, next) => {
  try {
    const users = await User.find().select('name email role authProvider emailOptIn createdAt lastLoginAt');
    res.json({ count: users.length, users });
  } catch (err) {
    next(err);
  }
});

// Email all users who haven't opted out. Use {{name}} for personalization.
router.post('/broadcast', async (req, res, next) => {
  try {
    const { subject, text, html } = req.body;
    if (!subject || (!text && !html)) {
      return res.status(400).json({ message: 'subject and text or html are required' });
    }
    // Runs in the background so the request doesn't hang on large lists
    sendToAllUsers({ subject, text, html })
      .then((r) => console.log('Broadcast done:', r))
      .catch((e) => console.error('Broadcast failed:', e.message));

    res.status(202).json({ message: 'Broadcast started' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
