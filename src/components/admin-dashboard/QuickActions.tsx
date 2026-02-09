"use client"

import { UserPlus, Ban, DollarSign, MessageSquare, AlertTriangle, FileText } from "lucide-react"

export default function QuickActions() {
  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="p-6 pb-4">
        <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
        <p className="text-sm text-gray-500">Common administrative tasks</p>
      </div>
      <div className="p-6 pt-0 space-y-2">
        <button className="flex items-center w-full px-3 py-2 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
          <UserPlus className="mr-3 h-4 w-4" />
          Add New User
        </button>
        <button className="flex items-center w-full px-3 py-2 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
          <Ban className="mr-3 h-4 w-4" />
          Suspend Account
        </button>
        <button className="flex items-center w-full px-3 py-2 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
          <DollarSign className="mr-3 h-4 w-4" />
          Process Refund
        </button>
        <button className="flex items-center w-full px-3 py-2 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
          <MessageSquare className="mr-3 h-4 w-4" />
          Send Announcement
        </button>
        <button className="flex items-center w-full px-3 py-2 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
          <AlertTriangle className="mr-3 h-4 w-4" />
          Review Reports
        </button>
        <button className="flex items-center w-full px-3 py-2 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
          <FileText className="mr-3 h-4 w-4" />
          Generate Report
        </button>
      </div>
    </div>
  )
}
