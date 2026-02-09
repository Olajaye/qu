
import { Search, Filter, MoreHorizontal, Download, CreditCard } from "lucide-react"
import { dummyPayments } from "@/constant/admin-users"

export default function Payments() {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "Completed":
        return "bg-green-100 text-green-800"
      case "Pending":
        return "bg-yellow-100 text-yellow-800"
      case "Refunded":
        return "bg-red-100 text-red-800"
      case "Failed":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
   
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Payments</h1>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center space-x-2">
            <Download className="h-4 w-4" />
            <span>Export</span>
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-sm font-medium text-gray-600">Total Revenue</h3>
            <p className="text-2xl font-bold text-gray-900 mt-2">$45,231.89</p>
            <p className="text-sm text-green-600 mt-1">+20.1% from last month</p>
          </div>
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-sm font-medium text-gray-600">Platform Fees</h3>
            <p className="text-2xl font-bold text-gray-900 mt-2">$2,261.59</p>
            <p className="text-sm text-gray-600 mt-1">5% average fee</p>
          </div>
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-sm font-medium text-gray-600">Pending Payments</h3>
            <p className="text-2xl font-bold text-gray-900 mt-2">$3,456.78</p>
            <p className="text-sm text-yellow-600 mt-1">12 pending transactions</p>
          </div>
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-sm font-medium text-gray-600">Refunds</h3>
            <p className="text-2xl font-bold text-gray-900 mt-2">$1,234.56</p>
            <p className="text-sm text-red-600 mt-1">2.7% refund rate</p>
          </div>
        </div>

        {/* Payments Table */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search payments..."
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
                  <th className="text-left py-3 px-6 font-medium text-gray-600">Payment ID</th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">Order</th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">Customer</th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">Seller</th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">Amount</th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">Fee</th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">Net</th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">Method</th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">Status</th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">Date</th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {dummyPayments.map((payment) => (
                  <tr key={payment.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-6 font-medium text-gray-900">{payment.id}</td>
                    <td className="py-4 px-6 text-gray-900">{payment.orderId}</td>
                    <td className="py-4 px-6 text-gray-900">{payment.customer}</td>
                    <td className="py-4 px-6 text-gray-900">{payment.seller}</td>
                    <td className="py-4 px-6 text-gray-900">{payment.amount}</td>
                    <td className="py-4 px-6 text-gray-900">{payment.fee}</td>
                    <td className="py-4 px-6 text-gray-900">{payment.net}</td>
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-2">
                        <CreditCard className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-900">{payment.method}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(payment.status)}`}>
                        {payment.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-gray-900">{payment.date}</td>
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
