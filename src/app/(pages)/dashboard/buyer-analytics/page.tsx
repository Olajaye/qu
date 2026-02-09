// app/buyer-analytics/page.tsx
"use client";

import React, { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { DollarSign, ShoppingBag, Star, TrendingUp } from "lucide-react";

// Types
type User = {
  id: number;
  name: string;
};

type OrderStatus = "pending" | "accepted" | "in_progress" | "delivered" | "completed";

type Order = {
  id: number;
  buyer_id: number;
  amount: number;
  status: OrderStatus;
};

type Service = {
  id: number;
  title: string;
  rating: number;
};

// Dummy data
const dummyUser: User = { id: 1, name: "John Doe" };

const dummyOrders: Order[] = [
  { id: 1, buyer_id: 1, amount: 120, status: "completed" },
  { id: 2, buyer_id: 1, amount: 200, status: "in_progress" },
  { id: 3, buyer_id: 1, amount: 80, status: "completed" },
  { id: 4, buyer_id: 1, amount: 50, status: "pending" },
];

const StatCard: React.FC<{
  title: string;
  value: string | number;
  icon: React.ElementType;
  subtext?: string;
}> = ({ title, value, icon: Icon, subtext }) => (
  <div className="bg-gray-800 p-4 rounded-lg">
    <div className="flex items-center text-gray-400 mb-2">
      <Icon className="w-4 h-4 mr-2" />
      <span className="text-sm font-medium">{title}</span>
    </div>
    <p className="text-2xl font-bold text-white">{value}</p>
    {subtext && <p className="text-xs text-gray-500 mt-1">{subtext}</p>}
  </div>
);

export default function BuyerAnalyticsPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalSpent: 0,
    servicesPurchased: 0,
    avgRatingGiven: 0,
    activeOrders: 0,
    completedOrders: 0,
    avgServiceRating: 0,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setIsLoading(true);

    // Filter orders belonging to the dummy user
    const buyerOrders = dummyOrders.filter((o) => o.buyer_id === dummyUser.id);

    const completedOrders = buyerOrders.filter((o) => o.status === "completed");
    const activeOrders = buyerOrders.filter((o) =>
      ["pending", "accepted", "in_progress", "delivered"].includes(o.status)
    );

    const totalSpent = completedOrders.reduce((sum, o) => sum + o.amount, 0);

    setStats({
      totalSpent,
      servicesPurchased: completedOrders.length,
      avgRatingGiven: 0, // placeholder
      activeOrders: activeOrders.length,
      completedOrders: completedOrders.length,
      avgServiceRating: 0, // placeholder
    });

    setIsLoading(false);
  };

  if (isLoading) {
    return <div className="p-4 text-center text-gray-400">Loading analytics...</div>;
  }

  return (
    <div className="bg-gray-900 min-h-screen text-gray-100 p-4 pb-24">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Buyer Analytics</h1>
        <p className="text-gray-400">Your purchasing insights and statistics</p>
      </div>

      <Card className="bg-gray-800 border-gray-700 mb-8">
        <CardHeader>
          <CardTitle className="text-white flex items-center">
            <TrendingUp className="w-5 h-5 mr-3 text-purple-400" />
            Purchase Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <StatCard
              title="Total Spent"
              value={`$${stats.totalSpent.toFixed(2)}`}
              icon={DollarSign}
            />
            <StatCard
              title="Services Purchased"
              value={stats.servicesPurchased}
              icon={ShoppingBag}
            />
            <StatCard
              title="Active Orders"
              value={stats.activeOrders}
              icon={TrendingUp}
            />
            <StatCard
              title="Completed Orders"
              value={stats.completedOrders}
              icon={Star}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
