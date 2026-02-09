"use client";

// Import necessary modules and components
import React, { useState, useEffect } from "react";
import { Grid3X3, Package, Star, LucideIcon } from "lucide-react";
import ProfileHeader from "@/components/ProfileHeader";
import ProfileTabs from "@/components/ProfileTabs";
import ProfileQuipsGrid from "@/components/ProfileQuipsGrid";
import ProfileOffersList from "@/components/ProfileOffersList";
import ProfileReviewsList from "@/components/ProfileReviewsList";
import { Skeleton } from "@/components/ui/skeleton";
import { Gig } from "@/types/gig";
import { useAppSelector } from "@/store/hooks";
import { useLazyGetMyAcceptedOffersQuery } from "@/api/customOffer";
import { useLazyGetProfileQuery } from "@/api/user";
import { User } from "@/store/userSlice";
import { ProfileReviewsListProps, Review } from "@/types";
import { useLazyGetMyGigsQuery } from "@/api/gig";
import { toast } from "react-toastify";

// Define TypeScript interfaces

interface Quip {
  id: string;
  creator_id: string;
  title: string;
  image_url: string;
  view_count: number;
  created_date: string;
}

interface Service {
  id: string;
  seller_id: string;
  title: string;
  category: string;
  description: string;
  price: number;
  view_count: number;
}

interface Order {
  id: string;
  seller_id: string;
  status: string;
}

interface Stats {
  totalViews: number;
  totalOrders: number;
  avgRating: number;
}

interface Tab {
  id: string;
  label: string;
  icon: LucideIcon;
}

// Define the tabs for the profile page
const TABS: Tab[] = [
  { id: "quips", label: "Quips", icon: Grid3X3 },
  { id: "offers", label: "Offers", icon: Package },
  { id: "reviews", label: "Reviews", icon: Star },
];

// const generateDummyServices = (): Service[] => [
//   {
//     id: "service-1",
//     seller_id: "user-123",
//     title: "Professional Photography",
//     category: "Photography",
//     description: "High-quality photography services for events and portraits",
//     price: 199,
//     view_count: 420,
//   },
//   {
//     id: "service-2",
//     seller_id: "user-123",
//     title: "UI/UX Design",
//     category: "Design",
//     description: "Modern and intuitive interface design for your applications",
//     price: 299,
//     view_count: 350,
//   },
// ];

// const generateDummyReviews = (): Review[] => [
//   {
//     id: "review-1",
//     seller_id: "user-123",
//     reviewer_name: "Alice Johnson",
//     rating: 5,
//     comment: "Excellent service! Would highly recommend.",
//     created_date: "2023-11-10",
//   },
//   {
//     id: "review-2",
//     seller_id: "user-123",
//     reviewer_name: "Bob Smith",
//     rating: 4,
//     comment: "Good work, delivered on time.",
//     created_date: "2023-10-28",
//   },
// ];

const generateDummyOrders = (): Order[] => [
  { id: "order-1", seller_id: "user-123", status: "completed" },
  { id: "order-2", seller_id: "user-123", status: "completed" },
  { id: "order-3", seller_id: "user-123", status: "completed" },
];

