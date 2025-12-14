# ASSAPP

## Overview

ASSAPP is an adults-only (21+) social matching and dating application with a bold, cyberpunk aesthetic. The app features location-based matching ("Radar"), roulette-style profile streaming ("DarkStar Drift"), and a voting/ranking system ("BootyVote"). It implements a tiered membership model:
- **Tier 1**: Guest (Free) - Basic access
- **Tier 2**: Just The Taint ($10.99/mo or $109.99/yr) - VIP features
- **Tier 3**: Just The Tip ($15.99/mo or $159.99/yr) - Premium access
- **Tier 4**: DarkStarVerified ($19.99/mo or $199.99/yr) - Invite-only, requires full ID verification

The Pride community section uses the same tier system. Pool Party is a semi-annual event scheduled when appropriate member enrollment is reached.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **Animations**: Framer Motion for UI transitions and effects
- **Build Tool**: Vite with custom plugins for Replit integration

The frontend follows a page-based architecture with reusable UI components. Authentication state determines routing flow: unauthenticated users see landing/demo pages, authenticated users without complete profiles go through onboarding, and fully onboarded users access the main app features.

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Design**: RESTful JSON API with `/api` prefix
- **Authentication**: Replit OpenID Connect (OIDC) with Passport.js
- **Session Management**: Express sessions stored in PostgreSQL via connect-pg-simple

The server handles authentication, user profiles, matching logic, messaging, and voting. Routes are protected with `isAuthenticated` middleware for authenticated endpoints.

### Data Storage
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM with Zod validation schemas
- **Schema Location**: `shared/schema.ts` (shared between frontend and backend)

Core tables include:
- `sessions` - Session storage for authentication
- `users` - User profiles with tier system, location, and verification status
- `matches` - User matching relationships
- `messages` - Chat messages between matched users
- `votes` - Rating/voting system for profiles

### Authentication Flow
Replit Auth provides the OIDC authentication layer. Users authenticate via Replit, and the app creates/updates user records on first login. Session cookies maintain authentication state with 1-week TTL.

### Client-Server Communication
- Frontend uses TanStack Query with custom `apiRequest` utility for API calls
- Credentials are included in all requests for session-based auth
- 401 responses can either return null or throw based on query configuration

## External Dependencies

### Third-Party Services
- **Replit Auth**: OpenID Connect authentication via Replit's identity provider
- **PostgreSQL**: Primary database (provisioned via Replit)
- **Stripe**: Payment processing for subscription tiers (Stripe Identity for age verification)

### Pending Integrations
- **Email Service**: Not yet configured. To enable invite emails for DarkStarVerified users, set up Resend or SendGrid integration.

### Key Libraries
- **UI Components**: Radix UI primitives wrapped by shadcn/ui
- **Forms**: React Hook Form with Zod resolvers
- **Dates**: date-fns for date manipulation
- **Database**: Drizzle ORM with node-postgres driver

### Environment Requirements
- `DATABASE_URL` - PostgreSQL connection string (required)
- `SESSION_SECRET` - Secret for session encryption (required)
- `REPL_ID` - Replit environment identifier (auto-provided)
- `ISSUER_URL` - OIDC issuer URL (defaults to Replit)