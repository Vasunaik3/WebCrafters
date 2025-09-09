import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import OrganizerRoute from './components/OrganizerRoute';
import Navbar from './components/Navbar';
import AIAssistantPage from './pages/AIAssistantPage';
import HomePage from './pages/HomePage';
import EventsPage from './pages/EventsPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import EventDetailPage from './pages/EventDetailPage';
import RegistrationPage from './pages/RegistrationPage';
import DashboardPage from './pages/DashboardPage';
import RegistrationSuccessPage from './pages/RegistrationSuccessPage';
import MyEventsPage from './pages/MyEventsPage';
import logo from './logo.svg';
import './App.css';

// Dummy page components (replace with actual implementations)
const Home = () => <div>Home Page</div>;
const Login = () => <div>Login Page</div>;
const Signup = () => <div>Signup Page</div>;
const EventDetail = () => <div>Event Detail Page</div>;
const RegisterEvent = () => <div>Register for Event Page</div>;
const Dashboard = () => <div>Organizer Dashboard</div>;
const RegistrationSuccess = () => <div>Registration Success Page</div>;

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          {/* <header className="App-header">
            <img src={logo} className="App-logo" alt="logo" />
            <p>
              Edit <code>src/App.js</code> and save to reload.
            </p>
            <a
              className="App-link"
              href="https://reactjs.org"
              target="_blank"
              rel="noopener noreferrer"
            >
              Learn React
            </a>
          </header> */}
          <Navbar />
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/event/:id" element={<EventDetailPage />} />
            <Route path="/registration-success" element={<RegistrationSuccessPage />} />
            <Route path="/ai-assistant" element={<AIAssistantPage />} />
            <Route path="/my-events" element={<MyEventsPage />} />

            {/* Private Route */}
            <Route
              path="/register/:id"
              element={
                <PrivateRoute>
                  <RegistrationPage />
                </PrivateRoute>
              }
            />

            {/* Organizer Route */}
            <Route
              path="/dashboard"
              element={
                <OrganizerRoute>
                  <DashboardPage />
                </OrganizerRoute>
              }
            />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;

// In a MongoDB shell or migration script:
// db.events.createIndex({ title: "text", description: "text", venue: "text", schedule: "text", rules: "text", contactInfo: "text" })
