"use client" 

import { TrendingUp, TrendingDown, Users, DollarSign, ShoppingBag, MessageSquare } from "lucide-react"

export default function OverviewCards() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="flex flex-row items-center justify-between space-y-0 p-6 pb-2">
          <h3 className="text-sm font-medium text-gray-600">Total Revenue</h3>
          <DollarSign className="h-4 w-4 text-gray-400" />
        </div>
        <div className="p-6 pt-0">
          <div className="text-2xl font-bold text-gray-900">$45,231.89</div>
          <div className="flex items-center space-x-2 text-xs text-gray-500">
            <TrendingUp className="h-3 w-3 text-green-500" />
            <span className="text-green-500">+20.1%</span>
            <span>from last month</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="flex flex-row items-center justify-between space-y-0 p-6 pb-2">
          <h3 className="text-sm font-medium text-gray-600">Active Users</h3>
          <Users className="h-4 w-4 text-gray-400" />
        </div>
        <div className="p-6 pt-0">
          <div className="text-2xl font-bold text-gray-900">2,350</div>
          <div className="flex items-center space-x-2 text-xs text-gray-500">
            <TrendingUp className="h-3 w-3 text-green-500" />
            <span className="text-green-500">+180</span>
            <span>from last month</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="flex flex-row items-center justify-between space-y-0 p-6 pb-2">
          <h3 className="text-sm font-medium text-gray-600">Total Orders</h3>
          <ShoppingBag className="h-4 w-4 text-gray-400" />
        </div>
        <div className="p-6 pt-0">
          <div className="text-2xl font-bold text-gray-900">12,234</div>
          <div className="flex items-center space-x-2 text-xs text-gray-500">
            <TrendingDown className="h-3 w-3 text-red-500" />
            <span className="text-red-500">-19</span>
            <span>from last month</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="flex flex-row items-center justify-between space-y-0 p-6 pb-2">
          <h3 className="text-sm font-medium text-gray-600">Support Tickets</h3>
          <MessageSquare className="h-4 w-4 text-gray-400" />
        </div>
        <div className="p-6 pt-0">
          <div className="text-2xl font-bold text-gray-900">573</div>
          <div className="flex items-center space-x-2 text-xs text-gray-500">
            <span className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded-full">23 urgent</span>
          </div>
        </div>
      </div>
    </div>
  )
}
