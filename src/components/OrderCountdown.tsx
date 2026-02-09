"use client";

import React, { useState, useEffect } from "react";
import { Orders } from "@/types/order"; // import central type

type OrderCountdownProps = {
  order: Orders;
  textClass?: string;
  showIcon?: boolean;
};

export default function OrderCountdown({
  order,
  textClass = "",
  showIcon = true,
}: OrderCountdownProps) {
  const [timeLeft, setTimeLeft] = useState<string>("");

  useEffect(() => {
    if (!order.createdAt || !order?.deliveryDateTime) {
      setTimeLeft("N/A");
      return;
    }

    const interval = setInterval(() => {
      // const orderDate = new Date(order.created_date);
      const orderDate = new Date(order.createdAt!);
      const deliveryDate = new Date(orderDate);
      deliveryDate.setDate(orderDate.getDate() + 9);

      const now = new Date();
      const difference = deliveryDate.getTime() - now.getTime();

      if (difference <= 0) {
        setTimeLeft("Overdue");
        clearInterval(interval);
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor(
        (difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
      );

      let timeLeftString = "";
      if (days > 0) timeLeftString += `${days}d, `;
      timeLeftString += `${hours}h`;

      setTimeLeft(timeLeftString);
    }, 1000);

    return () => clearInterval(interval);
  }, [order]);

  return (
    <div className={`flex items-center space-x-1 ${textClass}`}>
      {showIcon && (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="lucide lucide-clock"
        >
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      )}
      <span>{timeLeft}</span>
    </div>
  );
}
