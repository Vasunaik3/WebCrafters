const Registration = require('../models/registrationModel');
const Event = require('../models/eventModel');
const { sendEmail } = require('../utils/emailService');
const User = require('../models/userModel');

exports.createRegistration = async (req, res) => {
  try {
    const { event, userCollege } = req.body;
    const userId = req.user.id;
    const userRole = req.user.role;

    // Prevent organizers from registering for events
    if (userRole === 'organizer') {
      return res.status(403).json({ message: 'Organizers cannot register for events. Please use a participant account.' });
    }

    // Check if event exists
    const eventExists = await Event.findById(event);
    if (!eventExists) return res.status(404).json({ message: 'Event not found.' });

    // Prevent duplicate registration
    const alreadyRegistered = await Registration.findOne({ event, user: userId });
    if (alreadyRegistered) return res.status(400).json({ message: 'Already registered for this event.' });

    const registration = new Registration({ event, user: userId, userCollege });
    await registration.save();

    // Fetch user and event details
    const userDoc = await User.findById(userId);
    const eventDoc = await Event.findById(event);

    // Compose full event details
    const formatDate = (d) => new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
    const formatTime = (evt) => {
      if (evt?.time && /^\d{1,2}:\d{2}$/.test(evt.time)) return evt.time;
      return new Date(evt.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    };
    const detailsHtml = `
      <h2 style="margin:0 0 8px 0;font-family:Arial,sans-serif;">${eventDoc.title}</h2>
      <ul style="padding-left:16px;margin:8px 0 16px 0;font-family:Arial,sans-serif;color:#374151;">
        <li><b>Date:</b> ${formatDate(eventDoc.date)}</li>
        ${eventDoc.time ? `<li><b>Time:</b> ${formatTime(eventDoc)}</li>` : ''}
        ${eventDoc.venue ? `<li><b>Venue:</b> ${eventDoc.venue}</li>` : ''}
      </ul>
      ${eventDoc.description ? `<p style="margin:0 0 12px 0;color:#374151;">${eventDoc.description}</p>` : ''}
      ${eventDoc.schedule ? `<p style="margin:0 0 12px 0;color:#374151;"><b>Schedule:</b> ${eventDoc.schedule}</p>` : ''}
      ${eventDoc.rules ? `<p style="margin:0 0 12px 0;color:#374151;"><b>Rules:</b> ${eventDoc.rules}</p>` : ''}
      ${eventDoc.contactInfo ? `<p style="margin:0 0 12px 0;color:#374151;"><b>Contact:</b> ${eventDoc.contactInfo}</p>` : ''}
    `;

    const detailsText = `
${eventDoc.title}
Date: ${formatDate(eventDoc.date)}
${eventDoc.time ? `Time: ${formatTime(eventDoc)}` : ''}
${eventDoc.venue ? `Venue: ${eventDoc.venue}` : ''}
${eventDoc.description ? `\n${eventDoc.description}` : ''}
${eventDoc.schedule ? `\nSchedule: ${eventDoc.schedule}` : ''}
${eventDoc.rules ? `\nRules: ${eventDoc.rules}` : ''}
${eventDoc.contactInfo ? `\nContact: ${eventDoc.contactInfo}` : ''}
    `;

    // Send registration confirmation email with full details
    await sendEmail({
      to: userDoc.email,
      subject: `Registration Confirmed: ${eventDoc.title}`,
      text: `Hello ${userDoc.name},\n\nYou have successfully registered for the event.\n\n${detailsText}\n\n— EventEase`,
      html: `<p>Hello ${userDoc.name},</p><p>You have successfully registered for the event. Here are the details:</p>${detailsHtml}<p>— EventEase</p>`
    });

    res.status(201).json(registration);
  } catch (err) {
    res.status(400).json({ message: 'Registration failed.', error: err.message });
  }
};

exports.getRegistrationsForEvent = async (req, res) => {
  try {
    const eventId = req.params.eventId;
    const registrations = await Registration.find({ event: eventId }).populate('user', 'name email');
    res.json(registrations);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch registrations.', error: err.message });
  }
};

// Check if user has already registered for an event
exports.checkUserRegistration = async (req, res) => {
  try {
    const { eventId } = req.params;
    const userId = req.user.id;

    const registration = await Registration.findOne({ event: eventId, user: userId });
    
    res.json({ 
      isRegistered: !!registration,
      registration: registration || null
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to check registration status.', error: err.message });
  }
};