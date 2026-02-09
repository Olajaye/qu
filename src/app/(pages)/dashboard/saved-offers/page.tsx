"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Heart } from "lucide-react";

// ---- Dummy User ----
const dummyUser = {
  id: 1,
  name: "John Doe",
};

export default function SavedOffersPage() {
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate async loading
    setTimeout(() => {
      setUser(dummyUser); // comment this line out to test "not logged in"
      setIsLoading(false);
    }, 500);
  }, []);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-800 rounded w-1/4 mb-8" />
          <div className="h-64 bg-gray-800 rounded-lg" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <Card className="bg-gray-800 border-gray-700 max-w-md mx-auto">
          <CardContent className="p-8">
            <h1 className="text-2xl font-bold text-white mb-4">Please log in</h1>
            <p className="text-gray-400">
              You need to be logged in to view your saved offers.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl pb-24 md:pb-8">
      <h1 className="text-3xl font-bold text-white mb-8">Saved Offers</h1>

      <Card className="bg-gray-800 border-gray-700">
        <CardContent className="p-12 text-center">
          <Heart className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">
            No Saved Offers Yet
          </h3>
          <p className="text-gray-400 mb-6">
            When you find offers you like, you can save them here for easy access later.
          </p>
          <p className="text-sm text-gray-500">
            This feature is coming soon! Stay tuned for updates.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
