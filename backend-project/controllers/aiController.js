const { GoogleGenerativeAI } = require('@google/generative-ai');
const Event = require('../models/eventModel');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Generate event description with Gemini
exports.generateDescription = async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ message: 'Prompt is required.' });

    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const result = await model.generateContent(prompt);
    const text = result?.response?.text();

    res.json({ description: text });
  } catch (err) {
    res.status(500).json({ message: 'AI generation failed.', error: err.message });
  }
};

// Retrieval-Augmented Generation (RAG) AI Assistant
exports.aiAssistant = async (req, res) => {
  try {
    const { question } = req.body;
    if (!question) return res.status(400).json({ message: 'Question is required.' });

    const formatDate = (d) => {
      if (!d) return 'Date TBD';
      const date = new Date(d);
      // en-GB ensures Day-Month-Year to avoid month/day swaps
      return date.toLocaleDateString('en-GB', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
    };

    // Get all upcoming events from the database
    const upcomingEvents = await Event.find({
      date: { $gte: new Date() }
    }).sort({ date: 1 }).limit(10);

    // Enhanced search for relevant events
    const searchTerms = question.toLowerCase().split(' ');
    const relevantEvents = upcomingEvents.filter(event => {
      const eventText = `${event.title} ${event.description} ${event.venue}`.toLowerCase();
      return searchTerms.some(term => eventText.includes(term));
    });

    // If no specific matches, get recent events for context
    const contextEvents = relevantEvents.length > 0 ? relevantEvents : upcomingEvents.slice(0, 5);

    // Build comprehensive context
    let context = '';
    if (contextEvents.length > 0) {
      context = 'Here are the upcoming events in our database:\n\n';
      contextEvents.forEach((event, index) => {
        context += `${index + 1}. **${event.title}**\n`;
        context += `   - Date: ${formatDate(event.date)}\n`;
        if (event.venue) context += `   - Venue: ${event.venue}\n`;
        if (event.description) context += `   - Description: ${event.description}\n`;
        if (event.schedule) context += `   - Schedule: ${event.schedule}\n`;
        context += '\n';
      });
    } else {
      context = 'There are currently no upcoming events in our database.';
    }

    // Enhanced prompt for natural, focused responses with generic-knowledge fallback
    const prompt = `You are a helpful AI assistant. When the question is about EventEase (the user's event platform), answer using the platform rules and event data below. When the question is general (not about EventEase), answer with generic, widely useful information like OpenAI would — do not force platform context.

## IMPORTANT PLATFORM RULES:
- **Participants**: Can register for events, view event details, use AI assistant. CANNOT create events.
- **Organizers**: Can create events, manage registrations. CANNOT register for events.
- **Role Restrictions**: Only organizers can create events. Only participants can register for events.

## EVENT CREATION PROCESS (for organizers):
1. **Login**: Sign in with organizer account
2. **Navigate**: Go to event creation page/form
3. **Fill Details**: Enter event title, date, venue, description, schedule, rules, contact info
4. **AI Description**: Use AI-powered description generation feature (optional)
5. **Submit**: Save and publish the event
6. **Manage**: Monitor registrations through organizer dashboard

## CURRENT EVENT DATA (use only if the question is about events on EventEase):
${context}

## USER QUESTION: "${question}"

## RESPONSE GUIDELINES:
1. **Be Concise**: Give direct, helpful answers without unnecessary technical details
2. **Stay Relevant**: Only mention platform features if directly related to the question
3. **Use Event Data**: Reference actual events from the database when relevant
4. **Be Natural**: Respond like a helpful assistant, not a technical manual
5. **Focus on User Needs**: Answer what the user actually asked, not everything you know
6. **Generic Mode**: If the question is not about EventEase (e.g., general definitions, how-to tips, industry best practices), provide a generic, platform-agnostic answer based on general knowledge
7. **Correct Role Info**: Always provide accurate information about participant vs organizer permissions

## EXAMPLES:
- If asked "What events are happening this week?" → List actual upcoming events
- If asked "How do I register?" → Simple registration steps
- If asked "What's a hackathon?" → General explanation, not platform features
- If asked "Can I create an event with participant account?" → "No, only organizers can create events. Participants can only register for events."
- If asked "How do I create an event?" → "You need an organizer account. Here's the process: 1) Login as organizer, 2) Go to event creation form, 3) Fill in event details (title, date, venue, description, etc.), 4) Use AI description feature if needed, 5) Submit and publish."
- If asked "Give me step by step process of posting an event" → Provide the complete 6-step event creation process above.

Respond naturally and helpfully. If the question is generic, do not mention EventEase:`;

    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const result = await model.generateContent(prompt);
    const answer = result?.response?.text();

    res.json({ answer });
  } catch (err) {
    console.error('AI Assistant Error:', err);
    res.status(500).json({ message: 'AI assistant failed.', error: err.message });
  }
};