import React, { useState, useEffect, useContext, useRef } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const DashboardPage = () => {
  const { token, user } = useContext(AuthContext);
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState({
    title: '', date: '', time: '', description: '', venue: '', schedule: '', rules: '', contactInfo: ''
  });
  const [posterFile, setPosterFile] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [registrations, setRegistrations] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const descriptionRef = useRef(null);
  const [expandedEventId, setExpandedEventId] = useState(null);

  const downloadCsv = async (event) => {
    try {
      const res = await axios.get(`/api/events/${event._id}/export`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob'
      });
      const blob = new Blob([res.data], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const safeTitle = (event.title || 'registrations').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      link.download = `${safeTitle}-registrations.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (e) {
      setError('CSV export failed');
    }
  };

  // Fetch only organizer's events
  useEffect(() => {
    fetchEvents();
    // eslint-disable-next-line
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await axios.get('/api/my/events', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEvents(res.data);
    } catch (err) {
      setError('Failed to fetch events');
    }
  };

  // Add or Edit Event
  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const data = new FormData();
      Object.entries(form).forEach(([k,v]) => data.append(k, v));
      if (posterFile) data.append('poster', posterFile);

      if (editingId) {
        await axios.put(`/api/events/${editingId}`, data, {
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
        });
      } else {
        await axios.post('/api/events', data, {
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
        });
      }
      setForm({ title: '', date: '', time: '', description: '', venue: '', schedule: '', rules: '', contactInfo: '' });
      setPosterFile(null);
      setEditingId(null);
      setShowForm(false);
      fetchEvents();
    } catch (err) {
      setError(err.response?.data?.message || 'Event save failed');
    } finally {
      setLoading(false);
    }
  };

  // Delete Event
  const handleDelete = async id => {
    if (!window.confirm('Remove this event? Participants will see it as removed.')) return;
    
    try {
      await axios.delete(`/api/events/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchEvents();
    } catch (err) {
      setError('Remove failed');
    }
  };

  const handleRestore = async id => {
    try {
      await axios.put(`/api/events/${id}/restore`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchEvents();
    } catch (err) {
      setError('Restore failed');
    }
  };

  // Edit Event
  const handleEdit = event => {
    setForm({
      title: event.title,
      date: event.date ? event.date.substring(0, 10) : '',
      time: event.time || '',
      description: event.description || '',
      venue: event.venue || '',
      schedule: event.schedule || '',
      rules: event.rules || '',
      contactInfo: event.contactInfo || ''
    });
    setEditingId(event._id);
    setShowForm(true);
  };

  // View Registrations
  const handleViewRegistrations = async eventId => {
    try {
      const res = await axios.get(`/api/registrations/${eventId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRegistrations(prev => ({ ...prev, [eventId]: res.data }));
    } catch (err) {
      setError('Failed to fetch registrations');
    }
  };

  // Generate AI Description
  const handleAiGenerate = async () => {
    if (!form.title) {
      setError('Please enter a title first');
      return;
    }
    
    setAiLoading(true);
            try {
              const res = await axios.post(
                '/api/ai/generate-description',
                { prompt: `Generate a description for an event titled "${form.title}"` },
                { headers: { Authorization: `Bearer ${token}` } }
              );
              setForm({ ...form, description: res.data.description });
            } catch (err) {
              setError('AI generation failed');
    } finally {
      setAiLoading(false);
    }
  };

  // Auto-resize description textarea to fit AI-generated content
  useEffect(() => {
    const el = descriptionRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [form.description]);

  const formatDate = (dateString) => {
    if (!dateString) return 'Date TBD';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Organizer Dashboard</h1>
              <p className="text-gray-600 mt-1">Welcome back, {user?.name}</p>
            </div>
            <button
              onClick={() => setShowForm(!showForm)}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors duration-200"
            >
              {showForm ? 'Cancel' : '+ Create Event'}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md">
            <div className="flex">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </div>
          </div>
        )}

        {/* Create/Edit Event Form */}
        {showForm && (
          <div className="mb-8 bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              {editingId ? 'Edit Event' : 'Create New Event'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-6 dashboard-form">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Event Title *
                  </label>
                  <input
                    type="text"
                    placeholder="Enter event title"
                    value={form.title}
                    onChange={e => setForm({ ...form, title: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Event Date *
                  </label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={e => setForm({ ...form, date: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Event Time
                  </label>
                  <input
                    type="time"
                    value={form.time}
                    onChange={e => setForm({ ...form, time: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Venue
                  </label>
                  <input
                    type="text"
                    placeholder="Enter venue"
                    value={form.venue}
                    onChange={e => setForm({ ...form, venue: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Contact Info
                  </label>
                  <input
                    type="text"
                    placeholder="Enter contact information"
                    value={form.contactInfo}
                    onChange={e => setForm({ ...form, contactInfo: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <div className="flex space-x-2">
                  <textarea
                    placeholder="Enter event description"
                    value={form.description}
                    onChange={e => setForm({ ...form, description: e.target.value })}
                    ref={descriptionRef}
                    rows={4}
                    onInput={() => {
                      if (!descriptionRef.current) return;
                      descriptionRef.current.style.height = 'auto';
                      descriptionRef.current.style.height = `${descriptionRef.current.scrollHeight}px`;
                    }}
                    required
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md placeholder-gray-400 text-black leading-relaxed whitespace-pre-wrap resize-y min-h-[160px] focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={handleAiGenerate}
                    disabled={aiLoading || !form.title}
                    className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                  >
                    {aiLoading ? 'Generating...' : 'AI Generate'}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Event Poster
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={e => setPosterFile(e.target.files?.[0] || null)}
                  className="w-full"
                />
                {posterFile && (
                  <p className="text-sm text-gray-500 mt-1">Selected: {posterFile.name}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Schedule
                </label>
                <textarea
                  placeholder="Enter event schedule"
                  value={form.schedule}
                  onChange={e => setForm({ ...form, schedule: e.target.value })}
                  rows={3}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rules & Guidelines
                </label>
                <textarea
                  placeholder="Enter event rules and guidelines"
                  value={form.rules}
                  onChange={e => setForm({ ...form, rules: e.target.value })}
                  rows={3}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="flex space-x-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                >
                  {loading ? 'Saving...' : (editingId ? 'Update Event' : 'Create Event')}
                </button>
                
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setForm({ title: '', date: '', description: '', venue: '', schedule: '', rules: '', contactInfo: '' });
                      setShowForm(false);
                    }}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors duration-200"
                  >
                    Cancel
        </button>
                )}
              </div>
      </form>
          </div>
        )}

        {/* Events List */}
        <div className="bg-white rounded-xl shadow-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Your Events</h2>
            <p className="text-gray-600 text-sm mt-1">Manage and track your events</p>
          </div>
          
          <div className="divide-y divide-gray-200">
            {events.length === 0 ? (
              <div className="p-8 text-center">
                <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No events yet</h3>
                <p className="text-gray-600 mb-4">Create your first event to get started</p>
                <button
                  onClick={() => setShowForm(true)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors duration-200"
                >
                  Create Event
                </button>
              </div>
            ) : (
              events.map(event => (
                <div key={event._id} className="p-6 hover:bg-gray-50 transition-colors duration-200">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{event.title}</h3>
                      {event.isDeleted && (
                        <span className="inline-block mb-2 px-2 py-0.5 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">Removed</span>
                      )}
                      <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                        <div className="flex items-center space-x-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          <span>{formatDate(event.date)}</span>
                        </div>
                        {event.venue && (
                          <div className="flex items-center space-x-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <span>{event.venue}</span>
                          </div>
                        )}
                      </div>
                      {event.description && (
                        <p className="text-gray-600 text-sm line-clamp-2">{event.description}</p>
                      )}
                    </div>
                    
                    <div className="flex space-x-2 ml-4">
                      <button
                        onClick={() => handleEdit(event)}
                        className="px-3 py-1 bg-blue-100 text-blue-700 rounded-md text-sm font-medium hover:bg-blue-200 transition-colors duration-200"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(event._id)}
                        className="px-3 py-1 bg-red-100 text-red-700 rounded-md text-sm font-medium hover:bg-red-200 transition-colors duration-200"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  
                  <div className="mt-4 flex space-x-4">
                    <button
                      onClick={() => handleViewRegistrations(event._id)}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium transition-colors duration-200"
                    >
                      View Registrations
                    </button>
                    <button
                      onClick={() => downloadCsv(event)}
                      className="text-green-600 hover:text-green-800 text-sm font-medium transition-colors duration-200"
                    >
                      Export CSV
                    </button>
            <button
                      onClick={() => setExpandedEventId(prev => (prev === event._id ? null : event._id))}
                      className="text-gray-600 hover:text-gray-800 text-sm font-medium transition-colors duration-200"
            >
                      {expandedEventId === event._id ? 'Hide Details' : 'View Event'}
            </button>
                  </div>
                  
                  {/* Registrations Display */}
            {registrations[event._id] && (
                    <div className="mt-4 bg-gray-50 rounded-lg p-4">
                      <h4 className="font-medium text-gray-900 mb-3">Registered Participants:</h4>
                      {registrations[event._id].length === 0 ? (
                        <p className="text-gray-500 text-sm">No registrations yet.</p>
                      ) : (
                        <div className="space-y-2">
                          {registrations[event._id].map(reg => (
                            <div key={reg._id} className="flex items-center justify-between text-sm">
              <div>
                                <span className="font-medium text-gray-900">{reg.user?.name}</span>
                                <span className="text-gray-600 ml-2">({reg.user?.email})</span>
                              </div>
                              <span className="text-gray-500">{reg.userCollege}</span>
                            </div>
                          ))}
                        </div>
                      )}
              </div>
            )}

            {expandedEventId === event._id && (
              <div className="mt-4 bg-white border border-gray-200 rounded-lg p-4">
                {event.description && (
                  <div className="mb-3">
                    <h4 className="font-medium text-gray-900 mb-1">Description</h4>
                    <p className="text-gray-700 whitespace-pre-wrap">{event.description}</p>
                  </div>
                )}
                {event.schedule && (
                  <div className="mb-3">
                    <h4 className="font-medium text-gray-900 mb-1">Schedule</h4>
                    <p className="text-gray-700 whitespace-pre-wrap">{event.schedule}</p>
                  </div>
                )}
                {event.rules && (
                  <div className="mb-1">
                    <h4 className="font-medium text-gray-900 mb-1">Rules & Guidelines</h4>
                    <p className="text-gray-700 whitespace-pre-wrap">{event.rules}</p>
                  </div>
                )}
              </div>
            )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;