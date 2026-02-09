import { Metadata } from "next";
import OverviewCards from "@/components/admin-dashboard/OverviewCards";
import RevenueChart from "@/components/admin-dashboard/RevenueCard";
import TopSellers from "@/components/admin-dashboard/TopSellers";
import RecentOrders from "@/components/admin-dashboard/RecentOrders";
import QuickActions from "@/components/admin-dashboard/QuickActions";

export const metadata: Metadata = {
  title: "Dashboard | Admin Panel",
  description: "Admin dashboard overview with revenue, orders, and analytics.",
};

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
      </div>
      <OverviewCards />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <div className="col-span-4">
          <RevenueChart />
        </div>
        <div className="col-span-3">
          <TopSellers />
        </div>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <div className="col-span-4">
          <RecentOrders />
        </div>
        <div className="col-span-3">
          <QuickActions />
        </div>
      </div>
    </div>
  );
}
