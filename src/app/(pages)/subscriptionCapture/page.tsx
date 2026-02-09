"use client";
import { useSubscriptionsCapturePlanMutation } from "@/api/user";
import { useSearchParams } from "next/navigation";
import React, { useEffect } from "react";
import { toast } from "react-toastify";

const page = () => {
  const searchParams = useSearchParams();
  const token = searchParams?.get("token");
  const payerId = searchParams?.get("PayerID");
  const [subscribeCapture] = useSubscriptionsCapturePlanMutation();

  useEffect(() => {
    if (token && payerId) {
      const payload = {
        paypalOrderId: token,
        PayerID: payerId,
      };
      subscribeCapture(payload)
        .unwrap()
        .then((res) => {
          toast.success("Subscription Sucessfull");
        });
    }
  }, []);

  const handleUseService = () => {
    window.location.href = "/dashboard";
  };

  return (
    <div className="h-screen flex justify-center items-center bg-gray-950 px-4 text-gray-100">
      <div className="max-w-md w-full bg-gray-900 rounded-2xl shadow-xl p-8 text-center border border-gray-800">
        {/* Success Icon */}
        <div className="flex justify-center mb-6">
          <div className="h-16 w-16 rounded-full bg-purple-900/40 flex items-center justify-center">
            <svg
              className="h-8 w-8 text-purple-400"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
        </div>

        {/* Heading */}
        <h1 className="text-2xl font-bold text-white mb-3">
          Subscription Successful 🎉
        </h1>

        {/* Subtext */}
        <p className="text-gray-400 mb-8">
          Thank you for subscribing. Your account has been upgraded and you can
          start using the service right away.
        </p>

        {/* CTA Button */}
        <button
          onClick={handleUseService}
          className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors duration-200"
        >
          Go to Dashboard
        </button>
      </div>
    </div>
  );
};

export default page;
