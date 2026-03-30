# ASS APP LIVE - Product Requirements Document

## Last Updated: March 30, 2026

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

## IMPLEMENTED FEATURES (March 2026)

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
- [x] **Booty Vote**: Photo leaderboard with voting ✨ ENHANCED
  - Clickable images for voting and chatting
  - Top 3 Booties with gold/silver/bronze styling
  - Full leaderboard with premium indicators
  - Vote animations (🔥 upvote, 👎 downvote)
- [x] **Pool Party**: Exclusive events with suggestion box
- [x] **Slut Machine**: Slot game for reputation points
- [x] **Match Game**: Memory card game
- [x] **Theater**: Live video queue with chat
- [x] **Dark Star Verified**: Elite membership applications
- [x] **Matches**: View mutual likes

### "Tax on that Ass" Paywall ✅ NEW (March 2026)
- [x] $2 one-time payment to view premium content
- [x] Premium modal with animated gold icon
- [x] Benefits list (premium booties, Dark Star chat, exclusive content)
- [x] CCBill payment integration (MOCKED until credentials provided)
- [x] "Pay $2 & Unlock 🔓" button with mock success flow
- [x] Premium lock overlay on premium booties
- [x] `tax_peek` tier added to membership tiers

### CCBill Payment Integration ✅ NEW (March 2026)
- [x] Backend `/api/payments/tiers` - Returns all membership tiers
- [x] Backend `/api/payments/checkout-url` - Generates CCBill checkout URL
- [x] Backend `/api/payments/ccbill-webhook` - Handles CCBill postback
- [x] Backend `/api/payments/status/{user_id}` - Check subscription status
- [x] Mock checkout when CCBill credentials not configured
- [x] Membership tiers: dark_star_monthly ($29.99), dark_star_yearly ($199.99), just_the_tip_monthly ($9.99), tax_peek ($2.00)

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
- **Payments**: CCBill (adult-friendly processor) - **NO STRIPE**

---

## KEY API ENDPOINTS

### Payments (CCBill)
- `GET /api/payments/tiers` - All membership tiers with pricing
- `GET /api/payments/checkout-url` - Generate CCBill checkout URL
- `POST /api/payments/ccbill-webhook` - Handle CCBill postback
- `GET /api/payments/status/{user_id}` - Check subscription status
- `GET /api/payments/user/{user_id}` - Payment history

### Booty Vote
- `GET /api/booty/submissions` - All booty submissions
- `POST /api/booty/submit` - Submit new booty photo
- `POST /api/booty/vote/{id}` - Vote on submission (up/down)
- `GET /api/booty/leaderboard` - Leaderboard data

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

### P0 - Awaiting User Input
- [ ] CCBill credentials (Account ID, Sub-Account ID, FlexForm ID, Salt) - Waiting for CCBill response

### P1 - Next
- [ ] Refactor App.js into components (5400+ lines - HIGH RISK of regressions)
- [ ] Facebook/Apple OAuth (waiting on developer credentials)
- [ ] File upload verification on mobile

### P2 - Backlog
- [ ] Migrate images to cloud storage (AWS S3)
- [ ] WebSocket for real-time updates
- [ ] Dynamic reputation score calculation
- [ ] Custom domain (assapp.world) - user must deploy to see changes

---

## CCBILL CONFIGURATION (REQUIRED)

Add these to `/app/backend/.env` when received:
```
CCBILL_ACCOUNT_NUMBER=your_account_number
CCBILL_SUBACCOUNT_NUMBER=your_subaccount
CCBILL_FLEX_FORM_ID=your_flexform_id
CCBILL_SALT=your_salt_key
```

---

## CONTACT
- Legal: legal@assapp.world
- Dark Star: darkstarverified@assapp.world

---

## IMPORTANT NOTES FOR FUTURE AGENTS

1. **NO STRIPE** - The user explicitly stated Stripe refused to work with them due to adult content. Only use CCBill for payments.

2. **App.js Monolith** - The file is 5400+ lines and fragile. Large `search_replace` operations risk truncating or breaking routes. Refactoring is P1 but should be done carefully.

3. **Preview vs Deployed** - Changes are in PREVIEW environment. User must click "Deploy" in Emergent to see changes on assapp.world.

4. **Admin Bypass** - Login with marlon@assapp.world / 123 for admin access.

5. **Luxury Aesthetic** - Maintain Playfair Display fonts, gold #D4AF37 accents, dark obsidian theme.
