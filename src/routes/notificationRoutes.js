const express = require('express');
const router = express.Router();

const notificationController = require('../controllers/notificationController');
const { authorize } = require('../middleware/authMiddleware');

// GET
router.get('/', notificationController.getNotifications);

// CREATE
router.post('/', authorize('admin'), notificationController.createNotification);

// UPDATE
router.patch('/:notificationId', authorize('admin'), notificationController.updateNotification);

// PUBLISH
router.patch('/:notificationId/publish', authorize('admin'), notificationController.publishNotification);

// DELETE
router.delete('/:notificationId', authorize('admin'), notificationController.deleteNotification);

module.exports = router;