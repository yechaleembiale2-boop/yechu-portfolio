const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

// Public route: Admin Login
router.post('/login', authController.login);

// Protected route: Verify current session token
router.get('/verify', authMiddleware, authController.verify);

module.exports = router;
