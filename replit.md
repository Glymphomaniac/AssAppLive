# ASSAPP

## Overview

ASSAPP is an adult-oriented social networking and dating application with a tiered membership system (Guest, VIP, DarkStar). The app features location-based matching ("Radar"), swipe-based interactions ("Drift"), and a voting/rating system ("Booty Vote"). Built as a full-stack TypeScript application with a React frontend, Express backend, and PostgreSQL database.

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

### Payment Integration
- Stripe integration for subscription tiers (VIP, DarkStar)
- Uses Replit's managed Stripe connector
- Webhook handling for subscription events
- Customer portal for subscription management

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

### Payments
- **Stripe**: Subscription billing and payment processing
- Uses Replit's managed Stripe connector for credentials
- Webhook endpoint at `/api/stripe/webhook`

### Third-Party Services
- **Google Fonts**: Inter, Montserrat, Orbitron font families
- **Radix UI**: Headless UI primitives for accessible components

### Key NPM Packages
- `@tanstack/react-query`: Data fetching and caching
- `drizzle-orm` / `drizzle-zod`: Database ORM with Zod validation
- `framer-motion`: Animation library
- `stripe` / `stripe-replit-sync`: Payment processing
- `wouter`: Client-side routing