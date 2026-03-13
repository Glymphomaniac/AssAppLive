# ASS APP LIVE - Product Requirements Document

## Last Updated: December 2025

---

## ORIGINAL PROBLEM STATEMENT

ASS App Live is an adult social networking platform with distinct sections for general audience and an LGBTQ+ audience ("Pride Portal"). The application requires:

- **User Profiles**: Profile pictures, galleries, videos, bio, reputation scores
- **Tiered Memberships**: Free tier and invite-only "Dark Star Verified" tier
- **Core Features**: Ass Radar (map), Booty Vote, Theater, Pool Party
- **Admin Dashboard**: User management, application reviews, analytics
- **User Engagement**: Welcome emails, social sharing, scarcity counters, social logins
- **Mobile App**: Progressive Web App (PWA) for home screen installation
- **UI/UX**: Modern interface with rotating backgrounds, transparent elements, auto-hiding nav

---

## IMPLEMENTED FEATURES (December 2025)

### Authentication & User Management
- [x] Email/password signup and login with unique username validation
- [x] **Google Social Login** via Emergent OAuth (NEW - Dec 2025)
- [x] Welcome emails sent via Resend API
- [x] User sessions stored in MongoDB
- [x] **Complete Registration reminder emails** for incomplete profiles (NEW)

### User Profiles
- [x] Profile picture upload
- [x] Photo/video gallery
- [x] Bio editing
- [x] Reputation score display
- [x] Tier badge display

### Core Features
- [x] **Ass Radar**: Map view with nearby user blips
- [x] **Booty Vote**: 
  - Leaderboard with Top 3 display
  - Rolling carousel of all submissions
  - **Photo submission upload modal** (NEW)
  - **Upvote/downvote buttons** (NEW)
- [x] **Theater**: Live chat (persistent, stored in MongoDB), video queue
- [x] **Pool Party**: Water splash intro, voting system
- [x] **Dark Star Verified**: Application with photo upload

### Admin Dashboard (/admin)
- [x] Analytics overview (user counts, pending applications)
- [x] User management (view, delete)
- [x] Dark Star application review (approve/deny)
- [x] Pool Party application review
- [x] Suggestions viewer
- [x] **Incomplete profiles viewer** (NEW)
- [x] **Bulk completion reminder emails** (NEW)

### Legal & Compliance (NEW - Dec 2025)
- [x] **Terms & Conditions page** (/terms)
  - Introduction & acceptance
  - Description of service
  - User conduct rules
  - **ASSUMPTION OF RISK & RELEASE OF LIABILITY**
    - Personal meetings disclaimer
    - Pool parties & events disclaimer
    - Physical activities disclaimer
    - Injury or death acknowledgment
    - Full release of liability
  - Indemnification
  - Disclaimer of warranties
  - Limitation of liability
  - "Women Are Always Free" policy
  - Governing law
- [x] Terms checkbox required on signup
- [x] "Women are always free" moved to small note (from prominent banner)

### PWA & Mobile
- [x] manifest.json configured
- [x] service-worker.js for offline capability
- [x] Installable on mobile home screens

### UI/UX
- [x] Rotating cityscape backgrounds on home page
- [x] Auto-hiding bottom toolbar
- [x] Dark/sexy aesthetic
- [x] DarkStar Founders scarcity counter
- [x] Social sharing modal for matches
- [x] Suggestion box on Pool Party page

---

## TECH STACK

- **Frontend**: React, React Router, Tailwind CSS, Framer Motion
- **Backend**: FastAPI (Python), Pydantic models
- **Database**: MongoDB
- **Email**: Resend API
- **Authentication**: Email/password + Emergent OAuth (Google)
- **Architecture**: Monolithic frontend (App.js) + REST API backend

---

## KEY API ENDPOINTS

### Authentication
- `POST /api/users` - Create user
- `POST /api/auth/login` - Email/password login
- `POST /api/auth/google/session` - Exchange OAuth session_id for user
- `GET /api/auth/me` - Get current user from session
- `POST /api/auth/logout` - Clear session

### User Profile
- `GET /api/users/{id}` - Get user
- `PATCH /api/users/{id}/profile` - Update profile
- `POST /api/users/{id}/gallery` - Add to gallery
- `POST /api/users/{id}/videos` - Add video
- `POST /api/users/{id}/rate` - Rate user

### Booty Vote
- `POST /api/booty/submit` - Submit booty photo
- `GET /api/booty/submissions` - Get all submissions
- `POST /api/booty/vote/{id}` - Vote on submission

### Admin
- `GET /api/admin/users` - All users
- `GET /api/admin/darkstar-applications` - Dark Star apps
- `GET /api/admin/poolparty-applications` - Pool Party apps
- `GET /api/admin/incomplete-profiles` - Users with incomplete profiles
- `POST /api/admin/send-bulk-completion-reminders` - Send reminder emails

---

## DATABASE COLLECTIONS

- `users` - User accounts and profiles
- `user_sessions` - OAuth sessions (session_token, user_id, expires_at)
- `darkstar_applications` - Dark Star verification applications
- `poolparty_applications` - Pool Party applications
- `booty_submissions` - Booty Vote photo submissions
- `booty_votes` - Votes on submissions
- `theater_chat` - Persistent theater chat messages
- `suggestions` - User suggestions

---

## KNOWN ISSUES & TECHNICAL DEBT

### P0 - Critical
- **File uploads**: Refactored but needs user verification on mobile devices

### P1 - Important
- **Monolithic frontend**: App.js is 3000+ lines and should be refactored into components
- **Base64 storage**: Images stored as Base64 in MongoDB (should migrate to cloud storage)
- **Real matching logic**: Current "match" is UI-only, needs two-way like system

### P2 - Future
- **Dynamic reputation score**: Currently displayed but not calculated
- **Facebook/Apple social logins**: Google implemented, others pending
- **Real-time features**: WebSocket for live updates instead of polling

---

## UPCOMING TASKS

### P0 - Next Sprint
1. User verification of file uploads on mobile
2. Monitor Google OAuth in production

### P1 - Backlog
1. Implement Facebook social login
2. Implement Apple social login
3. Real matching system (two-way likes)
4. Refactor App.js into component structure

### P2 - Future
1. Migrate to cloud file storage (S3/R2)
2. Implement WebSocket for real-time updates
3. Dynamic reputation score calculation
4. Enhanced Ass Radar with premium profile pics

---

## ENVIRONMENT VARIABLES

### Backend (.env)
- `MONGO_URL` - MongoDB connection string
- `DB_NAME` - Database name
- `RESEND_API_KEY` - Resend email API key
- `SENDER_EMAIL` - Email sender address

### Frontend (.env)
- `REACT_APP_BACKEND_URL` - API base URL
- `WDS_SOCKET_PORT` - WebSocket port for dev

---

## ADMIN ACCESS
- URL: /admin
- Password: assappadmin2024

---

## CONTACT
- Legal: legal@assapp.world
- Dark Star applications: darkstarverified@assapp.world
