'use client'; // Mark as client component

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Play } from 'lucide-react';
import Link from 'next/link'; // Using Next.js Link
import { useRouter } from 'next/navigation'; // For navigation
import { Quip, ProfileQuipsGridProps } from '@/types';

export default function ProfileQuipsGrid({ quips }: ProfileQuipsGridProps) {
  const router = useRouter();

  // Handle quip click - navigate to quips page with state
  const handleQuipClick = (quipId: string) => {
    // Store quips data in session storage for the quips page to access
    sessionStorage.setItem('quipsData', JSON.stringify({
      quips: quips,
      initialQuipId: quipId,
      from: window.location.pathname
    }));
    
    // Navigate to quips page
    router.push('/quips');
  };

  // Empty state - no quips to display
  if (quips.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-400">No Quips yet.</p>
      </div>
    );
  }

  return (
    // Grid layout for quips
    <div className="grid grid-cols-3 gap-1">
      {quips.map((quip) => (
        <div 
          key={quip.id} 
          onClick={() => handleQuipClick(quip.id)}
          className="relative aspect-[9/16] group cursor-pointer"
        >
          {/* Video thumbnail/player */}
          <video
            src={quip.video_url}
            className="w-full h-full object-cover bg-gray-800"
            playsInline
            muted
            loop
            autoPlay
          />
          
          {/* Hover overlay */}
          <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors"></div>
          
          {/* View count badge */}
          <div className="absolute top-2 left-2 flex items-center space-x-1 bg-black/50 text-white text-xs px-1.5 py-0.5 rounded-full">
            <Play className="w-3 h-3" />
            <span>{quip.view_count || 0}</span>
          </div>
        </div>
      ))}
    </div>
  );
}