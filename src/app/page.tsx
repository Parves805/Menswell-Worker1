'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

/**
 * This is the root gatekeeper for the application.
 * Its only job is to redirect to the main dashboard.
 */
export default function RootRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/dashboard');
  }, [router]);

  // Render a simple loading state while the redirection logic is running.
  return (
    <div className="flex min-h-screen items-center justify-center">
      <p>লোড হচ্ছে...</p>
    </div>
  );
}
