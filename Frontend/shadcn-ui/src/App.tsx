import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { ClerkProvider } from '@clerk/clerk-react';
import Protected from './routes/Protected';
import RoleRedirect from './auth/RoleRedirect';
import { SignInRoute, SignUpRoute } from './auth/ClerkRoutes';
import Landing from './pages/Landing';
import Login from './pages/Login';
import UserDashboard from './pages/UserDashboard';
import AITutor from './pages/AITutor';
import AdminDashboard from './pages/AdminDashboard';
import StudentDetails from './pages/StudentDetails';
import NotFound from './pages/NotFound';

const queryClient = new QueryClient();

const AppLayout = () => {
  const navigate = useNavigate();
  const publishableKey = (import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || import.meta.env.CLERK_PUBLISHABLE_KEY) as string;
  if (!publishableKey) throw new Error('Missing Clerk publishable key');
  return (
    <ClerkProvider
      publishableKey={publishableKey}
      routerPush={(to) => navigate(to)}
      routerReplace={(to) => navigate(to, { replace: true })}
      clerkJSUrl="https://cdn.jsdelivr.net/npm/@clerk/clerk-js@latest/dist/clerk.browser.js"
      signInFallbackRedirectUrl="/auth/redirect"
      signUpFallbackRedirectUrl="/auth/redirect"
      allowedRedirectOrigins={["http://localhost:5173"]}
      afterSignOutUrl="/login"
    >
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/sign-in/*" element={<SignInRoute />} />
        <Route path="/sign-up/*" element={<SignUpRoute />} />
        <Route path="/auth/redirect" element={<RoleRedirect />} />
        <Route
          path="/dashboard"
          element={
            <Protected>
              <UserDashboard />
            </Protected>
          }
        />
        <Route path="/ai-tutor" element={<AITutor />} />
        <Route
          path="/admin"
          element={
            <Protected>
              <AdminDashboard />
            </Protected>
          }
        />
        <Route
          path="/student-details"
          element={
            <Protected>
              <StudentDetails />
            </Protected>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </ClerkProvider>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;