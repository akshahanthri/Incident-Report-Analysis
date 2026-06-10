const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/:incident_id', chatController.askQuestion);
router.get('/:incident_id/similar', chatController.findSimilarIncidents);

module.exports = router;
