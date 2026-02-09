import { Sidebar } from "@/components/admin-dashboard/Sidebar"
import { Header } from "@/components/admin-dashboard/Header"
import AdminProtectedRoute from "@/components/admin-dashboard/AdminProtectedRoutes"

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <AdminProtectedRoute>
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1">
        <Header />
        <main className="flex-1 p-8">{children}</main>
      </div>
    </div>
    </AdminProtectedRoute>
  )
}
