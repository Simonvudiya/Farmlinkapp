# FarmLink - Agricultural Marketplace Platform

## Overview

FarmLink is a mobile-first agricultural marketplace that connects local farmers with buyers in their communities. The platform enables small-scale farmers to sell fresh produce and livestock directly to consumers while providing educational resources and verified quality assurance. Built as a full-stack TypeScript application, it features role-based access control, real-time messaging, GPS-based location services, and a comprehensive admin dashboard for platform management.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for fast development and optimized builds
- **UI System**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS for consistent, accessible design
- **Routing**: Wouter for lightweight client-side routing with role-based page protection
- **State Management**: TanStack React Query for server state management and caching
- **Mobile Design**: Mobile-first responsive design optimized for smartphones with bottom navigation

### Backend Architecture
- **Runtime**: Node.js with Express.js server framework
- **API Design**: RESTful API endpoints with structured error handling and request logging
- **Development**: Hot module replacement with Vite integration for seamless full-stack development
- **Production**: esbuild bundling for optimized server deployment

### Authentication & Authorization
- **Provider**: Replit Auth with OpenID Connect integration
- **Session Management**: Express sessions with PostgreSQL storage using connect-pg-simple
- **Role System**: Four-tier role hierarchy (guest, buyer, seller, admin) with granular permissions
- **Security**: HTTP-only cookies, CSRF protection, and secure session configuration

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema**: Comprehensive schema covering users, products, messages, educational content, and transactions
- **Migrations**: Drizzle Kit for database schema management and version control
- **Connection**: Neon serverless PostgreSQL with connection pooling

### Core Features
- **Product Management**: Category-based product listings with GPS location, image uploads, and inventory tracking
- **Messaging System**: Direct messaging between buyers and sellers with conversation management
- **Location Services**: GPS integration for distance-based product sorting and location verification
- **Educational Content**: Admin-managed agricultural resources and farming guides
- **Verification System**: Product and seller verification badges for quality assurance

### UI/UX Design
- **Design System**: Agricultural theme with green primary colors and earth tones
- **Typography**: Multiple font families including DM Sans, Geist Mono, and Fira Code
- **Icons**: Font Awesome icons for consistent visual language
- **Accessibility**: Radix UI primitives ensure WCAG compliance and keyboard navigation

## External Dependencies

### Database & Infrastructure
- **Neon Database**: Serverless PostgreSQL hosting with automatic scaling
- **WebSocket Support**: Real-time capabilities for messaging features

### Authentication
- **Replit Auth**: OAuth provider with OpenID Connect for secure user authentication
- **Session Storage**: PostgreSQL-backed session management for scalability

### Development Tools
- **Replit Environment**: Cloud development environment with integrated tooling
- **Vite Plugins**: Runtime error overlay and cartographer for enhanced development experience

### UI Libraries
- **Radix UI**: Comprehensive set of accessible React components
- **Tailwind CSS**: Utility-first CSS framework for rapid styling
- **Lucide React**: Icon library for modern iconography
- **Class Variance Authority**: Type-safe variant management for component styling

### Form & Data Handling
- **React Hook Form**: Performant form library with validation
- **Zod**: TypeScript-first schema validation
- **Drizzle Zod**: Integration between Drizzle ORM and Zod for end-to-end type safety

### Location & Mapping
- **Browser Geolocation API**: Native GPS access for location services
- **Distance Calculations**: Haversine formula implementation for proximity-based features