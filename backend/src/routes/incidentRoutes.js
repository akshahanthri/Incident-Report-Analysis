const express = require('express');
const router = express.Router();
const multer = require('multer');
const incidentController = require('../controllers/incidentController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

// Configure Multer for In-Memory Storage
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB Limit
  },
  fileFilter: (req, file, cb) => {
    // Restrict to allowed document mimetypes
    const allowedTypes = [
      'text/plain',
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword'
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type. Please upload a PDF, DOCX, or TXT file.'));
    }
  }
});

// GET list of incidents & GET single incident (accessible to all logged-in roles)
router.get('/', protect, incidentController.getIncidents);
router.get('/:id', protect, incidentController.getIncidentById);

// Create, Update, Delete (Restricted to Admins and Safety Officers)
router.post('/', protect, restrictTo('Admin', 'Safety Officer'), incidentController.createIncident);
router.put('/:id', protect, restrictTo('Admin', 'Safety Officer'), incidentController.updateIncident);
router.delete('/:id', protect, restrictTo('Admin', 'Safety Officer'), incidentController.deleteIncident);

// File Text Extraction endpoint (Restricted to Admins and Safety Officers)
router.post(
  '/extract-text',
  protect,
  restrictTo('Admin', 'Safety Officer'),
  (req, res, next) => {
    // Multer upload custom error handling for file size / file filter errors
    upload.single('file')(req, res, (err) => {
      if (err) {
        return res.status(400).json({ error: { message: err.message } });
      }
      next();
    });
  },
  incidentController.extractText
);

module.exports = router;
