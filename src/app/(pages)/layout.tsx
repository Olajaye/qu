"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import { logout } from "@/store/userSlice";
import {
  useGetNotificationsQuery,
  useLazyGetMessagesCountQuery,
} from "@/api/user";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import {
  Clapperboard,
  Play,
  UserCircle,
  LogOut,
  Bell,
  MessageCircle,
  LayoutDashboard,
  Settings as SettingsIcon,
  HelpCircle,
} from "lucide-react";
import NotificationCenter from "@/components/NotificationCenter";
import useIsMobile from "@/components/hooks/useIsMobile";
import MobileNavBar from "@/components/MobileNavBar";
import UploadQuipModal from "@/components/UploadQuipModal";
import UserAvatar from "@/components/common/UserAvatar";
import Navbar from "@/components/Layout/Navbar";

// 🔹 Define user type (match your Redux slice)
interface User {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  profile_picture_url?: string | null;
}

// 🔹 Notifications API return type
interface Notification {
  id: string;
  message: string;
  read: boolean;
  createdAt: string;
}
interface NotificationsResponse {
  notifications: Notification[];
  total: number;
}

// 🔹 Allowed page names
type PageName =
  | "Marketplace"
  | "Quips"
  | "Messages"
  | "Profile"
  | "Dashboard"
  | "Settings"
  | "HelpCenter"
  | "ChatScreen";

// 🔹 Props
interface LayoutProps {
  children: React.ReactNode;
  currentPageName: PageName;
}

const createPageUrl = (pageName: PageName): string => {
  const routes: Record<PageName, string> = {
    Marketplace: "/marketplace",
    Quips: "/quips",
    Messages: "/messages",
    Profile: "/public-profile",
    Dashboard: "/dashboard",
    Settings: "/settings",
    HelpCenter: "/help",
    ChatScreen: "/chat",
  };
  return routes[pageName];
};

export default function Layout({ children }: LayoutProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [bellBouncing, setBellBouncing] = useState(false);

  // 🔐 Redux auth state
  const { user, token } = useAppSelector((state) => state.user);

  // 🔔 Notifications from API
  const { data } = useGetNotificationsQuery(
    { read: false, page: 1, limit: 10 },
    { skip: !token }
  ) as { data?: NotificationsResponse };

  const unreadNotifications = data?.notifications?.length ?? 0;
  const [showUploadModal, setShowUploadModal] = useState(false);

  const isMobile = useIsMobile();

  // 🔄 Animate bell when notifications update
  useEffect(() => {
    if (unreadNotifications > 0) {
      setBellBouncing(true);
      const timeout = setTimeout(() => setBellBouncing(false), 1000);
      return () => clearTimeout(timeout);
    }
  }, [unreadNotifications]);

  const handleCreateQuip = () => {
    if (user) setShowUploadModal(true);
    else router.push("/auth/login");
  };

  const BellIconWithBadge = (
    <Button
      id="notification-bell"
      variant="ghost"
      size="icon"
      className="relative hover:bg-gray-800 w-14 h-14"
    >
      <Bell
        className={`w-9 h-9 text-purple-500 hover:text-purple-400 ${
          bellBouncing ? "animate-bounce" : ""
        }`}
      />
      {unreadNotifications > 0 && (
        <Badge className="absolute -top-1 -right-1 w-5 h-5 p-0 bg-red-500 text-white text-xs flex items-center justify-center rounded-full">
          {unreadNotifications > 9 ? "9+" : unreadNotifications}
        </Badge>
      )}
    </Button>
  );

  // 📱 Mobile layout
  // if (isMobile) {
  //   return (
  //     <div className=" bg-gray-900 text-gray-100 font-sans">
  //       <main className="pb-20">{children}</main>

  //       {/* Always render navbar */}
  //       <div className="mobile-tabbar">
  //         <MobileNavBar onPlusClick={handleCreateQuip} />
  //       </div>

  //       <UploadQuipModal
  //         isOpen={showUploadModal}
  //         onClose={() => setShowUploadModal(false)}
  //         onUploadComplete={() => {
  //           setShowUploadModal(false);
  //           if (pathname === createPageUrl("Quips")) window.location.reload();
  //         }}
  //       />
  //     </div>
  //   );
  // }

  // 📱 Mobile layout
  if (isMobile) {
    return (
      <div className=" bg-gray-900 text-gray-100 font-sans">
        <main className="pb-20">{children}</main>

        {user && (
          <div className="mobile-tabbar">
            <MobileNavBar onPlusClick={handleCreateQuip} />
          </div>
        )}

        <UploadQuipModal
          isOpen={showUploadModal}
          onClose={() => setShowUploadModal(false)}
          onUploadComplete={() => {
            setShowUploadModal(false);
            if (pathname === createPageUrl("Quips")) window.location.reload();
          }}
        />

        {/* <NotificationCenter
          trigger={BellIconWithBadge}
          onUpdateCount={() => {}}
          data={data}
        /> */}
      </div>
    );
  }

  // 🖥 Desktop layout
  return (
    <div className=" bg-gray-900 text-gray-100 font-sans">
      <Navbar />
      <main className={`pt-20 md:pt-28 pb-16 md:pb-8`}>{children}</main>

      <UploadQuipModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onUploadComplete={() => {
          setShowUploadModal(false);
          if (pathname === createPageUrl("Quips")) window.location.reload();
        }}
      />
    </div>
  );
}
