"use client"; // ✅ Required in Next.js App Router for components using hooks (useState, useEffect, etc.)

import React, { useState, useEffect } from "react";
// ✅ UI components from your custom design system
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

// ✅ Icons from lucide-react
import {
  DollarSign,
  BarChart2,
  Package,
  ShoppingBag,
  Star,
  MessageSquare,
  Users,
  CheckSquare,
} from "lucide-react";

// ✅ Next.js router/navigation
import Link from "next/link";
import { useRouter } from "next/navigation";

// ✅ Utility function for creating app-specific URLs
import { createPageUrl } from "@/utils";
import { useAppSelector } from "@/store/hooks";
import { Orders } from "@/types/order";
import { useLazyGetMyOrdersQuery, useLazyGetOrdersQuery } from "@/api/order";
import { useLazyGetUserErningQuery, useLazyGetUserTaskQuery } from "@/api/user";
import { toast } from "react-toastify";
import { Transactions } from "@/types/dashboard";

interface TaskList {
  _id: string;
  user: {
    _id: string;
    firstName: string;
    lastName: string;
  };
  title: string;
  description: String;
  service: string;
  status: string;
  priority: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
}

type StatCardProps = {
  title: string;
  value: string | number;
  icon: React.ElementType;
  change?: string;
  changeType?: "positive" | "negative";
};
type OrderType = {
  id: string;
  amount: number;
  status: string;
  buyer_name: string;
  buyer_profile_picture_url: string;
  seller_name: string;
  seller_profile_picture_url: string;
  service_title: string;
  updated_date: string;
  commission?: number; // ✅ added so TypeScript stops complaining
};

// ✅ Reusable card for stats (earnings, active orders, etc.)
const StatCard = ({
  title,
  value,
  icon: Icon,
  change,
  changeType,
}: StatCardProps) => (
  <Card className="bg-gray-800 border-gray-700">
    <CardContent className="p-4">
      <div className="flex items-center justify-between">
        {/* Stat Title + Value */}
        <div>
          <p className="text-gray-400 text-sm">{title}</p>
          <p className="text-2xl font-bold text-white">{value}</p>
        </div>
        {/* Icon */}
        <Icon className="w-8 h-8 text-indigo-400" />
      </div>
      {/* Optional % change */}
      {change && (
        <p
          className={`text-sm mt-2 ${
            changeType === "positive" ? "text-green-400" : "text-red-400"
          }`}
        >
          {change}
        </p>
      )}
    </CardContent>
  </Card>
);

// ---------- Order Card Component ----------
// type OrderType = {
//   id: string;
//   amount: number;
//   status: string;
//   buyer_name: string;
//   buyer_profile_picture_url: string;
//   seller_name: string;
//   seller_profile_picture_url: string;
//   service_title: string;
//   updated_date: string;
// };

type OrderCardProps = {
  order: Orders;
  onOrderClick: (order: Orders) => void;
  isSellerMode: boolean;
};

