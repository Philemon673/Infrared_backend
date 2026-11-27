const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const ctrl = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth');

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 });

router.post('/signup', authLimiter, ctrl.signup);
router.post('/login', authLimiter, ctrl.login);
router.post('/google', authLimiter, ctrl.google);
router.get('/me', authenticate, ctrl.me);
router.patch('/email-preferences', authenticate, ctrl.updateEmailPrefs);

module.exports = router;
