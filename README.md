<h1 align="center">EventEase</h1>

<p align="center">
  A full-stack event management platform where organizers create and manage events, and participants discover and register for them — with an AI-powered assistant built in.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react" />
  <img src="https://img.shields.io/badge/Node.js-Express-339933?style=flat&logo=node.js" />
  <img src="https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=flat&logo=mongodb" />
  <img src="https://img.shields.io/badge/AI-Gemini%201.5%20Flash-4285F4?style=flat&logo=google" />
</p>

---

## Features

- 🔐 JWT authentication with role-based access control (Participant / Organizer)
- 📅 Full event lifecycle — create, update, delete, and browse events
- 📝 Participant registration with confirmation emails
- 📧 Email notifications for registrations, event updates, and cancellations
- 🔑 OTP-based password reset (rate-limited, 15-minute expiry)
- 🤖 AI description generator for events (Google Gemini)
- 💬 RAG-powered AI assistant with live event data from the database
- 🖼️ Event poster uploads via Cloudinary
- 📊 CSV export of event registrations

---

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React 19, React Router v7, Tailwind CSS, Axios |
| Backend | Node.js, Express, MongoDB, Mongoose |
| Auth | JWT, bcryptjs |
| Storage | Cloudinary, Multer |
| Email | Nodemailer |
| AI | Google Generative AI (Gemini 1.5 Flash) |

---

## Project Structure

```
├── frontend/                 # React application
│   └── src/
│       ├── pages/            # Route-level page components
│       ├── components/       # Shared UI components
│       └── context/          # Auth context
│
└── backend-project/          # Express REST API
    ├── controllers/          # Route handlers
    ├── models/               # Mongoose schemas
    ├── routes/               # API route definitions
    ├── middleware/           # Auth middleware
    └── utils/                # Email service, file upload
```

---

## Getting Started

### Prerequisites

- Node.js >= 16
- MongoDB (local or Atlas)
- Cloudinary account
- Gmail / SMTP account for emails
- Google Gemini API key

### 1. Backend

```bash
cd backend-project
npm install
```

Create a `.env` file inside `backend-project/`:

```env
MONGODB_URI=your_mongodb_connection_string
PORT=5000
JWT_SECRET=your_jwt_secret

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_password

GEMINI_API_KEY=your_gemini_api_key
```

```bash
npm run dev     # development with nodemon
npm start       # production
```

> Server runs at `http://localhost:5000`

### 2. Frontend

```bash
cd frontend
npm install
npm start
```

> App runs at `http://localhost:3000` — API requests are proxied to port 5000.

---

## API Reference

### Users

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/users/register` | Public | Register a new user |
| `POST` | `/api/users/login` | Public | Login and receive JWT |
| `GET` | `/api/users/profile` | JWT | Get profile + upcoming registrations |
| `POST` | `/api/users/forgot-password` | Public | Send OTP to email |
| `POST` | `/api/users/reset-password` | Public | Reset password using OTP |

### Events

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/events` | Public | List all events |
| `GET` | `/api/events/:id` | Public | Get event by ID |
| `GET` | `/api/my/events` | Organizer | Get organizer's own events |
| `POST` | `/api/events` | Organizer | Create an event (with optional poster) |
| `PUT` | `/api/events/:id` | Organizer | Update an event |
| `DELETE` | `/api/events/:id` | Organizer | Delete event + notify registrants |
| `GET` | `/api/events/:eventId/export` | Organizer | Export registrations as CSV |

### Registrations

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/registrations` | JWT | Register for an event |
| `GET` | `/api/registrations/:eventId` | Organizer | List registrants for an event |
| `GET` | `/api/registrations/check/:eventId` | JWT | Check if current user is registered |

### AI

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/ai/generate-description` | Organizer | Generate event description via Gemini |
| `POST` | `/api/ai/assistant` | Public | Ask the AI assistant a question |

---

## User Roles

| Role | Permissions |
|------|------------|
| **Participant** | Browse events, register, view dashboard, use AI assistant |
| **Organizer** | Create / update / delete events, view & export registrations, use AI description generator |

> Roles are assigned at registration and enforced server-side on every protected route.

---

## License

This project is licensed under the [MIT License](LICENSE).
