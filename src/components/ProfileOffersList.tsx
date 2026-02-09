import React from "react";
import ServiceCard from "@/components/ServiceCard";
import { Package } from "lucide-react";
import { Gig } from "@/types/gig";

// Define the Service type interface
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

// Define the component props interface
interface ProfileOffersListProps {
  services: Gig[];
  isPublicView: boolean;
}

export default function ProfileOffersList({
  services,
  isPublicView,
}: ProfileOffersListProps) {
  if (services.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-24 h-24 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
          <Package className="w-12 h-12 text-gray-600" />
        </div>
        <h3 className="text-xl font-bold text-white mb-4">No Services Yet</h3>
        <p className="text-gray-400 mb-8 max-w-md mx-auto">
          Start offering your video creation services to buyers
        </p>
      </div>
    );
  }

  // Render grid of service cards
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {services.map((service) => (
        <ServiceCard
          key={service._id}
          service={service}
          isPublicView={isPublicView}
        />
      ))}
    </div>
  );
}
