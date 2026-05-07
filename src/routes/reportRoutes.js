const express = require('express');
const reportController = require('../controllers/reportController');
const upload = require('../middleware/upload');
const { authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Create report (user can report)
router.post('/', upload.single('file'), reportController.createReport);

// Get reports (all authenticated users)
router.get('/', reportController.getReports);

// Get report detail (all authenticated users)
router.get('/:reportId', reportController.getReportDetail);

// Admin-only: Update report status
router.patch('/:reportId/status', authorize('admin'), reportController.updateReportStatus);

// Admin-only: Approve report
router.patch('/:reportId/approve', authorize('admin'), reportController.approveReport);

// Admin-only: Reject report
router.patch('/:reportId/reject', authorize('admin'), reportController.rejectReport);

// Admin-only: Delete report
router.delete('/:reportId', authorize('admin'), reportController.deleteReport);

module.exports = router;
