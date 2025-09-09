const express = require('express');
const { createRegistration, getRegistrationsForEvent, checkUserRegistration } = require('../controllers/registrationController');
const { protect, organizer } = require('../middleware/authMiddleware');

const router = express.Router();

// Register for an event (logged-in user)
router.post('/api/registrations', protect, createRegistration);

// Get registrations for an event (organizer only)
router.get('/api/registrations/:eventId', protect, organizer, getRegistrationsForEvent);

// Check if user has registered for an event
router.get('/api/registrations/check/:eventId', protect, checkUserRegistration);

module.exports = router;