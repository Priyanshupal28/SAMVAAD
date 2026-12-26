# SAMVAAD

A real-time, one-to-one chat application with message reminders, built with the MERN stack and Socket.IO.

**Live demo:** [samvaad-app.onrender.com](https://samvaad-app.onrender.com)

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Socket Events](#socket-events)
- [Deployment](#deployment)
- [Roadmap](#roadmap)
- [Author](#author)

## Features

- **Real-time messaging:** text, emoji and image messages
- **Presence:** online status, typing indicator and last seen
- **Unread counts:** per-contact badges for unseen messages
- **Message reminders:** set a reminder on a received message (up to 7 days ahead with the custom picker), with a popup and sound alert
- **Message deletion:** senders can delete their messages, and the change appears for the recipient in real time
- **User profiles:** editable name, bio and profile photo
- **Shared media:** gallery of images exchanged in a conversation (desktop view)
- **Security:** bcrypt password hashing, JWT authentication for REST and sockets, and login rate limiting

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS 4, React Router, Axios |
| Backend | Node.js, Express 5, Socket.IO |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JSON Web Tokens, bcryptjs |
| Media storage | Cloudinary |
| Hosting | Render |

## Architecture

```mermaid
flowchart LR
    C[React client] -- REST over HTTPS --> S[Express server]
    C <-- WebSocket --> S
    S --> DB[(MongoDB Atlas)]
    S --> CL[Cloudinary]
```

## Project Structure

```
SAMVAAD/
├── client/
│   ├── context/          # Auth and chat state
│   └── src/
│       ├── assets/
│       ├── components/   # Chat, sidebars, reminders
│       ├── pages/        # Login, home, profile
│       └── lib/
└── server/
    ├── controllers/      # User, message and reminder logic
    ├── lib/              # Database, Cloudinary, token helpers
    ├── middleware/       # Route protection
    ├── models/           # User, Message, Reminder
    ├── routes/
    └── server.js         # Entry point and Socket.IO setup
```

## Getting Started

### Prerequisites

- Node.js 20.19+ or 22.12+
- A MongoDB Atlas cluster
- A Cloudinary account

### Installation

```bash
git clone https://github.com/Priyanshupal28/SAMVAAD.git
cd SAMVAAD
```

Start the server:

```bash
cd server
npm install
npm run server
```

Start the client in a second terminal:

```bash
cd client
npm install
npm run dev
```

The API runs on `http://localhost:5000` and the client on `http://localhost:5173`.

## Environment Variables

Create a `.env` file in each folder. Never commit these files.

**`server/.env`**

```env
# Connection string without a database name or trailing slash
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net
JWT_SECRET=<long-random-string>
CLOUDINARY_CLOUD_NAME=<cloud-name>
CLOUDINARY_API_KEY=<api-key>
CLOUDINARY_API_SECRET=<api-secret>
PORT=5000
```

**`client/.env`**

```env
VITE_BACKEND_URL=http://localhost:5000
```

## API Reference

Protected routes require the JWT in a `token` request header.

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/status` | No | Health check |
| POST | `/api/auth/signup` | No | Create an account |
| POST | `/api/auth/login` | No | Log in (5 attempts per 15 minutes) |
| GET | `/api/auth/check` | Yes | Get the current user |
| PUT | `/api/auth/update-profile` | Yes | Update profile |
| GET | `/api/messages/users` | Yes | List contacts and unread counts |
| GET | `/api/messages/:id` | Yes | Get a conversation |
| POST | `/api/messages/send/:id` | Yes | Send a message |
| PUT | `/api/messages/mark/:id` | Yes | Mark a message as seen |
| DELETE | `/api/messages/:id` | Yes | Delete your own message |
| GET | `/api/messages/reminder` | Yes | List pending reminders |
| POST | `/api/messages/reminder` | Yes | Create a reminder |
| DELETE | `/api/messages/reminder/:id` | Yes | Cancel a reminder |

## Socket Events

The client passes its JWT in the Socket.IO `auth` payload.

| Event | Direction | Purpose |
|---|---|---|
| `getOnlineUsers` | Server → Client | Online user IDs |
| `typing` | Both | Typing indicator |
| `newMessage` | Server → Client | Incoming message |
| `messageDeleted` | Server → Client | Remove a deleted message |
| `lastSeen` | Server → Client | Last seen update |
| `reminder` | Server → Client | Due reminder alert |

## Deployment

The project is deployed on Render as two services.

| Setting | Backend (Web Service) | Frontend (Static Site) |
|---|---|---|
| Root directory | `server` | `client` |
| Build command | `npm install` | `npm install && npm run build` |
| Start command / Publish directory | `npm start` | `dist` |

- Add the environment variables above in the Render dashboard. Set `VITE_BACKEND_URL` to the backend URL.
- On the static site, add a **Rewrite** rule from `/*` to `/index.html`.

### Keep-Alive Cron Job

Render's free web services sleep after 15 minutes without traffic. A scheduled job on [cron-job.org](https://cron-job.org) prevents this.

| Setting | Value |
|---|---|
| URL | `https://samvaad-dkr9.onrender.com/api/status` |
| Schedule | Every 5 minutes (`*/5 * * * *`) |
| Expected response | `200 OK` |

This also keeps the reminder checker running, since it runs inside the backend process.

## Roadmap

- Token expiry and refresh
- Restrict CORS to the frontend origin
- Stronger server-side input validation
- Message pagination
- Automated tests

## Author

**Priyanshu Pal** · [GitHub](https://github.com/Priyanshupal28)
