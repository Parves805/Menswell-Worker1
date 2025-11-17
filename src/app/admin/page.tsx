'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

/**
 * This is the root page for the /admin route.
 * Its only job is to redirect to the admin dashboard.
 * The security logic is handled by the AdminLayout.
 */
export default function AdminRootPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/admin/dashboard');
  }, [router]);

  // This page just shows a loading indicator while the routing logic runs.
  return (
    <div className="flex min-h-screen items-center justify-center">
      <p>অ্যাডমিন প্যানেল লোড হচ্ছে...</p>
    </div>
  );
}
