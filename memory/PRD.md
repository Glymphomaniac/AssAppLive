# ASS APP LIVE - Product Requirements Document

## Last Updated: March 2026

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

## IMPLEMENTED FEATURES (March 2026)

### Authentication & User Management
- [x] Email/password signup and login with unique username validation
- [x] **Google Social Login** via Emergent OAuth ✅ (Fixed March 2026)
- [x] **Facebook Social Login** - Button present (full OAuth pending App ID)
- [x] **Apple Sign In** - Button present (full OAuth pending Developer credentials)
- [x] Welcome emails sent via Resend API
- [x] User sessions stored in MongoDB
- [x] **Complete Registration reminder emails** for incomplete profiles

### User Profiles
- [x] Profile picture upload
- [x] Photo/video gallery
- [x] Bio editing
- [x] Reputation score display
- [x] Tier badge display

### Matching System
- [x] **Like/Unlike Users** - Heart button on Radar page
- [x] **Mutual Like Detection** - Two-way likes automatically create matches
- [x] **Matches Page** (/matches) - View all your matches
- [x] **Match Notifications** - Modal popup when match is made
- [x] **Unmatch Functionality** - Remove matches if needed
- [x] **Share Matches** - Social sharing for matches (Instagram, TikTok, generic)

### Core Features
- [x] **Ass Radar**: 
  - Map view with nearby user blips
  - LIKE and CHAT buttons for each user
  - VIEW MY MATCHES button
- [x] **Booty Vote**: 
  - Leaderboard with Top 3 display
  - Rolling carousel of all submissions
  - Photo submission upload modal
  - Upvote/downvote buttons
- [x] **Theater**: Live chat (persistent, stored in MongoDB), video queue
- [x] **Pool Party**: Water splash intro, voting system
- [x] **Dark Star Verified**: Application with photo upload

### Admin Dashboard (/admin)
- [x] Analytics overview (user counts, pending applications)
- [x] User management (view, delete)
- [x] Dark Star application review (approve/deny)
- [x] Pool Party application review
- [x] Suggestions viewer
- [x] Incomplete profiles viewer
- [x] Bulk completion reminder emails

### Legal & Compliance
- [x] **Terms & Conditions page** (/terms) with comprehensive liability waivers
- [x] **Privacy Policy page** (/privacy) - Required for app stores
- [x] Terms checkbox required on signup
- [x] "Women are always free" moved to small note

### PWA & Mobile - APP STORE READY ✅
- [x] Enhanced manifest.json with all icon sizes (72-512px)
- [x] Maskable icons for Android adaptive icons
- [x] **Service Worker v5** - Network-first strategy with aggressive cache clearing (Fixed March 2026)
- [x] Installable on mobile home screens
- [x] **PWABuilder compatible** - Ready for app store packaging
- [x] All required meta tags for iOS
- [x] App shortcuts configured (Radar, Matches, Profile)

### UI/UX
- [x] **14 rotating cityscape backgrounds** (including dusk/sunset scenes)
- [x] Auto-hiding bottom toolbar
- [x] Dark/sexy aesthetic
- [x] DarkStar Founders scarcity counter
- [x] Social sharing modal for matches
- [x] Suggestion box on Pool Party page

---

## TECH STACK

- **Frontend**: React, React Router, Tailwind CSS, Framer Motion, Lucide Icons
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
- `GET /api/auth/facebook/login` - Facebook OAuth (501 - pending)
- `GET /api/auth/apple/login` - Apple OAuth (501 - pending)

### User Profile
- `GET /api/users/{id}` - Get user
- `PATCH /api/users/{id}/profile` - Update profile
- `POST /api/users/{id}/gallery` - Add to gallery
- `POST /api/users/{id}/videos` - Add video
- `POST /api/users/{id}/rate` - Rate user

### Matching System ✨ NEW
- `POST /api/likes` - Like a user (returns is_match if mutual)
- `DELETE /api/likes/{liked_id}` - Unlike a user
- `GET /api/likes/sent/{user_id}` - Get users you've liked
- `GET /api/likes/received/{user_id}` - Get users who liked you
- `GET /api/matches/{user_id}` - Get all your matches
- `DELETE /api/matches/{match_id}` - Unmatch (removes match and both likes)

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
- `likes` - User likes (liker_id, liked_id, created_at)
- `matches` - Mutual matches (user1_id, user2_id, created_at)
- `darkstar_applications` - Dark Star verification applications
- `poolparty_applications` - Pool Party applications
- `booty_submissions` - Booty Vote photo submissions
- `booty_votes` - Votes on submissions
- `theater_chat` - Persistent theater chat messages
- `suggestions` - User suggestions

