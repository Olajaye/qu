"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import {
  DollarSign,
  BarChart2,
  Star,
  MessageSquare,
  Package,
  ShoppingBag,
  CheckSquare,
  MessageCircle,
  LucideIcon,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import StatisticsCard from "@/components/StatisticsCard";
import QuickActionsCard from "@/components/QuickActionsCard";
import OrderCountdown from "@/components/OrderCountdown";
import Link from "next/link";
import { useAppSelector } from "@/store/hooks";
import { useLazyGetMyOrdersQuery, useLazyGetOrdersQuery } from "@/api/order";
import { toast } from "react-toastify";
import { Orders } from "@/types/order";
import { useLazyGetUserErningQuery, useLazyGetUserTaskQuery } from "@/api/user";
import { Transactions } from "@/types/dashboard";
import { formatPrice } from "@/utils/general";
import { useRouter } from "next/navigation";
import SubscriptionPopup from "@/components/SubscriptionPopup";
import { useSubscriptionPopup } from "@/lib/useSubscriptionPopup";

// -----------------------------
// Type Definitions
// -----------------------------
interface TaskList {
  _id: string;
  user: {
    _id: string;
    firstName: string;
    lastName: string;
  };
  title: string;
  description: string;
  service: string;
  status: string;
  priority: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
}

interface TabConfig {
  id: string;
  label: string;
  statuses: string[];
}

interface StatusConfig {
  label: string;
  className: string;
}
interface StatItem {
  title: string;
  value: string;
  icon: LucideIcon;
  change: string;
  changeType: "positive" | "negative";
}

// -----------------------------
// Constants
// -----------------------------
const TABS: TabConfig[] = [
  {
    id: "active",
    label: "All",
    statuses: [
      "paid",
      "pending",
      "in_progress",
      "delivered",
      "delivered_accepted",
      "complete",
      "canceled",
      "in_revision",
      "in_complete",
    ],
  },
  {
    id: "in_progress",
    label: "In Progress",
    statuses: ["in_progress"],
  },
  {
    id: "in_revision",
    label: "In Revision",
    statuses: ["in_revision"],
  },
  {
    id: "delivered",
    label: "Delivered",
    statuses: ["delivered"],
  },
  {
    id: "delivered_accepted",
    label: "Delivered Accepted",
    statuses: ["delivered_accepted"],
  },
  {
    id: "in_complete",
    label: "In Complete",
    statuses: ["in_complete"],
  },
  {
    id: "complete",
    label: "Complete",
    statuses: ["complete"],
  },
  {
    id: "canceled",
    label: "Canceled",
    statuses: ["canceled"],
  },
];

const STATUS_CONFIG: Record<string, StatusConfig> = {
  pending: {
    label: "Pending",
    className: "bg-yellow-100 rounded-xl text-yellow-800",
  },
  paid: {
    label: "Paid",
    className: "bg-green-400 rounded-xl text-green-900",
  },
  in_progress: {
    label: "In Progress",
    className: "bg-blue-100 rounded-xl text-blue-800",
  },
  delivered: {
    label: "Delivered",
    className: "bg-green-100 rounded-xl text-green-800",
  },
  delivered_accepted: {
    label: "Delivered Accepted",
    className: "bg-teal-100 rounded-xl text-teal-800",
  },
  in_complete: {
    label: "InComplete",
    className: "bg-orange-100 rounded-xl text-orange-800",
  },
  complete: {
    label: "Complete",
    className: "bg-green-100 rounded-xl text-green-800",
  },
  canceled: {
    label: "Canceled",
    className: "bg-red-100 rounded-xl text-red-800",
  },
  CREATED: {
    label: "Created",
    className: "bg-blue-100 text-blue-800 border-blue-200 rounded-xl",
  },
  INPROGRESS: {
    label: "In Progress",
    className: "bg-yellow-100 text-yellow-800 border-yellow-200 rounded-xl",
  },
  COMPLETED: {
    label: "Completed",
    className: "bg-green-100 text-green-800 border-green-200 rounded-xl",
  },
  in_revision: {
    label: "In Revision",
    className: "bg-purple-100 rounded-xl text-purple-800",
  },
};

