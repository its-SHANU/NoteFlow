# 📝 NoteFlow

A full-stack notes management web application built with the **MERN stack** (MongoDB, Express.js, React, Node.js).

![NoteFlow](https://img.shields.io/badge/MERN-Stack-green) ![License](https://img.shields.io/badge/License-ISC-blue)

## ✨ Features

- 🔐 **JWT Authentication** — Secure register & login with bcrypt password hashing
- 📝 **CRUD Notes** — Create, read, search, and delete personal notes
- 👤 **User Profiles** — Avatar with initials, profile details modal
- 🎨 **Premium UI** — Sunset-themed login page, purple dashboard, smooth animations
- 🔒 **Protected Routes** — Auth middleware secures all note API endpoints
- 📱 **Responsive Design** — Works on desktop and mobile

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, Vite, Axios |
| **Backend** | Node.js, Express 5 |
| **Database** | MongoDB, Mongoose |
| **Auth** | JWT (jsonwebtoken), bcrypt |
| **Styling** | Vanilla CSS, Google Fonts (Inter, Playfair Display) |

## 📁 Project Structure

```
NoteFlow/
├── backend/
│   ├── config/          # Database connection
│   ├── controllers/     # Auth & Note controllers
│   ├── middleware/       # JWT auth middleware
│   ├── models/           # User & Note Mongoose models
│   ├── routes/           # Auth & Note routes
│   ├── server.js         # Express server entry
│   └── .env              # Environment variables (not committed)
├── frontend/
│   ├── src/
│   │   ├── assets/       # Images & illustrations
│   │   ├── pages/        # Login, Register, Notes pages
│   │   ├── api.js        # Axios instance with JWT interceptor
│   │   ├── App.jsx       # Main app with auth routing
│   │   └── main.jsx      # React entry point
│   └── index.html
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- MongoDB (local or Atlas)

### 1. Clone the repo

```bash
git clone https://github.com/its-SHANU/NoteFlow.git
cd NoteFlow
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Create a `.env` file in `backend/`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
```

Start the backend server:

```bash
npm run dev
```

### 3. Setup Frontend

```bash
cd frontend
npm install
npm run dev
```

### 4. Open the app

Visit `http://localhost:5173` in your browser.

## 📡 API Endpoints

### Auth

| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| POST | `/api/auth/register` | Register new user | Public |
| POST | `/api/auth/login` | Login user | Public |

### Notes

| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| GET | `/api/notes` | Get all user notes | Protected |
| GET | `/api/notes/:id` | Get single note | Protected |
| POST | `/api/notes` | Create a note | Protected |
| PUT | `/api/notes/:id` | Update a note | Protected |
| DELETE | `/api/notes/:id` | Delete a note | Protected |

## 📄 License

This project is licensed under the ISC License.
