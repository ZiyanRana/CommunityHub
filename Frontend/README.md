# CommunityHub — Frontend

React client for **CommunityHub**, built with Vite.

## Overview

Provides the user interface for authentication, email OTP verification, password recovery, home and editorial explore feeds, drag-and-drop post creation, post detail views, comments, likes, follow requests, user profiles, and account settings.

## Tech Stack

- **Bundler:** Vite
- **UI Library:** React
- **Routing:** React Router (`react-router-dom`)
- **Icons:** Feather Icons (`react-icons/fi`)
- **Styling:** Custom CSS design system (`src/index.css`)
- **Formatting:** Prettier

## Key Features

- **Authentication & Recovery:** Centered login, registration, and password reset flows, plus a 6-digit OTP verification screen with auto-advance, backspace jump-back, and full-code paste support.
- **Home & Explore Feeds:** Paginated feed cards with optimistic like toggling (with automatic revert and toast feedback on error), tag pills, and an Explore view supporting search by account, post, tag, or location with an editorial discovery grid.
- **Media Creation Studio:** Drag-and-drop image/video uploader with live preview, replace/remove controls, and client-side validation (image/video types, 20MB max).
- **Social & Engagement:** Post detail view, inline comment editing/deletion, follow/unfollow workflows, follow request management, and followers/following modals.
- **Profiles & Settings:** Profile hero layout with privacy indicator and stats, account editing, custom privacy toggle switch, logout-all sessions, and account deactivation/deletion.
- **Feedback & Dialogs:** Unified `ConfirmDialog` modals and toast notifications via `ToastContext` (no native `window.confirm` dialogs).

## Project Structure

```text
index.html
vite.config.js
public/
src/
├── components/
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
├── config/
├── context/
│   └── auth.context.jsx
├── pages/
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
├── services/
├── utils/
├── App.jsx
├── index.css
└── main.jsx
```

## Routes

### Public Routes (logged-out users)
| Path | Page |
| :--- | :--- |
| `/login` | `Login` |
| `/register` | `Register` |
| `/verify-otp` | `VerifyOtp` |
| `/forgot-password` | `ForgotPassword` |

### Protected Routes (logged-in users)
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

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Create a local environment file from `.env.example`:

   ```bash
   cp .env.example .env.development
   ```

   Point the API base URL in your environment file (`src/config/env.js`) to the running CommunityHub backend.

3. **Run the development server**

   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — starts the Vite dev server with hot reload
- `npm run build` — builds the production bundle into `dist/`
- `npm run preview` — previews the production build locally