const Event = require('../models/eventModel');
const Registration = require('../models/registrationModel');
const { Parser } = require('json2csv');

// Create Event
exports.createEvent = async (req, res) => {
  try {
    // Check if user is an organizer
    if (req.user.role !== 'organizer') {
      return res.status(403).json({ message: 'Only organizers can create events.' });
    }

    const payload = {
      ...req.body,
      organizer: req.user.id // Set organizer to the authenticated user
    };

    if (req.file && req.file.path) {
      payload.posterUrl = req.file.path;
    }

    const event = new Event(payload);
    await event.save();

    // Populate organizer data in response
    await event.populate('organizer', 'name email');

    res.status(201).json(event);
  } catch (err) {
    res.status(400).json({ message: 'Event creation failed.', error: err.message });
  }
};

// Get All Events
exports.getAllEvents = async (req, res) => {
  try {
    // Populate organizer data for all events
    const events = await Event.find().populate('organizer', 'name email');
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch events.', error: err.message });
  }
};

// Get Events for the authenticated organizer
exports.getMyEvents = async (req, res) => {
  try {
    const organizerId = req.user?.id;
    if (!organizerId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const events = await Event.find({ organizer: organizerId }).sort({ createdAt: -1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch your events.', error: err.message });
  }
};

// Get Event By ID
exports.getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('organizer', 'name email');
    if (!event) return res.status(404).json({ message: 'Event not found.' });
    res.json(event);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch event.', error: err.message });
  }
};

const { sendEmail } = require('../utils/emailService');

// Update Event
exports.updateEvent = async (req, res) => {
  try {
    const payload = { ...req.body };
    if (req.file && req.file.path) {
      payload.posterUrl = req.file.path;
    }
    // Only allow the organizer who owns the event to update it
    const event = await Event.findOneAndUpdate(
      { _id: req.params.id, organizer: req.user.id },
      payload,
      { new: true }
    );
    if (!event) return res.status(404).json({ message: 'Event not found.' });
    // notify participants about update
    try {
      const regs = await Registration.find({ event: event._id }).populate('user', 'email name');
      await Promise.all(
        regs.map(r => sendEmail({
          to: r.user?.email,
          subject: `Event Updated: ${event.title}`,
          text: `Hello ${r.user?.name || ''},\n\nThe event "${event.title}" you registered for has been updated. Please check the latest details on the platform.\n\n— EventEase`
        }))
      );
    } catch (e) {
      console.error('Update notification failed:', e.message);
    }
    res.json(event);
  } catch (err) {
    res.status(400).json({ message: 'Event update failed.', error: err.message });
  }
};

// Delete Event (permanent) with cancellation emails
exports.deleteEvent = async (req, res) => {
  try {
    // Ensure only the owning organizer can delete
    const event = await Event.findOne({ _id: req.params.id, organizer: req.user.id });
    if (!event) return res.status(404).json({ message: 'Event not found.' });

    // notify participants before delete
    try {
      const regs = await Registration.find({ event: event._id }).populate('user', 'email name');
      await Promise.all(
        regs.map(r => sendEmail({
          to: r.user?.email,
          subject: `Event Cancelled: ${event.title}`,
          text: `Hello ${r.user?.name || ''},\n\nWe are sorry to inform you that the event "${event.title}" has been cancelled.\n\n— EventEase`
        }))
      );
    } catch (e) {
      console.error('Cancellation notification failed:', e.message);
    }

    await Event.findByIdAndDelete(event._id);
    await Registration.deleteMany({ event: event._id });
    res.json({ message: 'Event deleted permanently.' });
  } catch (err) {
    res.status(500).json({ message: 'Event deletion failed.', error: err.message });
  }
};

// Export Registrations
exports.exportRegistrations = async (req, res) => {
  try {
    const eventId = req.params.eventId;
    // Validate ownership before exporting
    const owningEvent = await Event.findOne({ _id: eventId, organizer: req.user.id });
    if (!owningEvent) return res.status(404).json({ message: 'Event not found.' });

    const registrations = await Registration.find({ event: eventId }).populate('user', 'name email');
    const data = registrations.map(reg => ({
      name: reg.user?.name,
      email: reg.user?.email,
      userCollege: reg.userCollege
    }));

    const parser = new Parser({ fields: ['name', 'email', 'userCollege'] });
    const csv = parser.parse(data);

    res.header('Content-Type', 'text/csv');
    res.attachment('registrations.csv');
    res.send(csv);
  } catch (err) {
    res.status(500).json({ message: 'Export failed.', error: err.message });
  }
};
