# ASS APP LIVE - Product Requirements Document

## Last Updated: December 2026

---

## ORIGINAL PROBLEM STATEMENT

ASS App Live is a PREMIUM adult lifestyle dating app for sophisticated adults 21+ that competes with Fetlife, Tinder, and Ashley Madison. The user demands:
- POLISHED, professional quality
- ATTRACTIVE, sexy design  
- ADDICTIVE user experience
- THE BEST fonts, colors, scenery, text boxes
- Unparalleled quality and attractions

---

## DESIGN SYSTEM - "JEWEL & LUXURY" THEME

### Color Palette
- **Obsidian Black**: #060608 (Primary background)
- **Gold**: #D4AF37 (Primary accent, CTAs)
- **Gold Light**: #F3D568 (Hover states)
- **Crimson**: #9D1B27 (Secondary accent)
- **Crimson Light**: #C42636 (Warnings)
- **Text Primary**: #FFFFFF
- **Text Secondary**: #A0A0A8
- **Text Muted**: #6B6B73

### Typography
- **Headings**: Playfair Display (serif) - elegant, premium
- **Body**: Outfit (sans-serif) - clean, modern

### UI Components
- Glass morphism cards with backdrop blur (24px)
- Subtle gold border accents
- Premium buttons with gradient backgrounds
- Refined inputs with gold focus states

---

## IMPLEMENTED FEATURES (December 2026)

### Authentication & User Management ✅
- [x] Email/password signup and login
- [x] **Google Social Login** via Emergent OAuth
- [x] Facebook Social Login button (OAuth pending)
- [x] Apple Sign In button (OAuth pending)
- [x] Founding Members system (first 357 signups)
- [x] Welcome emails via Resend

### Founding Members System ✅ NEW
- [x] First 357 signups auto-tagged as Founding Members
- [x] `is_founding_member` and `founding_member_number` tracked
- [x] Dynamic counter from `/api/founding-members/count`
- [x] Auto-assignment on both email and Google OAuth signup

### Core Features ✅
- [x] **Radar**: Map-based user discovery with LIKE/CHAT
- [x] **Booty Vote**: Photo leaderboard with voting
- [x] **Pool Party**: Exclusive events with suggestion box
- [x] **Slut Machine**: Slot game for reputation points
- [x] **Match Game**: Memory card game
- [x] **Theater**: Live video queue with chat
- [x] **Dark Star Verified**: Elite membership applications
- [x] **Matches**: View mutual likes

### Admin Dashboard ✅ COMPLETE
- [x] Overview analytics
- [x] User management (block/unblock/delete/promote)
- [x] Dark Star application approvals
- [x] Vote submission management
- [x] Suggestion viewer

### Premium UI/UX Overhaul ✅ NEW
- [x] Playfair Display + Outfit typography
- [x] Obsidian black (#060608) background
- [x] Gold (#D4AF37) accent system
- [x] Glass morphism cards
- [x] Premium bottom navigation with 9 items
- [x] Cinematic night cityscape backgrounds
- [x] Refined form inputs and buttons
- [x] "Where desire meets sophistication" tagline
- [x] "Adults 21+ only" notice

### PWA & Mobile ✅
- [x] Installable on mobile home screens
- [x] Service Worker v5 with cache clearing
- [x] Safe area padding for notches
- [x] Touch optimizations

---

## TECH STACK

- **Frontend**: React, Tailwind CSS, Framer Motion
- **Backend**: FastAPI (Python)
- **Database**: MongoDB
- **Email**: Resend API
- **Auth**: JWT + Emergent OAuth (Google)

---

## KEY API ENDPOINTS

### Founding Members
- `GET /api/founding-members/count` - Remaining spots (357 total)

### Admin
- `POST /api/admin/users/{id}/block` - Block user
- `POST /api/admin/users/{id}/unblock` - Unblock user
- `GET /api/booty-vote-submissions` - All vote submissions
- `DELETE /api/suggestions/{id}` - Delete suggestion

---

## ADMIN ACCESS
- URL: /admin
- Password: 123

## TEST CREDENTIALS
- Admin: marlon@assapp.world / 123

---

## PENDING/FUTURE TASKS

### P1 - Next
- [ ] Refactor App.js into components (4600+ lines)
- [ ] Facebook/Apple OAuth (waiting on credentials)
- [ ] File upload verification on mobile

### P2 - Backlog
- [ ] Migrate images to cloud storage (AWS S3)
- [ ] WebSocket for real-time updates
- [ ] Dynamic reputation score calculation
- [ ] Custom domain (assapp.world)

---

## CONTACT
- Legal: legal@assapp.world
- Dark Star: darkstarverified@assapp.world
