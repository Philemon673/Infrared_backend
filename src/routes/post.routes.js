const router = require('express').Router();
const ctrl = require('../controllers/post.controller');
const { uploadMedia } = require('../middleware/upload');
const { authenticate, authorize } = require('../middleware/auth');


// Public
router.get('/', ctrl.list);
router.get('/:id', ctrl.getOne);

// Admin only
router.post('/', authenticate, authorize('admin'), uploadMedia, ctrl.create);
router.delete('/:id', authenticate, authorize('admin'), ctrl.remove);

module.exports = router;
