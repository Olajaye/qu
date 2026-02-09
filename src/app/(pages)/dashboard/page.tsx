"use client";

import React from "react";
import useIsMobile from "@/components/hooks/useIsMobile";
import DashboardDesktop from "../dashboard-desktop/page";
import DashboardMobile from "../dashboard-mobile/page";

export default function DashboardPage() {
  const isMobile = useIsMobile(); // ✅ call the hook here
  return isMobile ? <DashboardMobile /> : <DashboardDesktop />;
}
