# FoodSense - Food Sensitivity Tracker

## Overview

FoodSense is a React-based mobile web application for tracking food intake and symptoms to help users identify food sensitivities. The application uses a full-stack TypeScript architecture with Express.js backend, React frontend, and PostgreSQL database with Drizzle ORM.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Full-Stack TypeScript Architecture
- **Frontend**: React with TypeScript, using Vite for build tooling
- **Backend**: Express.js server with TypeScript
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **UI Framework**: shadcn/ui components with Tailwind CSS for styling
- **State Management**: TanStack Query for server state management
- **Routing**: Wouter for client-side routing

### Monorepo Structure
The application follows a monorepo pattern with shared TypeScript types:
- `client/` - React frontend application
- `server/` - Express.js backend API
- `shared/` - Shared TypeScript schemas and types
- `migrations/` - Database migration files

## Key Components

### Frontend Architecture
- **Component Library**: shadcn/ui with Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **Build Tool**: Vite with TypeScript support
- **State Management**: TanStack Query for API calls and caching
- **Form Handling**: React Hook Form with Zod validation
- **Mobile-First Design**: Responsive design optimized for mobile devices

### Backend Architecture
- **API Framework**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM with PostgreSQL
- **Validation**: Zod schemas for request/response validation
- **Storage Layer**: Abstracted storage interface with in-memory implementation for development
- **Error Handling**: Centralized error handling middleware

### Database Schema
- **Users**: User profiles with authentication data
- **Food Entries**: Meal logging with photos, descriptions, and feelings
- **Symptoms**: Symptom tracking with severity ratings
- **User Settings**: Personal preferences and notification settings
- **Health Profiles**: User health context including known allergies, health history, and tracking goals (for personalized insights)

## Data Flow

### Food Entry Logging
1. User captures photo using camera component
2. User fills description and feeling selector
3. Data validated using Zod schemas
4. API stores entry with timestamp and user association
5. TanStack Query updates local cache and UI

### Symptom Tracking
1. User selects symptoms from predefined grid or custom input
2. Severity rating captured (1-5 scale)
3. Optional linking to related food entries
4. Real-time storage and cache invalidation

### Insights Generation
1. Weekly statistics calculated from food entries and symptoms
2. Pattern analysis between food intake and symptoms
3. Visual representation of trends and triggers

### Health Profile Onboarding
New users complete a 3-step health profile setup to capture:
1. **Known Allergies**: Common allergens (gluten, dairy, nuts, etc.) and custom sensitivities
2. **Health History**: Diagnosed conditions, unexplained childhood symptoms, patterns noticed
3. **Tracking Goals**: Why they're using the app (identifying triggers, advocating with doctors, etc.)

This solves the "cold start" problem by using what users already know about their bodies to provide personalized insights from day one. The health profile can be edited later in Settings.

## External Dependencies

### UI and Styling
- **@radix-ui**: Accessible UI primitives for complex components
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Type-safe component variants
- **lucide-react**: Icon library

### Data Management
- **@tanstack/react-query**: Server state management and caching
- **drizzle-orm**: Type-safe database ORM
- **@neondatabase/serverless**: PostgreSQL database connection
- **zod**: Schema validation library

### Development Tools
- **vite**: Fast build tool and dev server
- **typescript**: Type safety across the stack
- **wouter**: Lightweight client-side routing

## Deployment Strategy

### Development Environment
- Vite dev server for frontend with HMR
- tsx for running TypeScript server code
- In-memory storage for rapid development
- Replit-specific development tools integration

### Production Build
- Vite builds optimized frontend bundle
- esbuild compiles server code to single JavaScript file
- Database migrations applied via Drizzle Kit
- Static assets served from Express server

### Database Management
- Drizzle Kit for schema migrations
- PostgreSQL connection via environment variables
- Type-safe database operations with Drizzle ORM
- Shared schema definitions between client and server

### Key Architectural Decisions

1. **Monorepo with Shared Types**: Enables type safety across frontend/backend boundary while maintaining code reuse
2. **Mobile-First Design**: Optimized for mobile web usage with responsive breakpoints
3. **In-Memory Development Storage**: Allows rapid development without database setup
4. **Abstracted Storage Layer**: Enables easy switching between development and production storage
5. **Component-Based Architecture**: Reusable UI components with consistent design system
6. **Type-Safe API Layer**: Shared Zod schemas ensure consistent validation across stack