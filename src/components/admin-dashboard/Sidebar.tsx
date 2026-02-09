"use client";
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { logout } from "@/store/userSlice";
import { useRouter } from "next/navigation";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import Image from "next/image";
import {
  LayoutDashboard,
  Users,
  ShoppingBag,
  DollarSign,
  MessageSquare,
  Settings,
  BarChart3,
  Shield,
  FileText,
  Bell,
  LogOut,
  ActivitySquare,
} from "lucide-react";

const sidebarItems = [
  {
    title: "Dashboard",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Create Subadmin",
    href: "/admin/sub-admin",
    icon: Users, // You can pick another icon like UserPlus if you want
  },
  {
    title: "Users",
    href: "/admin/users",
    icon: Users,
  },
  {
    title: "Orders",
    href: "/admin/orders",
    icon: ShoppingBag,
  },
  {
    title: "Gigs",
    href: "/admin/gigs",
    // icon: ShoppingBag,
    icon: ActivitySquare
  },
  {
    title: "Services",
    href: "/admin/services",
    icon: FileText,
  },
  {
    title: "Analytics",
    href: "/admin/analytics",
    icon: BarChart3,
  },
  {
    title: "Payments",
    href: "/admin/payments",
    icon: DollarSign,
  },
  {
    title: "Support",
    href: "/admin/support",
    icon: MessageSquare,
  },
  {
    title: "Moderation",
    href: "/admin/moderation",
    icon: Shield,
  },
  {
    title: "Notifications",
    href: "/admin/notifications",
    icon: Bell,
  },
  {
    title: "Settings",
    href: "/admin/settings",
    icon: Settings,
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const router = useRouter();
  const user = useAppSelector((state) => state.user.user);

  const handleSignOut = async () => {
    try {
      dispatch(logout());
      router.replace("/gig");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  return (
    <div className="pb-12 w-64 bg-white border-r border-gray-200">
      <div className="space-y-4 py-4">
        <div className="flex justify-center items-center">
          <Link href="/" className="flex items-center space-x-2">
            <Image
              src="/Logos/FINALS/Quewd-dark.png"
              alt="Quewd"
              width={48}
              height={48}
              className="h-20 w-auto"
            />
          </Link>
        </div>
        <div className="px-3 py-2">
          <div className="space-y-1">
            {sidebarItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center w-full px-3 py-2 text-sm rounded-md transition-colors ${
                    isActive
                      ? "bg-blue-50 text-blue-700 border-r-2 border-blue-700"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                >
                  <item.icon className="mr-3 h-4 w-4" />
                  {item.title}
                </Link>
              );
            })}
          </div>
          <button
            className="flex items-center text-red-500 gap-2 px-3 py-2 hover:bg-gray-100 rounded-md w-full text-left"
            onClick={handleSignOut}
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </div>
  );
}
