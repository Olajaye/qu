"use client";

import { useSubscriptionsPlanMutation } from "@/api/user";
import { useAppSelector } from "@/store/hooks";
import Link from "next/link";
import { useState } from "react";
import { toast } from "react-toastify";

interface Plan {
  id: string;
  name: string;
  price: number;
  period: string;
  features: string[];
  popular: boolean;
}

interface ApproveUrl {
  message: string;
  approvalUrl: string;
}

const SubscriptionPlans = () => {
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  const [approveUrl, setApproveUrl] = useState<ApproveUrl>({
    message: "",
    approvalUrl: "",
  });
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [subscribedPlan, setSubscribedPlan] = useState<Plan | null>(null);
  const { user } = useAppSelector((state) => state.user);
  const [isLoading, setIsLoading] = useState(false);
  const [subscribe] = useSubscriptionsPlanMutation();

  const plans = [
    {
      id: "basic",
      name: "Basic",
      price: 99,
      period: "month",
      features: [
        "Unlimited Offer",
        "5 Projects",
        "Basic Support",
        "Email Assistance",
      ],
      popular: true,
    },
    // {
    //   id: "pro",
    //   name: "Professional",
    //   price: 199,
    //   period: "month",
    //   features: [
    //     "50GB Storage",
    //     "Unlimited Projects",
    //     "Priority Support",
    //     "24/7 Chat Support",
    //     "Advanced Analytics",
    //   ],
    //   popular: false,
    // },
    // {
    //   id: "enterprise",
    //   name: "Enterprise",
    //   price: 399,
    //   period: "month",
    //   features: [
    //     "Unlimited Storage",
    //     "Unlimited Projects",
    //     "24/7 Phone Support",
    //     "Dedicated Account Manager",
    //     "Custom Integrations",
    //     "SLA Guarantee",
    //   ],
    //   popular: false,
    // },
  ];

  const handleSubscribe = async (plan: Plan) => {
    setLoadingPlan(plan.id); // mark this plan as loading

    const payload = {
      amount: plan.price,
    };

    subscribe({ id: user._id, body: payload })
      .unwrap()
      .then((res) => {
        setApproveUrl(res);
        toast.success(res.message);
        setSubscribedPlan(plan);
        setShowSuccessPopup(true);
      })
      .catch((error) => {
        console.error("Subscription error:", error);
        toast.error("Subscription failed. Please try again.");
      })
      .finally(() => {
        setLoadingPlan(null); // reset loading
      });
  };

  const handleUseService = () => {
    // Redirect to the service/dashboard page
    window.location.href = "/dashboard"; // Update this URL as needed
  };

  const handleClosePopup = () => {
    setShowSuccessPopup(false);
    setSubscribedPlan(null);
  };

  return (
    <>
      <div className="min-h-screen py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-white mb-4">
              Start your plan
            </h1>
            <p className="text-xl text-gray-300 mb-12">
              Select the perfect plan for your needs
            </p>
          </div>

          <div className="flex justify-center items-center">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`relative flex flex-col w-[300px] rounded-2xl shadow-xl border transition-all duration-200 hover:shadow-2xl text-gray-900 bg-slate-50 ${
                  plan.popular
                    ? "border-purple-500 ring-2 ring-purple-500 transform scale-105"
                    : "border-gray-200 dark:border-gray-700"
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <span className="bg-purple-500 text-white px-4 py-1 rounded-full text-sm font-semibold">
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="px-8 py-2">
                  <h3 className="text-2xl font-bold text-white mb-4">
                    {plan.name}
                  </h3>

                  <div className="mb-6">
                    <span className="text-4xl font-bold text-gray-900">
                      ${plan.price}
                    </span>
                  </div>

                  <ul className="space-y-3 mb-8 flex-1">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-center">
                        <svg
                          className="h-5 w-5 text-green-500 mr-2"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => handleSubscribe(plan)}
                    disabled={loadingPlan === plan.id}
                    className={`w-full py-3 px-6 rounded-xl font-semibold transition-colors duration-200 ${
                      plan.popular
                        ? "bg-purple-500 hover:bg-purple-400 text-white"
                        : "bg-gray-900 hover:bg-gray-800 text-white dark:bg-gray-700 dark:hover:bg-gray-600"
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {loadingPlan === plan.id ? "Processing..." : "Get Started"}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* <div className="mt-16 text-center">
            <p className="text-gray-300 mb-4">Need a custom solution?</p>
            <button className="text-purple-600 hover:text-purple-700 font-semibold">
              Contact Sales →
            </button>
          </div> */}
        </div>
      </div>

      {/* Success Popup Modal */}
      {showSuccessPopup && subscribedPlan && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 transform scale-100 transition-all duration-300">
            <div className="text-center">
              {/* Success Icon */}
              <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-6">
                <svg
                  className="h-10 w-10 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>

              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                Procced to Payment
              </h3>

              <p className="text-gray-600 mb-6">
                You have selected the
                <span className="font-semibold text-purple-600 ml-1">
                  {subscribedPlan.name}
                </span>{" "}
                plan.
              </p>

              <div className="bg-purple-50 p-4 rounded-xl mb-6">
                <p className="text-sm text-purple-800">
                  You can now access all the features included in your plan.
                  Your subscription will automatically renew each month.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                {/* <button
                  onClick={handleUseService}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors duration-200"
                >
                  Use Service
                </button> */}

                <Link
                  href={approveUrl?.approvalUrl}
                  // onClick={handleClosePopup}
                  className="flex-1 border border-purple-300 hover:bg-purple-50 text-purple-700 font-semibold py-3 px-6 rounded-xl transition-colors duration-200"
                >
                  Continue Payment
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default SubscriptionPlans;
