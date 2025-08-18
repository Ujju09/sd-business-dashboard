# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- `npm run dev` - Start development server with Turbopack (http://localhost:3000)
- `npm run build` - Build production application
- `npm run start` - Start production server
- `npm run lint` - Run ESLint checks

## Project Architecture

This is a Next.js 15.4.6 application using the App Router architecture with TypeScript and Tailwind CSS v4.

### Key Structure
- **App Router**: Uses `src/app/` directory structure with `layout.tsx` and `page.tsx`
- **TypeScript**: Strict mode enabled with path aliases (`@/*` maps to `./src/*`)
- **Styling**: Tailwind CSS v4 with PostCSS, includes dark mode support via CSS custom properties
- **Fonts**: Uses Geist Sans and Geist Mono via `next/font/google`

### Configuration Files
- `next.config.ts` - Next.js configuration (minimal default setup)
- `tsconfig.json` - TypeScript config with strict mode and Next.js plugin
- `eslint.config.mjs` - ESLint with Next.js core-web-vitals and TypeScript rules
- `postcss.config.mjs` - PostCSS with Tailwind CSS plugin
- `globals.css` - Contains CSS custom properties for theming and Tailwind imports

### Styling System
The project uses a CSS custom properties-based theming system with:
- Light/dark mode support via `prefers-color-scheme`
- Custom properties: `--background`, `--foreground`, `--font-geist-sans`, `--font-geist-mono`
- Tailwind CSS v4 with inline theme configuration

## Authentication System

This project includes a complete authentication system with token-based authentication:

### Backend Integration
- **API Base URL**: `https://sylvia-production.up.railway.app/api/v1/`
- **Login Endpoint**: `auth/login/` (POST) - Accepts `{username, password}`, returns `{token}`
- **User Profile Endpoint**: `auth/profile/` (GET) - Requires `Authorization: Token <token>` header
- **Logout**: Handled locally (no server endpoint needed)

### Key Components
- `src/contexts/AuthContext.tsx` - Global authentication state management
- `src/lib/api.ts` - API client for backend communication
- `src/lib/storage.ts` - Secure token storage (localStorage + cookies)
- `src/middleware.ts` - Route protection for `/dashboard` routes
- `src/types/auth.ts` - TypeScript interfaces for authentication

### Protected Routes
- `/dashboard/*` - All dashboard routes require authentication
- Unauthenticated users are redirected to `/login`
- Authenticated users on `/login` are redirected to `/dashboard`

### Authentication Flow
1. User submits credentials on login page
2. Token received from `/auth/login/` endpoint
3. User profile fetched from `/auth/profile/` endpoint
4. Token and user data stored locally
5. User can access protected dashboard routes
6. Logout clears local storage and redirects to login

This is a business dashboard application for Shyam Distributors with complete authentication integration.