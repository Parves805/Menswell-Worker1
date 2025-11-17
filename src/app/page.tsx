'use client';

import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

const ADMIN_EMAIL = 'mafuz@gmail.com';

/**
 * This is the root page and the SINGLE SOURCE OF TRUTH for initial redirection.
 * It checks the user's authentication state and redirects them to the appropriate
 * part of the application. It renders no UI itself, only a loading indicator.
 */
export default function RootRedirectPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    // Wait until the authentication state is fully determined.
    if (isUserLoading) {
      return; // Do nothing while loading.
    }

    if (user) {
      // User is logged in, decide where to send them.
      if (user.email === ADMIN_EMAIL) {
        router.replace('/admin/dashboard');
      } else {
        router.replace('/dashboard');
      }
    } else {
      // No user is logged in, send to the public login page.
      router.replace('/login');
    }
  }, [user, isUserLoading, router]);

  // This page just shows a loading indicator while the routing logic runs.
  return (
    <div className="flex min-h-screen items-center justify-center">
      <p>লোড হচ্ছে...</p>
    </div>
  );
}
