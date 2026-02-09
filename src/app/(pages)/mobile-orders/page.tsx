// app/mobile-orders/page.tsx
"use client";

import React, { useState, useMemo, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import MobileOrderCard from "@/components/MobileOrderCard";
import { Bell, MessageCircle } from "lucide-react";
import Link from "next/link";
import { Orders, Orderss, OrderStatus } from "@/types/order"; // ✅ centralized types
import { useAppSelector } from "@/store/hooks";
import { useLazyGetOrdersQuery } from "@/api/order";
import { toast } from "react-toastify";
import NotificationCenter from "@/components/NotificationCenter";
import { useLazyGetNotificationsQuery } from "@/api/user";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type User = {
  id: string;
  full_name: string;
  profile_picture_url: string;
};

const TABS = [
  {
    id: "active",
    label: "All",
    statuses: [
      "paid",
      "pending",
      "in_progress",
      "delivered_accepted",
      "complete",
      "canceled",
    ],
  },
  {
    id: "in_progress",
    label: "In Progress",
    statuses: ["in_progress"],
  },
  { id: "delivered", label: "Delivered", statuses: ["delivered"] },
  {
    id: "delivered_accepted",
    label: "Delivered Accepted",
    statuses: ["delivered_accepted"],
  },
  { id: "complete", label: "Complete", statuses: ["complete"] },

  { id: "canceled", label: "Canceled", statuses: ["canceled"] },
];

const getOrderStatusCounts = (orders: Orderss[]) => {
  const activeOrders = orders.filter((o) =>
    [
      "pending",
      "in_progress",
      "in_revision",
      "delivered",
      "incomplete",
    ].includes(o.status)
  );

  return {
    active: activeOrders.length,
    in_progress: orders.filter((o) => o.status === "in_progress").length,
    in_revision: orders.filter((o) => o.status === "in_revision").length,
    delivered: orders.filter((o) => o.status === "delivered").length,
    incomplete: orders.filter((o) => o.status === "incomplete").length,
    complete: orders.filter((o) => o.status === "complete").length,
    canceled: orders.filter((o) => o.status === "canceled").length,
  };
};

export default function MobileOrdersPage() {
  const { user } = useAppSelector((state) => state.user);
  const [orders, setOrders] = useState<Orders[]>([]);
  const [activeTab, setActiveTab] =
    useState<keyof typeof orderCounts>("active");
  const [isLoading, setIsLoading] = useState(true);
  const [getBuyerOrders] = useLazyGetOrdersQuery();

  const [getNotifications, { data, isLoading: notificationLoading, error }] =
    useLazyGetNotificationsQuery();
  const [bellBouncing, setBellBouncing] = useState(false);

  useEffect(() => {
    if (!user) return;
    getNotifications({
      read: false,
      page: 1,
      limit: 10,
    });
  }, []);
  const unreadNotifications = data?.notifications?.length ?? 0;

  useEffect(() => {
    if (user?._id) {
      getBuyerOrders({ userId: user._id })
        .unwrap()
        .then((res) => {
          setOrders(res as Orders[]);
          setIsLoading(false);
        })
        .catch((err) => {
          toast.error("Failed to fetch orders:", err);
        });
    }
  }, [user?._id, getBuyerOrders]);

  const filteredOrders = useMemo(() => {
    switch (activeTab) {
      case "active":
        return orders.filter((o) =>
          [
            "pending",
            "in_progress",
            "delivered",
            "delivered_accepted",
            "complete",
            "canceled",
          ].includes(o.status)
        );
      default:
        return orders.filter((o) => o.status === activeTab);
    }
  }, [orders, activeTab]);

  // const orderCounts = useMemo(() => getOrderStatusCounts(orders), [orders]);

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
  const orderCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    TABS.forEach((tab) => {
      counts[tab.id] = orders.filter((o) =>
        tab.statuses.includes(o.status)
      ).length;
    });
    return counts;
  }, [orders]);

  if (isLoading) {
    return (
      <div className="p-4 text-center text-gray-400">Loading orders...</div>
    );
  }

  return (
    <div className="bg-gray-900 min-h-screen text-gray-100 p-4 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Manage Orders</h1>
        <div className="flex items-center space-x-4">
          {/* <button>
            <Bell className="w-6 h-6 text-gray-300" />
          </button> */}
          <NotificationCenter
            trigger={BellIconWithBadge}
            onUpdateCount={() => {}}
            data={data}
          />

          {/* <Link href="/messages">
            <MessageCircle className="w-6 h-6 text-gray-300" />
          </Link> */}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-800 p-1 rounded-lg mb-6 overflow-x-auto">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as keyof typeof orderCounts)}
            className={`flex-shrink-0 text-center px-3 py-2 text-sm font-medium rounded-md transition-colors relative ${
              activeTab === tab.id
                ? "bg-indigo-600 text-white"
                : "text-gray-300 hover:bg-gray-700"
            }`}
          >
            {tab.label}
            {orderCounts[tab.id] > 0 && activeTab !== tab.id && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-purple-500 text-white text-xs">
                {orderCounts[tab.id]}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.length > 0 ? (
          filteredOrders.map((order) => (
            <MobileOrderCard key={order._id} order={order} />
          ))
        ) : (
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-8 text-center">
              <p className="text-gray-400">
                No {activeTab.replace("_", " ")} orders.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