// -----------------------------
// Reusable Components
// -----------------------------
const OrderStatusBadge = ({ status }: { status: string }) => {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  return <Badge className={config.className}>{config.label}</Badge>;
};

const TaskCard = ({ task }: { task: TaskList }) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <Link href={`/task-details?taskId=${task._id}`}>
      <div className="flex items-center justify-between p-4 border border-indigo-500/20 rounded-xl bg-gray-800/50 hover:bg-purple-500/10 transition-colors cursor-pointer mb-3">
        <div className="flex items-center space-x-4 flex-1">
          <Avatar className="w-10 h-10 bg-gray-500">
            <AvatarImage src={undefined} />
            <AvatarFallback>TK</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold text-white">
              {task.title.slice(0, 30)}...
            </p>
            <p className="text-sm text-gray-400">Task #{task._id}</p>
          </div>
        </div>

        <div className="flex items-center space-x-12 text-sm">
          <div className="w-36 text-center">
            <OrderStatusBadge status={task.status} />
          </div>
          <div className="w-28 text-left">
            <p className="text-gray-400">Due in</p>
            {formatDate(task.endDate)}
          </div>
        </div>
      </div>
    </Link>
  );
};

interface OrderRowProps {
  order: Orders;
  onOrderClick: (order: Orders) => void;
  isSellerMode: boolean;
}

const OrderRow = ({ order, onOrderClick, isSellerMode }: OrderRowProps) => {
  const otherParty = isSellerMode
    ? { name: order.buyer.firstName, avatar: order.buyer.profilePicture }
    : {
        name: order.freelancer.firstName,
        avatar: order.freelancer.profilePicture,
      };

  return (
    <div
      onClick={() => onOrderClick(order)}
      className="flex items-center justify-between p-4 border border-indigo-500/20 rounded-xl bg-gray-800/50 hover:bg-purple-500/10 transition-colors cursor-pointer mb-3"
    >
      <div className="flex items-center space-x-4 flex-1">
        <Avatar className="w-10 h-10">
          <AvatarImage src={otherParty.avatar} />
          <AvatarFallback>{otherParty.name?.charAt(0) || "U"}</AvatarFallback>
        </Avatar>
        <div>
          <p className="font-semibold text-white">{otherParty.name}</p>
          <p className="text-sm text-gray-400">Order #{order._id}</p>
        </div>
      </div>

      <div className="flex items-center space-x-12 text-sm">
        <div className="w-36 text-center">
          <OrderStatusBadge status={order.status} />
        </div>
        <div className="w-28 text-left">
          <p className="text-gray-400">Price</p>
          <p className="font-semibold text-white">${order.amount.toFixed(2)}</p>
        </div>
        <div className="w-28 text-left">
          <p className="text-gray-400">Due in</p>
          <OrderCountdown
            order={order}
            textClass="text-white"
            showIcon={false}
          />
        </div>
      </div>
    </div>
  );
};

