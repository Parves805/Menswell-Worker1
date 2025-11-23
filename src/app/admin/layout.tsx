
'use client';

import * as React from 'react';
import AdminPanelLayout from '@/components/admin/AdminPanelLayout';

export default function RootAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminPanelLayout>{children}</AdminPanelLayout>
  );
}
