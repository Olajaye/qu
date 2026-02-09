import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { createPageUrl } from "@/utils/index";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Star, PlayCircle } from "lucide-react";
import { Gig } from "@/types/gig";

interface NetflixServiceCardProps {
  service: Gig;
  compact?: boolean;
}

export default function NetflixServiceCard({
  service,
  compact = false,
}: NetflixServiceCardProps) {
  const [isHovering, setIsHovering] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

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

  // Much larger cards - Netflix style
  const cardWidth = compact ? "w-80" : "w-96";
  const imageHeight = compact ? "h-56" : "h-64";

  return (
    <div
      className={`${cardWidth} group cursor-pointer transition-all duration-300 transform hover:scale-105 hover:z-10 relative`}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <Link href={`/service-details/${service._id}`} className="block">
        <div
          className={`${imageHeight} bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl overflow-hidden relative shadow-2xl group-hover:shadow-indigo-500/20`}
        >
          {service.gallery ? (
            <video
              ref={videoRef}
              src={service.gallery.find((item) => item.type === "video")?.url}
              muted
              loop
              playsInline
              preload="metadata"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-600/20 to-purple-600/20">
              <PlayCircle className="w-20 h-20 text-purple-400" />
            </div>
          )}

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

          {/* Price badge */}
          <div className="absolute top-4 right-4">
            <Badge className="bg-purple-600 text-white rounded-[18px] font-bold px-4 py-2 text-base shadow-xl">
              ${service.packages[0].price || service.price || 0}
            </Badge>
          </div>

          {/* Content overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-6">
            <div className="flex items-center space-x-4">
              <div className="relative flex-shrink-0">
                <Avatar className="w-12 h-12 border-2 border-purple-500 shadow-xl">
                  <AvatarImage
                    src={service.freelancer?.profilePicture}
                    className="object-cover"
                  />
                  <AvatarFallback className="bg-purple-600 text-white font-bold text-base">
                    {service.freelancer?.userName?.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 border-2 border-gray-900 rounded-full"></div>
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-bold text-white text-lg leading-tight line-clamp-2 group-hover:text-indigo-300 transition-colors mb-1">
                  {service.title}
                </p>
                {/* <div className="flex items-center justify-between mt-1">
                  <Link
                    href={`publicprofile?user_id=${service?.freelancer?._id}`}
                    className="text-indigo-400 hover:text-indigo-300 font-medium text-sm transition-colors"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {service.freelancer?.userName || "Unknown"}
                  </Link>
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-white font-semibold text-sm">
                      {service.averageRating?.toFixed(1) || "5.0"}
                    </span>
                    <span className="text-gray-300 text-xs">
                      ({service.reviews.length || 0})
                    </span>
                  </div>
                </div> */}
              </div>
            </div>
          </div>

          {/* Hover overlay */}
          <div
            className={`absolute inset-0 bg-gradient-to-t from-purple-900/40 to-transparent transition-opacity duration-300 ${
              isHovering ? "opacity-100" : "opacity-0"
            }`}
          />
        </div>
      </Link>
    </div>
  );
}
