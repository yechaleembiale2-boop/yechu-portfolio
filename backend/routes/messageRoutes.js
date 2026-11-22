const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const authMiddleware = require('../middleware/authMiddleware');

// Public route: Contact form submission
router.post('/', messageController.submitMessage);

// Protected routes (Admin only)
router.get('/', authMiddleware, messageController.getMessages);
router.patch('/:id/read', authMiddleware, messageController.markAsRead);
router.delete('/:id', authMiddleware, messageController.deleteMessage);

module.exports = router;
