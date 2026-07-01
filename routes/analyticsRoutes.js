const express = require('express');
const analyticsController = require('../controllers/analyticsController');

const router = express.Router();

router.get('/analytics/dashboard', analyticsController.dashboard);
router.get('/analytics/funnel', analyticsController.funnel);
router.get('/health', analyticsController.health);
router.get('/logs', analyticsController.logs);

module.exports = router;
