const express = require('express');
const router = express.Router();
const trendsController = require('../controllers/trendsController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', trendsController.getAnalyticsDashboard);

module.exports = router;
