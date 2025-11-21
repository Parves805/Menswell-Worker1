'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useUser } from '@/firebase';

const ADMIN_EMAIL = 'mafuz@gmail.com';

/**
 * This is the root gatekeeper for the application.
 * Its only job is to check the user's auth state and role,
 * and redirect them to the correct entry point.
 * This prevents any layout-level redirection conflicts.
 */
export default function RootRedirectPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    // Wait until Firebase has determined the user's auth state.
    if (isUserLoading) {
      return; 
    }

    if (user) {
      // User is logged in. Check if they are an admin.
      if (user.email === ADMIN_EMAIL) {
        router.replace('/admin/dashboard');
      } else {
        // It's a regular user.
        router.replace('/dashboard');
      }
    } else {
      // No user is logged in, send them to the main user login page.
      router.replace('/login');
    }
  }, [user, isUserLoading, router]);

  // Render a simple loading state while the redirection logic is running.
  return (
    <div className="flex min-h-screen items-center justify-center">
      <p>লোড হচ্ছে...</p>
    </div>
  );
}
