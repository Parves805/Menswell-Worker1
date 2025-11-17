'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

/**
 * This is the root page of the application.
 * Its only responsibility is to redirect the user to the main login page.
 * All subsequent authentication and routing logic is handled by the login page
 * and the protected layout files.
 */
export default function RootRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/login');
  }, [router]);

  // Render a loading state while the redirection is happening.
  return (
    <div className="flex min-h-screen items-center justify-center">
      <p>লোড হচ্ছে...</p>
    </div>
  );
}
