"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  List,
  Mic,
  Camera,
  Drama,
  PenSquare,
  Scissors,
  Film,
  Megaphone,
  Clapperboard as ClapperboardIcon,
  MoreHorizontal,
  Search,
  ChevronLeft,
  ChevronRight,
  Flame,
  Sparkles,
  Gem,
  Star,
  X,
} from "lucide-react";
import NetflixServiceCard from "@/components/NetflixServiceCard";
import UserCard from "@/components/UserCard";
import useIsMobile from "@/components/hooks/useIsMobile";
import { useLazyGetGigsQuery } from "@/api/gig";
import { useLazyGetCategoryQuery } from "@/api/common";
import { Gig } from "@/types/gig";
import { useLazyGetAllUserQuery } from "@/api/user";
import { User } from "@/store/userSlice";
import { useAppSelector } from "@/store/hooks";
// Category list
const categoryList = [
  { name: "All", icon: List },
  { name: "Spokesperson", icon: Mic },
  { name: "UGC", icon: Camera },
  { name: "Acting", icon: Drama },
  { name: "Scriptwriting", icon: PenSquare },
  { name: "Short Form Editing", icon: Scissors },
  { name: "Long Form Editing", icon: Film },
  { name: "Ad Editing", icon: Megaphone },
  { name: "Cinematic Editing", icon: ClapperboardIcon },
];

type HorizontalSectionProps = {
  title: string;
  services: Gig[];
  isLoading?: boolean;
  icon?: React.ComponentType<{ className?: string }>;
};

const HorizontalSection: React.FC<HorizontalSectionProps> = ({
  title,
  services,
  isLoading = false,
  icon: Icon,
}) => {
  const scrollRef = React.useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    const container = scrollRef.current;
    if (container) {
      container.scrollBy({
        left: direction === "left" ? -500 : 500,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="mb-16">
      <div className="flex items-center justify-between mb-8">
        <h2 className="flex items-center gap-3 text-3xl font-bold text-white">
          {Icon && <Icon className="w-8 h-8 text-purple-400" />}
          <span>{title}</span>
        </h2>
        <div className="flex space-x-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => scroll("left")}
            className="text-gray-400 hover:text-white hover:bg-gray-800"
          >
            <ChevronLeft className="w-6 h-6" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => scroll("right")}
            className="text-gray-400 hover:text-white hover:bg-gray-800"
          >
            <ChevronRight className="w-6 h-6" />
          </Button>
        </div>
      </div>

      <div className="relative">
        <div
          ref={scrollRef}
          className="flex space-x-8 overflow-x-auto hide-scrollbar scrollbar-hide pb-6"
        >
          {isLoading
            ? Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex-shrink-0">
                  <div className="w-96 h-64 bg-gray-800 rounded-2xl animate-pulse" />
                  <div className="mt-4 space-y-3">
                    <Skeleton className="h-5 w-3/4 bg-gray-700" />
                    <Skeleton className="h-4 w-1/2 bg-gray-700" />
                  </div>
                </div>
              ))
            : services.map((service) => (
                <div key={service._id} className="flex-shrink-0">
                  <NetflixServiceCard service={service} />
                </div>
              ))}
        </div>
      </div>
    </div>
  );
};

