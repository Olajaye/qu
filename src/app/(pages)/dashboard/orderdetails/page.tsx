"use client";

import React from "react";
import useIsMobile from "@/components/hooks/useIsMobile";
import OrderBuyerDetailsPage from "@/components/orders/orderBuyer";
import OrderSellerDetailsPage from "@/components/orders/orderSeller";
import { useSearchParams } from "next/navigation";

export default function DashboardPage() {
  const searchParams = useSearchParams();
  const orderID = searchParams.get("orderId") as string;
  const detailsTypes = searchParams.get("detailsType");

  return detailsTypes === "buyer" ? (
    <OrderBuyerDetailsPage orderID={orderID.trim()} />
  ) : (
    <OrderSellerDetailsPage orderID={orderID.trim()} />
  );
}
