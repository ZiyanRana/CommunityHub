# CommunityHub — Frontend

Single-page React client for **CommunityHub**, built with Vite.

## Overview

Provides the user interface for authentication, 6-digit email OTP verification, password recovery, paginated Home and editorial Explore feeds, drag-and-drop media creation, post detail views, comments, likes, follow requests, user profiles, and account settings.

## Tech Stack

- **Bundler:** Vite
- **UI Library:** React
- **Routing:** React Router (`react-router-dom`)
- **Icons:** Feather Icons (`react-icons/fi`)
- **Styling:** Custom CSS design system (`src/index.css`)
- **Formatting:** Prettier

## Key Features

- **Authentication & Recovery:** Centered login, registration, and password reset flows, plus a 6-digit OTP verification input supporting auto-advance, backspace jump-back, and full-code paste.
- **Home & Explore Feeds:** Paginated feed cards with optimistic like toggling (auto-reverts with toast feedback on failure), tag pills, and an Explore view supporting search by account, post, tag, or location alongside an editorial discovery grid.
- **Media Creation Studio:** Drag-and-drop image/video uploader with live preview, replace/remove controls, and client-side validation (supported image/video types, 20MB max).
- **Social & Engagement:** Post detail view, inline comment editing/deletion, follow/unfollow workflows, pending follow request management, and follower/following modals.
- **Profiles & Settings:** Profile hero layout with privacy indicator and stats, account editing, custom privacy toggle switch, `logout-all` session management, and account deactivation/deletion.
- **Feedback & Dialogs:** Unified `ConfirmDialog` modals and toast notifications via `ToastContext` (no native `window.confirm` dialogs).

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   ```bash
   cp .env.example .env.development
   ```

   Update the API base URL in `.env.development` (loaded via `src/config/env.js`) to point to your running CommunityHub backend.

3. **Run the development server**

   ```bash
   npm run dev
   ```

## Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start the Vite dev server with hot module replacement |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |

## Routes

### Public Routes (Unauthenticated Users)

| Path | Page |
| :--- | :--- |
| `/login` | `Login` |
| `/register` | `Register` |
| `/verify-otp` | `VerifyOtp` |
| `/forgot-password` | `ForgotPassword` |

### Protected Routes (Authenticated Users)

| Path | Page |
| :--- | :--- |
| `/` | `Home` |
| `/explore` | `Explore` |
| `/create` | `CreatePost` |
| `/post/:id` | `PostDetail` |
| `/profile/:id` | `Profile` |
| `/settings` | `Settings` |
| `/requests` | `FollowRequests` |

All unmatched paths render `NotFound`.

## Project Structure

```text
frontend/
├── index.html
├── vite.config.js
├── public/
└── src/
    ├── components/          # Reusable UI components & route guards
    │   ├── Avatar.jsx
    │   ├── Brand.jsx
    │   ├── Comments.jsx
    │   ├── ConfirmDialog.jsx
    │   ├── FollowListModal.jsx
    │   ├── Layout.jsx
    │   ├── LoadMoreButton.jsx
    │   ├── Loader.jsx
    │   ├── PostCard.jsx
    │   ├── PostGrid.jsx
    │   ├── ProtectedRoute.jsx
    │   ├── PublicRoute.jsx
    │   ├── ToastContext.jsx
    │   └── UserListItem.jsx
    ├── config/              # Client environment config (env.js)
    ├── context/             # Auth context provider (auth.context.jsx)
    ├── pages/               # Route-level views
    │   ├── CreatePost.jsx
    │   ├── Explore.jsx
    │   ├── FollowRequests.jsx
    │   ├── ForgotPassword.jsx
    │   ├── Home.jsx
    │   ├── Login.jsx
    │   ├── NotFound.jsx
    │   ├── PostDetail.jsx
    │   ├── Profile.jsx
    │   ├── Register.jsx
    │   ├── Settings.jsx
    │   └── VerifyOtp.jsx
    ├── services/            # API wrappers mirrored 1:1 to backend modules
    ├── utils/               # Date, error, and media helpers
    ├── App.jsx
    ├── index.css
    └── main.jsx
```