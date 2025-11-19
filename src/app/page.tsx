'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

/**
 * This is the root page of the application.
 * Its only responsibility is to redirect users to the main login page.
 * The actual authentication check and further redirection will be handled 
 * by the user application layout.
 */
export default function RootRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/login');
  }, [router]);

  // Render a loading state while the redirection logic is running.
  return (
    <div className="flex min-h-screen items-center justify-center">
      <p>লোড হচ্ছে...</p>
    </div>
  );
}
