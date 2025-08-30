# UnderShep - Church Accountability Platform

## Overview

This is a full-stack web application designed for church accountability and spiritual discipline tracking. UnderShep provides a permissioned environment where church institutions can manage communities, subgroups, and individual member accountability through daily discipline tracking, questions/answers, and meeting management. The system supports a hierarchical role-based structure from SuperAdmins down to individual Members, with each role having specific permissions and capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for client-side routing
- **Forms**: React Hook Form with Zod validation
- **Authentication**: Context-based auth provider with protected routes

### Backend Architecture
- **Runtime**: Node.js with Express.js web framework
- **Database**: PostgreSQL with Drizzle ORM for database operations
- **Authentication**: Passport.js with local strategy using session-based auth
- **Session Storage**: PostgreSQL session store via connect-pg-simple
- **Security**: Password hashing using Node.js crypto scrypt function
- **API Design**: RESTful endpoints with structured error handling

### Database Design
The schema follows a hierarchical organizational structure:
- **Users**: Core user accounts with email/password authentication
- **Institutions**: Top-level church organizations
- **Communities**: Groups within institutions with privacy controls
- **Subgroups**: Smaller units within communities led by Commanders
- **Memberships**: Junction table linking users to communities with roles
- **Daily Logs**: Individual tracking records with discipline-specific entries
- **Questions**: Member-to-commander communication system with priority and status tracking
- **Meetings**: Scheduling system between members and commanders
- **Discipline Templates**: Configurable spiritual disciplines per community
- **Guidance Panels**: Administrative content for community guidelines

### Role-Based Access Control (RBAC)
- **SuperAdmin**: Global system administration and institution creation
- **InstitutionAdmin**: Church-level administration and community management
- **CommunityModerator**: Community-specific management and oversight
- **Commander**: Subgroup leadership with member tracking capabilities
- **Member**: Individual accountability tracking and interaction

### Data Flow Patterns
- **Client-Server Communication**: JSON REST API with credential-based sessions
- **Query Caching**: TanStack Query manages API response caching and invalidation
- **Form Validation**: Client-side Zod schemas that mirror server-side validation
- **Real-time Updates**: Mutation-based cache invalidation for immediate UI updates

## External Dependencies

### Database & ORM
- **Neon Database**: PostgreSQL hosting service via @neondatabase/serverless
- **Drizzle ORM**: Type-safe database operations with PostgreSQL dialect
- **Drizzle Kit**: Database migration and schema management

### Authentication & Security
- **Passport.js**: Authentication middleware with local strategy
- **Express Session**: Session management with PostgreSQL storage
- **BCrypt**: Password hashing (via bcrypt package)

### UI & Styling
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens
- **Radix UI**: Accessible UI primitive components
- **Lucide React**: Icon library for consistent iconography
- **Class Variance Authority**: Component variant management

### Development & Build Tools
- **Vite**: Frontend build tool with hot module replacement
- **TypeScript**: Type safety across the entire application
- **ESBuild**: Server-side bundling for production builds
- **Replit Integration**: Development environment optimizations and error overlays