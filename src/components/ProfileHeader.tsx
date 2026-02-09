"use client"; // Mark as client component since we're using React hooks

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link"; // Using Next.js Link instead of react-router-dom
import { Edit, Share2, Eye, Package, Star, MessageSquare } from "lucide-react";
import ProfileImageUpload from "./ProfileImageUpload";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { ProfileStats, ProfileHeaderProps } from "@/types";
import { setContactID, User } from "@/store/userSlice";
import { useAddToContactMutation, useLazyGetProfileQuery } from "@/api/user";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

export default function ProfileHeader({
  user,
  stats,
  onImageUpdate,
  isPublicView = false,
}: {
  user: User;
  stats: ProfileStats;
  fullName?: string;
  onImageUpdate?: (imageUrl: string) => void;
  isPublicView?: boolean;
}) {
  const { user: currentUser } = useAppSelector((state) => state.user);
  // const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoadingChat, setIsLoadingChat] = useState(false);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [addToContact] = useAddToContactMutation();

  // Handle share profile functionality
  const handleShare = () => {
    // Create profile URL (simulated)
    const url = `${window.location.origin}/profile/${user._id}`;
    navigator.clipboard
      .writeText(url)
      .then(() => alert("Profile link copied to clipboard!"))
      .catch((err) => console.error("Failed to copy text: ", err));
  };

  // Handle messaging user functionality
  const handleMessageUser = async () => {
    // Check if user is logged in
    if (!currentUser) {
      toast.error("Please log in to message this user.");
      return;
    }

    // Can't message yourself
    if (currentUser._id === user._id) {
      toast.error("Can't message yourself");
      return;
    }

    // Simulate conversation creation
    setIsLoadingChat(true);

    const payload = {
      contactId: user._id,
    };
    addToContact(payload)
      .unwrap()
      .then((res) => {
        dispatch(setContactID(res.data._id));
        setIsLoadingChat(false);
        router.replace("/messages");
      })
      .catch((error) => {
        toast.error("Error");
      });
  };

  // Share button component
  const shareButton = (
    <Button
      onClick={handleShare}
      variant="ghost"
      size="icon"
      className="text-gray-400 hover:text-white hover:bg-gray-700 rounded-full"
    >
      <Share2 className="w-5 h-5" />
    </Button>
  );

  return (
    <div className="bg-gray-800 rounded-2xl p-6 mb-8 relative border border-gray-700/50">
      {/* Mobile Share Button - Only visible on small screens */}
      <div className="absolute top-4 right-4 md:hidden">{shareButton}</div>

      {/* Profile content container */}
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
        {/* Profile image with upload capability */}
        <ProfileImageUpload
          initialImage={user.profilePicture}
          onImageUpdate={onImageUpdate}
          isEditable={!isPublicView}
        />

        {/* Profile information */}
        <div className="flex-1 text-center sm:text-left">
          <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2 justify-center sm:justify-start">
            {user.userName}
          </h1>

          {/* User tagline user.tagline*/}
          <p className="text-indigo-400 mt-1">{user.tagLine}</p>

          {/* Action buttons - Hidden on mobile */}
          <div className="hidden md:flex items-center space-x-2 flex-shrink-0 mt-2">
            {!isPublicView ? (
              <Link href="/settings">
                <Button
                  variant="outline"
                  className="bg-gray-700 border-gray-600 hover:bg-gray-600 rounded-[8px]"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Profile
                </Button>
              </Link>
            ) : (
              <Button
                onClick={handleMessageUser}
                disabled={isLoadingChat}
                className="bg-purple-600 hover:bg-purple-700 text-white rounded-[8px]"
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                {isLoadingChat ? "Loading..." : "Message"}
              </Button>
            )}
            {shareButton}
          </div>

          {/* User bio */}
          <p className="text-gray-400 mt-3 max-w-xl mx-auto md:mx-0">
            {user.bio || "No bio provided."}
          </p>

          {/* Mobile action button - Only visible on small screens */}
          <div className="md:hidden mt-4">
            {" "}
            {!isPublicView ? (
              <Link href="/settings">
                <Button
                  variant="outline"
                  className="bg-gray-700 border-gray-600 hover:bg-gray-600 rounded-[8px]"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Profile
                </Button>
              </Link>
            ) : (
              <Button
                onClick={handleMessageUser}
                disabled={isLoadingChat}
                className="bg-purple-600 hover:bg-purple-700 text-white rounded-[8px]"
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                {isLoadingChat ? "Loading..." : "Message"}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Profile stats section */}
      <div className="mt-6 pt-6 border-t border-gray-700 flex flex-wrap justify-center md:justify-start gap-x-6 gap-y-4">
        {/* Views stat */}
        <div className="flex items-center space-x-2 text-gray-300">
          <Eye className="w-5 h-5 text-purple-400" />
          <span>
            <span className="font-bold text-white">
              {stats.totalViews.toLocaleString()}
            </span>{" "}
            Views
          </span>
        </div>

        {/* Orders stat */}
        <div className="flex items-center space-x-2 text-gray-300">
          <Package className="w-5 h-5 text-purple-400" />
          <span>
            <span className="font-bold text-white">{stats.totalOrders}</span>{" "}
            Orders
          </span>
        </div>

        {/* Rating stat */}
        <div className="flex items-center space-x-2 text-gray-300">
          <Star className="w-5 h-5 text-purple-400" />
          <span>
            <span className="font-bold text-white">
              {stats.avgRating.toFixed(1)}
            </span>{" "}
            Rating
          </span>
        </div>
      </div>
    </div>
  );
}

// Render appropriate action button based on profile ownership
// const actionButton = isOwnProfile ? (
//   <Link href="/settings">
//     <Button
//       variant="outline"
//       className="bg-gray-700 border-gray-600 hover:bg-gray-600 !rounded-lg"
//     >
//       <Edit className="w-4 h-4 mr-2" />
//       Edit Profile
//     </Button>
//   </Link>
// ) : (
//   !isOwnProfile &&
//   currentUser && (
//     <Button
//       onClick={handleMessageUser}
//       disabled={isLoadingChat}
//       className="bg-purple-600 hover:bg-purple-700 text-white"
//     >
//       <MessageSquare className="w-4 h-4 mr-2" />
//       {isLoadingChat ? "Loading..." : "Message"}
//     </Button>
//   )
// );

// Check if the profile belongs to the current user
// const isOwnProfile = currentUser && currentUser._id === user._id;
