"use client";

import {
  Search,
  Filter,
  UserPlus,
  X,
  Check,
} from "lucide-react";
import {
  useActivateUserMutation,
  useDeactivateUserMutation,
  useLazyGetAllUserQuery,
} from "@/api/admin";
import { useEffect, useState } from "react";
import { User } from "@/store/userSlice";

export default function Page() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true); // ✅ loading state
  const [activateUser] = useActivateUserMutation();
  const [deactivateUser] = useDeactivateUserMutation();
  const [getAllUsers] = useLazyGetAllUserQuery();

  useEffect(() => {
    setLoading(true);
    getAllUsers({})
      .unwrap()
      .then((res) => {
        setUsers(res.data);
      })
      .finally(() => {
        setLoading(false); // ✅ stop loading
      });
  }, []);

  const handleUserStatusChange = async (
    userId: string,
    newStatus: "ACTIVE" | "INACTIVE" | "PENDING"
  ) => {
    try {
      setUsers((prevUsers) =>
        prevUsers.map((user) =>
          user._id === userId ? { ...user, status: newStatus } : user
        )
      );

      if (newStatus === "ACTIVE") {
        await activateUser(userId).unwrap();
      } else {
        await deactivateUser(userId).unwrap();
      }
    } catch (error) {
      console.error("Error updating user status:", error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "bg-green-100 text-green-800";
      case "INACTIVE":
        return "bg-red-100 text-red-800";
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Users</h1>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center space-x-2">
          <UserPlus className="h-4 w-4" />
          <span>Add User</span>
        </button>
      </div>

      <div className="bg-white rounded-lg text-black border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search users..."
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

        {/* Users Table */}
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
                    User
                  </th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">
                    Join Date
                  </th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">
                    Status
                  </th>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr
                    key={user._id}
                    className="border-b border-gray-100 hover:bg-gray-50"
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                          <span className="text-sm font-medium text-gray-600">
                            {user.firstName
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            {user.firstName} {user.lastName}
                          </p>
                          <p className="text-sm text-gray-500">{user.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-6 text-gray-900">
                      {formatDateTime(user.createdAt)}
                    </td>

                    <td className="py-4 px-6">
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${getStatusColor(
                          user.status
                        )}`}
                      >
                        {user.status}
                      </span>
                    </td>

                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-2">
                        {user.status === "ACTIVE" ? (
                          <button
                            onClick={() =>
                              handleUserStatusChange(user._id, "INACTIVE")
                            }
                            className="px-3 py-1 bg-red-100 text-red-800 rounded-md text-sm hover:bg-red-200 flex items-center"
                          >
                            <X className="h-4 w-4 mr-1" />
                            Deactivate
                          </button>
                        ) : user.status === "PENDING" ? (
                          <div className="flex space-x-2">
                            <button
                              onClick={() =>
                                handleUserStatusChange(user._id, "ACTIVE")
                              }
                              className="px-3 py-1 bg-green-100 text-green-800 rounded-md text-sm hover:bg-green-200 flex items-center"
                            >
                              <Check className="h-4 w-4 mr-1" />
                              Approve
                            </button>
                            <button
                              onClick={() =>
                                handleUserStatusChange(user._id, "INACTIVE")
                              }
                              className="px-3 py-1 bg-red-100 text-red-800 rounded-md text-sm hover:bg-red-200 flex items-center"
                            >
                              <X className="h-4 w-4 mr-1" />
                              Reject
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() =>
                              handleUserStatusChange(user._id, "ACTIVE")
                            }
                            className="px-3 py-1 bg-green-100 text-green-800 rounded-md text-sm hover:bg-green-200 flex items-center"
                          >
                            <Check className="h-4 w-4 mr-1" />
                            Activate
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  const options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZoneName: "short",
  };
  return new Intl.DateTimeFormat("en-US", options).format(date);
}
