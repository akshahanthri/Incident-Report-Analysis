const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

// Dashboard statistics (accessible to all logged-in roles)
router.get('/', protect, reportController.getDashboardStats);

module.exports = router;
