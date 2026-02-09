"use client" // Client component for rendering interactive UI

const orders = [
  {
    id: "ORD-001",
    customer: "Olivia Martin",
    seller: "Alex Johnson",
    service: "Logo Design",
    amount: "$79.00",
    status: "completed",
  },
  {
    id: "ORD-002",
    customer: "Jackson Lee",
    seller: "Sarah Wilson",
    service: "Website Development",
    amount: "$399.00",
    status: "in-progress",
  },
  {
    id: "ORD-003",
    customer: "Isabella Nguyen",
    seller: "Mike Chen",
    service: "Content Writing",
    amount: "$299.00",
    status: "pending",
  },
  {
    id: "ORD-004",
    customer: "William Kim",
    seller: "Emma Davis",
    service: "Social Media Management",
    amount: "$199.00",
    status: "completed",
  },
  {
    id: "ORD-005",
    customer: "Sofia Davis",
    seller: "James Brown",
    service: "Video Editing",
    amount: "$149.00",
    status: "cancelled",
  },
]

export default function RecentOrders() {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800"
      case "in-progress":
        return "bg-blue-100 text-blue-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "cancelled":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="p-6 pb-4">
        <h3 className="text-lg font-semibold text-gray-900">Recent Orders</h3>
        <p className="text-sm text-gray-500">You have 256 orders this month.</p>
      </div>
      <div className="p-6 pt-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-medium text-gray-600">Order</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Customer</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Service</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Amount</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-gray-100">
                  <td className="py-3 px-4 font-medium text-gray-900">{order.id}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-gray-600">
                          {order.customer
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </span>
                      </div>
                      <span className="text-gray-900">{order.customer}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-gray-900">{order.service}</td>
                  <td className="py-3 px-4 text-gray-900">{order.amount}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
