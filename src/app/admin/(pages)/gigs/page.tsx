"use client";

import { Search, Filter } from "lucide-react";
import { useState, useEffect } from "react";
import { useLazyGetGigsQuery } from "@/api/admin";
import { Gig } from "@/types/gig";

export default function Page() {
  const [getGigs, { data: gigs = [] }] = useLazyGetGigsQuery();
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  // Fetch gigs when component mounts
  useEffect(() => {
    setLoading(true);
    getGigs(undefined)
      .unwrap()
      .catch((err) => {
        console.error("Failed to fetch gigs:", err);
      })
      .finally(() => setLoading(false));
  }, [getGigs]);

  const getStatusColor = (is_active?: Gig["is_active"]) => {
    switch (is_active) {
      case "ACTIVE":
        return "bg-green-100 text-green-800";
      case "PAUSED":
        return "bg-yellow-100 text-yellow-800";
      case "DELETED":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (gig: { createdAt?: string; created_at?: string }) => {
    const dateString = gig.createdAt || gig.created_at;
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const filteredGigs = gigs.filter((gig: Gig) =>
    gig.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Gigs</h1>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600">Total Gigs</h3>
          <p className="text-2xl font-bold text-gray-900 mt-2">{gigs.length}</p>
        </div>
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600">Active Gigs</h3>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {gigs.filter((g: Gig) => g.is_active === "ACTIVE").length}
          </p>
        </div>
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600">Paused Gigs</h3>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {gigs.filter((g: Gig) => g.is_active === "PAUSED").length}
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search gigs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button className="flex items-center space-x-2 px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-50">
              <Filter className="h-4 w-4" />
              <span>Filter</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-10">
            <div className="h-10 w-10 border-4 border-blue-300 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">
                    Gig Title
                  </th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">
                    Category
                  </th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">
                    Price
                  </th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">
                    Status
                  </th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">
                    Created At
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredGigs.length > 0 ? (
                  filteredGigs.map((gig: Gig) => (
                    <tr
                      key={gig._id}
                      className="border-b border-gray-100 hover:bg-gray-50"
                    >
                      <td className="py-4 px-6 font-medium text-gray-900">
                        {gig.title}
                      </td>
                      <td className="py-4 px-6 text-gray-900">
                        {gig.category}
                      </td>
                      <td className="py-4 px-6 text-gray-900">
                        ${gig.price / 100}
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`px-2 py-1 text-xs rounded-full ${getStatusColor(
                            gig.is_active
                          )}`}
                        >
                          {gig.is_active}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-gray-900">
                        {formatDate(gig)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-gray-500">
                      No gigs found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
