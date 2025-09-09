require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
const mongoURI = process.env.MONGODB_URI;

if (!mongoURI) {
  console.error('Missing MONGODB_URI. Set your MongoDB Atlas connection string in the environment.');
  process.exit(1);
}

mongoose.connect(mongoURI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected'))
.catch((err) => console.error('MongoDB connection error:', err));

// Import user routes
const userRoutes = require('./routes/userRoutes');
app.use(userRoutes);

// Import event routes
const eventRoutes = require('./routes/eventRoutes');
app.use(eventRoutes);

// Import registration routes
const registrationRoutes = require('./routes/registrationRoutes');
app.use(registrationRoutes);

// Import AI routes
const aiRoutes = require('./routes/aiRoutes');
app.use(aiRoutes);

// Basic route
app.get('/', (req, res) => {
  res.send('Backend server is running!');
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});