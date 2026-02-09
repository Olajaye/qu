// components/SubscriptionPopup.tsx
import { useState, useEffect } from "react";
import {
  XMarkIcon,
  CheckBadgeIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";

interface User {
  subscriptionStatus: "trial" | "active" | "expired" | "cancelled";
  trialStartDate: string | Date;
  subscriptionStartDate?: string | Date;
  subscriptionEndDate?: string | Date;
  subscriptionPaymentDetails?: {
    provider: string;
    paypalOrderId?: string;
    paymentStatus?: string;
    paypalPaymentId?: string;
  };
}

interface SubscriptionPopupProps {
  user: User | null;
  isOpen?: boolean;
  onClose?: () => void;
  onSubscribe?: () => void;
}

export default function SubscriptionPopup({
  user,
  isOpen = true,
  onClose,
  onSubscribe,
}: SubscriptionPopupProps) {
  const [isVisible, setIsVisible] = useState(isOpen);
  const [daysLeft, setDaysLeft] = useState<number>(0);
  const [trialProgress, setTrialProgress] = useState<number>(0);

  useEffect(() => {
    setIsVisible(isOpen);
  }, [isOpen]);

  useEffect(() => {
    if (user?.subscriptionStatus === "trial" && user.trialStartDate) {
      const calculateTrialInfo = () => {
        const trialStart = new Date(user.trialStartDate);
        const now = new Date();
        const totalTrialDays = 14;
        const elapsedDays = Math.floor(
          (now.getTime() - trialStart.getTime()) / (1000 * 60 * 60 * 24)
        );
        const remainingDays = Math.max(0, totalTrialDays - elapsedDays);
        const progress = Math.min(100, (elapsedDays / totalTrialDays) * 100);

        setDaysLeft(remainingDays);
        setTrialProgress(progress);
      };

      calculateTrialInfo();
    }
  }, [user]);

  const handleClose = () => {
    setIsVisible(false);
    onClose?.();
  };

  const handleSubscribe = () => {
    onSubscribe?.();
    // You can redirect to subscription page or open payment modal here
  };

  if (!isVisible || !user || user.subscriptionStatus !== "trial") return null;

  const getStatusMessage = () => {
    if (daysLeft === 0) {
      return "Your trial ends today!";
    } else if (daysLeft === 1) {
      return "Your trial ends tomorrow!";
    } else if (daysLeft <= 3) {
      return `Only ${daysLeft} days left in your trial`;
    } else {
      return `${daysLeft} days remaining in your trial`;
    }
  };

  const getUrgencyColor = () => {
    if (daysLeft <= 2) return "bg-red-500";
    if (daysLeft <= 5) return "bg-orange-500";
    return "bg-purple-500";
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full transform transition-all">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div className="flex items-center space-x-3">
            <div
              className={`flex-shrink-0 w-10 h-10 ${getUrgencyColor()} rounded-full flex items-center justify-center`}
            >
              <ClockIcon className="w-5 h-5 text-white " />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                Free Trial
              </h3>
              <p className="text-sm text-gray-500">{getStatusMessage()}</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="px-6 pt-4">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Trial Progress</span>
            <span>{Math.round(trialProgress)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-300 ${getUrgencyColor()}`}
              style={{ width: `${trialProgress}%` }}
            ></div>
          </div>
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>Start</span>
            <span>Day 14</span>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 mb-4">
            <h4 className="font-semibold text-purple-600 mb-2">
              Your 14-Day Free Trial
            </h4>
            <p className="text-purple-800 text-sm">
              {daysLeft > 0
                ? `You have ${daysLeft} day${
                    daysLeft !== 1 ? "s" : ""
                  } left to experience all features. Subscribe now to continue uninterrupted access.`
                : "Your trial has ended. Subscribe now to continue using all features."}
            </p>
          </div>

          <div className="space-y-3 text-sm text-gray-600">
            <div className="flex items-center space-x-2">
              <CheckBadgeIcon className="w-4 h-4 text-green-500" />
              <span>Full access to all features</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckBadgeIcon className="w-4 h-4 text-green-500" />
              <span>No credit card required during trial</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckBadgeIcon className="w-4 h-4 text-green-500" />
              <span>Cancel anytime during trial</span>
            </div>
            {user.subscriptionPaymentDetails?.provider === "paypal" && (
              <div className="flex items-center space-x-2">
                <CheckBadgeIcon className="w-4 h-4 text-green-500" />
                <span>Secure PayPal payment</span>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex space-x-3 p-6 border-t border-gray-100">
          <button
            onClick={handleClose}
            className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
          >
            {daysLeft > 3 ? "Remind Me Later" : "Maybe Later"}
          </button>
          <button
            onClick={handleSubscribe}
            className="flex-1 px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-xl hover:bg-purple-700 transition-colors"
          >
            {daysLeft > 0 ? "Subscribe Now" : "Subscribe to Continue"}
          </button>
        </div>

        {/* Trial start date info */}
        {user.trialStartDate && (
          <div className="px-6 pb-4">
            <p className="text-xs text-gray-500 text-center">
              Trial started:{" "}
              {new Date(user.trialStartDate).toLocaleDateString()}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
