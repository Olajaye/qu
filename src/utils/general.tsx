export const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case "pending":
      return "bg-yellow-100 text-yellow-800 border-yellow-200"; // Waiting for payment
    case "paid":
      return "bg-blue-100 text-blue-800 border-blue-200"; // Payment confirmed
    case "in_progress":
      return "bg-indigo-100 text-indigo-800 border-indigo-200"; // Work started
    case "delivered":
      return "bg-purple-100 text-purple-800 border-purple-200"; // Work submitted
    case "delivered_accepted":
      return "bg-teal-100 text-teal-800 border-teal-200"; // Manually accepted
    case "delivered_auto_completed":
      return "bg-teal-50 text-teal-700 border-teal-100"; // Auto-accepted
    case "clearing":
      return "bg-orange-100 text-orange-800 border-orange-200"; // Funds in holding
    case "available_for_withdrawal":
      return "bg-green-100 text-green-800 border-green-200"; // Funds ready
    case "completed":
      return "bg-green-50 text-green-700 border-green-100"; // Fully completed
    case "cancelled":
      return "bg-red-100 text-red-800 border-red-200"; // Cancelled/refunded
    default:
      return "bg-gray-100 text-gray-800 border-gray-200"; // Unknown status
  }
};

export const formatPrice = (price: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(price);
};
