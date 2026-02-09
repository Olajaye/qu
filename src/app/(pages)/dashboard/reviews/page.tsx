"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Star,
  CornerDownRight,
  ArrowLeft,
  MessageSquare,
} from "lucide-react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

// ---- Dummy Data ----
const dummyUser = {
  id: 1,
  name: "John Doe",
};

const dummyReviews = [
  {
    id: 1,
    buyer_name: "Alice",
    buyer_avatar: "",
    rating: 5,
    comment: "Excellent service, highly recommended!",
    created_date: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    seller_response: "",
  },
  {
    id: 2,
    buyer_name: "Bob",
    buyer_avatar: "",
    rating: 4,
    comment: "Great work, but delivery was a bit late.",
    created_date: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    seller_response: "Thanks for the feedback, I’ll improve delivery time!",
  },
];

export default function ReviewsPage() {
  const [user, setUser] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [respondingTo, setRespondingTo] = useState<number | null>(null);
  const [response, setResponse] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // simulate loading
    setTimeout(() => {
      setUser(dummyUser);
      setReviews(
        dummyReviews.sort(
          (a, b) =>
            new Date(b.created_date).getTime() -
            new Date(a.created_date).getTime()
        )
      );
      setIsLoading(false);
    }, 500);
  }, []);

  const handleRespond = (reviewId: number) => {
    if (!response.trim()) return;

    setIsSubmitting(true);
    setTimeout(() => {
      setReviews((prev) =>
        prev.map((r) =>
          r.id === reviewId ? { ...r, seller_response: response } : r
        )
      );
      setRespondingTo(null);
      setResponse("");
      setIsSubmitting(false);
    }, 1000);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-800 rounded w-1/4 mb-8" />
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-32 bg-gray-800 rounded-lg" />
            ))}
          </div>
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
              You need to be logged in to view your reviews.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <Link href="/dashboard" className="text-gray-400 hover:text-white">
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-white">My Reviews</h1>
            <p className="text-gray-400">Manage your customer feedback</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-6 text-center">
            <div className="text-3xl font-bold text-white mb-2">
              {reviews.length}
            </div>
            <p className="text-gray-400">Total Reviews</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-6 text-center">
            <div className="flex items-center justify-center mb-2">
              <Star className="w-8 h-8 text-yellow-400 fill-yellow-400 mr-2" />
              <span className="text-3xl font-bold text-white">
                {avgRating.toFixed(1)}
              </span>
            </div>
            <p className="text-gray-400">Average Rating</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-6 text-center">
            <div className="text-3xl font-bold text-white mb-2">
              {reviews.filter((r) => !r.seller_response).length}
            </div>
            <p className="text-gray-400">Awaiting Response</p>
          </CardContent>
        </Card>
      </div>

      {/* Reviews */}
      <div className="space-y-6">
        {reviews.length === 0 ? (
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-12 text-center">
              <MessageSquare className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">
                No Reviews Yet
              </h3>
              <p className="text-gray-400 mb-6">
                Complete some orders to start receiving reviews from your
                customers.
              </p>
              <Link href="/dashboard">
                <Button className="bg-indigo-600 hover:bg-indigo-700">
                  View Active Orders
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          reviews.map((review) => (
            <Card key={review.id} className="bg-gray-800 border-gray-700">
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={review.buyer_avatar} />
                    <AvatarFallback className="bg-gray-700">
                      {review.buyer_name?.charAt(0) || "U"}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="font-semibold text-white">
                          {review.buyer_name}
                        </p>
                        <div className="flex items-center space-x-2 mt-1">
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-4 h-4 ${
                                  i < review.rating
                                    ? "text-yellow-400 fill-yellow-400"
                                    : "text-gray-600"
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-sm text-gray-400">
                            {formatDistanceToNow(
                              new Date(review.created_date)
                            )}{" "}
                            ago
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="text-gray-300 mb-4 leading-relaxed">
                      {review.comment}
                    </p>

                    {/* Response */}
                    {review.seller_response ? (
                      <div className="mt-4 p-4 bg-gray-700/50 rounded-lg flex items-start space-x-3">
                        <CornerDownRight className="w-5 h-5 text-gray-400 flex-shrink-0 mt-1" />
                        <div className="flex-1">
                          <p className="font-semibold text-indigo-400 text-sm mb-1">
                            Your Response
                          </p>
                          <p className="text-gray-300 text-sm">
                            {review.seller_response}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-4">
                        {respondingTo === review.id ? (
                          <div className="space-y-3">
                            <Textarea
                              value={response}
                              onChange={(e) => setResponse(e.target.value)}
                              placeholder="Write your public response to this review..."
                              className="bg-gray-700 border-gray-600 text-white"
                              rows={3}
                            />
                            <div className="flex justify-end space-x-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setRespondingTo(null);
                                  setResponse("");
                                }}
                                disabled={isSubmitting}
                                className="text-gray-400 hover:text-white"
                              >
                                Cancel
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => handleRespond(review.id)}
                                disabled={isSubmitting || !response.trim()}
                                className="bg-indigo-600 hover:bg-indigo-700"
                              >
                                {isSubmitting ? "Posting..." : "Post Response"}
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setRespondingTo(review.id)}
                            className="text-indigo-400 hover:text-indigo-300 hover:bg-indigo-600/20"
                          >
                            <MessageSquare className="w-4 h-4 mr-2" />
                            Respond to Review
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
