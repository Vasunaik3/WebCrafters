const express = require('express');
const { generateDescription, aiAssistant } = require('../controllers/aiController');
const { protect, organizer } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/api/ai/generate-description', protect, organizer, generateDescription);
router.post('/api/ai/assistant', aiAssistant); // Public AI assistant route

module.exports = router;