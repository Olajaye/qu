"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ChevronRight,
  Bell,
  DollarSign,
  Package,
  Star,
  User as UserIcon,
  Settings,
  HelpCircle,
  LogOut,
  MessageCircle,
  BarChart2,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { Transactions } from "@/types/dashboard";
import {
  useLazyGetNotificationsQuery,
  useLazyGetUserErningQuery,
} from "@/api/user";
import { logout } from "@/store/userSlice";

// Types
export interface User {
  id: string;
  full_name: string;
  profile_picture_url: string;
  email: string;
}

export interface Order {
  id: string;
  seller_id: string;
  status: string;
  amount: number;
  commission: number;
  updated_date: string;
}
// NotificationCenter component with types
interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Notification {
  _id: string;
  title: string;
  content: string;
  read: boolean;
  createdAt: Date;
}
interface ProfileLinkProps {
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  badgeCount?: number;
}

// Dummy data
const dummyUser: User = {
  id: "user-123",
  full_name: "John Doe",
  profile_picture_url: "/placeholder-avatar.jpg",
  email: "john.doe@example.com",
};

const dummyOrders: Order[] = [
  {
    id: "order-1",
    seller_id: "user-123",
    status: "completed",
    amount: 120,
    commission: 12,
    updated_date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "order-2",
    seller_id: "user-123",
    status: "completed",
    amount: 85,
    commission: 8.5,
    updated_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "order-3",
    seller_id: "user-123",
    status: "completed",
    amount: 200,
    commission: 20,
    updated_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

const createPageUrl = (page: string) => {
  const routes: Record<string, string> = {
    EarningsDetails: "/dashboard/earnings",
    MyOffers: "/seller/offers",
    Profile: "/account/profile",
    Reviews: "/seller/reviews",
    MobileOrders: "/buyer/orders",
    BuyerAnalytics: "/buyer/analytics",
    Settings: "/settings",
    HelpCenter: "/help",
    Messages: "/messages",
  } as const;

  return routes[page] ?? "/";
};

// ProfileLink component

const ProfileLink = ({
  to,
  icon: Icon,
  label,
  badgeCount = 0,
}: ProfileLinkProps) => (
  <Link
    href={to}
    className="flex items-center justify-between p-4 bg-gray-800 rounded-lg active:bg-gray-700"
  >
    <div className="flex items-center space-x-4">
      <Icon className="w-5 h-5 text-gray-300" />
      <span className="font-medium text-white">{label}</span>
    </div>
    <div className="flex items-center space-x-2">
      {badgeCount > 0 && <Badge className="bg-purple-600">{badgeCount}</Badge>}
      <ChevronRight className="w-5 h-5 text-gray-500" />
    </div>
  </Link>
);

// NotificationCenter component (simplified for dummy data)
const NotificationCenter = ({ isOpen, onClose }: NotificationCenterProps) => {
  const { user } = useAppSelector((state) => state.user);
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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-end">
      <div className="bg-gray-900 w-4/5 h-full p-4 overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-white">Notifications</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            ✕
          </button>
        </div>
        <div className="space-y-4">
          {/* {data.map((i) => (
            <div key={i} className="p-3 bg-gray-800 rounded-lg">
              <p className="text-white">Notification {i}</p>
              <p className="text-gray-400 text-sm">
                This is a dummy notification
              </p>
            </div>
          ))} */}

          {isLoading ? (
            <div className="p-4 text-center text-gray-400">Loading...</div>
          ) : data && data.length === 0 ? (
            <div className="text-center py-16 px-4">
              <Bell className="w-16 h-16 text-gray-600 mx-auto mb-6" />
              <p className="text-lg font-semibold text-gray-300">
                You're all caught up
              </p>
              <p className="text-sm text-gray-400 mt-2">
                Check back later for new notifications.
              </p>
            </div>
          ) : (
            data &&
            data.notifications.map((notification: Notification) => (
              // <NotificationItem
              //   key={notification._id}
              //   notification={notification}
              //   onNotificationClick={() => console.log("clicked")}
              //   onToggleRead={() => console.log("clicked")}
              //   onDelete={() => console.log("clicked")}
              // />
              <div
                key={notification._id}
                className="p-3 bg-gray-800 rounded-lg"
              >
                <p className="text-white">{notification.content}</p>
                {/* <p className="text-gray-400 text-sm">
                  This is a dummy notification
                </p> */}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

// Main component
export default function MobileProfilePage() {
  const { user } = useAppSelector((state) => state.user);
  const dispatch = useAppDispatch();

  const [isLoading, setIsLoading] = useState(true);
  const [isSellerMode, setIsSellerMode] = useState(true);
  const [availableForWithdrawal, setAvailableForWithdrawal] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);

  const [transations, setTransations] = useState<Transactions>();
  const [getUserErning] = useLazyGetUserErningQuery();

  const router = useRouter();

  useEffect(() => {
    getUserErning({})
      .unwrap()
      .then((res) => {
        setTransations(res);
        setIsLoading(false);
      });
  }, []);

  const handleToggleSellerMode = (isSeller: boolean) => {
    setIsSellerMode(isSeller);
    if (typeof window !== "undefined") {
      localStorage.setItem("isSellerMode", isSeller.toString());
    }

    // if (isSeller && user) {
    //   loadEarningsData(user);
    // } else {
    //   setAvailableForWithdrawal(0);
    // }
  };

  const handleLogout = () => {
    dispatch(logout());
    router.replace("/marketplace");
  };

  // const handleLogout = () => {
  //   // Simulate logout
  //   setUser(null);
  //   if (typeof window !== "undefined") {
  //     localStorage.removeItem("isSellerMode");
  //   }
  //   router.push("/auth/login");
  // };

  if (isLoading) {
    return (
      <div className="p-4 text-center text-gray-400">Loading profile...</div>
    );
  }

  if (!user) {
    return (
      <div className="p-4 text-center text-gray-400 min-h-screen bg-gray-900 flex items-center justify-center">
        <div>
          <p>Please log in.</p>
          <Button onClick={() => router.push("/auth/login")} className="mt-4">
            Login
          </Button>
        </div>
      </div>
    );
  }

  const sellerLinks = [
    { to: "/dashboard/earnings-details", icon: DollarSign, label: "Earnings" },
    { to: "/dashboard/my-offers", icon: Package, label: "My Offers" },
    { to: "/profile", icon: UserIcon, label: "My Profile" },
    { to: "/dashboard/reviews", icon: Star, label: "Reviews" },
  ];

  const buyerLinks = [
    { to: "/dashboard/saved-offers", icon: Package, label: "My Orders" },
    { to: "/dashboard/buyer-analytics", icon: BarChart2, label: "Analytics" },
    { to: "/profile", icon: UserIcon, label: "My Profile" },
  ];

  const commonLinks = [
    { to: "/settings", icon: Settings, label: "Settings" },
    { to: "/help", icon: HelpCircle, label: "Support" },
  ];

  return (
    <div className="bg-gray-900 min-h-screen text-gray-100 p-4 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Avatar className="w-12 h-12 border-2 border-purple-500">
            <AvatarImage src={user.profilePicture} />
            <AvatarFallback className="bg-gray-700">
              {user.firstName?.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-lg font-bold text-white">{user.firstName}</h1>
            {isSellerMode && (
              <p className="text-sm text-gray-400">
                Available: ${transations?.totalEarnings.toFixed(2)}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowNotifications(true)}
            className="text-gray-300 relative"
          >
            <Bell className="w-6 h-6" />
          </button>
          {/* <Link href="/messages" className="text-gray-300">
            <MessageCircle className="w-6 h-6" />
          </Link> */}
        </div>
      </div>

      {/* Seller/Buyer Toggle */}
      <div className="p-4 bg-gray-800 rounded-lg mb-6">
        <div className="flex items-center p-1 bg-gray-900 rounded-lg">
          <Button
            onClick={() => handleToggleSellerMode(false)}
            className={`flex-1 text-sm rounded-md transition-colors ${
              !isSellerMode
                ? "bg-indigo-600 text-white"
                : "bg-transparent text-gray-300 hover:text-white"
            }`}
          >
            Buyer
          </Button>
          <Button
            onClick={() => handleToggleSellerMode(true)}
            className={`flex-1 text-sm rounded-md transition-colors ${
              isSellerMode
                ? "bg-indigo-600 text-white"
                : "bg-transparent text-gray-300 hover:text-white"
            }`}
          >
            Seller
          </Button>
        </div>
      </div>

      {/* Links */}
      <div className="space-y-4">
        <div>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            My Quewd
          </h2>
          <div className="space-y-2">
            {(isSellerMode ? sellerLinks : buyerLinks).map((link) => (
              <ProfileLink key={link.label} {...link} badgeCount={0} />
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            General
          </h2>
          <div className="space-y-2">
            {commonLinks.map((link) => (
              <ProfileLink key={link.label} {...link} badgeCount={0} />
            ))}
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-between p-4 bg-gray-800 rounded-lg active:bg-gray-700"
            >
              <div className="flex items-center space-x-4">
                <LogOut className="w-5 h-5 text-red-400" />
                <span className="font-medium text-red-400">Log Out</span>
              </div>
            </button>
          </div>
        </div>
      </div>

      <NotificationCenter
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
      />
    </div>
  );
}

// const loadEarningsData = (currentUser: User) => {
//   try {
//     const allSellerOrders = dummyOrders.filter(
//       (o) => o.seller_id === currentUser.id
//     );
//     const completedOrders = allSellerOrders.filter(
//       (o) => o.status === "completed"
//     );

//     const clearancePeriod = 3 * 24 * 60 * 60 * 1000;
//     const now = new Date();

//     const available = completedOrders
//       .filter(
//         (o) =>
//           now.getTime() - new Date(o.updated_date).getTime() > clearancePeriod
//       )
//       .reduce((sum, o) => sum + (o.amount - (o.commission || 0)), 0);

//     setAvailableForWithdrawal(available);
//   } catch (error) {
//     console.error("Failed to load earnings data:", error);
//     setAvailableForWithdrawal(0);
//   }
// };

// useEffect(() => {
//   const loadUserData = () => {
//     try {
//       setUser(dummyUser);
//       const sellerModePref =
//         typeof window !== "undefined"
//           ? localStorage.getItem("isSellerMode") !== "false"
//           : true;

//       setIsSellerMode(sellerModePref);

//       if (sellerModePref) {
//         loadEarningsData(dummyUser);
//       }
//     } catch (e) {
//       console.error("Failed to load user data:", e);
//       setUser(null);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   loadUserData();
// }, []);
