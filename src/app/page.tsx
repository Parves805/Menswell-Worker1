'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useUser } from '@/firebase';

const ADMIN_EMAIL = 'mafuz@gmail.com';

/**
 * This is the root page of the application.
 * Its only responsibility is to check the user's auth state and redirect them
 * to the appropriate entry point: /login, /dashboard, or /admin/dashboard.
 */
export default function RootRedirectPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    // Wait until Firebase has determined the auth state.
    if (isUserLoading) {
      return; 
    }

    // Once auth state is known, perform the redirection.
    if (user) {
      if (user.email === ADMIN_EMAIL) {
        router.replace('/admin/dashboard');
      } else {
        router.replace('/dashboard');
      }
    } else {
      // If no user is logged in, send them to the main login page.
      router.replace('/login');
    }
  }, [user, isUserLoading, router]);

  // Render a loading state while the redirection logic is running.
  // This is shown to the user on the initial load.
  return (
    <div className="flex min-h-screen items-center justify-center">
      <p>লোড হচ্ছে...</p>
    </div>
  );
}
