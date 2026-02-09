"use client"


import { Search, Filter, MoreHorizontal, Bell, Send, Settings } from "lucide-react"

import { notifications } from "@/constant/admin-users"

export default function NotificationsPage() {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "Sent":
        return "bg-green-100 text-green-800"
      case "Scheduled":
        return "bg-blue-100 text-blue-800"
      case "Draft":
        return "bg-yellow-100 text-yellow-800"
      case "Failed":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "Critical":
        return "bg-red-100 text-red-800"
      case "High":
        return "bg-orange-100 text-orange-800"
      case "Medium":
        return "bg-yellow-100 text-yellow-800"
      case "Low":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (

      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
          <div className="flex items-center space-x-2">
            <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center space-x-2">
              <Send className="h-4 w-4" />
              <span>Send Notification</span>
            </button>
            <button className="border border-gray-300 px-4 py-2 rounded-md hover:bg-gray-50 flex items-center space-x-2">
              <Settings className="h-4 w-4" />
              <span>Settings</span>
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-4">
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center space-x-2">
              <Send className="h-5 w-5 text-green-500" />
              <h3 className="text-sm font-medium text-gray-600">Sent Today</h3>
            </div>
            <p className="text-2xl font-bold text-gray-900 mt-2">1,234</p>
            <p className="text-sm text-green-600 mt-1">+15% from yesterday</p>
          </div>
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center space-x-2">
              <Bell className="h-5 w-5 text-blue-500" />
              <h3 className="text-sm font-medium text-gray-600">Scheduled</h3>
            </div>
            <p className="text-2xl font-bold text-gray-900 mt-2">45</p>
            <p className="text-sm text-blue-600 mt-1">Upcoming notifications</p>
          </div>
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center space-x-2">
              <Settings className="h-5 w-5 text-yellow-500" />
              <h3 className="text-sm font-medium text-gray-600">Drafts</h3>
            </div>
            <p className="text-2xl font-bold text-gray-900 mt-2">12</p>
            <p className="text-sm text-yellow-600 mt-1">Pending review</p>
          </div>
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-sm font-medium text-gray-600">Open Rate</h3>
            <p className="text-2xl font-bold text-gray-900 mt-2">78.5%</p>
            <p className="text-sm text-green-600 mt-1">+2.3% from last week</p>
          </div>
        </div>

        {/* Notifications Table */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search notifications..."
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button className="flex items-center space-x-2 px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-50">
                  <Filter className="h-4 w-4" />
                  <span>Filter</span>
                </button>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">Type</th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">Title</th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">Recipients</th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">Priority</th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">Status</th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">Date</th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {notifications.map((notification) => (
                  <tr key={notification.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-6 text-gray-900">{notification.type}</td>
                    <td className="py-4 px-6">
                      <div>
                        <p className="font-medium text-gray-900">{notification.title}</p>
                        <p className="text-sm text-gray-500 truncate max-w-xs">{notification.message}</p>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-gray-900">{notification.recipients}</td>
                    <td className="py-4 px-6">
                      <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(notification.priority)}`}>
                        {notification.priority}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(notification.status)}`}>
                        {notification.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-gray-900">{notification.date}</td>
                    <td className="py-4 px-6">
                      <button className="p-2 hover:bg-gray-100 rounded-md">
                        <MoreHorizontal className="h-4 w-4 text-gray-400" />
                      </button>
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
