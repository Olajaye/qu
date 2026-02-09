"use client";

import { Search, Filter, MoreHorizontal, Download } from "lucide-react";
import { useEffect, useState } from "react";
import { useLazyGetAllOrdersQuery } from "@/api/admin";

interface Order {
  _id: string;
  gig: { title: string; description: string };
  buyer: { firstName: string; lastName: string; email: string };
  freelancer: { firstName: string; lastName: string; email: string };
  amount: number;
  status: string;
  createdAt: string;
  deliveryDateTime?: string;
  timestamps?: { deliveredAt?: string; acceptedAt?: string };
  paymentDetails: { provider: string; paypalOrderId: string };
}

export default function Page() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [getAllOrders] = useLazyGetAllOrdersQuery();

  useEffect(() => {
    setLoading(true);
    getAllOrders({})
      .unwrap()
      .then((res) => {
        if (Array.isArray(res)) {
          setOrders(res);
        } else if (Array.isArray(res.data)) {
          setOrders(res.data);
        } else if (Array.isArray(res.orders)) {
          setOrders(res.orders);
        } else {
          console.warn("Unexpected API response:", res);
          setOrders([]);
        }
      })
      .catch((error) => {
        console.error("Failed to fetch orders:", error);
        setOrders([]);
      })
      .finally(() => setLoading(false));
  }, [getAllOrders]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "delivered_accepted":
        return "bg-green-100 text-green-800";
      case "in_progress":
        return "bg-blue-100 text-blue-800";
      case "paid":
        return "bg-yellow-100 text-yellow-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      case "delivered":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatStatus = (status: string) => {
    switch (status) {
      case "delivered_accepted":
        return "Completed";
      case "in_progress":
        return "In Progress";
      case "paid":
        return "Pending";
      case "delivered":
        return "Delivered";
      default:
        return status;
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const filteredOrders = orders.filter((order) => {
    const term = searchTerm.toLowerCase();
    return (
      order._id.toLowerCase().includes(term) ||
      `${order.buyer.firstName} ${order.buyer.lastName}`
        .toLowerCase()
        .includes(term) ||
      `${order.freelancer.firstName} ${order.freelancer.lastName}`
        .toLowerCase()
        .includes(term) ||
      order.gig.title.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Orders</h1>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center space-x-2">
          <Download className="h-4 w-4" />
          <span>Export</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600">Total Orders</h3>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {orders.length}
          </p>
          <p className="text-sm text-green-600 mt-1">+12% from last month</p>
        </div>
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600">Completed</h3>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {orders.filter((o) => o.status === "delivered_accepted").length}
          </p>
          <p className="text-sm text-green-600 mt-1">80% completion rate</p>
        </div>
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600">In Progress</h3>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {orders.filter((o) => o.status === "in_progress").length}
          </p>
          <p className="text-sm text-blue-600 mt-1">13% of total</p>
        </div>
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600">Pending</h3>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {orders.filter((o) => o.status === "paid").length}
          </p>
          <p className="text-sm text-yellow-600 mt-1">7% of total</p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search orders..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button className="flex items-center space-x-2 px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-50">
              <Filter className="h-4 w-4" />
              <span>Filter</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-10">
            <div className="h-10 w-10 border-4 border-blue-300 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">
                    Order ID
                  </th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">
                    Customer
                  </th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">
                    Freelancer
                  </th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">
                    Service
                  </th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">
                    Amount
                  </th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">
                    Status
                  </th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">
                    Order Date
                  </th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">
                    Delivery Date
                  </th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr
                    key={order._id}
                    className="border-b border-gray-100 hover:bg-gray-50"
                  >
                    <td className="py-4 px-6 font-medium text-gray-900">
                      #{order._id.slice(-6)}
                    </td>
                    <td className="py-4 px-6 text-gray-900">
                      {order.buyer.firstName} {order.buyer.lastName}
                    </td>
                    <td className="py-4 px-6 text-gray-900">
                      {order.freelancer.firstName} {order.freelancer.lastName}
                    </td>
                    <td className="py-4 px-6 text-gray-900 truncate max-w-xs">
                      {order.gig.title}
                    </td>
                    <td className="py-4 px-6 text-gray-900">${order.amount}</td>
                    <td className="py-4 px-6">
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${getStatusColor(
                          order.status
                        )}`}
                      >
                        {formatStatus(order.status)}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-gray-900">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="py-4 px-6 text-gray-900">
                      {order.deliveryDateTime
                        ? formatDate(order.deliveryDateTime)
                        : "-"}
                    </td>
                    <td className="py-4 px-6">
                      <button
                        onClick={() =>
                          console.log(`Payout clicked for order ${order._id}`)
                        }
                        className="bg-green-600 text-white px-3 py-1 rounded-md hover:bg-green-700 text-sm"
                      >
                        Payout
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan={9} className="py-6 text-center text-gray-500">
                      No orders found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
