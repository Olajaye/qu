"use client";

import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  BarChart2,
  Eye,
  MousePointerClick,
  Percent,
  TrendingUp,
  DollarSign,
} from "lucide-react";

// ---------- Types ----------
type User = {
  id: number;
  name: string;
};

type Service = {
  id: number;
  title: string;
  category: string;
  view_count?: number;
  click_count?: number;
  rating?: number;
};

type Order = {
  id: number;
  seller_id: number;
  status: "pending" | "complete" | "cancelled";
  amount: number;
  commission?: number;
};

type Analytics = {
  totalImpressions: number;
  totalClicks: number;
  conversionRate: number;
  totalEarnings: number;
  avgOrderValue: number;
  totalOrders: number;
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
export default function SellerAnalyticsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [analytics, setAnalytics] = useState<Analytics>({
    totalImpressions: 0,
    totalClicks: 0,
    conversionRate: 0,
    totalEarnings: 0,
    avgOrderValue: 0,
    totalOrders: 0,
  });

  useEffect(() => {
    loadAnalyticsData();
  }, []);

  const loadAnalyticsData = () => {
    setIsLoading(true);

    // ---------- Dummy Data ----------
    const dummyUser: User = { id: 1, name: "John Doe" };

    const dummyServices: Service[] = [
      {
        id: 1,
        title: "Logo Design",
        category: "Design",
        view_count: 1200,
        click_count: 230,
        rating: 4.8,
      },
      {
        id: 2,
        title: "Web Development",
        category: "Programming",
        view_count: 900,
        click_count: 150,
        rating: 4.9,
      },
    ];

    const dummyOrders: Order[] = [
      { id: 1, seller_id: 1, status: "complete", amount: 200, commission: 20 },
      { id: 2, seller_id: 1, status: "complete", amount: 150, commission: 15 },
      { id: 3, seller_id: 1, status: "pending", amount: 300, commission: 30 },
    ];

    // ---------- Analytics ----------
    const totalImpressions = dummyServices.reduce(
      (sum, s) => sum + (s.view_count || 0),
      0
    );
    const totalClicks = dummyServices.reduce(
      (sum, s) => sum + (s.click_count || 0),
      0
    );
    const conversionRate =
      totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;

    const completedOrders = dummyOrders.filter((o) => o.status === "complete");
    const totalEarnings = completedOrders.reduce(
      (sum, o) => sum + (o.amount - (o.commission || 0)),
      0
    );
    const avgOrderValue =
      completedOrders.length > 0
        ? completedOrders.reduce((sum, o) => sum + o.amount, 0) /
          completedOrders.length
        : 0;
    const totalOrders = dummyOrders.length;

    setUser(dummyUser);
    setServices(dummyServices);
    setOrders(dummyOrders);
    setAnalytics({
      totalImpressions,
      totalClicks,
      conversionRate,
      totalEarnings,
      avgOrderValue,
      totalOrders,
    });

    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-800 rounded w-1/4 mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-32 bg-gray-800 rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl pb-24 md:pb-8">
      <h1 className="text-3xl font-bold text-white mb-8">
        Analytics Dashboard
      </h1>

      {/* Overview Stats */}
      <Card className="bg-gray-800 border-gray-700 mb-8">
        <CardHeader>
          <CardTitle className="text-white flex items-center">
            <BarChart2 className="w-5 h-5 mr-3 text-purple-400" />
            Performance Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard
              title="Total Impressions"
              value={analytics.totalImpressions.toLocaleString()}
              icon={Eye}
            />
            <StatCard
              title="Total Clicks"
              value={analytics.totalClicks.toLocaleString()}
              icon={MousePointerClick}
            />
            <StatCard
              title="Conversion Rate"
              value={`${analytics.conversionRate.toFixed(1)}%`}
              icon={Percent}
            />
            <StatCard
              title="Total Earnings"
              value={`$${analytics.totalEarnings.toFixed(2)}`}
              icon={DollarSign}
            />
            <StatCard
              title="Avg Order Value"
              value={`$${analytics.avgOrderValue.toFixed(2)}`}
              icon={TrendingUp}
            />
            <StatCard
              title="Total Orders"
              value={analytics.totalOrders}
              icon={BarChart2}
            />
          </div>
        </CardContent>
      </Card>

      {/* Service Performance */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Service Performance</CardTitle>
        </CardHeader>
        <CardContent>
          {services.length > 0 ? (
            <div className="space-y-4">
              {services.map((service) => (
                <div
                  key={service.id}
                  className="flex items-center justify-between p-4 bg-gray-700 rounded-lg"
                >
                  <div>
                    <h3 className="font-semibold text-white">
                      {service.title}
                    </h3>
                    <p className="text-sm text-gray-400">{service.category}</p>
                  </div>
                  <div className="flex space-x-6 text-sm">
                    <div className="text-center">
                      <p className="text-gray-400">Views</p>
                      <p className="font-semibold text-white">
                        {service.view_count || 0}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-gray-400">Clicks</p>
                      <p className="font-semibold text-white">
                        {service.click_count || 0}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-gray-400">Rating</p>
                      <p className="font-semibold text-white">
                        {service.rating?.toFixed(1) || "5.0"}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-400">No services to analyze yet.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
