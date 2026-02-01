const express = require('express');
const router = express.Router();
const airController = require('../controllers/airController');

// Air Quality Routes
// Air Quality Routes
router.get('/air-quality/:city', airController.getAirQuality);
router.get('/prediction/forecast/:city', airController.getForecast);

// User Routes
const userController = require('../controllers/userController');
router.post('/user/profile', userController.updateProfile);
router.get('/user/profile/:userId', userController.getProfile);

// Risk Routes
const riskController = require('../controllers/riskController');
router.get('/risk/summary', riskController.getRiskSummary);
router.post('/simulate-risk', riskController.simulateRisk);

// Chat Routes
const chatController = require('../controllers/chatController');
router.post('/chat', chatController.handleChat);

module.exports = router;
