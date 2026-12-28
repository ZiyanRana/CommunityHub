# CommunityHub

A full-stack social media web application built with the MERN stack. CommunityHub provides email OTP verification, session-based authentication with refresh tokens, public/private follow workflows, media posting via ImageKit, and social engagement features in a clean monorepo architecture.

## Key Features

- **Authentication & Security:** Registration, login, 6-digit email OTP verification, password recovery, refresh-token rotation, multi-device session revocation (`logout-all`), and MongoDB-backed session management.
- **Follow System (Public & Private):** Follow/unfollow accounts, send/cancel pending follow requests, accept or reject incoming requests, and browse follower/following lists via modals.
- **Content & Media:** Drag-and-drop image/video uploads (up to 20MB) powered by Multer and ImageKit, paginated Home feeds, an editorial Explore discovery grid, Post Detail views, and profile grids.
- **Engagement & Discovery:** Optimistic like toggling, inline comment creation/editing/deletion, and unified search across accounts, posts, tags, and locations.
- **Account Management:** Profile customization, privacy toggles, account deactivation/deletion, and protected/public client route guards.

## Architecture Overview

CommunityHub is organized as a two-part monorepo:

```text
CommunityHub/
├── backend/    # Node.js + Express 5 REST API + MongoDB (Mongoose)
└── frontend/   # React + Vite single-page application
```

- The **backend** follows a layered architecture (`routes → middlewares → controllers → services → models`), with centralized input validation, rate limiting, and error handling.
- The **frontend** communicates with the backend through a centralized service layer (`src/services/api.js`) that mirrors backend modules 1:1, managing auth state via React Context (`src/context/auth.context.jsx`).

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, React Router, Feather Icons (`react-icons/fi`), Custom CSS, Prettier |
| **Backend** | Node.js (v22+, ES Modules), Express 5, Mongoose |
| **Database** | MongoDB (replica set required for transactions) |
| **Media & Email** | Multer, ImageKit, Nodemailer |
| **Tooling & QA** | ESLint, Prettier, Git, Integration Tests |

## Prerequisites

- **Node.js** v22 or newer
- **MongoDB** running as a replica set (MongoDB Atlas works out of the box)
- **ImageKit** account (for media storage and delivery)
- **SMTP credentials** (for Nodemailer OTP and recovery emails)

## Quick Start

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd CommunityHub
```

### 2. Start the Backend

```bash
cd backend
npm install
cp .env.example .env.development
# Fill in your MongoDB URI, secrets, ImageKit keys, and SMTP credentials
npm run dev
```

Verify the server is running and connected to MongoDB by visiting `GET /health`.

### 3. Start the Frontend

Open a second terminal:

```bash
cd frontend
npm install
cp .env.example .env.development
# Set the API base URL to point to your running backend
npm run dev
```

## Documentation

- [Backend Documentation](./backend/README.md) — API endpoints, scripts, architecture, and deployment notes
- [Frontend Documentation](./frontend/README.md) — Client routes, features, project structure, and build scripts
- [API Contract Notes](./frontend/BACKEND_CHANGES.md) — Tracked backend expectations during frontend development

## Engineering Notes

- **Layered separation:** Configuration, third-party integrations (ImageKit, Nodemailer), and validators are decoupled from route handlers and UI components.
- **1:1 API mirroring:** Frontend wrappers in `frontend/src/services/` align directly with backend controllers in `backend/src/controllers/` to simplify debugging and feature extensions.
- **Environment hygiene:** Real `.env` files, `node_modules/`, build outputs, and temporary uploads are excluded via layered `.gitignore` files. Only `.env.example` templates are committed.

## Contributing

1. Create a feature branch from `main`.
2. Ensure linting and formatting pass (`npm run lint` in backend; Prettier in frontend).
3. Run backend integration tests (`npm test`) before opening a pull request.

## License

This project is licensed under the MIT License. See the [LICENSE](./LICENSE) file for details.