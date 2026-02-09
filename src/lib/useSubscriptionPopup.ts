// hooks/useSubscriptionPopup.ts
import { useState, useEffect } from "react";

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

interface UseSubscriptionPopupProps {
  user: User | null;
}

export function useSubscriptionPopup({ user }: UseSubscriptionPopupProps) {
  const [showPopup, setShowPopup] = useState(false);
  const [daysLeft, setDaysLeft] = useState<number>(0);
  const [trialProgress, setTrialProgress] = useState<number>(0);

  useEffect(() => {
    if (!user) return;

    // Calculate trial days
    const calculateTrialDays = () => {
      if (user.subscriptionStatus === "trial" && user.trialStartDate) {
        const trialStart = new Date(user.trialStartDate);
        const now = new Date();
        const trialEnd = new Date(trialStart);
        trialEnd.setDate(trialEnd.getDate() + 14); // 14-day trial

        const totalTrialDays = 14;
        const elapsedDays = Math.floor(
          (now.getTime() - trialStart.getTime()) / (1000 * 60 * 60 * 24)
        );
        const remainingDays = Math.max(0, totalTrialDays - elapsedDays);

        // Calculate progress percentage
        const progress = Math.min(100, (elapsedDays / totalTrialDays) * 100);

        setDaysLeft(remainingDays);
        setTrialProgress(progress);

        // Show popup conditions
        const shouldShowPopup =
          remainingDays <= 7 || // Show when 7 days or less remaining
          (remainingDays <= 3 && !localStorage.getItem("popupShownRecently")) || // Always show when 3 days or less
          !localStorage.getItem("trialPopupShown"); // Show once when first seeing trial

        if (shouldShowPopup && user.subscriptionStatus === "trial") {
          setShowPopup(true);
          localStorage.setItem("trialPopupShown", "true");

          if (remainingDays <= 3) {
            localStorage.setItem("popupShownRecently", "true");
          }
        }
      }
    };

    calculateTrialDays();
  }, [user]);

  const closePopup = () => {
    setShowPopup(false);
  };

  return {
    showPopup,
    daysLeft,
    trialProgress,
    closePopup,
  };
}
