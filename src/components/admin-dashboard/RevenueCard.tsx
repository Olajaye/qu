"use client"

export default function RevenueChart() {
  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="p-6 pb-4">
        <h3 className="text-lg font-semibold text-gray-900">Revenue Overview</h3>
        <p className="text-sm text-gray-500">Monthly revenue for the last 6 months</p>
      </div>
      <div className="p-6 pt-0">
        <div className="h-[200px] w-full">
          <svg viewBox="0 0 400 200" className="w-full h-full">
            <defs>
              <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
              </linearGradient>
            </defs>
            <polyline
              fill="url(#gradient)"
              stroke="#3b82f6"
              strokeWidth="2"
              points="0,180 60,160 120,140 180,120 240,100 300,80 360,60 400,40"
            />
            <polyline
              fill="none"
              stroke="#3b82f6"
              strokeWidth="2"
              points="0,180 60,160 120,140 180,120 240,100 300,80 360,60 400,40"
            />
            <circle cx="60" cy="160" r="3" fill="#3b82f6" />
            <circle cx="120" cy="140" r="3" fill="#3b82f6" />
            <circle cx="180" cy="120" r="3" fill="#3b82f6" />
            <circle cx="240" cy="100" r="3" fill="#3b82f6" />
            <circle cx="300" cy="80" r="3" fill="#3b82f6" />
            <circle cx="360" cy="60" r="3" fill="#3b82f6" />
          </svg>
        </div>
        <div className="flex justify-between text-sm text-gray-500 mt-4">
          <span>Jan</span>
          <span>Feb</span>
          <span>Mar</span>
          <span>Apr</span>
          <span>May</span>
          <span>Jun</span>
        </div>
      </div>
    </div>
  )
}
