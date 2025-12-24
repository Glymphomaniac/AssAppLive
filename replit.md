# ASSAPP

## Overview

ASSAPP is an adult-oriented social networking and dating application with a 5-tier membership system. The app features location-based matching ("Radar"), swipe-based interactions ("Drift"), and a voting/rating system ("BootyVote"). Built as a full-stack TypeScript application with a React frontend, Express backend, and PostgreSQL database.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack Query for server state, React hooks for local state
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style variant)
- **Animations**: Framer Motion for complex UI animations and transitions
- **Build Tool**: Vite with custom plugins for Replit integration
- **Audio**: Procedural audio generator with slow low bass on landing page

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Authentication**: Replit Auth via OpenID Connect with Passport.js
- **Session Management**: express-session with PostgreSQL-backed session storage (connect-pg-simple)
- **API Design**: RESTful endpoints under `/api/` prefix

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` contains all table definitions
- **Key Tables**:
  - `users`: Extended user profiles with location, tier, verification status
  - `sessions`: Authentication session storage
  - `matches`: User matching relationships
  - `messages`: Chat messages between matched users
  - `votes`: Rating/voting system data

### Authentication Flow
- Uses Replit's OpenID Connect provider for authentication
- Sessions stored in PostgreSQL with 7-day TTL
- Protected routes use `isAuthenticated` middleware
- New users go through onboarding to complete profile (age verification 21+, location)

### Project Structure
```
├── client/           # React frontend
│   ├── src/
│   │   ├── components/  # UI components
│   │   ├── pages/       # Route pages
│   │   ├── hooks/       # Custom React hooks
│   │   └── lib/         # Utilities
├── server/           # Express backend
│   ├── routes.ts     # API route definitions
│   ├── storage.ts    # Database operations
│   └── replitAuth.ts # Authentication setup
├── shared/           # Shared code
│   └── schema.ts     # Database schema
└── migrations/       # Drizzle migrations
```

## External Dependencies

### Database
- **PostgreSQL**: Primary database via `DATABASE_URL` environment variable
- **Drizzle ORM**: Type-safe database queries and schema management

### Authentication
- **Replit Auth**: OpenID Connect authentication
- **Passport.js**: Authentication middleware
- Required env vars: `ISSUER_URL`, `REPL_ID`, `SESSION_SECRET`

### Third-Party Services
- **Google Fonts**: Inter, Montserrat, Orbitron font families
- **Radix UI**: Headless UI primitives for accessible components

### Key NPM Packages
- `@tanstack/react-query`: Data fetching and caching
- `drizzle-orm` / `drizzle-zod`: Database ORM with Zod validation
- `framer-motion`: Animation library
- `wouter`: Client-side routing

## Features

### Core Features
- **Radar**: Location-based user discovery with adjustable radius
- **Drift**: Profile streaming/swiping feature
- **BootyVote**: Community voting system with fire/ice ratings
- **Theater**: Community chat rooms (VIP Lounge, Hot Takes, Late Night Chat)
- **Pride**: Reputation and achievements tracking

### Membership Tiers
- **Tier 1 - The Taint**: $10/month - VIP tier with real ID verification, basic messaging + photos
- **Tier 2 - Taint a Couple**: $20/month - Couples tier with unlimited DMs, profile linking, priority matching
- **Tier 3 - Pride**: $10/month (Free for 1 year for first 1000!) - LGBTQ+ tier with Pride Portal access
- **Tier 4 - Pride Couples**: $20/month - LGBTQ+ couples tier with all Pride + Couples benefits
- **Tier 5 - Just the Tip**: FREE (limited time) - DarkStarVerified™, invite only, requires application and human approval
