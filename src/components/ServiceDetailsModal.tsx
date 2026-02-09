"use client";
// Needed because we use React hooks (state, effect)

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Star, Check, MessageCircle, AlertCircle } from "lucide-react";
import ReviewCard from "@/components/ReviewCard";
import InquiryFormModal from "@/components/InquiryFormModal";
import { Gig } from "@/types/gig";
import { useAppSelector } from "@/store/hooks";
import OrderModal from "./OrderModal";
import { Review } from "@/types";
import Link from "next/link";

type ServiceDetailsModalProps = {
  service: Gig;
  isOpen: boolean;
  onClose: () => void;
};

export default function ServiceDetailsModal({
  service,
  isOpen,
  onClose,
}: ServiceDetailsModalProps) {
  const [selectedPackage, setSelectedPackage] = useState("basic");
  const [wordCount, setWordCount] = useState("");
  const [isOrdering, setIsOrdering] = useState(false);
  const { user } = useAppSelector((state) => state.user);
  const [reviews, setReviews] = useState<any[]>([]);
  const [ordersInQueue, setOrdersInQueue] = useState(0);
  const [showRepeatBuyerBanner, setShowRepeatBuyerBanner] = useState(false);
  const [showInquiryModal, setShowInquiryModal] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);

  useEffect(() => {
    if (isOpen && service) {
      setSelectedPackage("basic");

      loadSellerStats(service?.freelancer?._id ?? "");
    } else {
      setShowRepeatBuyerBanner(false);
    }
  }, [isOpen, service]);

  const loadSellerStats = (sellerId: string) => {
    setOrdersInQueue(2);
    setShowRepeatBuyerBanner(true);
  };

  const handleOrder = () => {
    if (!user || !service) return;
    const currentPackage = service.packages.find(
      (pkg) => pkg.name.toLowerCase() === selectedPackage
    );
    if (!currentPackage) return;

    setIsOrdering(true);

    setShowOrderModal(true);
    // onClose();
    setIsOrdering(false);
  };

  // Get current package details
  const currentPackage = service.packages.find(
    (pkg) => pkg.name.toLowerCase() === selectedPackage
  );

  if (!service) return null;

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-2xl max-h-[95vh] overflow-y-auto p-0">
          {service.gallery && (
            <div className="aspect-video bg-gray-900 w-full">
              <video
                src={service.gallery.find((item) => item.type === "video")?.url}
                controls
                autoPlay
                muted
                loop
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="p-6 space-y-6">
            <DialogHeader className="p-0 text-left">
              <DialogTitle className="text-xl lg:text-2xl">
                {service.title}
              </DialogTitle>
            </DialogHeader>

            {/* Seller Info */}
            <div className="flex items-center space-x-4">
              <Link href={`/publicprofile?user_id=${service?.freelancer?._id}`}>
                <Avatar className="w-12 h-12">
                  <AvatarImage src={service.freelancer?.profilePicture} />
                  <AvatarFallback>
                    {service.freelancer?.userName?.charAt(0)}
                  </AvatarFallback>
                </Avatar>
              </Link>
              <div>
                <Link
                  href={`/publicprofile?user_id=${service?.freelancer?._id}`}
                >
                  <h3 className="font-semibold text-lg">
                    {service.freelancer?.userName}
                  </h3>
                </Link>
                <div className="flex items-center space-x-2 text-sm text-gray-300">
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span>{service.averageRating?.toFixed(1) || "5.0"}</span>
                    <span>({service.reviews.length || 0} reviews)</span>
                  </div>
                  <span>•</span>
                  <span>
                    {ordersInQueue} order
                    {ordersInQueue !== 1 ? "s" : ""} in queue
                  </span>
                </div>
              </div>
            </div>

            {/* Alert Banner */}
            {showRepeatBuyerBanner && (
              <Card className="bg-orange-900/20 border-orange-500/20">
                <CardContent className="p-3 flex items-center space-x-2">
                  <AlertCircle className="w-5 h-5 text-orange-400 flex-shrink-0" />
                  <p className="text-sm text-orange-300">
                    People keep coming back! {service.freelancer?.userName} has
                    many repeat buyers.
                  </p>
                </CardContent>
              </Card>
            )}

            {/* About This Service */}
            <div>
              <h4 className="text-xl font-semibold mb-3">About This Service</h4>
              <p className="text-gray-300 leading-relaxed">
                {service.description}
              </p>
            </div>

            {/* Package Selection */}
            <div className="space-y-4">
              {/* Tabs for basic/standard/premium */}
              <div className="flex border-b border-gray-600">
                {["basic", "standard", "premium"].map(
                  (packageType) =>
                    service.packages.some(
                      (pkg) => pkg.name.toLowerCase() === packageType
                    ) && (
                      <button
                        key={packageType}
                        onClick={() => setSelectedPackage(packageType)}
                        className={`flex-1 py-2 px-4 text-sm font-medium capitalize transition-colors ${
                          selectedPackage === packageType
                            ? "border-b-2 border-purple-400 text-purple-400"
                            : "text-gray-400 hover:text-gray-300"
                        }`}
                      >
                        {packageType}
                      </button>
                    )
                )}
              </div>

              {/* Current package details */}
              {currentPackage && (
                <div className="space-y-4">
                  <div className="text-left">
                    <div className="flex justify-between items-center">
                      <p className="text-lg font-bold text-white capitalize">
                        {selectedPackage} Package
                      </p>
                      <p className="text-2xl font-bold text-white">
                        ${currentPackage.price}
                      </p>
                    </div>
                    <p className="text-sm text-gray-400 mt-1">
                      {currentPackage.description}
                    </p>
                  </div>

                  {/* Features list */}
                  <div className="space-y-2">
                    {currentPackage.features.map(
                      (feature: string, index: number) => (
                        <div
                          key={index}
                          className="flex items-center space-x-2 text-sm"
                        >
                          <Check className="w-4 h-4 text-green-400 flex-shrink-0" />
                          <span className="text-gray-300">{feature}</span>
                        </div>
                      )
                    )}
                  </div>

                  <div className="flex items-center justify-between text-sm text-gray-400 pt-2 border-t border-gray-700">
                    <span>📦 {currentPackage.delivery_time} day delivery</span>
                    <span>
                      ↻ {currentPackage.revisions} Revision
                      {currentPackage.revisions !== 1 ? "s" : ""}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Order Actions */}
            <div className="sticky bottom-0 bg-gray-800 py-4 space-y-3">
              {user && user.id !== service.freelancer?._id ? (
                <>
                  <Button
                    onClick={handleOrder}
                    disabled={isOrdering}
                    className="w-full bg-purple-600 hover:bg-purple-700 py-3 rounded-[9px]"
                    size="lg"
                  >
                    {isOrdering
                      ? "Processing..."
                      : `Continue → $${currentPackage?.price || "0"}`}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowInquiryModal(true)}
                    className="w-full border-gray-600 hover:bg-gray-700 hover:text-white rounded-[9px]"
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Contact me
                  </Button>
                </>
              ) : user ? (
                <div className="text-center py-2">
                  <p className="text-gray-400">This is your own service</p>
                </div>
              ) : (
                <div className="text-center py-2">
                  <p className="text-gray-400">
                    Please log in to place an order
                  </p>
                </div>
              )}
            </div>

            {/* Reviews Section */}
            <div>
              <h4 className="text-xl font-semibold mb-4">
                Reviews ({reviews.length})
              </h4>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {service.reviews.length > 0 ? (
                  service.reviews.slice(0, 3).map((review) => (
                    <ReviewCard
                      key={review._id}
                      review={{
                        ...review,
                        gig:
                          typeof review.gig === "string"
                            ? { _id: review.gig, title: service.title }
                            : review.gig,
                      }}
                    />
                  ))
                ) : (
                  <p className="text-center text-gray-500 py-4">
                    No reviews yet for this service.
                  </p>
                )}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Order Modal */}

      <OrderModal
        gig={{
          ...service,
          price: currentPackage?.price ?? 0,
          deliveryTime: currentPackage?.delivery_time ?? 0,
        }}
        user={user ? user._id : undefined}
        onClose={() => setShowOrderModal(false)}
        isOpen={showOrderModal}
      />

      {/* Inquiry Modal */}
      <InquiryFormModal
        isOpen={showInquiryModal}
        onClose={() => setShowInquiryModal(false)}
        freelancerId={service?.freelancer?._id || ""}
        service={service}
        freelancerName={service?.freelancer?.firstName || "Seller"}
      />
    </>
  );
}
