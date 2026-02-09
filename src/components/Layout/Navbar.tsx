import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import { logout } from "@/store/userSlice";
import Image from "next/image";
import {
  useGetNotificationsQuery,
  useLazyGetMessagesCountQuery,
  useLazyGetNotificationsQuery,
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
    Profile: "/profile",
    Dashboard: "/dashboard",
    Settings: "/settings",
    HelpCenter: "/help",
    ChatScreen: "/chat",
  };
  return routes[pageName];
};

const Navbar = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [updateNot, setUpdateNote] = useState("");
  const { user, token, message } = useAppSelector((state) => state.user);

  const [getNotifications, { data, isLoading, error }] =
    useLazyGetNotificationsQuery();

  useEffect(() => {
    if (!user) return;
    getNotifications({
      read: false,
      page: 1,
      limit: 10,
    });
  }, []);

  const unreadNotifications =
    data?.notifications.filter((note: any) => note.read === false)?.length ?? 0;

  const [bellBouncing, setBellBouncing] = useState(false);
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [showUploadModal, setShowUploadModal] = useState(false);

  // 🔄 Animate bell when notifications update
  useEffect(() => {
    if (unreadNotifications > 0) {
      setBellBouncing(true);
      const timeout = setTimeout(() => setBellBouncing(false), 1000);
      return () => clearTimeout(timeout);
    }
  }, [unreadNotifications]);

  // 🔄 Hide/show header on scroll
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const currentScrollY = window.scrollY;
          if (window.innerWidth < 768) {
            if (currentScrollY < 10) setIsHeaderVisible(true);
            else if (currentScrollY > lastScrollY && currentScrollY > 100)
              setIsHeaderVisible(false);
            else if (currentScrollY < lastScrollY) setIsHeaderVisible(true);
          } else {
            setIsHeaderVisible(true);
          }
          setLastScrollY(currentScrollY);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  const handleLogout = () => {
    router.replace("/marketplace");
    dispatch(logout());
  };

  const handleCreateQuip = () => {
    if (user) setShowUploadModal(true);
    else router.push("/auth/login");
  };

  const BellIconWithBadge = (
    <Button
      id="notification-bell"
      variant="ghost"
      size="icon"
      className="relative hover:bg-gray-800 w-14 h-14 rounded-lg"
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

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 bg-gray-900/80 backdrop-blur-lg border-b border-gray-700 transition-transform duration-300 ${
        isHeaderVisible ? "translate-y-0" : "-translate-y-full"
      }`}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 md:h-28">
          {/* <div className="flex items-center space-x-8">
            <Link
              href={createPageUrl("Marketplace")}
              className="flex items-center"
            >
              <img
                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/bfb01c828_QuewdAlt2Dark-3.png"
                alt="Quewd"
                className="h-10 md:h-14 w-auto"
              />
            </Link>
          </div> */}
          <div className="flex items-center space-x-8">
            <Link
              href={createPageUrl("Marketplace")}
              className="flex items-center"
            >
              <Image
                src="/Logos/quewdlogo.png"
                alt="Quewd"
                width={140}
                height={56}
                className="h-10 md:h-14 w-auto"
              />
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-2 md:space-x-5">
            {user ? (
              <>
                <Link href={createPageUrl("Marketplace")}>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="hover:bg-gray-800 w-14 h-14"
                  >
                    <Clapperboard className="w-9 h-9 text-purple-500 hover:text-purple-400" />
                  </Button>
                </Link>

                <Link href={createPageUrl("Quips")}>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="hover:bg-gray-800 w-14 h-14"
                  >
                    <Play className="w-9 h-9 text-purple-500 hover:text-purple-400" />
                  </Button>
                </Link>

                {/* 🔔 Notification Bell */}
                <NotificationCenter
                  trigger={BellIconWithBadge}
                  onUpdateCount={() => {}}
                  data={data}
                />

                {/* 💬 Messages Icon */}
                <Link href={createPageUrl("Messages")}>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="relative hover:bg-gray-800 w-14 h-14"
                  >
                    <MessageCircle className="w-9 h-9 text-purple-500 hover:text-purple-400" />
                    {message > 0 && (
                      <Badge className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                        {message}
                      </Badge>
                    )}
                  </Button>
                </Link>

                {/* 👤 User Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="relative group">
                      <UserAvatar
                        user={{
                          full_name: `${user.firstName} ${user.lastName}`,
                          profile_picture_url:
                            user.profile_picture_url ?? undefined,
                        }}
                        className="w-12 h-12 border-2 border-purple-500 group-hover:border-indigo-400 transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/30"
                      />
                    </button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent
                    className="bg-gray-800/95 backdrop-blur-lg border border-gray-700 text-gray-100 w-64 shadow-2xl rounded-2xl p-2"
                    align="end"
                  >
                    {/* User Info */}
                    <div className="px-4 py-3 border-b border-gray-700/50 mb-2">
                      <div className="flex items-center space-x-3">
                        <UserAvatar
                          user={{
                            full_name: `${user.firstName} ${user.lastName}`,
                          }}
                          className="w-10 h-10"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-white truncate">
                            {user.firstName} {user.lastName}
                          </p>
                          <p className="text-xs text-gray-400 truncate">
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Navigation Links */}
                    <div className="space-y-1">
                      <DropdownMenuItem asChild>
                        <Link
                          href={createPageUrl("Profile")}
                          className="flex items-center px-4 py-3 text-sm text-gray-300 hover:text-white hover:bg-indigo-600/20 rounded-xl transition-all duration-200 cursor-pointer group"
                        >
                          <div className="w-8 h-8 bg-gray-700 group-hover:bg-indigo-600 rounded-xl flex items-center justify-center mr-3">
                            <UserCircle className="w-4 h-4" />
                          </div>
                          <span className="font-medium">Profile</span>
                        </Link>
                      </DropdownMenuItem>

                      <DropdownMenuItem asChild>
                        <Link
                          href={createPageUrl("Dashboard")}
                          className="flex items-center px-4 py-3 text-sm text-gray-300 hover:text-white hover:bg-indigo-600/20 rounded-xl transition-all duration-200 cursor-pointer group"
                        >
                          <div className="w-8 h-8 bg-gray-700 group-hover:bg-indigo-600 rounded-xl flex items-center justify-center mr-3">
                            <LayoutDashboard className="w-4 h-4" />
                          </div>
                          <span className="font-medium">Dashboard</span>
                        </Link>
                      </DropdownMenuItem>

                      <DropdownMenuItem asChild>
                        <Link
                          href={createPageUrl("Settings")}
                          className="flex items-center px-4 py-3 text-sm text-gray-300 hover:text-white hover:bg-indigo-600/20 rounded-xl transition-all duration-200 cursor-pointer group"
                        >
                          <div className="w-8 h-8 bg-gray-700 group-hover:bg-indigo-600 rounded-xl flex items-center justify-center mr-3">
                            <SettingsIcon className="w-4 h-4" />
                          </div>
                          <span className="font-medium">Settings</span>
                        </Link>
                      </DropdownMenuItem>
                    </div>

                    <div className="border-t border-gray-700/50 my-2"></div>

                    {/* Help + Logout */}
                    <div className="space-y-1">
                      <DropdownMenuItem asChild>
                        <Link
                          href={createPageUrl("HelpCenter")}
                          className="flex items-center px-4 py-3 text-sm text-gray-300 hover:text-white hover:bg-indigo-600/20 rounded-xl transition-all duration-200 cursor-pointer group"
                        >
                          <div className="w-8 h-8 bg-gray-700 group-hover:bg-indigo-600 rounded-xl flex items-center justify-center mr-3">
                            <HelpCircle className="w-4 h-4" />
                          </div>
                          <span className="font-medium">Help center</span>
                        </Link>
                      </DropdownMenuItem>

                      <DropdownMenuItem
                        className="flex items-center px-4 py-3 text-sm text-gray-300 hover:text-white hover:bg-red-600/20 rounded-xl transition-all duration-200 cursor-pointer group"
                        onClick={handleLogout}
                      >
                        <div className="w-8 h-8 bg-gray-700 group-hover:bg-red-600 rounded-xl flex items-center justify-center mr-3">
                          <LogOut className="w-4 h-4" />
                        </div>
                        <span className="font-medium">Log out</span>
                      </DropdownMenuItem>
                    </div>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <div className="flex items-center space-x-4">
                <Link href="/auth/login">
                  <Button
                    size="lg"
                    className="bg-purple-600 hover:bg-purple-700 text-white rounded-[8px]"
                  >
                    Login
                  </Button>
                </Link>

                <Link href="/auth/signup">
                  <Button
                    size="lg"
                    className="bg-purple-600 hover:bg-purple-700 rounded-[8px]  text-white "
                  >
                    Sign up
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
