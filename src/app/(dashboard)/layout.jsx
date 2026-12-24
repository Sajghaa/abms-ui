import { Suspense } from "react"
import { AppSidebar } from "@/components/layout/app-sidebar"

function SidebarSkeleton() {
  return (
    <aside className="hidden h-dvh w-64 shrink-0 border-r bg-sidebar lg:block" />
  )
}

export default function DashboardLayout({ children }) {
  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background">
      <Suspense fallback={<SidebarSkeleton />}>
        <AppSidebar />
      </Suspense>
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {children}
      </div>
    </div>
  )
}