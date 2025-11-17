'use client';

import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

const ADMIN_EMAIL = 'mafuz@gmail.com';

/**
 * This is the root page for the entire application.
 * Its only job is to redirect the user to the correct location
 * based on their authentication status. It renders no UI itself.
 */
export default function RootRedirectPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    // Wait until the authentication state is fully determined.
    if (isUserLoading) {
      return;
    }

    if (user) {
      // If a user is logged in, check if they are an admin.
      if (user.email === ADMIN_EMAIL) {
        // Admin users are sent to the admin dashboard.
        router.replace('/admin/dashboard');
      } else {
        // Regular users are sent to the user dashboard.
        router.replace('/dashboard');
      }
    } else {
      // If no user is logged in, send them to the main login page.
      router.replace('/login');
    }
  }, [user, isUserLoading, router]);

  // This page just shows a loading indicator while the routing logic runs.
  // This prevents content from flashing while the redirect is happening.
  return (
    <div className="flex min-h-screen items-center justify-center">
      <p>লোড হচ্ছে...</p>
    </div>
  );
}
