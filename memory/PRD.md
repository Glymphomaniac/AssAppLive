# ASS APP LIVE - Requirements Document

## Last Updated: December 2025

---

## ORIGINAL DETAILED REQUIREMENTS (From User)

### 1. DARK STAR VERIFIED (Elite Tier - Invite Only)
- Members submit a picture of what they think is their "dark star" on their body
- System reviews submission to see if they belong in the elite tier
- If DENIED: can reapply after 72 hours (no back-to-back submissions)
- Disclaimer: "Not everyone's gonna make it - this is an elite society"
- **PERKS**: Everything FREE, all access, complete access to everything, no restrictions
- Button should say: "DARK STAR VERIFIED - APPLY HERE"

### 2. ASS RADAR (Premium Feature)
- For **Just the Tip** or **Dark Star Verified** members:
  - Blips become ACTUAL PROFILE PICTURES (not just dots)
  - Ability to SMS text and chat directly via the radar
  - Click on profile to message
- 2 extra votes/entries into Pool Party
- Regular tiers only see blips

### 3. POOL PARTY (Semi-Annual Event)
- Twice a year events
- **Attendees**: Dark Star Verified + voted-in members from other tiers
- **Voting System by Tier**:
  - Just the Tip votes for their tier members
  - The Taint votes for their tier members  
  - Taint a Couple votes for their tier members
  - Winners get invited to experience Dark Star Verified perks (motivation to upgrade)
- **UI Requirements**:
  - Luxurious pool background
  - 3D water splash animation that drips down the screen
  - After water drips, content becomes readable
  - Transparent boxes so pool is visible behind
  - Voting box area
  - Ticker at top showing: Dark Star Verified members + voted-in members who made the cut

### 4. BOTTOM TOOLBAR/MENU
- Small, across the bottom
- Shows ALL menu items/features
- Auto-disappears (slides down when not in use)
- Reappears when mouse moves to bottom
- Must fit on phone screen (mobile responsive)
- Must be ABOVE the "Made with Emergent" badge

### 5. THEATER / VIDEO SECTIONS

#### Community Theater (Taint & Couples access)
- Live video submissions
- Queue system - ONE AT A TIME, take turns
- Can't spam videos

#### Private Video Chat (Just the Tip ONLY)
- 3 Chat Rooms:
  1. Threesomes, Foursomes, Moresomes
  2. Couples Chat
  3. Single Ready to Mingle
- Can submit pre-recorded videos privately
- No regulation on content in this area
- Chat room functionality where people communicate and post things

### 6. MEMBERSHIP TIERS
**Actual Tiers:**
- The Taint
- Taint a Couple
- Just the Tip
- Dark Star Verified (INVITE ONLY)

**NOT a tier:**
- Pride Portal (this is just the SECTION/HUB name)

**PRICING:**
- ALL TIERS FREE FOR 2 MONTHS (beta period)
- Do NOT show prices - user will determine pricing later

### 7. LANDING PAGE
- Rotating cityscape backgrounds (user likes this feature)
- Transparent buttons with rounded corners
- Buttons positioned lower so they don't block the picture
- "SIGN UP FREE" button - must work, goes to sign up page
- "PRIDE PORTAL" button - goes to Pride Portal
- "ALL TIERS FREE FOR 2 MONTHS" banner

### 8. SIGN UP
- Must have working sign up functionality
- Fields: Username, Email, Password, Tier selection
- Tier dropdown should show: The Taint, Taint a Couple, Just the Tip (all FREE)

---

## WHAT'S BEEN IMPLEMENTED

### Working (as of Dec 2025):
- Landing page with rotating backgrounds (8-second interval)
- Bottom toolbar (repositioned to `bottom-10` to clear Emergent badge)
- Sign Up page with form - redirects to profile after signup
- Login page with REAL authentication (MongoDB)
- Pride Portal with correct tiers and "ALL FREE FOR 2 MONTHS"
- Ass Radar with blips, scanning animation, premium profile pics + chat modal
- **SOCIAL SHARING** - Match modal with Share to Instagram, TikTok, and Share Link buttons
- Pool Party with water splash intro, ticker, voting box
- **Theater page** - Community Theater with queue system and **PERSISTENT LIVE CHAT** (stored in MongoDB, auto-refreshes every 5s)
- Private Video Chat with 3 rooms
- Dark Star Verified application page with photo upload (fixed with label/htmlFor)
- Booty Vote leaderboard with Top 3, carousel, submit button with photo upload
- **Profile Page** - Full profile system:
  - Profile picture upload ✅
  - Photo gallery (multiple photos) ✅
  - Video gallery (multiple videos) ✅
  - Reputation score (0-100)
  - Bio editing
  - Tier badge display
  - Logout button

### All Upload Functionality (FIXED):
- Profile picture upload ✅
- Profile photo gallery ✅
- Profile video gallery ✅
- Dark Star application photo ✅
- Booty Vote submission photo ✅

### Still Needs Work:
- Ass Radar: Profile pics for premium tiers (currently all blips)
- Pool Party: Water droplets sticking to screen effect
- Pool Party: Transparent boxes (partially done)
- Theater: Better queue system UX
- All boxes should be more transparent with rounded corners

---

## DESIGN NOTES
- Dark/sexy aesthetic
- Transparent elements throughout
- Rounded corners on all boxes/buttons
- Colors: Cyan (#00F0FF), Pink (#FF0055), Purple (#BD00FF), Gold (#D4AF37)
- Fonts: Playfair Display (headings), Space Mono (body)

---

## USER NOTES
- User is partner, collaborative relationship
- Cost-conscious - don't make unnecessary changes
- Only change what is specifically requested
- Read requirements carefully before implementing
- User has additional detailed list to review tomorrow
