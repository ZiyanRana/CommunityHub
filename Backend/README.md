# CommunityHub — Backend

REST API for **CommunityHub**, built with Node.js, Express, and MongoDB.

## Overview

Handles authentication, OTP verification, session tracking, user accounts, follow and private follow-request workflows, posts, media uploads, comments, likes, and search.

## Tech Stack

- **Runtime:** Node.js (ES modules)
- **Framework:** Express
- **Database:** MongoDB with Mongoose
- **Media Storage:** ImageKit
- **Email Delivery:** Nodemailer
- **File Uploads:** Multer
- **Code Quality:** ESLint, Prettier

## Project Structure

```text
server.js
src/
├── app.js
├── config/
├── controllers/
├── database/
├── middlewares/
├── models/
├── routes/
├── services/
└── utils/
```

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Create a local environment file from `.env.example` (never commit `.env.development`, `.env.production`, or real credentials):

   ```bash
   cp .env.example .env.development
   ```

3. **Run the server**

   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — starts the API in development mode
- `npx eslint .` — runs lint checks across the project

## API Modules

Mounted in `src/app.js` with corresponding route and controller pairs:

| Module | Route File | Purpose |
| :--- | :--- | :--- |
| Auth & OTP | `auth.routes.js`, `otp.routes.js` | Registration, login, sessions, OTP verification, password reset |
| Accounts | `account.routes.js` | Profile updates and account settings |
| Follows | `follow.routes.js` | Follow, unfollow, and pending follow requests |
| Posts | `post.routes.js` | Creating, fetching, and managing posts |
| Comments | `comment.routes.js` | Adding and managing post comments |
| Likes | `like.routes.js` | Liking and unliking posts |
| Search | `search.routes.js` | Discovering users and content |

## Notes

- `src/middlewares/error.middleware.js` is currently a placeholder and should be implemented before production deployment.
- Keep `uploads/` and all local environment files out of version control.