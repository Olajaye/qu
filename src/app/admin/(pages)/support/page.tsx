
import { Search, Filter, MoreHorizontal, MessageSquare, Clock, CheckCircle } from "lucide-react";
import { tickets } from "@/constant/admin-users";

const getStatusColor = (status: string) => {
  switch (status) {
    case "Open":
      return "bg-red-100 text-red-800";
    case "In Progress":
      return "bg-blue-100 text-blue-800";
    case "Resolved":
      return "bg-green-100 text-green-800";
    case "Closed":
      return "bg-gray-100 text-gray-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case "High":
      return "bg-red-100 text-red-800";
    case "Medium":
      return "bg-yellow-100 text-yellow-800";
    case "Low":
      return "bg-green-100 text-green-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

export default function Page() {
  return (

      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Support</h1>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center space-x-2">
            <MessageSquare className="h-4 w-4" />
            <span>New Ticket</span>
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center space-x-2">
              <MessageSquare className="h-5 w-5 text-red-500" />
              <h3 className="text-sm font-medium text-gray-600">Open Tickets</h3>
            </div>
            <p className="text-2xl font-bold text-gray-900 mt-2">23</p>
            <p className="text-sm text-red-600 mt-1">Needs attention</p>
          </div>
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-blue-500" />
              <h3 className="text-sm font-medium text-gray-600">In Progress</h3>
            </div>
            <p className="text-2xl font-bold text-gray-900 mt-2">45</p>
            <p className="text-sm text-blue-600 mt-1">Being worked on</p>
          </div>
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <h3 className="text-sm font-medium text-gray-600">Resolved Today</h3>
            </div>
            <p className="text-2xl font-bold text-gray-900 mt-2">12</p>
            <p className="text-sm text-green-600 mt-1">Great progress!</p>
          </div>
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-sm font-medium text-gray-600">Avg. Response Time</h3>
            <p className="text-2xl font-bold text-gray-900 mt-2">2.4h</p>
            <p className="text-sm text-green-600 mt-1">-15min from yesterday</p>
          </div>
        </div>

        {/* Tickets Table */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search tickets..."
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
                  <th className="text-left py-3 px-6 font-medium text-gray-600">Ticket ID</th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">Subject</th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">Customer</th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">Priority</th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">Status</th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">Assignee</th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">Last Update</th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((ticket) => (
                  <tr key={ticket.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-6 font-medium text-gray-900">{ticket.id}</td>
                    <td className="py-4 px-6 text-gray-900">{ticket.subject}</td>
                    <td className="py-4 px-6 text-gray-900">{ticket.customer}</td>
                    <td className="py-4 px-6">
                      <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(ticket.priority)}`}>
                        {ticket.priority}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(ticket.status)}`}>
                        {ticket.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-gray-900">{ticket.assignee}</td>
                    <td className="py-4 px-6 text-gray-900">{ticket.lastUpdate}</td>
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

  );
}
