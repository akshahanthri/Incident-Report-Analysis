const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settingsController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

// Settings management restricted strictly to Admins
router.get('/', protect, restrictTo('Admin'), settingsController.getSettings);
router.put('/', protect, restrictTo('Admin'), settingsController.updateSettings);

module.exports = router;
