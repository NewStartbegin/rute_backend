const express = require('express');
const router = express.Router();

const controller = require('../controllers/scheduleController');
const { authenticateToken } = require('../middleware/authMiddleware');

router.get('/', authenticateToken, controller.getSchedules);
router.get('/:id', authenticateToken, controller.getScheduleById);
router.post('/', authenticateToken, controller.createSchedule);
router.put('/:id', authenticateToken, controller.updateSchedule);
router.delete('/:id', authenticateToken, controller.deleteSchedule);

module.exports = router;