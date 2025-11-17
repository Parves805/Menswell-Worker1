'use client';

import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

/**
 * This is the root page for the entire application.
 * Its only job is to redirect the user to the correct location
 * based on their authentication status. It renders no UI itself.
 */
export default function RootRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    // This page's sole responsibility is to redirect to the user dashboard.
    // The security and routing logic is handled by the AppLayout.
    router.replace('/dashboard');
  }, [router]);

  // This page just shows a loading indicator while the routing logic runs.
  // This prevents content from flashing while the redirect is happening.
  return (
    <div className="flex min-h-screen items-center justify-center">
      <p>লোড হচ্ছে...</p>
    </div>
  );
}
