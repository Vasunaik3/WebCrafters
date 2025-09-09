const express = require('express');
const {
  createEvent,
  getAllEvents,
  getMyEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  exportRegistrations
} = require('../controllers/eventController');
const { protect, organizer } = require('../middleware/authMiddleware');
const { upload } = require('../utils/upload');

const router = express.Router();

// Public routes
router.get('/api/events', getAllEvents);
router.get('/api/events/:id', getEventById);

// Protected routes (organizer only)
router.get('/api/my/events', protect, organizer, getMyEvents);
router.post('/api/events', protect, organizer, upload.single('poster'), createEvent);
router.put('/api/events/:id', protect, organizer, upload.single('poster'), updateEvent);
router.delete('/api/events/:id', protect, organizer, deleteEvent);
router.get('/api/events/:eventId/export', protect, organizer, exportRegistrations);

module.exports = router;