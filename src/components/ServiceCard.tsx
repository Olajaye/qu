"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star, PlayCircle, MoreVertical, Pencil, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import EditOfferModal from "@/components/EditOfferModal";

import { ServiceType } from "@/types/index";
import { Gig } from "@/types/gig";
import { useDeleteGigMutation } from "@/api/gig";
import { toast } from "react-toastify";

interface ServiceCardProps {
  service: ServiceType;
}

type Package = {
  price?: number;
};

type PackageType = {
  name: string;
  description: string;
  price: number;
  delivery_days: number;
  revisions: number;
  features: string[];
};
interface ServiceCardProps {
  service: ServiceType;
}

export default function ServiceCard({
  service,
  isPublicView,
}: {
  service: Gig;
  isPublicView: boolean;
}) {
  const [isHovering, setIsHovering] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [deleteGig] = useDeleteGigMutation();

  // ✅ Play/Pause video on hover
  useEffect(() => {
    if (videoRef.current) {
      if (isHovering) {
        videoRef.current
          .play()
          .catch((e) => console.log("Video play failed:", e));
      } else {
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
      }
    }
  }, [isHovering]);

  // ✅ Dummy delete (replace with real API later)
  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this offer?")) {
      deleteGig(service._id)
        .unwrap()
        .then((res) => {
          toast.success(res.message);
          setTimeout(() => {
            window.location.reload();
          }, 2000);
        });
    }
  };

  // ✅ Dummy edit (modal)
  const handleEdit = () => {
    setShowEditModal(true);
  };

  const handleEditSuccess = () => {
    setShowEditModal(false);
    console.log("Offer edited successfully!");
    // TODO: refresh data here
  };

  return (
    <>
      <div
        className="relative block bg-gray-800 rounded-xl overflow-hidden group transition-all duration-300 transform hover:-translate-y-1 hover:shadow-2xl hover:shadow-indigo-500/10"
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        {/* Owner menu (dummy — replace with real user check) */}
        {!isPublicView && (
          <div className="absolute top-3 right-3 z-10">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 bg-black/50 hover:bg-black/70 text-white rounded-full"
                  onClick={(e) => e.preventDefault()}
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-gray-800/95 backdrop-blur-sm border-gray-700 text-white">
                <DropdownMenuItem
                  onClick={handleEdit}
                  className="cursor-pointer hover:bg-gray-700"
                >
                  <Pencil className="w-4 h-4 mr-2" />
                  <span>Edit Offer</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={handleDelete}
                  className="cursor-pointer text-red-400 hover:bg-red-900/20 hover:text-red-300"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  <span>Delete Offer</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}

        {/* Service video/cover */}
        <Link href={`/service-details/${service._id}`} className="block">
          <div className="aspect-video bg-gray-900 relative overflow-hidden">
            {service.gallery ? (
              <video
                ref={videoRef}
                src={service.gallery.find((item) => item.type === "video")?.url}
                muted
                loop
                playsInline
                className="w-full h-full object-cover transition-transform duration-300 transform group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gray-700">
                <PlayCircle className="w-12 h-12 text-gray-500" />
              </div>
            )}
          </div>
        </Link>

        {/* Service info */}
        <div className="p-3">
          <div className="flex items-start gap-3">
            {/* /PublicProfile?user_id=${service?.freelancer?._id} */}
            <Link href={``}>
              <Avatar className="w-9 h-9 flex-shrink-0">
                <AvatarImage src={service?.featuredImage} />

                <AvatarFallback>
                  {service?.freelancer?.userName?.charAt(0)}
                </AvatarFallback>
              </Avatar>
            </Link>
            <div className="flex-1 min-w-0">
              <Link href={`/service-details/${service._id}`} className="block">
                <div className="flex justify-between items-start gap-2">
                  <p className="font-semibold text-white leading-snug line-clamp-2 group-hover:text-indigo-400 transition-colors">
                    {service.title}
                  </p>
                  <p className="font-semibold text-white">
                    ${service.packages[0].price}
                  </p>
                </div>
              </Link>
              <div className="flex justify-between items-center mt-1">
                {service?.freelancer?.userName && (
                  <Link
                    href={`/PublicProfile?user_id=${service?.freelancer?._id}`}
                    className="text-sm text-gray-400 truncate hover:underline"
                  >
                    {service?.freelancer?.userName || "Unknown"}
                  </Link>
                )}
                <div className="flex items-center space-x-1 text-yellow-400 flex-shrink-0">
                  <Star className="w-4 h-4 fill-current" />
                  <span className="text-sm font-semibold text-white">
                    {service.averageRating?.toFixed(1) || "0.0"}
                  </span>
                  <span className="text-xs text-gray-400">
                    ({service?.reviews?.length || 0})
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Modal (only shown if editing) */}
      {showEditModal && (
        <EditOfferModal
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          onSuccess={handleEditSuccess}
          service={service}
        />
      )}
    </>
  );
}
