# Authentication System Guide

This document explains the complete authentication system for the Fit It Partner frontend.

## 🏗️ Architecture Overview

### Components
- **AuthProvider**: Global authentication state management
- **AuthContext**: React context for authentication data
- **ProtectedRoute**: Route protection wrapper
- **useAuth**: Custom hooks for easy authentication access

### API Integration
- **auth.js**: Authentication API calls (login, register, logout, profile)
- **axios.js**: HTTP client with interceptors for token management

## 🔐 Authentication Flow

### 1. User Registration
```
User fills form → Submit to /api/v1/partners/register → 
Success: Auto-login or redirect to login → Dashboard
```

### 2. User Login
```
User enters credentials → Submit to /api/v1/partners/login → 
Success: Set auth state → Dashboard
```

### 3. Authentication Check
```
App loads → Check /api/v1/partners/me → 
Valid: Stay logged in → Invalid: Redirect to login
```

### 4. Logout
```
User clicks logout → Call /api/v1/partners/logout → 
Clear auth state → Redirect to login
```

## 📁 File Structure

```
src/
├── context/Auth/
│   ├── AuthProvider.jsx     # Main auth state management
│   └── authcontext.js       # React context
├── api/
│   ├── auth.js              # Auth API calls
│   └── axios.js             # HTTP client with interceptors
├── routes/
│   └── ProtectedRoutes.jsx  # Route protection
├── components/page/
│   ├── login/LoginPage.jsx  # Login form
│   └── register/RegisterPage.jsx  # Registration form
├── hooks/
│   └── useAuth.js           # Custom auth hooks
├── utils/
│   └── auth.js              # Token utilities
└── docs/
    └── AUTHENTICATION_GUIDE.md  # This file
```

## 🚀 Usage Examples

### Using Auth Context
```jsx
import { useContext } from 'react';
import AuthContext from '../context/Auth/authcontext';

const MyComponent = () => {
  const { isAuthenticated, user, loginContext, logoutContext } = useContext(AuthContext);
  
  if (isAuthenticated) {
    return <div>Welcome, {user.fullName}!</div>;
  }
  
  return <div>Please login</div>;
};
```

### Using Custom Hooks
```jsx
import { useAuth, useUser } from '../hooks/useAuth';

const MyComponent = () => {
  const { isAuthenticated, loginContext, logoutContext } = useAuth();
  const { user } = useUser();
  
  return (
    <div>
      {isAuthenticated ? (
        <button onClick={logoutContext}>Logout</button>
      ) : (
        <button onClick={() => loginContext(userData)}>Login</button>
      )}
    </div>
  );
};
```

### Protected Routes
```jsx
import ProtectedRoute from '../routes/ProtectedRoutes';

const AppRoutes = () => {
  return (
    <Route element={<ProtectedRoute />}>
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/products" element={<Products />} />
    </Route>
  );
};
```

## 🔧 API Endpoints

### Authentication Endpoints
- `POST /api/v1/partners/register` - User registration
- `POST /api/v1/partners/login` - User login
- `POST /api/v1/partners/logout` - User logout
- `GET /api/v1/partners/me` - Get current user profile

### Request/Response Formats

#### Registration
```javascript
// Request (FormData)
const formData = new FormData();
formData.append('fullName', 'John Doe');
formData.append('email', 'john@example.com');
formData.append('password', 'password123');
// ... other fields

// Response
{
  "success": true,
  "data": {
    "seller": {
      "_id": "user_id",
      "fullName": "John Doe",
      "email": "john@example.com",
      // ... other user data
    }
  },
  "message": "Registration successful"
}
```

#### Login
```javascript
// Request
{
  "email": "john@example.com",
  "password": "password123"
}

// Response
{
  "success": true,
  "data": {
    "seller": {
      "_id": "user_id",
      "fullName": "John Doe",
      "email": "john@example.com",
      // ... other user data
    }
  },
  "message": "Login successful"
}
```

## 🛡️ Security Features

### Token Management
- JWT tokens stored in localStorage
- Automatic token injection in API requests
- Token validation on app load
- Automatic logout on token expiration

### Error Handling
- Comprehensive error messages
- Automatic redirect on 401 errors
- Network error handling
- Server error notifications

### Route Protection
- Protected routes require authentication
- Automatic redirect to login for unauthenticated users
- Loading states during authentication checks

## 🔧 Configuration

### Environment Variables
```env
VITE_API_URL=http://localhost:5000  # Backend API URL
```

### Axios Configuration
- Automatic token injection
- Response interceptors for error handling
- Cookie support for authentication
- Content-Type headers

## 🐛 Troubleshooting

### Common Issues

#### 1. "User not authenticated" error
- Check if token is stored in localStorage
- Verify token is not expired
- Check network connectivity

#### 2. Login redirects to login page
- Check AuthProvider is wrapping the app
- Verify API endpoint is correct
- Check CORS configuration

#### 3. Registration not working
- Verify form data is correct
- Check API endpoint and method
- Verify backend is running

### Debug Steps
1. Check browser console for errors
2. Verify localStorage contains tokens
3. Check network requests in browser dev tools
4. Verify backend API is accessible

## 🔄 Future Enhancements

### Planned Features
- Token refresh mechanism
- Role-based access control
- Multi-factor authentication
- Social login integration
- Session management improvements

### Performance Optimizations
- Lazy loading of auth components
- Optimized token validation
- Reduced API calls
- Better error recovery

## 📞 Support

For authentication-related issues:
1. Check this guide first
2. Review browser console errors
3. Verify backend API status
4. Contact development team

---

**Last Updated**: April 2026
**Version**: 1.0.0
