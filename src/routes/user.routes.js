// src/routes/user.routes.js
const router = require('express').Router();
const ctrl = require('../controllers/user.controller');
const { authenticate, authorize } = require('../middleware/auth');

// Admin‑only: get all opted‑in emails
router.get('/emails', authenticate, authorize('admin'), ctrl.listEmails);

module.exports = router;
