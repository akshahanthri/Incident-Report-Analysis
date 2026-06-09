const express = require('express');
const router = express.Router();
const auditController = require('../controllers/auditController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

// Get audit logs restricted to Admins and Safety Officers
router.get('/', protect, restrictTo('Admin', 'Safety Officer'), auditController.getAuditLogs);

module.exports = router;
