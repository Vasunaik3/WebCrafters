import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const MyEventsPage = () => {
  const { token, user } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await axios.get('/api/users/profile', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setEvents(res.data.registeredEvents || []);
      } catch (e) {
        setError('Failed to load your events');
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchProfile();
  }, [token]);

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white shadow rounded-lg p-6 text-center">
          <p className="text-gray-700 mb-4">Please log in to view your events.</p>
          <Link to="/login" className="btn-primary">Login</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">My Registered Events</h1>
          <Link to="/events" className="text-blue-600 hover:text-blue-800 text-sm font-medium">Browse Events</Link>
        </div>

        {loading ? (
          <div className="py-16 text-center text-gray-500">Loading your events...</div>
        ) : error ? (
          <div className="py-16 text-center text-red-600">{error}</div>
        ) : events.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-gray-600 mb-4">You haven't registered for any events yet.</p>
            <Link to="/events" className="btn-primary">Find Events</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map(evt => (
              <Link key={evt.id} to={`/event/${evt.id}`} className="bg-white rounded-xl shadow hover:shadow-lg transition-shadow p-6 block">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">{evt.title}</h3>
                <p className="text-sm text-gray-600">{new Date(evt.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
                {evt.venue && <p className="text-sm text-gray-500 mt-1">{evt.venue}</p>}
                <p className="text-xs text-gray-400 mt-2">Registered on {new Date(evt.registrationDate).toLocaleDateString()}</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyEventsPage;



