"use client"; // Mark as client component

import React from "react";
import ReviewCard from "@/components/ReviewCard";
import { Star } from "lucide-react";
import { Review, ProfileReviewsListProps } from "@/types";

export default function ProfileReviewsList({
  reviews,
}: ProfileReviewsListProps) {
  // Empty state - no reviews to display
  if (reviews.length === 0) {
    return (
      <div className="text-center py-16">
        {/* Empty state icon */}
        <div className="w-24 h-24 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
          <Star className="w-12 h-12 text-gray-600" />
        </div>

        {/* Empty state title */}
        <h3 className="text-xl font-bold text-white mb-4">No Reviews Yet</h3>

        {/* Empty state description */}
        <p className="text-gray-400 mb-8 max-w-md mx-auto">
          Complete some orders to start receiving reviews from buyers
        </p>
      </div>
    );
  }

  return (
    // Reviews list container
    <div className="space-y-6">
      {reviews.map((review) => (
        <ReviewCard
          key={review._id}
          review={review}
          currentUserIsSeller={true}
        />
      ))}
    </div>
  );
}
