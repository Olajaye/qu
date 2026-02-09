"use client" // Client component for rendering interactive UI

const topSellers = [
  {
    name: "Sarah Wilson",
    category: "Web Development",
    revenue: "$12,234",
    orders: 45,
    rating: 4.9,
  },
  {
    name: "Mike Chen",
    category: "Graphic Design",
    revenue: "$8,567",
    orders: 32,
    rating: 4.8,
  },
  {
    name: "Emma Davis",
    category: "Digital Marketing",
    revenue: "$7,890",
    orders: 28,
    rating: 4.7,
  },
  {
    name: "James Brown",
    category: "Video Editing",
    revenue: "$6,543",
    orders: 24,
    rating: 4.9,
  },
]

export default function TopSellers() {
  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="p-6 pb-4">
        <h3 className="text-lg font-semibold text-gray-900">Top Sellers</h3>
        <p className="text-sm text-gray-500">Best performing sellers this month</p>
      </div>
      <div className="p-6 pt-0 space-y-4">
        {topSellers.map((seller, index) => (
          <div key={seller.name} className="flex items-center space-x-4">
            {/* Rank Number */}
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-sm font-medium text-gray-600">
              {index + 1}
            </div>

            {/* Avatar Initials */}
            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
              <span className="text-sm font-medium text-gray-600">
                {seller.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </span>
            </div>

            {/* Seller Info */}
            <div className="flex-1 space-y-1">
              <p className="text-sm font-medium leading-none text-gray-900">{seller.name}</p>
              <p className="text-sm text-gray-500">{seller.category}</p>
            </div>

            {/* Revenue & Stats */}
            <div className="text-right space-y-1">
              <p className="text-sm font-medium text-gray-900">{seller.revenue}</p>
              <div className="flex items-center space-x-2">
                <span className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded-full">★ {seller.rating}</span>
                <span className="text-xs text-gray-500">{seller.orders} orders</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
