"use client"

import { AppLayout } from "@/components/layout/app-layout"
import { UserManagement } from "@/components/pages/user-management"

export default function UsersPage() {
  return (
    <AppLayout>
      <UserManagement />
    </AppLayout>
  )
}
