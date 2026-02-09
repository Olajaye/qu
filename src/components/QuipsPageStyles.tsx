"use client";
import React from "react";

// This component now only contains styles relevant to MOBILE.
// Desktop styles are handled by Tailwind classes directly in QuipsPage.

export const QuipsPageStyles = () => (
  <style>{`
    /* Feature flag for web vs native behavior */
    .quips-view {
      --is-mobile-web: 1; /* Will be 0 for PWA/native builds */
      --pad-top: env(safe-area-inset-top, 0px);
      --pad-bot: env(safe-area-inset-bottom, 0px);
      --tabbar-h: 80px; /* JS will measure actual height */
    }
    
    .quips-view .quip-feed {
      position: fixed;
      left: 0;
      right: 0;
      top: 0;
      /* bottom is now set via inline style to use var() */
      height: auto;
      overflow-y: auto;
      scroll-snap-type: y mandatory;
      scroll-snap-stop: always;
      overscroll-behavior-y: contain;
      -webkit-overflow-scrolling: touch;
      background: #000 !important;
    }

    .quips-view .quip-item {
      position: relative;
      height: 100%;
      min-height: 100%;
      scroll-snap-align: start;
      scroll-snap-stop: always;
      margin: 0;
      background: transparent !important;
      overflow: hidden;
    }

    /* Video fills the card (both modes) - ALWAYS COVER */
    .quips-view .quip-video {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover !important;
      background: transparent !important;
      color: transparent !important;
    }

    body.quips-open {
      overflow: hidden;
    }
  `}</style>
);
