import type React from 'react';
import { useUser } from '@clerk/clerk-react';
import { Navigate, useLocation } from 'react-router-dom';

type Props = { children: React.ReactNode };

export default function Protected({ children }: Props) {
  const { isSignedIn } = useUser();
  const location = useLocation();
  const demo = typeof window !== 'undefined' && localStorage.getItem('demo_logged_in') === 'true';
  if (!isSignedIn && !demo) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <>{children}</>;
}