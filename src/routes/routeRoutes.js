const express = require('express');
const routeController = require('../controllers/routeController');
const { authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Public routes
router.post('/search', routeController.searchRoutes);

// 🔥 TARUH YANG SPESIFIK DULU
router.get('/stops/all', routeController.getAllStops);

// baru general
router.get('/', routeController.getAllRoutes);
router.get('/:routeId', routeController.getRouteDetail);

// Admin routes
router.post('/', authorize('admin'), routeController.createRoute);
router.put('/:routeId', authorize('admin'), routeController.updateRoute);
router.delete('/:routeId', authorize('admin'), routeController.deleteRoute);

module.exports = router;
