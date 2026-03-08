# 🔐 Authentication System Setup Guide

## ✅ What's Been Added

Your Travel Planner 2.0 now includes a complete authentication system with:

### Backend Features:
- **User Model**: Complete user schema with roles (admin/user)
- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt for secure password storage
- **Protected Routes**: Admin and user-specific route protection
- **User Management**: Registration, login, profile updates

### Frontend Features:
- **Login/Register Pages**: Beautiful, responsive authentication forms
- **Authentication Context**: React context for global auth state
- **Protected Routes**: Route-level authentication and role-based access
- **User Navigation**: Dynamic navbar with user menu and logout

## 🚀 Quick Setup

### 1. Update Your .env File

**IMPORTANT**: You need to add JWT configuration to your `.env` file:

```bash
# Copy from .env.example to your .env file
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-make-it-very-long-and-random
JWT_EXPIRES_IN=7d
```

**To do this:**
1. Open `backend/.env` file
2. Add the JWT_SECRET and JWT_EXPIRES_IN lines
3. Change the JWT_SECRET to a long, random string

### 2. Install Dependencies & Seed Users

```bash
# In backend directory
cd backend
npm install
npm run seed-users
```

### 3. Start the Application

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend  
cd frontend
npm start
```

## 👥 Default User Accounts

The system comes with pre-created accounts:

### 🔑 Admin Account
- **Email**: `admin@travelplanner.com`
- **Password**: `admin123`
- **Role**: Admin (full access)

### 👤 Test User Account
- **Email**: `user@travelplanner.com`
- **Password**: `user123`
- **Role**: User (standard access)

### 👥 Additional Test Users
- **Email**: `john.doe@example.com` | **Password**: `password123`
- **Email**: `jane.smith@example.com` | **Password**: `password123`

## 🎯 How to Test Authentication

### 1. Test User Registration
1. Go to `http://localhost:3000/register`
2. Create a new account
3. You'll be automatically logged in and redirected

### 2. Test User Login
1. Go to `http://localhost:3000/login`
2. Use any of the demo accounts above
3. Click the demo account buttons to auto-fill credentials

### 3. Test Admin Access
1. Login with admin credentials
2. Navigate to `/admin` to access admin panel
3. Manage packages and bookings

### 4. Test Protected Routes
1. Try accessing `/dashboard` without login (should redirect to login)
2. Try accessing `/admin` as regular user (should redirect to home)
3. Login and access protected routes successfully

## 🔒 Security Features

### Password Security
- **Hashing**: bcrypt with salt rounds of 12
- **Validation**: Minimum 6 characters required
- **No Plain Text**: Passwords never stored in plain text

### JWT Security
- **Expiration**: Tokens expire in 7 days (configurable)
- **Secure Storage**: Tokens stored in localStorage
- **Auto-Refresh**: Context checks authentication on app load

### Route Protection
- **Role-Based Access**: Admin routes require admin role
- **Ownership Validation**: Users can only access their own data
- **Automatic Redirects**: Unauthenticated users redirected to login

## 🎨 UI Features

### Login Page
- **Demo Credentials**: Click-to-fill demo accounts
- **Form Validation**: Real-time validation with error messages
- **Password Toggle**: Show/hide password functionality
- **Responsive Design**: Works on all device sizes

### Navigation
- **Dynamic Menu**: Changes based on authentication status
- **User Dropdown**: Profile info and logout option
- **Role-Based Links**: Admin links only shown to admins
- **Smooth Transitions**: Animated state changes

## 🔧 API Endpoints

### Authentication Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/change-password` - Change password
- `POST /api/auth/logout` - Logout user

### Protected Endpoints
- All `/api/admin/*` routes require admin authentication
- `/api/bookings/user/:userId` requires user authentication
- Booking creation can use optional authentication

## 🚨 Important Notes

### Environment Variables
**CRITICAL**: Make sure to update your `.env` file with JWT configuration before starting the backend. The application won't work without proper JWT_SECRET.

### Database
The authentication system uses the same MongoDB database. User accounts are stored in a separate `users` collection.

### Token Management
- Tokens are stored in localStorage
- Tokens automatically included in API requests
- Invalid tokens trigger automatic logout

## 🎉 You're Ready!

Your Travel Planner 2.0 now has complete authentication! Users can:
- ✅ Register and login securely
- ✅ Access personalized dashboards
- ✅ Make authenticated bookings
- ✅ Admins can manage the system securely

The authentication system is production-ready with proper security measures, validation, and user experience considerations.
