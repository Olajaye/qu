"use client";
// Mark as client since it uses state

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star, CornerDownRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

// Props: review object + flags
type ReviewCardProps = {
  review: {
    gig: {
      _id: string;
      title: string;
    };
    user: {
      _id: string;
      firstName: string;
      lastName: string;
      profilePicture: string;
      averageRating: number;
    };
    comment: string;
    createdAt: string;
    _id: string;
  };
  currentUserIsSeller?: boolean;
};

export default function ReviewCard({
  review,
  currentUserIsSeller = false,
}: ReviewCardProps) {
  const [showResponseForm, setShowResponseForm] = useState(false); // toggles form visibility
  const [response, setResponse] = useState(""); // seller response input
  const [isSubmitting, setIsSubmitting] = useState(false); // loading state

  // Dummy handler to simulate posting a response
  const handleResponseSubmit = async () => {
    if (!response.trim()) return;
    setIsSubmitting(true);

    // Fake delay to simulate API
    setTimeout(() => {
      alert(`Response posted (dummy): "${response}"`);
      setIsSubmitting(false);
      setShowResponseForm(false);
      setResponse("");
    }, 800);
  };

  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardContent className="p-6">
        <div className="flex items-start space-x-4">
          {/* Reviewer avatar */}
          <Avatar>
            <AvatarImage src={review.user.profilePicture} />
            <AvatarFallback>{review.user.firstName?.charAt(0)}</AvatarFallback>
          </Avatar>

          {/* Review content */}
          <div className="flex-1">
            {/* Top row: name + rating + time */}
            <div className="flex justify-between items-center">
              <div>
                <p className="font-semibold text-white">
                  {review.user.firstName}
                </p>

                {/* Stars */}
                <div className="flex items-center space-x-1 mt-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < review.user.averageRating
                          ? "text-yellow-400 fill-yellow-400"
                          : "text-gray-600"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Time ago (falls back if no created_date) */}
              <p className="text-sm text-gray-400">
                {review.createdAt
                  ? `${formatDistanceToNow(new Date(review.createdAt))} ago`
                  : "just now"}
              </p>
            </div>

            {/* Review text */}
            <p className="text-gray-300 mt-4 leading-relaxed">
              {review.comment}
            </p>

            {/* Seller response (if any) */}
            {/* {review.comment ? (
              <div className="mt-4 p-4 bg-gray-700/50 rounded-lg flex items-start space-x-3">
                <CornerDownRight className="w-5 h-5 text-gray-400 flex-shrink-0 mt-1" />
                <div className="flex-1">
                  <p className="font-semibold text-indigo-400 text-sm">
                    Seller&apos;s Response
                  </p>
                  <p className="text-gray-300 text-sm mt-1">{review.comment}</p>
                </div>
              </div>
            ) : currentUserIsSeller ? (
              <div className="mt-4">
                {!showResponseForm ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowResponseForm(true)}
                    className="text-indigo-400 hover:text-indigo-300"
                  >
                    Post a public response
                  </Button>
                ) : (
                  <div className="space-y-2">
                    <Textarea
                      value={response}
                      onChange={(e) => setResponse(e.target.value)}
                      placeholder="Write your public response..."
                      className="bg-gray-700 border-gray-600"
                    />
                    <div className="flex justify-end space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowResponseForm(false)}
                        disabled={isSubmitting}
                      >
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        onClick={handleResponseSubmit}
                        disabled={isSubmitting}
                        className="bg-indigo-600 hover:bg-indigo-700"
                      >
                        {isSubmitting ? "Posting..." : "Post Response"}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ) : null} */}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