export default function Marketplace() {
  const [services, setServices] = useState<Gig[]>([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [userSearchResults, setUserSearchResults] = useState<User[]>([]);
  const [getGigs] = useLazyGetGigsQuery();
  const [getCategory] = useLazyGetCategoryQuery();
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [categories, setCategory] = useState<GigCategories[]>();
  const [getAllUsers] = useLazyGetAllUserQuery();
  const [allUsers, setAllUser] = useState<User[]>([]);
  const [searchFilteredServices, setSearchFilteredServices] = useState<any[]>(
    []
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, token } = useAppSelector((state) => state.user);

  const isMobile = useIsMobile();

  useEffect(() => {
    getAllUsers({})
      .unwrap()
      .then((res) => {
        setAllUser(res);
      })
      .catch((error) => {
        console.log(error);
      });
  }, []);

  useEffect(() => {
    getCategory({})
      .unwrap()
      .then((res) => {
        setCategory(res.category);
      });
  }, []);

  useEffect(() => {
    getGigs({})
      .unwrap()
      .then((gigs) => {
        setGigs(gigs);
        setServices(gigs);
      });
  }, [gigs]);

  const categoryFilteredServices =
    activeCategory === "All"
      ? services
      : services.filter((service) => service.category === activeCategory);

  useEffect(() => {
    if (searchTerm) {
      const filteredService = categoryFilteredServices.filter(
        (s) =>
          s.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.freelancer?.userName
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
      );
      setSearchFilteredServices(filteredService);

      // Filter users
      const filteredUsers =
        allUsers &&
        allUsers.filter(
          (u) =>
            u.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (u.userName &&
              u.userName.toLowerCase().includes(searchTerm.toLowerCase()))
        );

      setUserSearchResults(filteredUsers);
    } else {
      setSearchFilteredServices([]);
      setUserSearchResults([]);
    }
  }, [searchTerm, services, allUsers]);

  const getCategorySections = () => {
    if (activeCategory === "All") {
      return [
        {
          title: "Top Rated",
          // services: services.filter((s) => s.averageRating >= 4),
          services: services?.filter((s) => s.averageRating >= 4) ?? [],

          icon: Flame,
        },
        // { title: "New", services: services.slice(0, 8), icon: Sparkles },
        {
          title: "New",
          services: (services || []).slice(0, 8),
          icon: Sparkles,
        },

        {
          title: "Professional Spokespersons",
          services: services
            .filter((s) => s.category === "Spokeperson")
            .slice(0, 8),
          icon: Mic,
        },
        {
          title: "UGC Content Creators",
          services: services.filter((s) => s.category === "UGC").slice(0, 8),
          icon: Camera,
        },
        {
          title: "Expert Video Editors",
          services: services
            .filter((s) => s.category.includes("Editing"))
            .slice(0, 8),
          icon: Scissors,
        },
        {
          title: "Talented Actors",
          services: services.filter((s) => s.category === "Acting").slice(0, 8),
          icon: Drama,
        },
        {
          title: "Premium",
          services: services.filter((gig) =>
            gig.packages.some((pkg) => pkg.price >= 200)
          ),
          icon: Gem,
        },
      ];
    } else {
      const categoryName = activeCategory === "UGC" ? "UGC" : activeCategory;
      return [
        {
          title: `Top ${categoryName} This Week`,
          services: services.filter((s) => s.averageRating >= 4),
          icon: Flame,
        },
        {
          title: `New ${categoryName} Talent`,
          services: services
            .filter((s) => s.category === "Spokeperson")
            .slice(0, 8),
          icon: Sparkles,
        },
        {
          title: `Premium ${categoryName}`,
          services: services.filter((gig) =>
            gig.packages.some((pkg) => pkg.price >= 200)
          ),
          icon: Gem,
        },
        {
          title: `Rising ${categoryName} Stars`,
          services: categoryFilteredServices
            .filter((s) => {
              const createdDate = new Date(s.created_at);
              const thirtyDaysAgo = new Date();
              thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
              return createdDate > thirtyDaysAgo;
            })
            .slice(0, 8),
          icon: Star,
        },
      ];
    }
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Section */}
      <div className="text-center pt-8 pb-12">
        {isMobile && (
          <div className="mb-6 flex items-center justify-between px-4 relative">
            {/* {user ? (
              <div className="w-full flex justify-center">
                <img
                  src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/bfb01c828_QuewdAlt2Dark-3.png"
                  alt="Quewd"
                  className="h-10 w-auto"
                />
              </div>
            ) : (
              <>
                <div className="w-8" />

                <img
                  src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/bfb01c828_QuewdAlt2Dark-3.png"
                  alt="Quewd"
                  className="h-10 w-auto mx-auto"
                />

                <button
                  onClick={() => setMenuOpen(true)}
                  className="md:hidden lg:hidden"
                >
                  <Menu className="w-8 h-8 text-white" />
                </button>
              </>
            )} */}

            {user ? (
              <div className="w-full flex justify-center">
                <img
                  src="/Logos/quewdlogo.png"
                  alt="Quewd"
                  className="h-10 md:h-14 w-auto"
                />
              </div>
            ) : (
              <>
                <div className="w-8" />

                <img
                  src="/Logos/quewdlogo.png"
                  alt="Quewd"
                  className="h-10 md:h-14 w-auto mx-auto"
                />

                <button
                  onClick={() => setMenuOpen(true)}
                  className="md:hidden lg:hidden"
                >
                  <Menu className="w-8 h-8 text-white" />
                </button>
              </>
            )}

            {menuOpen && !user && (
              <div className="fixed inset-0 z-50 flex">
                <div
                  className="absolute inset-0 bg-black/50 backdrop-blur-sm transition"
                  onClick={() => setMenuOpen(false)}
                />

                <div className="absolute right-0 top-0 w-64 h-auto bg-gray-900 shadow-lg flex flex-col p-6 rounded-b-lg">
                  <button
                    onClick={() => setMenuOpen(false)}
                    className="self-end mb-6"
                  >
                    <X className="w-7 h-7 text-white" />
                  </button>

                  <div className="flex flex-col space-y-4">
                    <Link
                      href="/auth/login"
                      className="px-4 py-2 rounded-xl bg-white text-gray-900 font-medium text-center"
                    >
                      Login
                    </Link>
                    <Link
                      href="/auth/signup"
                      className="px-4 py-2 rounded-xl bg-purple-600 text-white font-medium text-center"
                    >
                      Sign Up
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        <h1 className="text-4xl  md:text-5xl font-bold text-white tracking-tight">
          Discover video creators
        </h1>
      </div>

      {/* Search */}
      <div className="max-w-2xl mx-auto mb-10">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <Input
            placeholder="Search for anything"
            className="w-full bg-gray-800 border-gray-700 rounded-full pl-12 pr-4 py-3 h-12 text-md"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Categories */}
      <div className="flex justify-center flex-wrap gap-3 mb-12">
        {categoryList.map((category) => (
          <button
            key={category.name}
            onClick={() => setActiveCategory(category.name)}
            className={`px-4 py-2 text-sm font-medium rounded-full flex items-center gap-2 border ${
              activeCategory === category.name
                ? "bg-white text-gray-900 border-white"
                : "bg-transparent text-gray-300 border-gray-600 hover:bg-gray-800 hover:border-gray-500"
            }`}
          >
            <category.icon className="w-4 h-4" />
            <span>{category.name}</span>
          </button>
        ))}
        <button className="px-4 py-2 text-sm font-medium rounded-full flex items-center gap-2 border bg-transparent text-gray-300 border-gray-600 hover:bg-gray-800 hover:border-gray-500">
          <MoreHorizontal className="w-4 h-4" />
          <span>More</span>
        </button>
      </div>

      {/* Search results or sections */}
      {searchTerm ? (
        <div className="mb-12 space-y-12">
          {userSearchResults && userSearchResults.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">Creators</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
                {userSearchResults.map((user) => (
                  <UserCard key={user._id} user={user} />
                ))}
              </div>
            </div>
          )}
          {searchFilteredServices.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">Services</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {searchFilteredServices.map((service) => (
                  // <Link key={service._id} href={`/marketplace/${service._id}`}>
                  <NetflixServiceCard service={service} compact />
                  // </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-8">
          {getCategorySections().map(
            (section) =>
              section.services.length > 0 && (
                <HorizontalSection
                  key={Math.random()}
                  title={section.title}
                  services={section.services}
                  icon={section.icon}
                />
              )
          )}
        </div>
      )}
    </div>
  );
}
