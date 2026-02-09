"use client";

import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DollarSign,
  BarChart2,
  Banknote,
  Clock,
  Ban,
  Download,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";

// ---------- Types ----------
type User = {
  id: number;
  name: string;
};

type Order = {
  id: number;
  seller_id: number;
  status: "completed" | "accepted" | "in_progress" | "delivered" | "cancelled";
  amount: number;
  commission?: number;
  updated_date: string;
};

type Withdrawal = {
  id: number;
  user_id: number;
  amount: number;
  status: "completed" | "pending";
  created_date: string;
};

type Stats = {
  availableForWithdrawal: number;
  earningsThisMonth: number;
  avgSellingPrice: number;
  activeOrdersCount: number;
  activeOrdersValue: number;
  paymentsClearing: number;
  cancelledOrdersCount: number;
  cancelledOrdersValue: number;
  totalWithdrawn: number;
};

type StatCardProps = {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  subtext?: string;
};

// ---------- Components ----------
const StatCard = ({ title, value, icon: Icon, subtext }: StatCardProps) => (
  <div className="bg-gray-700 p-4 rounded-lg">
    <div className="flex items-center text-gray-400 mb-2">
      <Icon className="w-4 h-4 mr-2" />
      <span className="text-sm font-medium">{title}</span>
    </div>
    <p className="text-2xl font-bold text-white">{value}</p>
    {subtext && <p className="text-xs text-gray-500 mt-1">{subtext}</p>}
  </div>
);

