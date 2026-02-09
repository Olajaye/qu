// components/QuipCard.tsx
"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import UserAvatar from "@/components/common/UserAvatar";
import {
  MessageCircle,
  Eye,
  ShoppingBag,
  MoreVertical,
  Trash2,
  Link as LinkIcon,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { QuipCardProps } from "@/types/quip";

export default function QuipCard({
  quip,
  user,
  onView,
  onOpenComments,
  onDelete,
  commentCount,
  orderCount,
  isDesktop = false,
}: QuipCardProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [localViewCount, setLocalViewCount] = useState(quip.view_count || 0);

  const localViewCountRef = useRef(quip.view_count || 0);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const viewUpdateTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pendingViewsRef = useRef(0);

  useEffect(() => {
    setLocalViewCount(quip.view_count || 0);
    localViewCountRef.current = quip.view_count || 0;
  }, [quip.view_count]);

  const updateViewCountDebounced = useCallback(async () => {
    if (pendingViewsRef.current > 0) {
      const viewsToConfirm = pendingViewsRef.current;
      pendingViewsRef.current = 0;
      const currentTotalViews = localViewCountRef.current;
      try {
        await onView(quip.id, currentTotalViews);
      } catch (error) {
        pendingViewsRef.current += viewsToConfirm;
        console.error("Failed to update view count:", error);
      }
    }
  }, [quip.id, onView]);

  const handleViewIncrement = useCallback(() => {
    setLocalViewCount((prev) => {
      const newCount = prev + 1;
      localViewCountRef.current = newCount;
      return newCount;
    });
    pendingViewsRef.current += 1;
    if (viewUpdateTimeoutRef.current) clearTimeout(viewUpdateTimeoutRef.current);
    viewUpdateTimeoutRef.current = setTimeout(updateViewCountDebounced, 2000);
  }, [updateViewCountDebounced]);

  const handleIntersection = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          videoRef.current?.play().catch((e) => console.log("Video play failed", e));
          setIsPlaying(true);
          handleViewIncrement();
        } else {
          videoRef.current?.pause();
          setIsPlaying(false);
        }
      });
    },
    [handleViewIncrement]
  );

  useEffect(() => {
    if (observerRef.current) observerRef.current.disconnect();
    observerRef.current = new IntersectionObserver(handleIntersection, { threshold: 0.7 });
    if (videoRef.current) observerRef.current.observe(videoRef.current);
    return () => {
      if (observerRef.current) observerRef.current.disconnect();
      if (viewUpdateTimeoutRef.current) clearTimeout(viewUpdateTimeoutRef.current);
      updateViewCountDebounced();
    };
  }, [handleIntersection, updateViewCountDebounced]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.pause();
      else videoRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  const handleShare = () => {
    const url = `${window.location.origin}/quips?quipId=${quip.id}`;
    navigator.clipboard
      .writeText(url)
      .then(() => alert("Link copied to clipboard!"))
      .catch((err) => console.error("Failed to copy text: ", err));
  };

  if (!quip) return null;

  return (
    <div className="relative w-full h-full bg-black">
      <video
        ref={videoRef}
        src={quip.video_url}
        loop
        muted={isMuted}
        playsInline
        onClick={togglePlay}
        onEnded={handleViewIncrement}
        className="w-full h-full object-cover"
      />

      {!isDesktop && (
        <>
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 pointer-events-none"></div>

          {/* Creator Header */}
          <div
            className="absolute z-10 top-0 left-4 right-4 flex justify-between items-center"
            style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 0.5rem)" }}
          >
            <Link
              href={`/public-profile?user_id=${quip.creator_id}`}
              className="group flex items-center space-x-3"
            >
              <UserAvatar
                user={{
                  // id: quip.creator_id,
                  full_name: quip.creator_name,
                  profile_picture_url: quip.creator_profile_picture_url,
                }}
                className="w-10 h-10 border-2 border-white/50 group-hover:border-indigo-400 transition-colors"
              />
              <p className="font-bold text-white text-md shadow-sm group-hover:text-indigo-300 transition-colors">
                {quip.creator_name}
              </p>
            </Link>

            {/* More Options */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 rounded-full">
                  <MoreVertical className="w-6 h-6" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-gray-800/90 backdrop-blur-sm border-gray-700 text-white">
                <DropdownMenuItem onClick={handleShare} className="cursor-pointer focus:bg-gray-700/50">
                  <LinkIcon className="w-4 h-4 mr-2" />
                  <span>Share Link</span>
                </DropdownMenuItem>
                {user && user.id === quip.creator_id && (
                  <DropdownMenuItem
                    onClick={() => onDelete(quip.id)}
                    className="cursor-pointer text-red-400 focus:text-red-400 focus:bg-red-500/20"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    <span>Delete Quip</span>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Metrics */}
          <div
            className="quip-hud absolute z-10 right-4 flex flex-col items-center space-y-3 text-white"
            style={{ bottom: "calc(var(--pad-b, 16px) + var(--tabbar-h, 80px) + 16px)" }}
          >
            <div className="flex flex-col items-center">
              <Eye className="w-6 h-6" />
              <span className="text-xs font-semibold mt-1">{localViewCount}</span>
            </div>
            <button className="flex flex-col items-center" onClick={() => onOpenComments(quip)}>
              <MessageCircle className="w-6 h-6" />
              <span className="text-xs font-semibold mt-1">{commentCount}</span>
            </button>
            <div className="flex flex-col items-center">
              <ShoppingBag className="w-6 h-6" />
              <span className="text-xs font-semibold mt-1">{orderCount}</span>
            </div>
          </div>
        </>
      )}

      {/* Mute/Unmute */}
      <div
        className="absolute z-10"
        style={
          isDesktop
            ? { bottom: "1rem", right: "1rem" }
            : { bottom: "calc(var(--pad-b, 16px) + var(--tabbar-h, 80px) + 16px)", left: "1rem" }
        }
      >
        <Button
          variant="ghost"
          size="icon"
          className="text-white bg-black/30 hover:bg-black/50 rounded-full w-10 h-10"
          onClick={() => setIsMuted((prev) => !prev)}
        >
          {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </Button>
      </div>
    </div>
  );
}