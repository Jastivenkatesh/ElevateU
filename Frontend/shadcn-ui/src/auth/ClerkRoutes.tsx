import { SignIn, SignUp } from '@clerk/clerk-react';

export function SignInRoute() {
  return <SignIn routing="path" path="/sign-in" afterSignInUrl="/auth/redirect" />;
}

export function SignUpRoute() {
  return <SignUp routing="path" path="/sign-up" afterSignUpUrl="/auth/redirect" />;
}