// ---------- Page ----------
export default function EarningsDetailsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState<Stats>({
    availableForWithdrawal: 0,
    earningsThisMonth: 0,
    avgSellingPrice: 0,
    activeOrdersCount: 0,
    activeOrdersValue: 0,
    paymentsClearing: 0,
    cancelledOrdersCount: 0,
    cancelledOrdersValue: 0,
    totalWithdrawn: 0,
  });
  const [recentWithdrawals, setRecentWithdrawals] = useState<Withdrawal[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setIsLoading(true);

    // ---------- Dummy Data ----------
    const dummyUser: User = { id: 1, name: "Jane Smith" };

    const now = new Date();
    const dummyOrders: Order[] = [
      {
        id: 1,
        seller_id: 1,
        status: "completed",
        amount: 250,
        commission: 25,
        updated_date: new Date(
          now.getTime() - 5 * 24 * 60 * 60 * 1000
        ).toISOString(), // 5 days ago
      },
      {
        id: 2,
        seller_id: 1,
        status: "completed",
        amount: 180,
        commission: 18,
        updated_date: new Date(
          now.getTime() - 1 * 24 * 60 * 60 * 1000
        ).toISOString(), // 1 day ago
      },
      {
        id: 3,
        seller_id: 1,
        status: "in_progress",
        amount: 300,
        commission: 30,
        updated_date: now.toISOString(),
      },
      {
        id: 4,
        seller_id: 1,
        status: "cancelled",
        amount: 150,
        commission: 15,
        updated_date: now.toISOString(),
      },
    ];

    const dummyWithdrawals: Withdrawal[] = [
      {
        id: 1,
        user_id: 1,
        amount: 200,
        status: "completed",
        created_date: new Date(
          now.getTime() - 10 * 24 * 60 * 60 * 1000
        ).toISOString(),
      },
      {
        id: 2,
        user_id: 1,
        amount: 120,
        status: "pending",
        created_date: new Date(
          now.getTime() - 2 * 24 * 60 * 60 * 1000
        ).toISOString(),
      },
    ];

    // ---------- Stats ----------
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const clearancePeriod = 3 * 24 * 60 * 60 * 1000;

    const newStats: Stats = {
      availableForWithdrawal: 0,
      earningsThisMonth: 0,
      avgSellingPrice: 0,
      activeOrdersCount: 0,
      activeOrdersValue: 0,
      paymentsClearing: 0,
      cancelledOrdersCount: 0,
      cancelledOrdersValue: 0,
      totalWithdrawn: dummyWithdrawals
        .filter((w) => w.status === "completed")
        .reduce((sum, w) => sum + w.amount, 0),
    };

    const completedOrders = dummyOrders.filter((o) => o.status === "completed");

    completedOrders.forEach((o) => {
      const orderDate = new Date(o.updated_date);
      const orderValue = o.amount - (o.commission || 0);

      if (orderDate >= firstDayOfMonth) {
        newStats.earningsThisMonth += orderValue;
      }

      if (now.getTime() - orderDate.getTime() > clearancePeriod) {
        newStats.availableForWithdrawal += orderValue;
      } else {
        newStats.paymentsClearing += orderValue;
      }
    });

    newStats.avgSellingPrice =
      completedOrders.length > 0
        ? completedOrders.reduce((sum, o) => sum + o.amount, 0) /
          completedOrders.length
        : 0;

    const activeOrders = dummyOrders.filter((o) =>
      ["accepted", "in_progress", "delivered"].includes(o.status)
    );
    newStats.activeOrdersCount = activeOrders.length;
    newStats.activeOrdersValue = activeOrders.reduce(
      (sum, o) => sum + o.amount,
      0
    );

    const cancelledOrders = dummyOrders.filter((o) => o.status === "cancelled");
    newStats.cancelledOrdersCount = cancelledOrders.length;
    newStats.cancelledOrdersValue = cancelledOrders.reduce(
      (sum, o) => sum + o.amount,
      0
    );

    setUser(dummyUser);
    setStats(newStats);
    setRecentWithdrawals(dummyWithdrawals);
    setIsLoading(false);
  };

  const handleWithdraw = () => {
    if (stats.availableForWithdrawal <= 0) {
      alert("No funds available for withdrawal.");
      return;
    }
    alert(`Withdrawing $${stats.availableForWithdrawal.toFixed(2)}`);
  };

  if (isLoading) {
    return (
      <div className="p-4 text-center text-gray-400 pb-24">
        Loading earnings...
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl pb-24 md:pb-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-white">Earnings</h1>
        <Button variant="outline" className="rounded-xl">
          <Download className="w-4 h-4 text-white mr-2" />
          <span className="text-white"> Download Report</span>
        </Button>
      </div>

      <Card className="bg-gray-800 border-gray-700 mb-8">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-white">Balance</CardTitle>
          <Button
            onClick={handleWithdraw}
            disabled={stats.availableForWithdrawal <= 0}
            className="bg-indigo-600 rounded-xl hover:bg-indigo-700"
          >
            Withdraw Funds
          </Button>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <p className="text-4xl font-bold text-white">
              ${stats.availableForWithdrawal.toFixed(2)}
            </p>
            <p className="text-sm text-gray-400">Available for withdrawal</p>
          </div>
          <Progress
            value={
              (stats.availableForWithdrawal /
                (stats.availableForWithdrawal + stats.paymentsClearing || 1)) *
              100
            }
            className="w-full bg-gray-700"
          />
          <div className="flex justify-between text-sm mt-2">
            <p className="text-gray-300">
              Total Balance: $
              {(stats.availableForWithdrawal + stats.paymentsClearing).toFixed(
                2
              )}
            </p>
            <p className="text-gray-400">
              Clearing: ${stats.paymentsClearing.toFixed(2)}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Overview Stats */}
      <Card className="bg-gray-800 border-gray-700 mb-8">
        <CardHeader>
          <CardTitle className="text-white flex items-center">
            <BarChart2 className="w-5 h-5 mr-3 text-purple-400" />
            Earnings Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <StatCard
              title="Available for withdrawal"
              value={`$${stats.availableForWithdrawal.toFixed(2)}`}
              icon={DollarSign}
            />
            <StatCard
              title="Earnings this month"
              value={`$${stats.earningsThisMonth.toFixed(2)}`}
              icon={DollarSign}
            />
            <StatCard
              title="Avg. selling price"
              value={`$${stats.avgSellingPrice.toFixed(2)}`}
              icon={BarChart2}
            />
            <StatCard
              title="Active orders"
              value={`${
                stats.activeOrdersCount
              } ($${stats.activeOrdersValue.toFixed(2)})`}
              icon={Banknote}
            />
            <StatCard
              title="Payments clearing"
              value={`$${stats.paymentsClearing.toFixed(2)}`}
              icon={Clock}
            />
            <StatCard
              title="Canceled orders"
              value={`${
                stats.cancelledOrdersCount
              } (-$${stats.cancelledOrdersValue.toFixed(2)})`}
              icon={Ban}
            />
          </div>
        </CardContent>
      </Card>

      {/* Recent Withdrawals */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Recent Withdrawals</CardTitle>
        </CardHeader>
        <CardContent>
          {recentWithdrawals.length > 0 ? (
            <ul className="space-y-3">
              {recentWithdrawals.map((w) => (
                <li
                  key={w.id}
                  className="flex justify-between items-center bg-gray-700 p-3 rounded-lg"
                >
                  <div>
                    <p className="font-semibold text-white">
                      ${w.amount.toFixed(2)}
                    </p>
                    <p className="text-xs text-gray-400">
                      {new Date(w.created_date).toLocaleDateString()}
                    </p>
                  </div>
                  <div
                    className={`text-xs font-bold px-2 py-1 rounded-full ${
                      w.status === "completed"
                        ? "bg-green-500/20 text-green-400"
                        : "bg-yellow-500/20 text-yellow-400"
                    }`}
                  >
                    {w.status}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-400 text-center py-4">
              No recent withdrawals.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
