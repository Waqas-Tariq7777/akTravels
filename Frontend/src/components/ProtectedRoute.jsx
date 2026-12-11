import React from 'react';
import { useAuthStore } from '../store/useAuthStore';
import NotFound from '../pages/NotFound';
import PlaneLoader from './PlaneLoader';

/**
 * Reusable role-based ProtectedRoute component.
 * 
 * Rules:
 * - Admin routes (`role="admin"`): Only authenticated admins can access.
 *   Regular users and guests receive the custom 404 Not Found page.
 * - User routes (`role="user"`): Only authenticated regular users can access.
 *   Guests receive the custom 404 page.
 *   Authenticated admins cannot access unless explicitly allowed via `allowAdmin={true}`.
 * - While auth is loading/restoring, a smooth plane loader prevents content flashing.
 */
export default function ProtectedRoute({ 
  children, 
  role = 'user', 
  allowAdmin = false 
}) {
  const { user, isAdmin, loading } = useAuthStore();

  // 1. Prevent unauthorized content from briefly rendering ONLY while initial auth is restoring without user
  if (loading && !user) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-950 text-white p-6">
        <PlaneLoader size="lg" text="Verifying flight credentials..." light={true} />
      </div>
    );
  }

  // 2. Admin Route Protection
  if (role === 'admin') {
    // Only authenticated admins allowed; guests & regular users see custom 404
    if (!user || !isAdmin) {
      return <NotFound />;
    }
    return children;
  }

  // 3. User Route Protection
  if (role === 'user') {
    // Guests must not access protected user routes -> show custom 404
    if (!user) {
      return <NotFound />;
    }

    // Authenticated admins must not access user-only routes unless explicitly permitted
    if (isAdmin && !allowAdmin) {
      return <NotFound />;
    }

    return children;
  }

  return children;
}
