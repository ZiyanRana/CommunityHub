# CommunityHub — Backend API

RESTful API for **CommunityHub**, built with Node.js, Express 5, and MongoDB (Mongoose).

## Requirements

- **Node.js** 22 or newer (ES Modules)
- **MongoDB** running as a replica set (required for multi-document transactions; MongoDB Atlas provides this by default)
- **ImageKit** account for media uploads
- **SMTP server** credentials for Nodemailer email delivery

## Setup

```bash
npm install
cp .env.example .env.development   # Populate required environment variables
npm run migrate                    # Optional: only if upgrading data from an older version (back up first)
npm run dev
```

> **Note:** `npm run migrate` loads `.env.development` by default. For production environments, run with `NODE_ENV=production`.

### Environment Variables

Refer to `.env.example` for the complete list of keys. Typically required:

| Variable | Description |
| :--- | :--- |
| `PORT` | Server port |
| `NODE_ENV` | `development` or `production` |
| `MONGO_URI` | MongoDB replica set connection string |
| `TRUST_PROXY` | Number of reverse proxies in front of the app (important for accurate rate limiting) |
| **Auth / Secrets** | JWT / session secret keys as defined in `.env.example` |
| **ImageKit** | Public key, private key, and URL endpoint for media uploads |
| **SMTP** | Host, port, and auth credentials for Nodemailer |

## Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start the development server with auto-reload |
| `npm start` | Start the production server |
| `npm test` | Run integration tests (first run downloads a test MongoDB binary) |
| `npm run lint` | Run ESLint checks |
| `npm run migrate` | Run the one-time data upgrade script |

## Architecture & Project Structure

Requests flow through a strict layered pipeline:

`routes` → `middlewares` (auth, upload, validation, rate limit) → `controllers` → `services` → `models`

```text
backend/
├── server.js
└── src/
    ├── app.js               # Express app configuration and middleware wiring
    ├── config/              # Environment loading and validation
    ├── controllers/         # Request handlers (auth, otp, account, follow, post, comment, like, search)
    ├── database/            # MongoDB connection setup
    ├── middlewares/         # Auth guard, Multer uploads, validation, rate limiter, error handler
    ├── models/              # Mongoose schemas (User, Session, OTP, Follow, Post, Comment, Like)
    ├── routes/              # Express route definitions
    ├── services/            # Business logic and external integrations (ImageKit, Nodemailer)
    ├── utils/               # Pagination, OTP, and helper utilities
    └── validators/
        └── schemas.js       # Input validation rules
```

Errors across all routes are centralized in `src/middlewares/error.middleware.js`.

## API Reference

All API routes are prefixed with **`/api/v1`**.

| Domain | Endpoints / Capabilities |
| :--- | :--- |
| **Auth** | `register`, `login`, `logout`, `logout-all`, `forgot-password`, `reset-password`, `refresh-token` |
| **OTP** | `send`, `verify` |
| **Account** | `:id`, `update`, `verify-email`, `deactivate`, `delete`, `privacy` |
| **Posts** | Create, fetch, paginate, and delete posts with media |
| **Comments** | Create, read, update, and delete comments on posts |
| **Likes** | Toggle and track post likes |
| **Follow** | Follow/unfollow users, manage pending requests, list followers/following |
| **Search** | Search users, posts, tags, and locations |

### Health Check

- **`GET /health`** — Reports server status and live database connectivity.

## Deployment Notes

- **Reverse Proxies:** Set `TRUST_PROXY` to match the number of proxies in front of the API (e.g., `1` on Render/Railway/Nginx). Without it, rate limiting will treat all client requests as coming from the same IP.
- **Horizontal Scaling:** Rate limits are currently stored in memory. If you scale beyond a single server instance, swap in a shared store (such as Redis).
- **Database Transactions:** Ensure your production MongoDB cluster is configured as a replica set.