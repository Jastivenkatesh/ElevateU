import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '@clerk/clerk-react';

export default function RoleRedirect() {
  const navigate = useNavigate();
  const { isSignedIn, user } = useUser();
  useEffect(() => {
    const demo = typeof window !== 'undefined' && localStorage.getItem('demo_logged_in') === 'true';
    const role = typeof window !== 'undefined' ? localStorage.getItem('demo_role') : null;
    const adminEmail = import.meta.env.VITE_DEV_ADMIN_EMAIL as string | undefined;
    const email = user?.primaryEmailAddress?.emailAddress?.toLowerCase();
    const isAdmin = (user?.publicMetadata?.role as string) === 'admin' || (!!adminEmail && email === adminEmail?.toLowerCase());

    if (isSignedIn) {
      if (isAdmin) navigate('/admin', { replace: true });
      else navigate('/dashboard', { replace: true });
      return;
    }

    if (demo) {
      if (role === 'admin') navigate('/admin', { replace: true });
      else navigate('/dashboard', { replace: true });
      return;
    }

    navigate('/login', { replace: true });
  }, [isSignedIn, user, navigate]);
  return null;
}