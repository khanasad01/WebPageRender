# Overview

TechGini is an AI-powered misinformation detection web application that analyzes text content and URLs to identify potential misinformation, scams, and fake news. The application uses Google's Gemini AI to provide real-time analysis with detailed explanations in both English and Hindi, specifically focused on the Indian context.

The system is built as a full-stack web application with a React frontend and Express.js backend, designed to provide instant analysis results with confidence scores and detailed reasoning for each assessment.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ESM modules
- **API Design**: RESTful endpoints with JSON responses
- **Validation**: Zod schemas for request/response validation
- **Error Handling**: Centralized error middleware with proper HTTP status codes

## Data Storage Solutions
- **Primary Storage**: In-memory storage using Map data structure (MemStorage class)
- **Database Ready**: Drizzle ORM configured for PostgreSQL with Neon Database support
- **Session Management**: Express sessions with PostgreSQL store support (connect-pg-simple)

## AI Integration
- **AI Provider**: Google Gemini 2.5 Flash model via @google/genai SDK
- **Content Analysis**: Structured JSON responses with confidence scoring
- **URL Processing**: Automatic content extraction from URLs for analysis
- **Multilingual Support**: Analysis results provided in both English and Hindi

## Authentication and Authorization
- **Current State**: No authentication implemented (open access)
- **Session Infrastructure**: Ready for implementation with express-session and PostgreSQL store

# External Dependencies

## Core AI Services
- **Google Gemini AI**: Primary AI service for content analysis using @google/genai SDK
- **Model**: Gemini 2.5 Flash with structured JSON output for consistent response formatting

## Database and Storage
- **Neon Database**: PostgreSQL-compatible serverless database (@neondatabase/serverless)
- **Drizzle ORM**: Type-safe database operations with PostgreSQL dialect
- **Database Migrations**: Automated schema management via drizzle-kit

## Development and Build Tools
- **Vite**: Frontend build tool with React plugin and development server
- **TypeScript**: Type checking and compilation across frontend and backend
- **Tailwind CSS**: Utility-first CSS framework with PostCSS processing
- **ESBuild**: Backend bundling for production builds

## UI and Component Libraries
- **Radix UI**: Unstyled, accessible component primitives for complex UI elements
- **Shadcn/ui**: Pre-built component library based on Radix UI with Tailwind styling
- **Lucide React**: Icon library for consistent iconography

## Deployment and Runtime
- **Replit Integration**: Built-in support for Replit development environment
- **Environment Variables**: Configuration via process.env for API keys and database URLs
- **Production Ready**: Optimized builds with proper static file serving