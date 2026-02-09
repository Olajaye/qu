"use client";

import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal } from "lucide-react";
import OrderCountdown from "./OrderCountdown";
import { Orders } from "@/types/order";
interface MobileOrderCardProps {
  order: Orders;
  onOrderClick?: (order: Orders) => void;
  isSellerMode?: boolean;
}

const MobileOrderCard: React.FC<MobileOrderCardProps> = ({
  order,
  onOrderClick,
  isSellerMode = true,
}) => {
  const [colorTag, setColorTag] = useState<Orders["color_tag"]>(
    order?.color_tag || undefined
  );

  // Orders["color_tag"]
  const handleColorTag = (
    e: React.MouseEvent<HTMLDivElement, MouseEvent>,
    color: any
  ) => {
    e.stopPropagation();
    setColorTag(color);
  };

  const getOtherPartyName = () => {
    return isSellerMode ? order.freelancer.firstName : order.buyer.firstName;
  };

  const getOtherPartyAvatar = () => {
    return isSellerMode
      ? order.freelancer.profilePicture
      : order.buyer.profilePicture;
  };

  const colorClasses: Record<string, string> = {
    purple: "border-l-4 border-purple-500",
    indigo: "border-l-4 border-indigo-500",
    green: "border-l-4 border-green-500",
    blue: "border-l-4 border-blue-500",
  };

  return (
    <div
      onClick={() => onOrderClick && onOrderClick(order)}
      className="block mb-4 cursor-pointer"
    >
      <Card
        className={`bg-gray-800 border-gray-700 overflow-hidden hover:border-purple-600 transition-all ${
          colorTag ? colorClasses[colorTag] : "border-l-4 border-gray-800"
        }`}
      >
        <CardContent className="p-4 flex flex-col space-y-3">
          {/* Top Row: Avatar, Name, Price */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Avatar className="w-10 h-10">
                <AvatarImage src={getOtherPartyAvatar()} />
                <AvatarFallback>
                  {getOtherPartyName()?.charAt(0) || "U"}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-white">
                  {getOtherPartyName()}
                </p>
                <p className="text-xs text-gray-400">{order.gig.title}</p>
              </div>
            </div>
            <p className="font-bold text-lg text-white">
              ${order.amount.toFixed(2)}
            </p>
          </div>

          {/* Bottom Row: Countdown, Revision Tag, Menu */}
          <div className="flex items-center justify-between">
            {/* <OrderCountdown
              order={{
                created_date: order.created_date,
                delivery_days: order.delivery_days,
              }}
            /> */}

            <div className="flex items-center space-x-2">
              {order.status === "in_revision" && (
                <Badge variant="destructive" className="bg-red-500 text-white">
                  Revision
                </Badge>
              )}

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    onClick={(e) => e.stopPropagation()}
                    className="p-2 text-gray-400 hover:text-white"
                  >
                    <MoreHorizontal className="w-5 h-5" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  onClick={(e) => e.stopPropagation()}
                  className="bg-gray-800 border-gray-700 text-white"
                >
                  <DropdownMenuItem
                    onClick={(e) => handleColorTag(e, "purple")}
                  >
                    Set Purple Tag
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={(e) => handleColorTag(e, "indigo")}
                  >
                    Set Indigo Tag
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={(e) => handleColorTag(e, "green")}>
                    Set Green Tag
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={(e) => handleColorTag(e, "blue")}>
                    Set Blue Tag
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={(e) => handleColorTag(e, null)}>
                    Clear Tag
                  </DropdownMenuItem>
                  <DropdownMenuItem>Mark as Read</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MobileOrderCard;
