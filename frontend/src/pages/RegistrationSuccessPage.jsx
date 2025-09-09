import React from 'react';
import { Link } from 'react-router-dom';

const RegistrationSuccessPage = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-xl w-full bg-white rounded-2xl shadow-xl p-8 text-center">
        <div className="mx-auto w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
          <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 className="mt-6 text-2xl md:text-3xl font-extrabold text-gray-900">Registration Successful</h2>
        <p className="mt-3 text-gray-600">
          You’re all set! We’ve sent a confirmation email with the event details.
        </p>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link to="/events" className="w-full inline-flex justify-center py-3 px-4 rounded-lg font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors">
            Browse More Events
          </Link>
          <Link to="/" className="w-full inline-flex justify-center py-3 px-4 rounded-lg font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 transition-colors">
            Back to Home
          </Link>
        </div>

        <div className="mt-8 text-left">
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">What’s next?</h3>
          <ul className="mt-3 space-y-2 text-sm text-gray-600 list-disc list-inside">
            <li>Add the event to your calendar</li>
            <li>Check your email for the venue and schedule</li>
            <li>Arrive a few minutes early on the event day</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default RegistrationSuccessPage;