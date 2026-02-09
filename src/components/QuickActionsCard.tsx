"use client";

import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  Package,
  BarChart2,
  DollarSign,
  Star,
  MessageSquare,
  Store,
  CreditCard,
  Heart,
  CheckSquare,
} from "lucide-react";

import InquiryFormEditor from "@/components/InguiryFormEditor";
import { CreateTaskModal } from "@/components/CreateTaskModal"; 

type Action = {
  icon: React.ComponentType<any>;
  label: string;
  to?: string;
  onClick?: () => void;
};

const ActionButton = ({ icon: Icon, label, onClick, to }: Action) => {
  const buttonContent = (
    <Button
      variant="ghost"
      className="w-full justify-start h-14 text-left rounded-xl text-base text-gray-300 hover:bg-gray-700 hover:text-white transition-colors font-medium px-4"
      onClick={onClick}
    >
      <Icon className="w-5 h-5 mr-3 text-indigo-400 flex-shrink-0" />
      <span className="truncate">{label}</span>
    </Button>
  );

  if (to) {
    return <Link href={to}>{buttonContent}</Link>;
  }

  return buttonContent;
};

export default function QuickActionsCard({
  isSellerMode,
  reFetchTask,
}: {
  isSellerMode: boolean;
  reFetchTask: () => void;
}) {
  const [showInquiryForm, setShowInquiryForm] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);

  const sellerActions: Action[] = [
    { icon: Package, label: "My Offers", to: "/dashboard/my-offers" },
    { icon: BarChart2, label: "Analytics", to: "/dashboard/seller-analytics" },
    { icon: DollarSign, label: "Earnings", to: "/dashboard/earnings-details" },
    { icon: Star, label: "Reviews", to: "/dashboard/reviews" },
    {
      icon: MessageSquare,
      label: "Inquiry Form",
      onClick: () => setShowInquiryForm(true),
    },
    {
      icon: CheckSquare,
      label: "Create Task",
      onClick: () => setShowTaskModal(true),
    },
  ];

  const buyerActions: Action[] = [
    { icon: Store, label: "Browse Marketplace", to: "/marketplace" },
    { icon: CreditCard, label: "Update Payment Methods", to: "/settings" },
    { icon: Heart, label: "View Saved Offers", to: "/dashboard/saved-offers" },
  ];

  const actions = isSellerMode ? sellerActions : buyerActions;

  return (
    <>
      <Card className="bg-gray-800 border-gray-700 w-full">
        <CardHeader className="pb-4">
          <CardTitle className="text-white text-xl font-bold">
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 p-4">
          {actions.map((action, index) => (
            <ActionButton
              key={index}
              icon={action.icon}
              label={action.label}
              to={action.to}
              onClick={action.onClick}
            />
          ))}
        </CardContent>
      </Card>

      {/* ✅ Inquiry Form Modal */}
      {showInquiryForm && (
        <InquiryFormEditor
          isOpen={showInquiryForm}
          onClose={() => setShowInquiryForm(false)}
        />
      )}

      {/* ✅ Task Creation Modal */}
      {showTaskModal && (
        <CreateTaskModal
          isOpen={showTaskModal}
          reFetchTask={reFetchTask}
          onClose={() => setShowTaskModal(false)}
        />
      )}
    </>
  );
}
