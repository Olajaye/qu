"use client";
import React, { useState, useEffect } from "react";

// import { User } from "@/api/entities";
// import { Service } from "@/api/entities";
// import { Quip } from "@/api/entities";
// import { Review } from "@/api/entities";
// import { Order } from "@/api/entities";
import {
  BarChart2,
  Eye,
  Grid3X3,
  MousePointerClick,
  Package,
  Percent,
  Star,
} from "lucide-react";
import ProfileHeader from "@/components/ProfileHeader";
import ProfileTabs from "@/components/ProfileTabs";
import ProfileQuipsGrid from "@/components/ProfileQuipsGrid";
import ProfileOffersList from "@/components/ProfileOffersList";
import ProfileReviewsList from "@/components/ProfileReviewsList";
import { Skeleton } from "@/components/ui/skeleton";
import { useLazyGetMyGigsQuery, useLazyGetUserGigsQuery } from "@/api/gig";
import { useLazyGetUserByIdQuery } from "@/api/user";
import { useSearchParams } from "next/navigation";
import { Gig } from "@/types/gig";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import ServiceCard from "@/components/ServiceCard";
const TABS = [
  { id: "quips", label: "Quips", icon: Grid3X3 },
  { id: "offers", label: "Offers", icon: Package },
  { id: "reviews", label: "Reviews", icon: Star },
];

export default function PublicProfilePage() {
  const searchParams = useSearchParams();
  const userId = searchParams.get("user_id");

  const [getUserGigs] = useLazyGetUserGigsQuery();
  const [getProfile] = useLazyGetUserByIdQuery();

  const [profileUser, setProfileUser] = useState(null);
  const [quips, setQuips] = useState([]);
  const [services, setServices] = useState<Gig[]>([]);
  const [reviews, setReviews] = useState([]);
  const [activeTab, setActiveTab] = useState("quips");
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalViews: 0,
    totalOrders: 0,
    avgRating: 0,
  });

  useEffect(() => {
    if (!userId) {
      setIsLoading(false);
      return;
    }
    getProfile(userId)
      .unwrap()
      .then((res) => {
        setProfileUser(res);
        const allReviews = res?.gigs.reduce((acc: any, gig: Gig) => {
          if (Array.isArray(gig.reviews) && gig.reviews.length > 0) {
            acc.push(...gig.reviews);
          }
          return acc;
        }, []);
        setReviews(allReviews);
        setIsLoading(false);
      });
  }, [userId]);

  useEffect(() => {
    getUserGigs({ userId })
      .unwrap()
      .then((res) => {
        setServices(res);
        setIsLoading(false);
      });
  }, [userId]);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="animate-pulse space-y-8">
          <Skeleton className="h-48 bg-gray-800 rounded-lg" />
          <div className="flex justify-center space-x-8 border-b border-gray-700">
            <Skeleton className="h-10 w-24 bg-gray-800" />
            <Skeleton className="h-10 w-24 bg-gray-800" />
            <Skeleton className="h-10 w-24 bg-gray-800" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-1 md:gap-4">
            <Skeleton className="h-40 w-full bg-gray-800" />
            <Skeleton className="h-40 w-full bg-gray-800" />
            <Skeleton className="h-40 w-full bg-gray-800" />
          </div>
        </div>
      </div>
    );
  }

  if (!profileUser) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <p className="text-gray-400">This user could not be found.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 max-w-7xl pb-24 md:pb-8">
      <ProfileHeader user={profileUser} stats={stats} isPublicView={true} />

      <ProfileTabs
        tabs={TABS}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      <div className="mt-8">
        {activeTab === "quips" && <ProfileQuipsGrid quips={quips} />}
        {/* {activeTab === "offers" && <ProfileOffersList services={services} />} */}

        {activeTab === "offers" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services &&
              services.map((service) => (
                <ServiceCard
                  key={service._id}
                  service={service}
                  isPublicView={true}
                />
              ))}
          </div>
        )}
        {activeTab === "reviews" && <ProfileReviewsList reviews={reviews} />}
      </div>
    </div>
  );
}

// useEffect(() => {
//   if (userId) {
//     loadProfileData(userId);
//   } else {
//     setIsLoading(false);
//   }
// }, [searchParams]);

// const loadProfileData = async (userId) => {
//   setIsLoading(true);
//   try {
//     // Use User.filter as a workaround for the User.get error
//     const userPromise = User.filter({ id: userId }).then(
//       (users) => users[0] || null
//     );

//     const [user, userQuips, userServices, userReviews, userOrders] =
//       await Promise.all([
//         userPromise,
//         Quip.filter({ creator_id: userId }, "-created_date"),
//         Service.filter({ seller_id: userId }),
//         Review.filter({ seller_id: userId }),
//         Order.filter({ seller_id: userId, status: "completed" }),
//       ]);

//     setProfileUser(user);
//     setQuips(userQuips);
//     setServices(userServices);
//     setReviews(userReviews);

//     const totalViews =
//       userQuips.reduce((sum, q) => sum + (q.view_count || 0), 0) +
//       userServices.reduce((sum, s) => sum + (s.view_count || 0), 0);
//     const totalOrders = userOrders.length;
//     const avgRating =
//       userReviews.length > 0
//         ? userReviews.reduce((sum, r) => sum + r.rating, 0) /
//           userReviews.length
//         : 0;

//     setStats({ totalViews, totalOrders, avgRating });
//   } catch (error) {
//     console.error("Failed to load profile data:", error);
//     setProfileUser(null);
//   } finally {
//     setIsLoading(false);
//   }
// };
