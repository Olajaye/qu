import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
// import ChatInterface from "@/components/ChatInterface";
import useIsMobile from "@/components/hooks/useIsMobile";

export default function ChatPopup({
  isOpen,
  onClose,
  order,
}: {
  isOpen: boolean;
  onClose: () => void;
  order: any;
}) {
  const isMobile = useIsMobile();

  if (!isOpen) {
    return null;
  }

  const otherUserName =
    order.seller_id === order.buyer_id
      ? "Yourself"
      : order.is_seller_mode
      ? order.buyer_name
      : order.seller_name;

  // Mobile view: full-screen modal
  if (isMobile) {
    return (
      <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
        <Card className="bg-gray-800 border-gray-700 flex flex-col h-full w-full">
          <CardHeader className="flex flex-row items-center justify-between border-b border-gray-700 pb-3">
            <CardTitle className="text-white text-lg">
              Chat with {otherUserName}
            </CardTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </Button>
          </CardHeader>
          <CardContent className="p-0 flex-1 overflow-hidden">
            {/* <ChatInterface order={order} /> */}
          </CardContent>
        </Card>
      </div>
    );
  }

  // Desktop view: bottom-right pop-up
  return (
    <div className="fixed bottom-4 right-24 z-50">
      <Card className="bg-gray-800 border-gray-700 flex flex-col h-[65vh] w-96 shadow-2xl rounded-t-lg">
        <CardHeader className="flex flex-row items-center justify-between border-b border-gray-700 p-3 cursor-pointer">
          <CardTitle className="text-white text-base">
            Chat with {otherUserName}
          </CardTitle>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-gray-400 hover:text-white h-8 w-8"
          >
            <X className="w-5 h-5" />
          </Button>
        </CardHeader>
        <CardContent className="p-0 flex-1 overflow-hidden">
          {/* <ChatInterface order={order} /> */}
        </CardContent>
      </Card>
    </div>
  );
}
