const express = require('express');
const router = express.Router();
const analysisController = require('../controllers/analysisController');
const { protect } = require('../middleware/authMiddleware');

// Protected safety AI analysis routes
router.post('/analyze', protect, analysisController.analyzeIncident);
router.get('/analysis/:id', protect, analysisController.getAnalysisByIncidentId);

module.exports = router;
