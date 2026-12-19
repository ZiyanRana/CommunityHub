# CommunityHub

A full-stack social media web application built with the MERN stack. CommunityHub supports account creation with OTP verification, private and public follow workflows, image posting via ImageKit, social interactions (likes, comments, search), and session-based authentication.

## Key Features

- **Authentication & Security:** Registration, login, OTP email verification, password reset flow, and persistent session management backed by MongoDB.
- **Follow System (Public & Private):** Follow/unfollow accounts, send and cancel pending follow requests, accept or reject incoming requests, and view follower/following lists via modals.
- **Content & Media:** Create and view posts with image uploads handled through Multer and ImageKit, plus an Explore page, Post Detail views, and profile grids with load-more pagination.
- **Engagement & Discovery:** Like/unlike posts, comment management, and user/content search across the platform.
- **Account Management:** Profile customization, privacy settings, and protected/public route guards on the client.

## Architecture Overview

CommunityHub is organized as a two-part monorepo:

```text
CommunityHub/
├── backend/    # Node.js + Express REST API + MongoDB (Mongoose)
└── frontend/   # React + Vite single-page application
```

- The **frontend** communicates with the backend through a centralized service layer (`src/services/api.js`) and manages authentication state via React Context (`src/context/auth.context.jsx`).
- The **backend** follows a layered MVC structure (`routes -> middlewares -> controllers -> models`), with third-party integrations isolated under `src/services/`.

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, CSS, Prettier |
| **Backend** | Node.js (ES Modules), Express, Mongoose |
| **Database** | MongoDB |
| **Media & Email** | Multer, ImageKit, Nodemailer |
| **Tooling** | ESLint, Prettier, Git |

## Project Structure

```text
CommunityHub/
├── .gitignore
├── README.md
├── backend/
│   ├── server.js
│   └── src/
│       ├── app.js
│       ├── config/          # Environment loading and validation
│       ├── controllers/     # Request handlers (auth, otp, account, follow, post, comment, like, search)
│       ├── database/        # MongoDB connection setup
│       ├── middlewares/     # Auth guard, Multer uploads, error middleware
│       ├── models/          # Mongoose schemas (User, Session, OTP, Follow, Post, Comment, Like)
│       ├── routes/          # Express route definitions
│       ├── services/        # ImageKit & Nodemailer integrations
│       └── utils/           # Pagination, OTP, and like helpers
└── frontend/
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── components/      # Reusable UI (PostCard, Comments, Navbar, FollowListModal, route guards)
        ├── config/          # Client environment config
        ├── context/         # Auth context provider
        ├── pages/           # Home, Explore, CreatePost, PostDetail, Profile, Settings, Auth pages
        ├── services/        # API wrappers mapped 1:1 to backend modules
        └── utils/           # Date, error, and media helpers
```

## API Modules

| Domain | Route File | Responsibilities |
| :--- | :--- | :--- |
| **Auth** | `auth.routes.js` | Registration, login, logout, session handling, password reset |
| **OTP** | `otp.routes.js` | Generating and verifying one-time passcodes via email |
| **Accounts** | `account.routes.js` | Profile details, updates, and account settings |
| **Follows** | `follow.routes.js` | Follow/unfollow, pending request handling, follower/following lists |
| **Posts** | `post.routes.js` | Creating, fetching, paginating, and deleting posts |
| **Comments** | `comment.routes.js` | Creating, reading, and managing post comments |
| **Likes** | `like.routes.js` | Toggling and tracking post likes |
| **Search** | `search.routes.js` | Searching users and content |

## Getting Started

### Prerequisites

- Node.js (v18+)
- MongoDB (local instance or Atlas URI)
- ImageKit account (for media uploads)
- SMTP credentials (for Nodemailer OTP emails)

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd CommunityHub
```

### 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env.development
npm run dev
```

Populate `.env.development` with your MongoDB URI, JWT/session secret, ImageKit keys, and SMTP credentials.

### 3. Frontend setup

Open a second terminal:

```bash
cd frontend
npm install
cp .env.example .env.development
npm run dev
```

Set the API base URL in `frontend/.env.development` to point to your running backend server.

## Engineering Notes & Design Choices

- **Separation of concerns:** Both apps keep configuration, service integrations, and utilities decoupled from route handlers and UI components, making individual modules easy to swap or test.
- **Consistent API surface:** Frontend services in `frontend/src/services/` mirror backend controllers in `backend/src/controllers/` one-to-one, reducing friction when debugging or extending features.
- **Environment hygiene:** Real `.env` files, `node_modules/`, build outputs, and uploads are excluded via layered `.gitignore` files. Only `.env.example` templates are committed.

## Documentation

- [Backend Documentation](./backend/README.md) — API setup, scripts, and module notes
- [Frontend Documentation](./frontend/README.md) — Client setup, build scripts, and architecture notes
- [API Contract Notes](./frontend/BACKEND_CHANGES.md) — Tracked backend expectations during frontend development