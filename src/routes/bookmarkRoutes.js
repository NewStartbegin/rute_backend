const express = require('express');
const bookmarkController = require('../controllers/bookmarkController');
const { authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Get all bookmarks (admin only) - must be before /:bookmarkId routes
router.get('/admin/all', authorize('admin'), bookmarkController.getAllBookmarks);

// Get user bookmarks (authenticated users)
router.get('/', bookmarkController.getBookmarks);

// Add bookmark (authenticated users)
router.post('/', bookmarkController.addBookmark);

// Remove bookmark (authenticated users)
router.delete('/:bookmarkId', bookmarkController.removeBookmark);

module.exports = router;
