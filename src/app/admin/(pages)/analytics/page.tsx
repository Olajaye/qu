"use client"

import { TrendingUp, TrendingDown, Users, DollarSign, Eye } from "lucide-react"

export default function Analytics() {
  return (

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
          <div className="flex items-center space-x-2">
            <select className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option>Last 7 days</option>
              <option>Last 30 days</option>
              <option>Last 90 days</option>
            </select>
          </div>
        </div>

        {/* Metrics Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-600">Page Views</h3>
              <Eye className="h-4 w-4 text-gray-400" />
            </div>
            <div className="mt-2">
              <div className="text-2xl font-bold text-gray-900">124,567</div>
              <div className="flex items-center space-x-2 text-xs text-gray-500">
                <TrendingUp className="h-3 w-3 text-green-500" />
                <span className="text-green-500">+15.3%</span>
                <span>from last week</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-600">Conversion Rate</h3>
              <TrendingUp className="h-4 w-4 text-gray-400" />
            </div>
            <div className="mt-2">
              <div className="text-2xl font-bold text-gray-900">3.24%</div>
              <div className="flex items-center space-x-2 text-xs text-gray-500">
                <TrendingUp className="h-3 w-3 text-green-500" />
                <span className="text-green-500">+0.4%</span>
                <span>from last week</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-600">Avg. Order Value</h3>
              <DollarSign className="h-4 w-4 text-gray-400" />
            </div>
            <div className="mt-2">
              <div className="text-2xl font-bold text-gray-900">$187.50</div>
              <div className="flex items-center space-x-2 text-xs text-gray-500">
                <TrendingDown className="h-3 w-3 text-red-500" />
                <span className="text-red-500">-2.1%</span>
                <span>from last week</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-600">Customer Satisfaction</h3>
              <Users className="h-4 w-4 text-gray-400" />
            </div>
            <div className="mt-2">
              <div className="text-2xl font-bold text-gray-900">4.8/5</div>
              <div className="flex items-center space-x-2 text-xs text-gray-500">
                <TrendingUp className="h-3 w-3 text-green-500" />
                <span className="text-green-500">+0.2</span>
                <span>from last week</span>
              </div>
            </div>
          </div>
        </div>

        {/* Traffic Sources & Top Categories */}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Traffic Sources</h3>
            </div>
            <div className="p-6 space-y-4">
              {[
                { label: "Direct", percent: 45, color: "bg-blue-600" },
                { label: "Search Engines", percent: 32, color: "bg-green-600" },
                { label: "Social Media", percent: 18, color: "bg-purple-600" },
                { label: "Email", percent: 5, color: "bg-yellow-600" },
              ].map((source) => (
                <div key={source.label} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{source.label}</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div className={`${source.color} h-2 rounded-full`} style={{ width: `${source.percent}%` }}></div>
                    </div>
                    <span className="text-sm font-medium text-gray-900">{source.percent}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Top Categories</h3>
            </div>
            <div className="p-6 space-y-4">
              {[
                { category: "Graphic Design", revenue: "$12,340" },
                { category: "Web Development", revenue: "$9,876" },
                { category: "Digital Marketing", revenue: "$7,654" },
                { category: "Writing & Translation", revenue: "$5,432" },
                { category: "Video & Animation", revenue: "$4,321" },
              ].map((item) => (
                <div key={item.category} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{item.category}</span>
                  <span className="text-sm font-medium text-gray-900">{item.revenue}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Revenue Trend */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Revenue Trend</h3>
          </div>
          <div className="p-6">
            <div className="h-64 flex items-end justify-between space-x-2">
              {[40, 65, 45, 80, 60, 90, 75, 85, 70, 95, 80, 100].map((height, index) => (
                <div key={index} className="flex-1 bg-blue-600 rounded-t" style={{ height: `${height}%` }}></div>
              ))}
            </div>
            <div className="flex justify-between text-sm text-gray-500 mt-4">
              {["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((month) => (
                <span key={month}>{month}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

  )
}
