"use client"; // ✅ Required in Next.js App Router since we use hooks

import React, { useState, useEffect } from "react";

// ✅ UI Components
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, BarChart2, Eye, MousePointerClick, Percent } from "lucide-react";

// ✅ Next.js Link (instead of react-router-dom)
import Link from "next/link";

// ✅ Custom components
import ServiceCard from "@/components/ServiceCard";
import CreateOfferModal from "@/components/CreateOfferModal";
import { useLazyGetMyGigsQuery, useUpdateGigMutation } from "@/api/gig";
import { useAppSelector } from "@/store/hooks";
import { Gig } from "@/types/gig";

// ---------- Offer Stats Component ----------
const OfferStats = ({ services }: { services: any[] }) => {
  const impressions = services.reduce((sum, s) => sum + (s.view_count || 0), 0);
  const clicks = services.reduce((sum, s) => sum + (s.click_count || 0), 0);
  const conversion = impressions > 0 ? (clicks / impressions) * 100 : 0;

  return (
    <Card className="bg-gray-800 border-gray-700 mb-8">
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-white">
          <span className="flex items-center">
            <BarChart2 className="w-5 h-5 mr-3 text-purple-400" />
            My Offers Analytics
          </span>
          <span className="text-purple-400 text-sm">See All</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-lg font-bold text-white">
              {impressions.toLocaleString()}
            </p>
            <p className="text-xs text-gray-400 flex items-center justify-center gap-1">
              <Eye className="w-3 h-3" />
              Impressions
            </p>
          </div>
          <div>
            <p className="text-lg font-bold text-white">
              {clicks.toLocaleString()}
            </p>
            <p className="text-xs text-gray-400 flex items-center justify-center gap-1">
              <MousePointerClick className="w-3 h-3" />
              Clicks
            </p>
          </div>
          <div>
            <p className="text-lg font-bold text-white">
              {conversion.toFixed(1)}%
            </p>
            <p className="text-xs text-gray-400 flex items-center justify-center gap-1">
              <Percent className="w-3 h-3" />
              Conversion
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// ---------- My Offers Page ----------
export default function MyOffersPage() {
  const user = useAppSelector((state) => state.user);
  const [offers, setOffers] = useState<Gig[]>([]);
  const [loading, setLoading] = useState(true);
  const [getMyGigs] = useLazyGetMyGigsQuery();
  const [updateGig] = useUpdateGigMutation();
  const [offerStatus, setOfferStatus] = useState(0);
  const [reFetch, setRefetch] = useState("first");

  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    getMyGigs({})
      .unwrap()
      .then((res) => {
        setOffers(res.gigs);
        setLoading(false);
      })
      .catch((error) => {});
  }, [offerStatus, reFetch]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-6xl pb-24">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-800 rounded w-1/4 mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-64 bg-gray-800 rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8 text-center pb-24">
        <Card className="bg-gray-800 border-gray-700 max-w-md mx-auto">
          <CardContent className="p-8">
            <h1 className="text-2xl font-bold text-white mb-4">
              Please log in
            </h1>
            <p className="text-gray-400">
              You need to be logged in to manage your offers.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl pb-24 md:pb-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">My Offers</h1>
          <p className="text-gray-400">Manage your video creation services</p>
        </div>
        <Button
          onClick={() => setShowCreateModal(true)}
          className="bg-indigo-600 hover:bg-indigo-700 rounded-xl flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Create New Offer</span>
        </Button>
      </div>

      {offers.length > 0 && <OfferStats services={offers} />}

      {offers.length === 0 ? (
        <div className="text-center py-16">
          <div className="mb-8">
            <div className="w-24 h-24 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
              <Plus className="w-12 h-12 text-gray-600" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-4">
              No offers yet
            </h2>
            <p className="text-gray-400 mb-8 max-w-md mx-auto">
              Create your first offer to start offering your video creation
              services
            </p>
            <Button
              onClick={() => setShowCreateModal(true)}
              className="bg-indigo-600 rounded-xl hover:bg-indigo-700 flex items-center space-x-2 mx-auto"
            >
              <Plus className="w-5 h-5" />
              <span>Create Your First Offer</span>
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {offers.map((service) => (
            <ServiceCard
              key={service._id}
              service={service}
              isPublicView={false}
            />
          ))}
        </div>
      )}

      <CreateOfferModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        refetch={() => setRefetch(() => Math.random().toString())}
        onSuccess={() => console.log("Offer created")}
      />
    </div>
  );
}
