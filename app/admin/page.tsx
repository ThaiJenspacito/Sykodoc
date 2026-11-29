'use client';

import React from 'react';
import { SessionGuard } from '@/components/providers/auth-provider';
import { AdminBoard } from '@/components/admin/admin-board';

export default function AdminPage() {
  return (
    <SessionGuard>
      <AdminBoard />
    </SessionGuard>
  );
}
