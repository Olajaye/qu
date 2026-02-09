"use client";
import { useCaptureOrderMutation } from "@/api/order";
import { useSearchParams } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";
import { format } from "date-fns";
import Link from "next/link";
import { toast } from "react-toastify";

interface PaymentSuccessProps {
  message: string;
  order: any;
  transaction: any;
}

const page = () => {
  const searchParams = useSearchParams();
  const token = searchParams?.get("token");
  const payerId = searchParams?.get("PayerID");

  const [captureOrder] = useCaptureOrderMutation();
  const [captureData, setCaptureData] = useState<PaymentSuccessProps | null>(
    null
  );

  const [hasCaptured, setHasCaptured] = useState(false);

  // useEffect(() => {
  //   if (token && payerId && !hasCaptured) {
  //     const payload = {
  //       token,
  //       PayerID: payerId,
  //     };

  //     setHasCaptured(true);

  //     captureOrder(payload)
  //       .unwrap()
  //       .then((res) => {
  //         setCaptureData(res);
  //         toast.success("Capture Sucessful");
  //       })
  //       .catch((error) => {
  //         console.error("Capture failed:", error);
  //       });
  //   }
  // }, [payerId, token, captureOrder]);

  // const formatDate = (dateString: string) => {
  //   return format(new Date(dateString), "MMM dd, yyyy hh:mm a");
  // };

  // const getStatusBadge = (status: string) => {
  //   const statusMap: Record<string, string> = {
  //     pending: "bg-yellow-100 text-yellow-800",
  //     paid: "bg-blue-100 text-blue-800",
  //     completed: "bg-green-100 text-green-800",
  //     captured: "bg-purple-100 text-purple-800",
  //   };

  //   const baseClasses =
  //     "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
  //   return (
  //     <span
  //       className={`${baseClasses} ${
  //         statusMap[status.toLowerCase()] || "bg-gray-100 text-gray-800"
  //       }`}
  //     >
  //       {status.replace(/_/g, " ")}
  //     </span>
  //   );
  // };

  // Memoized capture function

  const capturePayment = useCallback(async () => {
    if (!token || !payerId || hasCaptured) return;

    const payload = {
      token,
      PayerID: payerId,
    };

    setHasCaptured(true);

    try {
      const res = await captureOrder(payload).unwrap();
      setCaptureData(res);
      toast.success("Capture Successful");
    } catch (error) {
      console.error("Capture failed:", error);
      toast.error("Payment capture failed");
    }
  }, [token, payerId, hasCaptured, captureOrder]);

  // Run effect immediately (before page renders)
  useEffect(() => {
    capturePayment();
  }, [capturePayment]);

  const formatDate = useCallback((dateString: string) => {
    return format(new Date(dateString), "MMM dd, yyyy hh:mm a");
  }, []);

  const getStatusBadge = useCallback((status: string) => {
    const statusMap: Record<string, string> = {
      pending: "bg-yellow-100 text-yellow-800",
      paid: "bg-blue-100 text-blue-800",
      completed: "bg-green-100 text-green-800",
      captured: "bg-purple-100 text-purple-800",
    };

    const baseClasses =
      "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";

    return (
      <span
        className={`${baseClasses} ${
          statusMap[status.toLowerCase()] || "bg-gray-100 text-gray-800"
        }`}
      >
        {status.replace(/_/g, " ")}
      </span>
    );
  }, []);

  // Show loading state while capturing payment
  if (!captureData && token && payerId) {
    return (
      <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md text-center">
        <div className="animate-pulse">
          <h2 className="text-xl font-semibold text-gray-700">
            Processing your payment...
          </h2>
          <p className="text-gray-600 mt-2">
            Please wait while we confirm your transaction
          </p>
        </div>
      </div>
    );
  }

  // Show error state if no token/payerId
  if (!token || !payerId) {
    return (
      <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md text-center">
        <h2 className="text-xl font-semibold text-red-600">
          Invalid payment link
        </h2>
        <p className="text-gray-600 mt-2">
          Please check your payment confirmation URL
        </p>
        <Link
          href="/dashboard"
          className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md">
        {/* Header Section */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-green-600 mb-2">
            {captureData?.message}
          </h1>
          <p className="text-gray-600">Order ID: {captureData?.order._id}</p>
          <p className="text-gray-600">
            Transaction ID:{" "}
            {captureData?.transaction.paymentProviderTransactionId}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8">
          {/* Order Details */}
          <div className="border rounded-lg p-4">
            <h2 className="text-lg font-semibold mb-4 border-b pb-2">
              Order Details
            </h2>

            <div className="space-y-4">
              <div>
                <h3 className="font-medium text-gray-900">Gig Information</h3>
                <div className="mt-2">
                  <p className="text-sm text-gray-600">
                    Title: {captureData?.order.gig.title}
                  </p>
                  <p className="text-sm text-gray-600">
                    Category: {captureData?.order.gig.category}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="font-medium text-gray-900">
                  Payment Information
                </h3>
                <div className="mt-2">
                  <p className="text-sm text-gray-600">
                    Amount: ${captureData?.order.amount.toFixed(2)}
                  </p>
                  <p className="text-sm text-gray-600">
                    Status:{" "}
                    {captureData && getStatusBadge(captureData.order.status)}
                  </p>
                  <p className="text-sm text-gray-600">
                    Payment Method: {captureData?.order.paymentDetails.provider}
                  </p>
                  <p className="text-sm text-gray-600">
                    PayPal Order ID:{" "}
                    {captureData?.order.paymentDetails.paypalOrderId}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="font-medium text-gray-900">Timestamps</h3>
                <div className="mt-2">
                  <p className="text-sm text-gray-600">
                    Created:{" "}
                    {captureData && formatDate(captureData.order.createdAt)}
                  </p>
                  <p className="text-sm text-gray-600">
                    Last Updated:{" "}
                    {captureData && formatDate(captureData.order.updatedAt)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Next Steps */}
        <div className="mt-8 border-t pt-6">
          <h2 className="text-lg font-semibold mb-4">What Happens Next?</h2>
          <div className="prose prose-sm text-gray-600">
            <ol className="list-decimal pl-5 space-y-2">
              <li>
                The freelancer has been notified and will begin working on your
                order.
              </li>
              <li>
                You'll receive updates as the order progresses through its
                stages.
              </li>
              <li>
                Once delivered, you'll have the opportunity to review the work.
              </li>
              <li>
                After acceptance, funds will be released to the freelancer.
              </li>
            </ol>
            <p className="mt-4">
              You can track the progress of your order in your dashboard.
            </p>
          </div>
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/dashboard"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
          >
            Proceed to My Orders
            <svg
              className="ml-2 -mr-1 w-4 h-4"
              fill="currentColor"
              viewBox="0 0 20 20"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fillRule="evenodd"
                d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </Link>
        </div>
      </div>
    </>
  );
};

export default page;