interface CustomOffer {
  _id: string;
  sender: {
    _id: string;
    userName: string;
  };
  gig: Gig;
  payment_type: string;
  price: number;
  delivery_days: number;
  revisions: number;
  description: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

// Main ProfilePage component
export default function ProfilePage() {
  // State management for user data and UI with proper types
  const [user, setUser] = useState<User | null>(null);
  const [quips, setQuips] = useState<Quip[]>([]);
  const [services, setServices] = useState<Gig[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [activeTab, setActiveTab] = useState<string>("quips");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [getMyOffers] = useLazyGetMyAcceptedOffersQuery(); //useLazyGetMyGigsQuery,
  const [getMyGigs] = useLazyGetMyGigsQuery();
  const [getProfile, { isLoading: profileLoading }] = useLazyGetProfileQuery();
  const [offers, setOffers] = useState<Gig[]>();
  const [stats, setStats] = useState<Stats>({
    totalViews: 0,
    totalOrders: 0,
    avgRating: 0,
  });

  useEffect(() => {
    getMyGigs({})
      .unwrap()
      .then((res) => {
        const allReviews = res.gigs.reduce((acc: any, gig: Gig) => {
          if (Array.isArray(gig.reviews) && gig.reviews.length > 0) {
            acc.push(...gig.reviews);
          }
          return acc;
        }, []);
        setReviews(allReviews);
        setOffers(res.gigs);
      })
      .catch((error) => {
        toast.error(error);
      });
  }, []);

  // useEffect(() => {
  //   getMyOffers({})
  //     .unwrap()
  //     .then((res) => {
  //       console.log("cus", res);
  //       const gigList = res.map((item: any) => item.gig);
  //       const allReviews = gigList.reduce((acc: any, gig: Gig) => {
  //         if (Array.isArray(gig.reviews) && gig.reviews.length > 0) {
  //           acc.push(...gig.reviews);
  //         }
  //         return acc;
  //       }, []);

  //       setReviews(allReviews);
  //       setOffers(res);
  //     });
  // }, []);

  useEffect(() => {
    getProfile({})
      .unwrap()
      .then((res) => {
        setUser(res);
        setIsLoading(false);
      });
  }, []);

  // Handler for updating user profile image
  const handleImageUpdate = (newImageUrl: string): void => {
    // setUser((prev) =>
    //   prev ? { ...prev, profile_picture_url: newImageUrl } : null
    // );
  };

  // Loading state UI
  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="animate-pulse space-y-8">
          {/* Skeleton for profile header */}
          <Skeleton className="h-48 bg-gray-800 rounded-lg" />
          {/* Skeleton for tabs */}
          <div className="flex justify-center space-x-8 border-b border-gray-700">
            <Skeleton className="h-10 w-24 bg-gray-800" />
            <Skeleton className="h-10 w-24 bg-gray-800" />
            <Skeleton className="h-10 w-24 bg-gray-800" />
          </div>
          {/* Skeleton for content grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-1 md:gap-4">
            <Skeleton className="h-40 w-full bg-gray-800" />
            <Skeleton className="h-40 w-full bg-gray-800" />
            <Skeleton className="h-40 w-full bg-gray-800" />
          </div>
        </div>
      </div>
    );
  }

  // No user state UI (not logged in)
  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <p className="text-gray-400">Please log in to view your profile.</p>
      </div>
    );
  }

  // Main component render
  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 max-w-7xl pb-24 md:pb-8">
      {/* Profile header component */}
      <ProfileHeader
        user={user}
        stats={stats}
        onImageUpdate={handleImageUpdate}
      />

      {/* Tabs navigation component */}
      <ProfileTabs
        tabs={TABS}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Conditional rendering based on active tab */}
      <div className="mt-8">
        {activeTab === "quips" && <ProfileQuipsGrid quips={quips} />}
        {activeTab === "offers" && offers && (
          <ProfileOffersList services={offers} isPublicView={true} />
        )}
        {activeTab === "reviews" && <ProfileReviewsList reviews={reviews} />}
      </div>
    </div>
  );
}

// useEffect hook to load data when component mounts
// useEffect(() => {
//   loadProfileData();
// }, []);

// Function to load profile data (replaced with dummy data)
// const loadProfileData = async (): Promise<void> => {
//   setIsLoading(true);
//   try {
//     // Simulate API delay
//     await new Promise((resolve) => setTimeout(resolve, 1000));

//     // Use dummy data instead of API calls
//     const currentUser = generateDummyUser();
//     // setUser(currentUser);

//     // Generate dummy data for all entities
//     const userQuips = generateDummyQuips();
//     const userServices = generateDummyServices();
//     const userReviews = generateDummyReviews();
//     const userOrders = generateDummyOrders();

//     // Set state with dummy data
//     setQuips(userQuips);
//     setServices([]);
//     setReviews(userReviews);

//     // Calculate statistics from dummy data
//     const totalViews =
//       userQuips.reduce((sum, q) => sum + (q.view_count || 0), 0) +
//       userServices.reduce((sum, s) => sum + (s.view_count || 0), 0);
//     const totalOrders = userOrders.length;
//     const avgRating =
//       userReviews.length > 0
//         ? userReviews.reduce((sum, r) => sum + r.rating, 0) /
//           userReviews.length
//         : 0;

//     // Update stats state
//     setStats({ totalViews, totalOrders, avgRating });
//   } catch (error) {
//     console.error("Failed to load profile data:", error);
//   } finally {
//     setIsLoading(false);
//   }
// };
