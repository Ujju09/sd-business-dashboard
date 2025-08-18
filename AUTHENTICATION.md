# Authentication System Implementation

This document describes the complete authentication system implemented for the Business Dashboard application.

## Overview

The authentication system provides secure, token-based authentication using Django REST Framework's rest_auth backend with the following features:

- Token-based authentication with Django backend
- Secure token storage (localStorage + cookies)
- Protected route middleware
- Authentication context for state management
- Server Actions for form handling
- TypeScript support throughout
- Responsive UI with dark mode support

## Architecture

### Backend Integration
- **Base URL**: `https://sylvia-production.up.railway.app/api/v1/`
- **Login Endpoint**: `auth/login/`
- **Logout Endpoint**: `auth/logout/`
- **User Profile**: `auth/user/`
- **Authentication Method**: Token-based (`Token <token>` header)

### File Structure

```
src/
├── types/auth.ts                 # TypeScript interfaces for authentication
├── lib/
│   ├── api.ts                   # API client for backend communication
│   ├── storage.ts               # Token storage utilities
│   └── cookies.ts               # Server-side cookie management
├── contexts/AuthContext.tsx      # React context for auth state
├── middleware.ts                # Route protection middleware
├── app/
│   ├── layout.tsx               # Root layout with AuthProvider
│   ├── page.tsx                 # Landing page with auth redirect
│   ├── login/
│   │   ├── page.tsx             # Login form component
│   │   └── actions.ts           # Server actions for login
│   └── dashboard/
│       ├── layout.tsx           # Protected dashboard layout
│       └── page.tsx             # Dashboard content
```

## Key Components

### 1. Authentication Types (`/src/types/auth.ts`)
- `User`: User profile interface
- `LoginCredentials`: Login form data
- `AuthResponse`: Backend response format
- `AuthState`: Application auth state
- `AuthContextType`: Context interface
- `ApiError`: Error handling interface

### 2. API Client (`/src/lib/api.ts`)
- `authAPI.login()`: Authenticate user credentials
- `authAPI.logout()`: Server-side logout
- `authAPI.getCurrentUser()`: Fetch user profile
- `authAPI.verifyToken()`: Validate token
- Comprehensive error handling with Django-specific error parsing

### 3. Storage Management (`/src/lib/storage.ts`)
- Dual storage: localStorage for persistence + cookies for middleware
- SSR-safe with `typeof window` checks
- Automatic cookie management for route protection
- Secure cookie settings (HttpOnly, Secure, SameSite)

### 4. Authentication Context (`/src/contexts/AuthContext.tsx`)
- Global authentication state management
- Auto-initialization from stored tokens
- Token validation on app start
- Reactive authentication state
- Error handling and auto-logout on token expiry

### 5. Route Protection (`/src/middleware.ts`)
- Server-side route protection using Next.js middleware
- Cookie-based token validation
- Automatic redirects:
  - Unauthenticated users → `/login`
  - Authenticated users on `/login` → `/dashboard`
- Support for callback URLs after login

### 6. Server Actions (`/src/app/login/actions.ts`)
- `loginAction`: Server-side form processing
- `logoutAction`: Server-side logout with redirect
- Proper cookie management
- Form validation and error handling

## Usage

### Authentication Flow

1. **Initial Load**: Context checks for stored tokens and validates them
2. **Login**: User submits credentials → API call → token storage → redirect
3. **Protected Routes**: Middleware validates token → allow/redirect
4. **Logout**: Clear storage → API logout → redirect to login

### Authentication State

```tsx
const { user, token, isLoading, isAuthenticated, login, logout, refreshUser } = useAuth();
```

### Protected Components

```tsx
'use client';
import { useAuth } from '@/contexts/AuthContext';

export default function ProtectedComponent() {
  const { isAuthenticated, isLoading, user } = useAuth();
  
  if (isLoading) return <LoadingSpinner />;
  if (!isAuthenticated) return <Redirect to="/login" />;
  
  return <div>Welcome, {user?.email}</div>;
}
```

### API Calls

```tsx
import { authAPI } from '@/lib/api';

// Login
try {
  const response = await authAPI.login({ username, password });
  // Handle success
} catch (error) {
  // Handle error
}

// Get current user
const user = await authAPI.getCurrentUser(token);
```

## Security Features

### Token Management
- Secure token storage with httpOnly cookies
- Automatic token validation
- Token expiry handling
- Cross-tab synchronization via localStorage

### Route Protection
- Server-side middleware protection
- Client-side component guards
- Automatic redirects
- Callback URL preservation

### Error Handling
- Django REST Framework error parsing
- User-friendly error messages
- Automatic cleanup on auth failure
- Network error resilience

## Development

### Environment Setup
- No additional environment variables required
- Backend URL is configured in `/src/lib/api.ts`
- Runs on Next.js 15.4.6 with App Router


### Testing
- Visit `/` → redirects to `/dashboard` if authenticated
- Visit `/login` → shows login form if not authenticated
- Visit `/dashboard` → requires authentication
- Protected routes automatically redirect to login

## Implementation Notes

### Next.js 15.4.6 Features Used
- **App Router**: All routing uses the new app directory
- **Server Components**: Static layouts and pages
- **Client Components**: Interactive auth components
- **Server Actions**: Form handling with proper validation
- **Middleware**: Route protection at the edge
- **TypeScript**: Full type safety throughout

### Security Considerations
- Tokens stored in localStorage for client access
- Cookies used for server-side middleware validation
- Secure cookie settings in production
- Automatic token validation and cleanup
- No sensitive data in client-side storage
- CSRF protection via SameSite cookies

### Performance Optimizations
- Lazy loading of auth state
- Minimal re-renders via React context
- Efficient token validation
- Server-side redirects via middleware
- Static generation where possible

This authentication system provides a robust, secure, and user-friendly foundation for the Business Dashboard application with full Next.js 15.4.6 integration.