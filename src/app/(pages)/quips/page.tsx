"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Quip,
  User,
  Comment,
  Order,
  generateDummyUser,
  generateDummyQuip,
  generateDummyComment,
  generateDummyOrder,
  countBy,
} from "@/types/quip";
import QuipCard from "@/components/QuipCard";
import CommentsModal from "@/components/CommentsModal";
import UploadQuipModal from "@/components/UploadQuipModal";
import useIsMobile from "@/components/hooks/useIsMobile";
import { QuipsPageStyles } from "@/components/QuipsPageStyles";

// Desktop-specific imports
import { Button } from "@/components/ui/button";
import UserAvatar from "@/components/common/UserAvatar";
import {
  ChevronUp,
  ChevronDown,
  MessageCircle,
  Eye,
  ShoppingBag,
  MoreVertical,
  Trash2,
  Link as LinkIcon,
  Plus,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const PAGE_SIZE = 5;

// Feature flag: returns true for mobile web, false for PWA/native
const useFreeFlowMode = () => {
  const isMobile = useIsMobile();
  const [isMobileWeb, setIsMobileWeb] = useState(false);

  useEffect(() => {
    // Detect if we're in mobile web vs PWA/native
    const isStandalone =
      typeof window !== "undefined"
        ? window.matchMedia("(display-mode: standalone)").matches ||
          (window.navigator as any).standalone ||
          document.referrer.includes("android-app://")
        : false;

    // For this feature, we simplify and just use the isMobile check
    setIsMobileWeb(isMobile && !isStandalone);
  }, [isMobile]);

  return isMobile; // Directly return mobile status for layout switching
};

export default function QuipsPage() {
  const router = useRouter();
  const [quips, setQuips] = useState<Quip[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [selectedQuip, setSelectedQuip] = useState<Quip | null>(null);
  const [showComments, setShowComments] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [commentCounts, setCommentCounts] = useState<Record<string, number>>(
    {}
  );
  const [orderCounts, setOrderCounts] = useState<Record<string, number>>({});
  const observer = useRef<IntersectionObserver>();
  const playbackObserver = useRef<IntersectionObserver>();

  const isMobile = useIsMobile();

  // Handle document body classes and tabbar height for mobile
  useEffect(() => {
    if (isMobile && typeof document !== "undefined") {
      document.body.classList.add("quips-open");

      // Measure actual bottom nav height
      const setTabbarHeight = () => {
        const tab = document.querySelector(".mobile-tabbar");
        const h = tab ? Math.ceil(tab.getBoundingClientRect().height) : 80;
        document.documentElement.style.setProperty("--tabbar-h", `${h}px`);
      };

      setTabbarHeight();

      // Use ResizeObserver for stable measurement
      const tab = document.querySelector(".mobile-tabbar");
      const ro = tab ? new ResizeObserver(setTabbarHeight) : null;
      ro?.observe(tab as Element);

      return () => {
        document.body.classList.remove("quips-open");
        ro?.disconnect();
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("quips:unmount"));
        }
      };
    }
  }, [isMobile]);

  // Enhanced intersection observer for playback
  useEffect(() => {
    if (playbackObserver.current) playbackObserver.current.disconnect();

    playbackObserver.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target.querySelector("video");
          if (!video) return;

          if (entry.isIntersecting && entry.intersectionRatio > 0.6) {
            // Video is 60%+ visible, play it
            video.play().catch(() => {});
          } else {
            // Video is less than 60% visible, pause it
            video.pause();
          }
        });
      },
      {
        rootMargin: isMobile ? "0px" : "-10px 0px -10px 0px",
        threshold: isMobile ? [0, 0.6, 1] : [0.6, 1.0], // Play when mostly visible
      }
    );

    // Observe all current quip items
    const items = document.querySelectorAll(".quip-item");
    items.forEach((item) => playbackObserver.current?.observe(item));

    return () => {
      if (playbackObserver.current) playbackObserver.current.disconnect();
    };
  }, [quips, isMobile]);

  const lastQuipElementRef = useCallback(
    (node: HTMLDivElement) => {
      if (isLoadingMore) return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && hasMore) {
            loadMoreQuips();
          }
        },
        {
          rootMargin: "100px",
        }
      );

      if (node) observer.current.observe(node);
    },
    [isLoadingMore, hasMore]
  );

  useEffect(() => {
    loadUser();
    loadInitialQuips();
  }, []);

  const loadUser = async () => {
    try {
      // Replace with dummy data
      const currentUser = generateDummyUser();
      setUser(currentUser);
    } catch (error) {
      setUser(null);
    }
  };

  const loadInitialQuips = async () => {
    setIsLoading(true);
    try {
      // Replace with dummy data
      const dummyQuips = Array(PAGE_SIZE)
        .fill(0)
        .map(() => generateDummyQuip());
      setQuips(dummyQuips);
      setHasMore(dummyQuips.length === PAGE_SIZE);
      setCurrentPage(1);
      loadCounts(dummyQuips);
    } catch (error) {
      console.error("Failed to load initial quips:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadMoreQuips = async () => {
    if (isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);
    try {
      // Replace with dummy data
      const dummyQuips = Array(PAGE_SIZE)
        .fill(0)
        .map(() => generateDummyQuip());

      setQuips((prev) => [...prev, ...dummyQuips]);
      setHasMore(dummyQuips.length === PAGE_SIZE);
      setCurrentPage((prev) => prev + 1);
      loadCounts(dummyQuips);
    } catch (error) {
      console.error("Failed to load more quips:", error);
    } finally {
      setIsLoadingMore(false);
    }
  };

  const loadCounts = async (quipsToCount: Quip[]) => {
    try {
      // Replace with dummy data
      const allComments: Comment[] = [];
      const allOrders: Order[] = [];

      // Generate dummy comments for each quip
      quipsToCount.forEach((quip) => {
        const commentCount = Math.floor(Math.random() * 10);
        for (let i = 0; i < commentCount; i++) {
          allComments.push(generateDummyComment(quip.id));
        }

        // Generate dummy orders for services
        if (quip.service_id) {
          const orderCount = Math.floor(Math.random() * 5);
          for (let i = 0; i < orderCount; i++) {
            allOrders.push(generateDummyOrder(quip.service_id));
          }
        }
      });

      const newCommentCounts = countBy(allComments, "quip_id");
      const serviceIds = quipsToCount
        .map((q) => q.service_id)
        .filter(Boolean) as number[];
      const relevantOrders = allOrders.filter((o) =>
        serviceIds.includes(o.service_id)
      );
      const newOrderCounts = countBy(relevantOrders, "service_id");

      setCommentCounts((prev) => ({ ...prev, ...newCommentCounts }));
      setOrderCounts((prev) => ({ ...prev, ...newOrderCounts }));
    } catch (error) {
      console.error("Failed to load counts:", error);
    }
  };

  const handleView = useCallback(
    async (quipId: number, newViewCount: number) => {
      try {
        // Add validation to ensure we have a valid quip ID
        if (!quipId) {
          throw new Error("Invalid quip ID provided for view update.");
        }

        // Simulate API call with dummy implementation
        setQuips((prev) =>
          prev.map((q) =>
            q.id === quipId ? { ...q, view_count: newViewCount } : q
          )
        );
      } catch (error) {
        console.error("Failed to update view count:", error);
        // Don't throw the error to prevent breaking the UI
        // The pending views will be restored by the QuipCard component
      }
    },
    []
  );

  const handleOpenComments = (quip: Quip) => {
    setSelectedQuip(quip);
    setShowComments(true);
  };

  const handleDeleteQuip = async (quipId: number) => {
    if (
      typeof window !== "undefined" &&
      window.confirm("Are you sure you want to delete this Quip?")
    ) {
      try {
        // Simulate API call with dummy implementation
        setQuips((prev) => prev.filter((q) => q.id !== quipId));
      } catch (error) {
        console.error("Failed to delete quip:", error);
        alert("Could not delete the Quip. Please try again.");
      }
    }
  };

  const handleCreateQuip = () => {
    if (user) {
      setShowUploadModal(true);
    } else {
      // Simulate login - in a real app, this would redirect to login
      console.log("Redirect to login");
    }
  };

  // Desktop specific handlers
  const handleScroll = (direction: "up" | "down") => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const scrollAmount = container.clientHeight;
      container.scrollBy({
        top: direction === "up" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const handleShare = (quipId: number) => {
    if (typeof window !== "undefined") {
      const url = `${window.location.origin}/quips?quipId=${quipId}`;
      navigator.clipboard
        .writeText(url)
        .then(() => alert("Link copied to clipboard!"))
        .catch((err) => console.error("Failed to copy text: ", err));
    }
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-gray-900 flex items-center justify-center pb-20">
        <div className="text-white">Loading Quips...</div>
      </div>
    );
  }

  // MOBILE VIEW RENDER
  if (isMobile) {
    return (
      <div className="quips-view">
        <QuipsPageStyles />
        <div
          className="quip-feed"
          ref={scrollContainerRef}
          style={{
            bottom:
              "calc(var(--tabbar-h, 80px) + env(safe-area-inset-bottom, 0px))",
          }}
        >
          {quips.length === 0 ? (
            <div className="h-full flex items-center justify-center text-white">
              <div className="text-center">
                <p className="text-xl mb-4">No Quips yet</p>
                <p className="text-gray-400">Be the first to create one!</p>
              </div>
            </div>
          ) : (
            quips.map((quip, index) => {
              const isLastQuip = quips.length === index + 1;
              return (
                <div
                  key={quip.id}
                  id={`quip-${quip.id}`}
                  className="quip-item"
                  ref={isLastQuip ? lastQuipElementRef : undefined}
                >
                  <QuipCard
                    quip={quip}
                    user={user ?? undefined}
                    onView={handleView}
                    onOpenComments={handleOpenComments}
                    onDelete={handleDeleteQuip}
                    commentCount={commentCounts[quip.id] || 0}
                    orderCount={
                      quip.service_id ? orderCounts[quip.service_id] || 0 : 0
                    }
                    isDesktop={false}
                  />
                </div>
              );
            })
          )}
          {isLoadingMore && (
            <div className="h-full flex items-center justify-center text-white pb-20">
              Loading more...
            </div>
          )}
        </div>
        <CommentsModal
          isOpen={showComments}
          onClose={() => setShowComments(false)}
          quip={
            selectedQuip
              ? {
                  id: String(selectedQuip.id),
                  creator_id: String(selectedQuip.creator_id),
                  creator_name: String(selectedQuip.creator_name),
                }
              : null
          }
          user={
            user
              ? {
                  ...user,
                  id: String(user.id),
                }
              : undefined
          }
        />
      </div>
    );
  }
  // DESKTOP VIEW RENDER
  return (
    <div className="h-screen bg-black text-white flex items-center justify-center overflow-hidden">
      <div
        className="quip-feed h-full w-full overflow-y-auto"
        style={{ scrollSnapType: "y mandatory" }}
        ref={scrollContainerRef}
      >
        {quips.length === 0 ? (
          <div className="h-full flex items-center justify-center text-white">
            <div className="text-center">
              <p className="text-xl mb-4">No Quips yet</p>
              <p className="text-gray-400">Be the first to create one!</p>
            </div>
          </div>
        ) : (
          quips.map((quip, index) => {
            const isLastQuip = quips.length === index + 1;
            return (
              <div
                key={quip.id}
                id={`quip-${quip.id}`}
                className="quip-item h-full w-full flex items-center justify-center relative"
                style={{ scrollSnapAlign: "start" }}
                ref={isLastQuip ? lastQuipElementRef : undefined}
              >
                {/* Main content area with video and HUD */}
                <div className="flex items-center justify-center gap-5 h-full max-h-[calc(100vh-140px)] w-full">
                  {/* Video Container */}
                  <div className="relative h-full aspect-[9/16] bg-black rounded-xl overflow-hidden shadow-lg">
                    <QuipCard
                      quip={quip}
                      user={user}
                      onView={handleView}
                      onOpenComments={handleOpenComments}
                      onDelete={handleDeleteQuip}
                      commentCount={commentCounts[quip.id] || 0}
                      orderCount={
                        quip.service_id ? orderCounts[quip.service_id] || 0 : 0
                      }
                      isDesktop={true}
                    />
                  </div>
                  {/* Right-side HUD and actions */}
                  <div className="flex flex-col items-center space-y-5 text-white">
                    <Link
                      href={`/profile/${quip.creator_id}`}
                      className="group flex flex-col items-center space-y-2 text-center"
                    >
                      <UserAvatar
                        user={
                          user
                            ? {
                                ...user,
                                // id: String(user.id),
                              }
                            : undefined
                        }
                        className="w-12 h-12 border-2 border-transparent group-hover:border-indigo-400 transition-colors"
                      />
                      <p className="font-semibold text-white text-sm w-20 truncate">
                        {quip.creator_name}
                      </p>
                    </Link>

                    <div className="flex flex-col items-center space-y-5 pt-4">
                      <div className="flex flex-col items-center">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="w-12 h-12 rounded-full bg-gray-800 hover:bg-gray-700"
                        >
                          <Eye className="w-6 h-6" />
                        </Button>
                        <span className="text-xs font-semibold mt-1">
                          {quip.view_count || 0}
                        </span>
                      </div>
                      <button
                        className="flex flex-col items-center group"
                        onClick={() => handleOpenComments(quip)}
                      >
                        <Button
                          variant="ghost"
                          size="icon"
                          className="w-12 h-12 rounded-full bg-gray-800 group-hover:bg-gray-700"
                        >
                          <MessageCircle className="w-6 h-6" />
                        </Button>
                        <span className="text-xs font-semibold mt-1">
                          {commentCounts[quip.id] || 0}
                        </span>
                      </button>
                      <div className="flex flex-col items-center">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="w-12 h-12 rounded-full bg-gray-800 hover:bg-gray-700"
                        >
                          <ShoppingBag className="w-6 h-6" />
                        </Button>
                        <span className="text-xs font-semibold mt-1">
                          {quip.service_id
                            ? orderCounts[quip.service_id] || 0
                            : 0}
                        </span>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="w-12 h-12 rounded-full bg-gray-800 hover:bg-gray-700"
                          >
                            <MoreVertical className="w-6 h-6" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          className="bg-gray-800/90 backdrop-blur-sm border-gray-700 text-white"
                        >
                          <DropdownMenuItem
                            onClick={() => handleShare(quip.id)}
                            className="cursor-pointer focus:bg-gray-700/50"
                          >
                            <LinkIcon className="w-4 h-4 mr-2" />
                            <span>Share Link</span>
                          </DropdownMenuItem>
                          {user && user.id === quip.creator_id && (
                            <DropdownMenuItem
                              onClick={() => handleDeleteQuip(quip.id)}
                              className="cursor-pointer text-red-400 focus:text-red-400 focus:bg-red-500/20"
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              <span>Delete Quip</span>
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>

                      <button
                        onClick={handleCreateQuip}
                        className="flex flex-col items-center group"
                      >
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                          <Plus className="w-7 h-7 text-white" />
                        </div>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Scroll Arrows */}
      <div className="absolute right-12 top-1/2 -translate-y-1/2 flex flex-col space-y-4 z-20">
        <Button
          onClick={() => handleScroll("up")}
          size="icon"
          className="bg-purple-600/50 hover:bg-purple-600 rounded-full w-12 h-12 text-white"
        >
          <ChevronUp className="w-6 h-6" />
        </Button>
        <Button
          onClick={() => handleScroll("down")}
          size="icon"
          className="bg-purple-600/50 hover:bg-purple-600 rounded-full w-12 h-12 text-white"
        >
          <ChevronDown className="w-6 h-6" />
        </Button>
      </div>

      <CommentsModal
        isOpen={showComments}
        onClose={() => setShowComments(false)}
        quip={
          selectedQuip
            ? {
                id: String(selectedQuip.id),
                creator_id: String(selectedQuip.creator_id),
                creator_name: String(selectedQuip.creator_name),
              }
            : null
        }
      />
      <UploadQuipModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onUploadComplete={() => {
          setShowUploadModal(false);
          // Optionally, refetch quips or add the new quip to the list
          // For now, a simple reload to ensure consistency
          if (typeof window !== "undefined") {
            window.location.reload();
          }
        }}
      />
    </div>
  );
}