// -----------------------------
// Main Dashboard Page Component
// -----------------------------
export default function DashboardPage() {
  const [isSellerMode, setIsSellerMode] = useState(true);
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("active");
  const [loading, setLoading] = useState(true);
  const [taskList, setTaskList] = useState<TaskList[]>([]);
  const [orders, setOrders] = useState<Orders[]>([]);
  const [ordersBuyer, setOrdersBuyer] = useState<Orders[]>([]);
  const { user } = useAppSelector((state) => state.user);
  const [getOrders] = useLazyGetMyOrdersQuery();
  const [getBuyerOrders] = useLazyGetOrdersQuery();
  const [getUserErning] = useLazyGetUserErningQuery();
  const [getUserTask] = useLazyGetUserTaskQuery();
  const [transactions, setTransactions] = useState<Transactions>();

  const { showPopup, daysLeft, closePopup } = useSubscriptionPopup({ user });
  const [manualPopup, setManualPopup] = useState(false);

  // Data fetching effects
  useEffect(() => {
    const fetchData = async () => {
      if (!user?._id) return;

      try {
        setLoading(true);

        // Fetch seller orders
        const sellerOrdersResult = await getOrders({
          userId: user._id,
        }).unwrap();
        setOrders(sellerOrdersResult as Orders[]);

        // Fetch buyer orders
        const buyerOrdersResult = await getBuyerOrders({
          userId: user._id,
        }).unwrap();
        setOrdersBuyer(buyerOrdersResult as Orders[]);

        // Fetch earnings
        const earningsResult = await getUserErning({}).unwrap();
        setTransactions(earningsResult);

        // Fetch tasks
        const tasksResult = await getUserTask({}).unwrap();
        if (tasksResult.userTasks.length > 0) {
          setTaskList(tasksResult.userTasks);
        }
      } catch (error) {
        toast.error("Failed to fetch data");
        console.error("Data fetching error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user?._id, getOrders, getBuyerOrders, getUserErning, getUserTask]);

  const handleSubscribe = () => {
    router.push("/subscriptionPlans");
  };

  const handleToggleMode = (isSeller: boolean) => {
    setIsSellerMode(isSeller);
  };

  const handleOrderClick = useCallback(
    (order: Orders) => {
      router.push(
        `/dashboard/orderdetails?orderId=${order._id}&detailsType=${
          isSellerMode ? "seller" : "buyer"
        }`
      );
    },
    [router, isSellerMode]
  );

  // Memoized computations
  const filteredOrders = useMemo(() => {
    const currentOrders = isSellerMode ? orders : ordersBuyer;
    const activeTabConfig = TABS.find((tab) => tab.id === activeTab);

    if (!activeTabConfig) return currentOrders;

    return currentOrders.filter((order) =>
      activeTabConfig.statuses.includes(order.status)
    );
  }, [activeTab, isSellerMode, orders, ordersBuyer]);

  const orderCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    const currentOrders = isSellerMode ? orders : ordersBuyer;

    TABS.forEach((tab) => {
      counts[tab.id] = currentOrders.filter((order) =>
        tab.statuses.includes(order.status)
      ).length;
    });

    return counts;
  }, [isSellerMode, orders, ordersBuyer]);

  const stats = useMemo((): StatItem[] => {
    const baseStats = isSellerMode
      ? [
          {
            title: "Available for withdrawal",
            value: formatPrice(transactions?.totalEarnings ?? 0),
            icon: DollarSign,
            change: "+5%",
            changeType: "positive" as const,
          },
          {
            title: "Earnings this month",
            value: formatPrice(transactions?.totalEarnings ?? 0),
            icon: BarChart2,
            change: "+15%",
            changeType: "positive" as const,
          },
          {
            title: "Active orders",
            value: orderCounts.in_progress?.toString() || "0",
            icon: Package,
            change: "+2",
            changeType: "positive" as const,
          },
        ]
      : [
          {
            title: "Active orders",
            value: orderCounts.in_progress?.toString() || "0",
            icon: ShoppingBag,
            change: "+1",
            changeType: "positive" as const,
          },
          {
            title: "Total spent",
            value: ordersBuyer
              .reduce((sum, order) => sum + order.amount, 0)
              .toLocaleString(),
            icon: DollarSign,
            change: "+$250",
            changeType: "positive" as const,
          },
          {
            title: "Completed orders",
            value: orderCounts.delivered_accepted?.toString() || "0",
            icon: Package,
            change: "+3",
            changeType: "positive" as const,
          },
        ];

    return baseStats;
  }, [isSellerMode, transactions, orderCounts, ordersBuyer]);

  // Loading state
  if (loading) {
    return (
      <div className="container mx-auto px-6 py-8 max-w-7xl">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-800 rounded w-1/4 mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-32 bg-gray-800 rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto px-6 py-8 text-center">
        <Card className="bg-gray-800 border-gray-700 max-w-md mx-auto">
          <CardContent className="p-8">
            <h1 className="text-2xl font-bold text-white mb-4">
              Please log in
            </h1>
            <p className="text-gray-400">
              You need to be logged in to view your dashboard.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 py-8 max-w-7xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-gray-400 mb-2">Welcome back,</p>
          <h1 className="text-3xl font-bold text-white">
            {user.firstName} {user.lastName}!
          </h1>
        </div>

        {/* Toggle between Buyer / Seller */}
        <div className="flex items-center p-1 bg-gray-800 rounded-xl">
          <Button
            onClick={() => handleToggleMode(false)}
            variant="ghost"
            className={`px-6 py-2 text-sm rounded-l-xl ${
              !isSellerMode
                ? "bg-indigo-600 text-white"
                : "text-gray-300 hover:text-white"
            }`}
          >
            Buyer
          </Button>

          <Button
            onClick={() => handleToggleMode(true)}
            variant="ghost"
            className={`px-6 py-2 text-sm rounded-r-xl ${
              isSellerMode
                ? "bg-indigo-600 text-white"
                : "text-gray-300 hover:text-white"
            }`}
          >
            Seller
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, i) => (
          <StatisticsCard key={i} {...stat} />
        ))}
      </div>

      {/* Orders Section */}
      <div className="flex gap-8">
        {/* Orders list */}
        <div className="flex-1">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="flex items-center space-x-3">
                <Package className="w-6 h-6 text-purple-400" />
                <CardTitle className="text-white text-xl">Orders</CardTitle>
              </div>
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-1">
                  <Star className="w-4 h-4 text-yellow-400" />
                  <span className="text-yellow-400 font-bold">4.9</span>
                  <span className="text-yellow-400">/5.0</span>
                </div>
                <Link
                  href="/reviews"
                  className="text-indigo-400 text-sm hover:underline"
                >
                  View Reviews
                </Link>
              </div>
            </CardHeader>

            <CardContent>
              {/* Tabs */}
              <div className="flex flex-wrap gap-2 mb-6">
                {TABS.map((tab) => (
                  <Button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative rounded-xl ${
                      activeTab === tab.id
                        ? "bg-indigo-600 text-white"
                        : "bg-transparent text-gray-400 hover:text-white hover:bg-gray-700"
                    }`}
                  >
                    {tab.label}
                    {orderCounts[tab.id] > 0 && (
                      <Badge className="ml-2 bg-indigo-500 rounded-xl text-white text-xs">
                        {orderCounts[tab.id]}
                      </Badge>
                    )}
                  </Button>
                ))}
              </div>

              {/* Orders List */}
              <div className="space-y-4">
                {taskList.length > 0 && (
                  <div>
                    {taskList.map((task) => (
                      <TaskCard key={task._id} task={task} />
                    ))}
                  </div>
                )}

                {filteredOrders.length > 0 ? (
                  filteredOrders.map((order) => (
                    <OrderRow
                      key={order._id}
                      order={order}
                      onOrderClick={handleOrderClick}
                      isSellerMode={isSellerMode}
                    />
                  ))
                ) : (
                  <div className="text-center py-8">
                    <Package className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-400">
                      No {activeTab.replace(/_/g, " ")} orders.
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="w-80 flex-shrink-0">
          <QuickActionsCard
            isSellerMode={isSellerMode}
            reFetchTask={() => setTaskList((prev) => [...prev])}
          />
        </div>
      </div>

      {/* Subscription Popup */}
      <SubscriptionPopup
        user={user}
        isOpen={showPopup || manualPopup}
        onClose={() => {
          closePopup();
          setManualPopup(false);
        }}
        onSubscribe={handleSubscribe}
      />
    </div>
  );
}
