"use client";
// Mark this as a client component (since we’re using useState, useEffect)

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
// Next.js hook to read dynamic route params (e.g., [id])
import ServiceDetailsModal from "@/components/ServiceDetailsModal";
import { useLazyGetGigByIdQuery } from "@/api/gig";
import { GigPackages } from "@/types/gig";

const dummyServices = [
  {
    id: "1",
    name: "Web Design",
    description: "I will design a modern website",
  },
  {
    id: "2",
    name: "Logo Design",
    description: "I will create a professional logo",
  },
  {
    id: "3",
    name: "SEO Optimization",
    description: "I will optimize your website for SEO",
  },
];

export default function ServiceDetailsPage() {
  const [service, setService] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const params = useParams();
  const serviceId = params.id as string;
  const [getGigById] = useLazyGetGigByIdQuery();
  const [packages, setPackages] = useState<GigPackages>();

  useEffect(() => {
    if (serviceId) {
      getGigById(serviceId)
        .unwrap()
        .then((fetchedGig) => {
          setService(fetchedGig);
          const packagesObject = Object.fromEntries(
            fetchedGig.packages.map((pkg) => [pkg.name, pkg])
          );
          setIsLoading(false);
          setPackages(packagesObject as unknown as GigPackages);
        });
    }
  }, [serviceId]);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-800 rounded w-1/2 mx-auto mb-4" />
          <div className="h-4 bg-gray-800 rounded w-1/3 mx-auto" />
        </div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="container mx-auto px-4 py-8 text-center text-red-500">
        Service not found.
      </div>
    );
  }

  // Render modal with service details
  return (
    <div className="container mx-auto px-4 py-8">
      <ServiceDetailsModal
        service={service} // pass selected service
        isOpen={true} // modal always open
        onClose={() => window.history.back()} // back navigation
      />
    </div>
  );
}
