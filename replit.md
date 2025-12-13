# Overview

This is a full-stack web application template built with React on the frontend and Express on the backend. The project uses a modern TypeScript-first approach with Vite for development and bundling, and is designed to run on Replit with PostgreSQL database support via Drizzle ORM.

The application appears to be in an early/template state, ready for feature development. An attached asset suggests future plans for a social/dating app with features like user matching, live feeds, and moderation systems using Firebase integration.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS with CSS variables for theming
- **Component Library**: shadcn/ui (new-york style) built on Radix UI primitives
- **Build Tool**: Vite with hot module replacement

The frontend lives in `client/src/` with path aliases:
- `@/*` → `client/src/*`
- `@shared/*` → `shared/*`

## Backend Architecture
- **Framework**: Express.js with TypeScript
- **HTTP Server**: Node.js http module (supports WebSocket upgrades)
- **Development**: tsx for TypeScript execution
- **Production Build**: esbuild bundles server code to `dist/index.cjs`

Key server files:
- `server/index.ts` - Express app setup and middleware
- `server/routes.ts` - API route registration (prefix with `/api`)
- `server/storage.ts` - Data access layer with in-memory storage (swappable to PostgreSQL)
- `server/vite.ts` - Vite dev server integration for development
- `server/static.ts` - Static file serving for production

## Data Storage
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts`
- **Migrations**: Output to `./migrations` directory
- **Current Schema**: Basic users table with id, username, password
- **Default Storage**: In-memory storage (`MemStorage` class) that can be replaced with database implementation

The storage interface (`IStorage`) provides an abstraction layer for data operations, making it easy to swap between in-memory and PostgreSQL implementations.

## Authentication
- Basic user schema exists with username/password fields
- Session support available via `connect-pg-simple` and `express-session` (dependencies present)
- Passport.js available for authentication strategies

## Build Process
- Development: `npm run dev` starts Express server with Vite middleware
- Client build: Vite outputs to `dist/public`
- Server build: esbuild bundles to `dist/index.cjs` with select dependencies inlined for faster cold starts
- Database sync: `npm run db:push` uses Drizzle Kit

# External Dependencies

## Database
- **PostgreSQL**: Required for production (configured via `DATABASE_URL` environment variable)
- **Drizzle Kit**: Database schema management and migrations

## UI Libraries
- **Radix UI**: Full suite of accessible UI primitives (dialog, dropdown, tabs, etc.)
- **Lucide React**: Icon library
- **Embla Carousel**: Carousel component
- **React Day Picker**: Calendar/date picker
- **cmdk**: Command palette component
- **Vaul**: Drawer component
- **Recharts**: Charting library

## Form & Validation
- **React Hook Form**: Form state management
- **Zod**: Schema validation
- **drizzle-zod**: Generates Zod schemas from Drizzle tables

## Replit-Specific
- `@replit/vite-plugin-runtime-error-modal`: Error overlay for development
- `@replit/vite-plugin-cartographer`: Development tooling
- `@replit/vite-plugin-dev-banner`: Development banner
- Custom `vite-plugin-meta-images`: OpenGraph image handling for Replit deployments

## Potential Future Integrations (from attached assets)
- Firebase/Firestore for real-time data
- OpenAI and Google Generative AI (dependencies present)
- Stripe for payments
- Nodemailer for email
- Multer for file uploads