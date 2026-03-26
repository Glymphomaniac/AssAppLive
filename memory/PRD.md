# ASS APP LIVE - Product Requirements Document

## Last Updated: December 2026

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
- **Founding Members**: First 357 signups get special founding member status

---

## IMPLEMENTED FEATURES (December 2026)

### Authentication & User Management
- [x] Email/password signup and login with unique username validation
- [x] **Google Social Login** via Emergent OAuth ✅ 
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
- [x] **Share Matches** - Social sharing for matches

### Core Features
- [x] **Ass Radar**: Map view with nearby users, LIKE and CHAT buttons
- [x] **Booty Vote**: Leaderboard, photo submission, upvote/downvote
- [x] **Theater**: Live chat, video queue
- [x] **Pool Party**: Water splash intro, voting system
- [x] **Dark Star Verified**: Application with photo upload

### Admin Dashboard (/admin) ✅ COMPLETE
- [x] Analytics overview (user counts, pending applications)
- [x] **User Management**: View, Block/Unblock, Delete, Promote to tier
- [x] **Dark Star Applications**: Approve/Deny with photo preview
- [x] **Voting Management**: View submissions, promote winners, remove entries
- [x] **Suggestions Viewer**: View and delete user suggestions
- [x] Incomplete profiles viewer
- [x] Bulk completion reminder emails

### Founding Members System ✅ NEW
- [x] First 357 signups automatically become Founding Members
- [x] `is_founding_member` and `founding_member_number` tracked per user
- [x] Dynamic counter fetched from `/api/founding-members/count`
- [x] Auto-assignment on both email and Google OAuth signup

### Legal & Compliance
- [x] **Terms & Conditions page** (/terms)
- [x] **Privacy Policy page** (/privacy)
- [x] Terms checkbox required on signup

### PWA & Mobile - APP STORE READY ✅
- [x] Enhanced manifest.json with all icon sizes
- [x] Maskable icons for Android adaptive icons
- [x] Service Worker v5 with network-first strategy
- [x] Installable on mobile home screens
- [x] **Mobile-first centered layout**
- [x] Safe area padding for notches
- [x] Touch optimizations

### UI/UX
- [x] **25 rotating HD cityscape backgrounds** with CSS crossfade
- [x] Auto-hiding bottom toolbar
- [x] Dark/sexy aesthetic
- [x] **Founding Members scarcity counter** (dynamic)
- [x] Social sharing modal for matches
- [x] **Everything centered for mobile**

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
- `POST /api/users` - Create user (auto Founding Member if < 357)
- `POST /api/auth/login` - Email/password login
- `POST /api/auth/google/session` - Exchange OAuth session_id for user
- `GET /api/auth/me` - Get current user from session

### Founding Members
- `GET /api/founding-members/count` - Get remaining spots (total: 357)

### Admin Endpoints
- `GET /api/admin/users` - All users
- `POST /api/admin/users/{id}/block` - Block user
- `POST /api/admin/users/{id}/unblock` - Unblock user
- `DELETE /api/admin/users/{id}` - Delete user
- `GET /api/admin/darkstar-applications` - Dark Star apps
- `POST /api/admin/darkstar-applications/{id}/approve` - Approve
- `POST /api/admin/darkstar-applications/{id}/deny` - Deny
- `GET /api/booty-vote-submissions` - Vote submissions
- `DELETE /api/booty-vote-submissions/{id}` - Remove submission
- `GET /api/suggestions` - All suggestions
- `DELETE /api/suggestions/{id}` - Delete suggestion

---

## DATABASE COLLECTIONS

- `users` - User accounts with `is_founding_member`, `founding_member_number`
- `user_sessions` - OAuth sessions
- `likes`, `matches` - Matching system
- `darkstar_applications` - Dark Star applications
- `booty_submissions` - Booty Vote submissions
- `suggestions` - User suggestions

---

## KNOWN ISSUES & TECHNICAL DEBT

### P1 - Important
- **Monolithic frontend**: App.js is 4500+ lines - needs refactoring
- **Base64 storage**: Images stored as Base64 in MongoDB (should migrate to cloud storage)
- **Facebook/Apple OAuth**: Buttons present, backend returns 501 (needs App credentials)

### P2 - Future
- **Dynamic reputation score**: Currently displayed but calculation not implemented
- **Real-time features**: WebSocket for live updates instead of polling

---

## ADMIN ACCESS
- URL: /admin
- Password: 123

---

## TEST CREDENTIALS
- Admin: marlon@assapp.world / 123

---

## CONTACT
- Legal: legal@assapp.world
- Dark Star applications: darkstarverified@assapp.world
