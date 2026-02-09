"use client";

import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Image from "next/image";
import {
  CheckCircle2,
  XCircle,
  Play,
  Image as ImageIcon,
  Video,
  Star,
} from "lucide-react";

import { OrderDetails } from "@/types/order";
import { useAppSelector } from "@/store/hooks";
import { User } from "@/store/userSlice";
import { useRateGigMutation } from "@/api/gig";
import { formatDistanceToNow } from "date-fns";
import ReviewForm from "./ReviewForm";

interface Delivery {
  deliveryMessage: string;
  deliveries: Array<{
    url: string;
    type: "image" | "video";
    _id: string;
  }>;
  _id: string;
}

export const Deliveries = ({
  deliveries,
  order,
  handleAcceptOrder,
  handeleReview,
}: {
  deliveries: Delivery[];
  order: OrderDetails;
  handleAcceptOrder: () => void;
  handeleReview?: () => void;
}) => {
  const { user } = useAppSelector((state) => state.user);
  const [openRating, setOpenrating] = useState(false);
  const [ratingGig] = useRateGigMutation();
  const [selectedRating, setSelectedRating] = useState(
    order.gig.averageRating || 0
  );
  const [hoverRating, setHoverRating] = useState(0);
  const maxRating = 5;

  useEffect(() => {
    if (order.gig.averageRating) {
      setSelectedRating(order.gig.averageRating);
    }
  }, [order.gig.averageRating, order]);

  const handleRateClick = (star: number | string) => {
    ratingGig({ body: { value: star }, gigId: order.gig._id })
      .unwrap()
      .then((res) => {
        toast.success(res.message);
      })
      .catch((error) => {
        toast.error(error.data.message);
      });
  };

  return (
    <div className="max-w-3xl mx-auto py-3 px-2">
      <div className="flex justify-between">
        <h1 className="text-2xl font-bold mb-6">
          {[
            "delivered_accepted",
            "delivered_auto_completed",
            "clearing",
            "available_for_withdrawal",
            "completed",
          ].includes(order.status)
            ? "Deliveries Aceepted"
            : "Pending Deliveries"}
        </h1>
        {user._id === order.buyer._id && (
          <div className="relative inline-block">
            {/* Rate Button */}
            <button
              type="button"
              onClick={() => setOpenrating(!openRating)}
              className="flex items-center justify-center space-x-2 py-2 px-4 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors disabled:opacity-50"
            >
              <CheckCircle2 className="h-5 w-5" />
              <span>Rate Gig</span>
            </button>

            {/* Popup */}
            {openRating && (
              <div className="absolute -bottom-28 -left-16 ml-4 p-4 bg-white border border-gray-200 shadow-lg rounded-lg z-10">
                <p className="text-sm font-medium mb-2">Rate from 1 to 5:</p>
                <div className="flex items-center">
                  {[...Array(maxRating)].map((_, index) => {
                    const starValue = index + 1;
                    return (
                      <button
                        key={starValue}
                        type="button"
                        onClick={() => handleRateClick(starValue)}
                        onMouseEnter={() => setHoverRating(starValue)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="p-1 focus:outline-none"
                        aria-label={`Rate ${starValue} out of ${maxRating}`}
                      >
                        <Star
                          className={`h-6 w-6 transition-colors ${
                            starValue <= (hoverRating || selectedRating)
                              ? "text-yellow-500 fill-yellow-500"
                              : "text-gray-300 fill-gray-300"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
                {selectedRating > 0 && (
                  <span className="ml-2 text-sm text-gray-600">
                    {selectedRating} of {maxRating}
                  </span>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {deliveries.length > 0 ? (
        <>
          <div className="space-y-4">
            {deliveries.map((delivery) => (
              <DeliveryCard
                key={delivery._id}
                deliveryMessage={delivery.deliveryMessage}
                deliveries={delivery.deliveries}
                deliveryId={delivery._id}
                handleAcceptOrder={handleAcceptOrder}
                user={user}
                order={order}
                handeleReview={handeleReview}
              />
            ))}
          </div>
        </>
      ) : (
        <p className="text-gray-500">No pending deliveries</p>
      )}
    </div>
  );
};

export const DeliveryCard = ({
  deliveryMessage,
  deliveries,
  deliveryId,
  order,
  user,
  handleAcceptOrder,
  handeleReview,
}: {
  deliveryMessage: string;
  deliveries: Array<{
    url: string;
    type: "image" | "video";
    _id: string;
  }>;
  deliveryId: string;
  handleAcceptOrder: () => void;
  order: OrderDetails;
  user: User;
  handeleReview?: () => void;
}) => {
  const [selectedMedia, setSelectedMedia] = useState(0);
  const rejectDelivery = async (deliveryId: string) => {};

  return (
    <>
      <div className="rounded-lg shadow-md border border-gray-200 overflow-hidden">
        {/* Delivery Message */}
        <div className="p-4 border-b border-gray-200">
          <h3 className="font-medium text-white mb-1">Delivery Message</h3>
          <p className="text-gray-300">{deliveryMessage}</p>
        </div>

        {/* Media Display */}
        <div className="relative">
          <div className="h-64 flex items-center justify-center relative">
            {deliveries[selectedMedia].type === "image" ? (
              <img
                src={deliveries[selectedMedia].url}
                alt="Delivery media"
                className="w-full h-full object-contain"
              />
            ) : (
              <video
                src={deliveries[selectedMedia].url}
                controls
                className="h-full w-full object-contain"
              />
            )}
          </div>

          {/* Media Thumbnails */}
          <div className="flex p-2  mt-3 space-x-2 overflow-x-auto bg-gray-500">
            {deliveries.map((delivery, index) => (
              <button
                key={delivery._id}
                onClick={() => setSelectedMedia(index)}
                className={`flex-shrink-0 w-16 h-16 rounded border-2 ${
                  selectedMedia === index
                    ? "border-blue-500"
                    : "border-transparent"
                }`}
              >
                <div className="relative w-full h-full bg-gray-200 flex items-center justify-center">
                  {delivery.type === "image" ? (
                    <img
                      src={delivery.url}
                      alt="Thumbnail"
                      className="object-cover"
                    />
                  ) : (
                    <>
                      <Video className="h-6 w-6 text-gray-600" />
                      <span className="sr-only">Video thumbnail</span>
                    </>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        {user._id === order.buyer._id && (
          <div className="p-4 flex justify-between space-x-3">
            {["in_progress", "delivered"].includes(order.status) && (
              <button
                type="button"
                onClick={() => rejectDelivery(deliveryId)}
                className="flex-1 flex items-center justify-center space-x-2 py-2 px-4 border border-red-500 text-red-600 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
              >
                <XCircle className="h-5 w-5" />
                <span>Reject Delivery</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleAcceptOrder}
              className="flex-1 flex items-center justify-center space-x-2 py-2 px-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
            >
              <CheckCircle2 className="h-5 w-5" />
              <span>
                {[
                  "delivered_accepted",
                  "delivered_auto_completed",
                  "clearing",
                  "available_for_withdrawal",
                  "completed",
                ].includes(order.status)
                  ? "Delivery Accepted"
                  : "Accept Delivery"}
              </span>
            </button>
          </div>
        )}
      </div>

      {user._id === order.buyer._id && (
        <>
          <div className="mt-8">
            <div className=" rounded-xl border border-gray-200 p-8">
              <h2 className="text-2xl font-bold text-gray-200 mb-6">
                Reviews ({order.gig.reviews.length || 0})
              </h2>

              {/* Sample Reviews */}
              <div className="mt-6 space-y-6 h-[200px] overflow-y-scroll">
                {order.gig.reviews.map((review, index) => {
                  return (
                    <div key={index} className="border-b border-gray-100 pb-6">
                      <div className="flex items-start space-x-4">
                        <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200">
                          {review.user.profilePicture ? (
                            <Image
                              src={review.user.profilePicture}
                              alt={`${review.user.firstName} ${review.user.lastName}`}
                              width={40}
                              height={40}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gray-300">
                              <span className="text-gray-600">
                                {review.user.firstName.charAt(0)}
                                {review.user.lastName?.charAt(0)}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <span className="font-medium text-white">
                              {review.user.firstName} {review.user.lastName}
                            </span>
                          </div>
                          <p className="text-gray-300">{review.comment}</p>
                          <p className="text-xs text-gray-500 mt-2">
                            {formatDistanceToNow(review.createdAt)}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="">
            <div className="rounded-xl text-black border border-gray-200 mt-5 p-3">
              <div className="text-2xl font-bold text-white">Add a review</div>
              <ReviewForm id={order.gig._id} handeleReview={handeleReview} />
            </div>
          </div>
        </>
      )}
    </>
  );
};