---

## COMPONENT STRUCTURE

```
/app/frontend/src/
├── components/
│   ├── BottomToolbar.jsx
│   ├── HamburgerMenu.jsx
│   ├── DarkStarFoundersCounter.jsx
│   ├── MatchShareModal.jsx
│   └── SocialAuthButtons.jsx
├── context/
│   └── AuthContext.jsx
└── App.js (main - contains all pages)
```

---

## KNOWN ISSUES & TECHNICAL DEBT

### P0 - Critical
- ~~**PWA Blank Page**: Service worker v5 deployed with network-first strategy~~ ✅ FIXED (March 2026)
- ~~**Social Login Buttons**: Google button not visible on mobile~~ ✅ FIXED (March 2026)
- **File uploads**: Refactored but needs user verification on mobile devices

### P1 - Important
- **Monolithic frontend**: App.js is 4000+ lines - partial refactor started (components extracted)
- **Base64 storage**: Images stored as Base64 in MongoDB (should migrate to cloud storage)
- **Facebook/Apple OAuth**: Buttons present, backend returns 501 (needs App credentials)

### P2 - Future
- **Dynamic reputation score**: Currently displayed but not calculated
- **Real-time features**: WebSocket for live updates instead of polling

---

## COMPLETED MARCH 2026 SESSION

1. ✅ **PWA Blank Page Fix** - Service worker v5 with network-first strategy, aggressive cache clearing
2. ✅ **Google Login Button Fix** - Added inline style `display: flex` for reliable mobile rendering
3. ✅ **Google Login Backend Endpoint** - `/api/auth/google/login` redirects to auth.emergentagent.com
4. ✅ **Clear Cache Button** - Added to hamburger menu for user-facing cache reset
5. ✅ **Index.html SW Registration Update** - Better service worker lifecycle management

---

## COMPLETED PREVIOUS SESSION

1. ✅ Google Social Login (fully working)
2. ✅ Facebook/Apple Social Login buttons (backend pending credentials)
3. ✅ Terms & Conditions page with liability waivers
4. ✅ Real matching system (likes, mutual likes → matches)
5. ✅ Matches page (/matches)
6. ✅ Like/Unlike buttons on Radar page
7. ✅ VIEW MY MATCHES button
8. ✅ 10 additional cityscape backgrounds (dusk/sunset scenes)
9. ✅ Component extraction (started refactoring)
10. ✅ Complete registration reminder emails

---

## UPCOMING TASKS

### P1 - Next
1. User verification of PWA fixes (Clear Cache & Reinstall)
2. User verification of file uploads on mobile
3. Continue App.js refactoring into pages/components
4. Configure Facebook App for full OAuth (requires FB Developer Account)
5. Configure Apple Developer for Apple Sign In

### P2 - Backlog
1. Migrate to cloud file storage (S3/R2)
2. Implement WebSocket for real-time updates
3. Dynamic reputation score calculation

---

## ENVIRONMENT VARIABLES

### Backend (.env)
- `MONGO_URL` - MongoDB connection string
- `DB_NAME` - Database name
- `RESEND_API_KEY` - Resend email API key
- `SENDER_EMAIL` - Email sender address
- `FACEBOOK_APP_ID` - (Optional) Facebook App ID
- `FACEBOOK_APP_SECRET` - (Optional) Facebook App Secret
- `APPLE_CLIENT_ID` - (Optional) Apple Client ID
- `APPLE_TEAM_ID` - (Optional) Apple Team ID
- `APPLE_KEY_ID` - (Optional) Apple Key ID

### Frontend (.env)
- `REACT_APP_BACKEND_URL` - API base URL
- `WDS_SOCKET_PORT` - WebSocket port for dev

---

## ADMIN ACCESS
- URL: /admin
- Password: assappadmin2024

---

## TEST REPORTS
- `/app/test_reports/iteration_2.json` - Initial feature tests
- `/app/test_reports/iteration_3.json` - Matching system tests (100% pass)

---

## CONTACT
- Legal: legal@assapp.world
- Dark Star applications: darkstarverified@assapp.world