// ✅ Reusable card to display each order
const OrderCard = ({ order, onOrderClick, isSellerMode }: OrderCardProps) => {
  // Determine whether to show buyer or seller info depending on mode
  const otherParty = isSellerMode
    ? { name: order.buyer.firstName, avatar: order.buyer.profilePicture }
    : {
        name: order.freelancer.firstName,
        avatar: order.freelancer.profilePicture,
      };

  // Status colors for order progress
  const statusColors: Record<string, string> = {
    pending: "bg-yellow-500",
    in_progress: "bg-blue-500",
    in_revision: "bg-orange-500",
    delivered: "bg-purple-500",
    incomplete: "bg-gray-500",
    complete: "bg-green-500",
    canceled: "bg-red-500",
  };

  return (
    <Card
      className="bg-gray-800 border-gray-700 cursor-pointer hover:bg-gray-700 transition-colors"
      onClick={() => onOrderClick(order)}
    >
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          {/* Avatar + Name */}
          <div className="flex items-center space-x-3">
            <Avatar className="w-10 h-10">
              <AvatarImage src={otherParty.avatar} />
              <AvatarFallback className="bg-gray-700">
                {otherParty.name?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold text-white">{otherParty.name}</p>
              <p className="text-sm text-gray-400">
                Order #{order._id.slice(-8)}
              </p>
            </div>
          </div>
          {/* Price + Status */}
          <div className="text-right">
            <p className="font-bold text-white">${order.amount}</p>
            <div
              className={`w-3 h-3 rounded-full ${
                statusColors[order.status]
              } mt-1 ml-auto`}
            />
          </div>
        </div>
        <p className="text-sm text-gray-300 truncate">{order.gig.title}</p>
      </CardContent>
    </Card>
  );
};

// ---------- Main Dashboard Component ----------
export default function DashboardMobile() {
  const router = useRouter();
  const { user } = useAppSelector((state) => state.user);
  const [loading, setLoading] = useState(true);
  const [isSellerMode, setIsSellerMode] = useState(true);
  const [taskList, setTaskList] = useState<TaskList[] | undefined>(undefined);
  const [fetchtaskList, setFetchTaskList] = useState("");

  const [orders, setOrders] = useState<Orders[]>([]);
  const [transations, setTransations] = useState<Transactions>();
  const [sellerStats, setSellerStats] = useState<StatCardProps[]>([]);
  const [buyerStats, setBuyerStats] = useState<StatCardProps[]>([]);

  const [getOrders] = useLazyGetMyOrdersQuery(); //as a seller
  const [getBuyerOrders] = useLazyGetOrdersQuery(); //as a buyrer
  const [getUserErning] = useLazyGetUserErningQuery();
  const [getUserTask] = useLazyGetUserTaskQuery();

  useEffect(() => {
    if (user?._id && isSellerMode) {
      getOrders({ userId: user._id })
        .unwrap()
        .then((res) => {
          setLoading(false);
          setOrders(res as Orders[]);
        })
        .catch((err) => {
          toast.error("Failed to fetch orders:", err);
        });
    }
  }, [user?._id, getOrders, isSellerMode]);

  useEffect(() => {
    if (user?._id && !isSellerMode) {
      getBuyerOrders({ userId: user._id })
        .unwrap()
        .then((res) => {
          setOrders(res as Orders[]);
          setLoading(false);
        })
        .catch((err) => {
          toast.error("Failed to fetch orders:", err);
        });
    }
  }, [user?.id, getBuyerOrders, isSellerMode]);

  useEffect(() => {
    getUserErning({})
      .unwrap()
      .then((res) => {
        setTransations(res);
      });
  }, []);

  useEffect(() => {
    getUserTask({})
      .unwrap()
      .then((res) => {
        if (res.userTasks.length > 0) {
          setTaskList(res.userTasks);
        }
      })
      .catch((error) => {
        console.log(error);
      });
  }, [fetchtaskList]);

  // ✅ Switch between Seller/Buyer mode
  const handleToggleMode = (isSeller: boolean) => {
    setIsSellerMode(isSeller);
    localStorage.setItem("isSellerMode", isSeller.toString());
  };

  // ✅ Navigate to order details
  const handleOrderClick = (order: Orders) => {
    router.push(
      `/dashboard/orderdetails?orderId=${order._id}+&detailsType=${
        isSellerMode ? "seller" : "buyer"
      }`
    );
  };

  // ✅ Decide which data to show depending on mode
  const stats = isSellerMode ? sellerStats : buyerStats;

  // ---------- Loading State ----------
  if (loading) {
    return (
      <div className="p-4">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-800 rounded w-3/4" />
          <div className="grid grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-24 bg-gray-800 rounded" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ---------- If User is not logged in ----------
  if (!user) {
    return (
      <div className="p-4 text-center">
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-8">
            <h1 className="text-xl font-bold text-white mb-4">Please log in</h1>
            <p className="text-gray-400">
              You need to be logged in to view your dashboard.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ---------- Main UI ----------
  return (
    <div className="p-4 space-y-6">
      {/* Header with toggle */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-400">Welcome back,</p>
          <h1 className="text-2xl font-bold text-white">
            {user.firstName} {user.lastName}!
          </h1>
        </div>
        {/* Seller/Buyer toggle */}
        <div className="flex items-center p-1 bg-gray-800 rounded-xl">
          <Button
            onClick={() => handleToggleMode(false)}
            className={`px-3 py-1 text-sm rounded-xl transition-colors ${
              !isSellerMode
                ? "bg-indigo-600 text-white"
                : "bg-transparent text-gray-300"
            }`}
          >
            Buyer
          </Button>
          <Button
            onClick={() => handleToggleMode(true)}
            className={`px-3 py-1 text-sm rounded-xl transition-colors ${
              isSellerMode
                ? "bg-indigo-600 text-white"
                : "bg-transparent text-gray-300"
            }`}
          >
            Seller
          </Button>
        </div>
      </div>

      {/* Statistics Grid */}
      <div className="grid grid-cols-2 gap-4">
        {stats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      {/* Recent Orders */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-white">Recent Orders</CardTitle>
          <Link
            href={createPageUrl(isSellerMode ? "Dashboard" : "MobileOrders")}
            className="text-indigo-400 text-sm hover:underline"
          >
            View All
          </Link>
        </CardHeader>
        <CardContent className="space-y-3">
          {taskList !== undefined && (
            <div className="">
              {/* <div className="flex items-center space-x-3 mb-4">
                      <CheckSquare className="w-6 h-6 text-purple-400" />
                      <CardTitle className="text-white text-xl">Task</CardTitle>
                    </div> */}

              <div className="grid grid-cols-1 lg:grid-cols-1 gap-3 mb-3 ">
                {taskList.map((tasks) => (
                  <TaskCard key={tasks._id} task={tasks} />
                ))}
              </div>
            </div>
          )}
          {orders.slice(0, 3).length > 0 ? (
            orders
              .slice(0, 3)
              .map((order) => (
                <OrderCard
                  key={order._id}
                  order={order}
                  onOrderClick={handleOrderClick}
                  isSellerMode={isSellerMode}
                />
              ))
          ) : (
            <div className="text-center py-6">
              <Package className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">No recent orders</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {isSellerMode ? (
            <>
              <Link href={createPageUrl("MyOffers")} className="block">
                <Button
                  variant="ghost"
                  className="w-full justify-start text-gray-300 hover:text-white hover:bg-gray-700"
                >
                  <Package className="w-5 h-5 mr-3" />
                  My Offers
                </Button>
              </Link>
              <Link href={createPageUrl("EarningsDetails")} className="block">
                <Button
                  variant="ghost"
                  className="w-full justify-start text-gray-300 hover:text-white hover:bg-gray-700"
                >
                  <DollarSign className="w-5 h-5 mr-3" />
                  View Earnings
                </Button>
              </Link>
              <Link href={createPageUrl("Reviews")} className="block">
                <Button
                  variant="ghost"
                  className="w-full justify-start text-gray-300 hover:text-white hover:bg-gray-700"
                >
                  <Star className="w-5 h-5 mr-3" />
                  Reviews
                </Button>
              </Link>
            </>
          ) : (
            <>
              <Link href={createPageUrl("Marketplace")} className="block">
                <Button
                  variant="ghost"
                  className="w-full justify-start text-gray-300 hover:text-white hover:bg-gray-700"
                >
                  <ShoppingBag className="w-5 h-5 mr-3" />
                  Browse Marketplace
                </Button>
              </Link>
              <Link href={createPageUrl("MobileOrders")} className="block">
                <Button
                  variant="ghost"
                  className="w-full justify-start text-gray-300 hover:text-white hover:bg-gray-700"
                >
                  <Package className="w-5 h-5 mr-3" />
                  My Orders
                </Button>
              </Link>
              <Link href={createPageUrl("Settings")} className="block">
                <Button
                  variant="ghost"
                  className="w-full justify-start text-gray-300 hover:text-white hover:bg-gray-700"
                >
                  <Users className="w-5 h-5 mr-3" />
                  Settings
                </Button>
              </Link>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

const TaskCard = ({ task }: { task: TaskList }) => {
  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Priority color mapping
  const priorityColors = (priority: string) => {
    if (priority === "high") {
      return "bg-red-100 text-red-800 border-red-200";
    } else if (priority === "medium") {
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    } else if (priority === "low") {
      return "bg-green-100 text-green-800 border-green-200";
    }
  };

  const statusColors = (status: string) => {
    const colorMap: Record<string, string> = {
      CREATED: "bg-blue-100 text-blue-800 border-blue-200",
      INPROGRESS: "bg-yellow-100 text-yellow-800 border-yellow-200",
      COMPLETED: "bg-green-100 text-green-800 border-green-200",
    };

    return (
      colorMap[status.toUpperCase()] ||
      "bg-gray-100 text-gray-800 border-gray-200"
    );
  };

  return (
    <Link href={`/task-details?taskId=${task._id}`}>
      <Card
        className="bg-gray-800 border-gray-700 cursor-pointer hover:bg-gray-700 transition-colors"
        // onClick={() => onOrderClick(order)}
      >
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            {/* Avatar + Name */}
            <div className="flex items-center space-x-3">
              <Avatar className="w-10 h-10">
                <AvatarImage src={undefined} />
                <AvatarFallback className="bg-gray-700">{"TK"}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-white">
                  {task.title.slice(0, 5)}
                </p>
                <p className="text-sm text-gray-400">
                  Task #{task._id.slice(-8)}
                </p>
              </div>
            </div>
            {/* Price + Status */}
            <div className="text-right">
              <p className="font-bold text-white">$00</p>
              <div
                className={`w-3 h-3 rounded-full ${statusColors(
                  task.status
                )} mt-1 ml-auto`}
              />
            </div>
          </div>
          <p className="text-sm text-gray-300 truncate">{task.description}</p>
        </CardContent>
      </Card>
    </Link>
  );
};

// ✅ Simulate API data load
// const loadData = async () => {
//   setIsLoading(true);
//   try {
//     const currentUser = dummyUser;
//     setUser(currentUser);

//     setSellerOrders(dummySellerOrders);
//     setBuyerOrders(dummyBuyerOrders);
//     setSellerStats(calculateSellerStats(dummySellerOrders));
//     setBuyerStats(calculateBuyerStats(dummyBuyerOrders));

//     const sellerModePref = localStorage.getItem("isSellerMode");
//     if (sellerModePref !== null) {
//       setIsSellerMode(sellerModePref === "true");
//     }
//   } catch (error) {
//     console.error("Failed to load dashboard data:", error);
//   } finally {
//     setIsLoading(false);
//   }
// };

// Load data on mount
// useEffect(() => {
//   loadData();
// }, []);

// ✅ Seller Stats Calculation
// const calculateSellerStats = (orders: OrderType[]): StatCardProps[] => {
//   const activeOrders = orders.filter((o) =>
//     [
//       "pending",
//       "in_progress",
//       "in_revision",
//       "delivered",
//       "incomplete",
//     ].includes(o.status)
//   ).length;

//   const earningsThisMonth = orders
//     .filter(
//       (o) =>
//         o.status === "complete" &&
//         new Date(o.updated_date).getMonth() === new Date().getMonth()
//     )
//     .reduce((sum, o) => sum + (o.amount - (o.commission || 0)), 0);

//   const availableForWithdrawal = orders
//     .filter((o) => o.status === "complete")
//     .reduce((sum, o) => sum + (o.amount - (o.commission || 0)), 0);

//   const responseRate = 0.98; // Dummy value

//   return [
//     {
//       title: "Available for withdrawal",
//       value: `$${availableForWithdrawal.toFixed(2)}`,
//       icon: DollarSign,
//       change: "+5%",
//       changeType: "positive",
//     },
//     {
//       title: "Earnings this month",
//       value: `$${earningsThisMonth.toFixed(2)}`,
//       icon: BarChart2,
//       change: "+15%",
//       changeType: "positive",
//     },
//     {
//       title: "Active orders",
//       value: activeOrders,
//       icon: Package,
//       change: "+2",
//       changeType: "positive",
//     },
//     {
//       title: "Response rate",
//       value: `${Math.round(responseRate * 100)}%`,
//       icon: MessageSquare,
//       change: "+0.5%",
//       changeType: "positive",
//     },
//   ];
// };

// ✅ Buyer Stats Calculation
// const calculateBuyerStats = (orders: OrderType[]): StatCardProps[] => {
//   const activeOrders = orders.filter((o) =>
//     [
//       "pending",
//       "in_progress",
//       "in_revision",
//       "delivered",
//       "incomplete",
//     ].includes(o.status)
//   ).length;

//   const totalSpent = orders.reduce((sum, o) => sum + o.amount, 0);
//   const completedOrders = orders.filter(
//     (o) => o.status === "complete"
//   ).length;
//   const avgRating = 4.5; // Dummy rating

//   return [
//     {
//       title: "Active orders",
//       value: activeOrders,
//       icon: ShoppingBag,
//       change: "+1",
//       changeType: "positive",
//     },
//     {
//       title: "Total spent",
//       value: `$${totalSpent.toFixed(2)}`,
//       icon: DollarSign,
//       change: "+$250",
//       changeType: "positive",
//     },
//     {
//       title: "Completed orders",
//       value: completedOrders,
//       icon: Package,
//       change: "+3",
//       changeType: "positive",
//     },
//     {
//       title: "Average rating given",
//       value: avgRating.toFixed(1),
//       icon: Star,
//       change: "+0.1",
//       changeType: "positive",
//     },
//   ];
// };
