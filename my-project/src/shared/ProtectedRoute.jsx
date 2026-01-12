import React from 'react';
import { Navigate } from 'react-router-dom';

// Protected Route Component - Checks authentication
export function ProtectedRoute({ children, requiredRole = null }) {
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return children;
}

// Subscription Route Component - Checks subscription status
export function SubscriptionRoute({ children, requiredRole = null }) {
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  // Check subscription status
  if (user.status !== 'active') {
    return <Navigate to="/subscription-expired" replace />;
  }

  if (user.expire_at) {
    const expiryDate = new Date(user.expire_at);
    if (expiryDate < new Date()) {
      return <Navigate to="/subscription-expired" replace />;
    }
  }

  return children;
}

// Public Route Component - Prevents authenticated users from accessing login/signup
export function PublicRoute({ children }) {
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  if (user && user.id) {
    return <Navigate to={`/dashboard/${user.role}`} replace />;
  }

  return children;
}

export default ProtectedRoute;
