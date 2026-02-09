"use client";
import React, { useCallback, useMemo, useState } from "react";
import { X, CreditCard, Shield, Clock, Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { PayPalOrderResponse } from "@/types";
import { Gig } from "@/types/gig";
//import PayPalButton from "./PayPalButton";
//import PayPalScript from "./PayPalScript";
import { toast } from "react-toastify";

import { useCreateOrderMutation } from "@/api/order";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Button } from "./ui/button";

interface OrderModalProps {
  gig: Gig;
  onClose: () => void;
  user: string | undefined;
  isOpen: boolean;
}

const OrderModal: React.FC<OrderModalProps> = ({
  gig,
  onClose,
  user,
  isOpen,
}) => {
  const [step, setStep] = useState<"payment" | "checkout" | "success">(
    "payment"
  );
  // const [dateD, setDate] = useState("");
  // const [time, setTime] = useState("");

  const router = useRouter();
  const [createOrdered, setCreatedOrder] = useState<PayPalOrderResponse>(
    {} as PayPalOrderResponse
  );
  const [createOrder, { isLoading }] = useCreateOrderMutation();

  function formatDate(dateInput: string) {
    const date = new Date(dateInput);

    const day = date.getDate();
    const month = date.toLocaleString("default", { month: "long" }); // "September"
    const year = date.getFullYear();

    // Get ordinal suffix for day (1st, 2nd, 3rd, etc.)
    const getOrdinal = (n: number) => {
      const s = ["th", "st", "nd", "rd"];
      const v = n % 100;
      return s[(v - 20) % 10] || s[v] || s[0];
    };

    // Format time (e.g., "3:45 PM")
    const time = date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });

    return `${day}${getOrdinal(day)} of ${month} ${year} at ${time}`;
  }

  const handlePayment = async (dateTime: string) => {
    if (!user) {
      toast.error("Sign In to create an order on this gig");
      return;
    }

    if (gig.is_active === "PAUSED") {
      toast.error("This gig is not Active");
      return;
    }

    // if (!dateD || !time) {
    //   toast.error("Set delivery date and time for your order");
    //   return;
    // }

    // const dateTime = new Date(`${dateD}T${time}`);
    const isoString = dateTime.toString();

    const payload = {
      gigId: gig._id,
      amount: gig.price,
      buyerId: user,
      freelancerId: gig.freelancer?._id,
      deliveryDateTime: isoString,
    };

    createOrder(payload)
      .unwrap()
      .then((res) => {
        setCreatedOrder(res);
        setStep("checkout");
        toast.success("Order created successfully!");
      })
      .catch((error) => {
        if (error.data.notSubscribed === false) {
          router.push("/subscriptionPlans");
          toast.error(error?.data?.message || "Failed to create order");
        } else {
          toast.error(error?.data?.message ?? "Failed to create order");
        }
      });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(price);
  };

  // Memoized time options
  const timeOptions = useMemo(() => {
    const options = [];
    for (let hour = 8; hour <= 20; hour++) {
      options.push(`${hour.toString().padStart(2, "0")}:00`);
      if (hour < 20) {
        options.push(`${hour.toString().padStart(2, "0")}:30`);
      }
    }
    return options;
  }, []);

  const renderPaymentStep = () => {
    const deDay = (() => {
      const deliveryDays = Number(gig.deliveryTime) || 0;
      const now = new Date();
      now.setDate(now.getDate() + deliveryDays);
      return now.toISOString();
    })();
    return (
      <div className="space-y-6">
        {/* <div className="text-center mb-6">
        <h2 className="text-2xl font-semibold text-white mb-2">
          Create Your Order
        </h2>
        <p className="text-gray-600">Create an order on a gig</p>
      </div> */}

        {/* <div className=" rounded-lg py-4  my-4">
        <h2 className="font-medium text-white mb-2">
          Select Preferred Delivery Date and Time for this Order
        </h2>

        <div>
          <label className="block text-base font-medium mb-1 text-gray-200">
            Date
          </label>
          <input
            type="date"
            min={new Date().toISOString().split("T")[0]} // Only allow future dates
            value={dateD}
            onChange={(e) => {
              setDate(e.target.value);
            }}
            className="w-[50%] p-2 border border-gray-600 bg-gray-800 text-gray-100 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        {dateD && (
          <div>
            <label className="block text-sm font-medium mb-1 mt-3 text-gray-200">
              Time
            </label>
            <select
              value={time}
              onChange={(e) => {
                setTime(e.target.value);
              }}
              className="w-[50%] p-2 border border-gray-600 bg-gray-800 text-gray-100 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="" className="bg-gray-800 text-gray-300">
                Select a time
              </option>
              {timeOptions.map((timeOption) => (
                <option
                  key={timeOption}
                  value={timeOption}
                  className="bg-gray-800 text-gray-100"
                >
                  {timeOption}
                </option>
              ))}
            </select>
          </div>
        )}
      </div> */}

        <div className="bg-gray-800 border border-gray-600 rounded-xl p-4 mb-6 ">
          <div className="flex items-start space-x-4">
            <div className="w-16 h-16 bg-gray-800 rounded-xl overflow-hidden">
              {gig.featuredImage ? (
                <img
                  src={gig.featuredImage}
                  alt={gig.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-blue-100 flex items-center justify-center">
                  <span className="text-purple-600 text-xs">Gig</span>
                </div>
              )}
            </div>
            <div className="flex-1">
              <h3 className="font-medium text-gray-300 mb-1">{gig.title}</h3>
              <p className="text-sm text-gray-300">
                by {gig.freelancer?.userName}
              </p>
              <div className="flex items-center space-x-4 text-sm text-gray-300 mt-2">
                <div className="flex items-center">
                  <Clock className="h-4 w-4 mr-1" />
                  {formatDate(deDay)}
                </div>
                <div className="flex items-center">
                  <Star className="h-4 w-4 mr-1 text-yellow-400 fill-current" />
                  {gig.freelancer?.averageRating?.toFixed(1)}
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="text-lg font-semibold text-gray-300">
                {formatPrice(gig.price)}
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={() => handlePayment(deDay)}
          disabled={isLoading}
          className="w-full bg-purple-600 text-white py-3 px-4 rounded-xl font-semibold hover:bg-purple-700 disabled:opacity-50 flex items-center justify-center"
        >
          {isLoading ? (
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
          ) : (
            <>
              <CreditCard className="h-5 w-5 mr-2" />
              Pay {formatPrice(gig.price)}
            </>
          )}
        </button>
      </div>
    );
  };

  const renderPaypalStep = () => (
    <div className="space-y-6">
      {/* <div className="text-center mb-6">
        <h2 className="text-2xl font-semibold text-black mb-2">
          Complete Your Order
        </h2>
        <p className="text-black">Secure payment powered by Paypal</p>
      </div> */}

      <div className="max-w-2xl mx-auto p-6 bg-gray-900 rounded-xl shadow-md">
        <h1 className="text-2xl font-bold text-green-400 mb-4">
          {createOrdered.message}
        </h1>

        <div className="mb-6">
          <Link
            href={createOrdered.approvalUrl}
            rel="noopener noreferrer"
            className="bg-purple-600 hover:bg-purple-500 text-white font-bold py-2 px-4 rounded-xl inline-block"
          >
            Complete Payment on PayPal
          </Link>
        </div>

        <div className="border-t border-gray-700 pt-4">
          <h2 className="text-xl font-semibold text-gray-100 mb-3">
            Order Details
          </h2>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-gray-400">Order ID</p>
              <p className="font-medium text-gray-100">
                {createOrdered.newOrder.paymentDetails.paypalOrderId}
              </p>
            </div>
            <div>
              <p className="text-gray-400">Gig ID</p>
              <p className="font-medium text-gray-100">
                {createOrdered.newOrder.gig}
              </p>
            </div>
            <div>
              <p className="text-gray-400">Amount</p>
              <p className="font-medium text-gray-100">
                ${createOrdered.newOrder.amount.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-gray-400">Status</p>
              <p className="font-medium capitalize text-gray-100">
                {createOrdered.newOrder.status}
              </p>
            </div>
          </div>

          <div className="mb-4">
            <h3 className="font-semibold mb-2 text-gray-200">
              Payment Information
            </h3>
            <div className="rounded">
              <p className="text-gray-100">
                <span className="text-gray-400">Provider:</span>{" "}
                {createOrdered.newOrder.paymentDetails.provider}
              </p>
            </div>
          </div>

          <div className="mb-4">
            <h3 className="font-semibold mb-2 text-gray-200">Payout Status</h3>
            <div className="rounded">
              <p className="capitalize text-gray-100">
                {createOrdered.newOrder.payout.payoutStatus}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm text-gray-300">
            <div>
              <p>Created: {formatDate(createOrdered.newOrder.createdAt)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSuccessStep = () => (
    <div className="p-6 text-center space-y-6">
      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
        <svg
          className="w-8 h-8 text-green-600"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M5 13l4 4L19 7"
          />
        </svg>
      </div>
      <h2 className="text-2xl font-semibold text-gray-900 mb-2">
        Order Placed Successfully!
      </h2>
      <p className="text-gray-600">
        Your order has been sent to {gig.freelancer?.userName}. They will send
        you requirements to get started.
      </p>
      <div className="bg-blue-50 rounded-lg p-4 text-left">
        <h3 className="font-medium text-blue-900 mb-2">What happens next?</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>
            • {gig.freelancer?.userName} will send you project requirements
          </li>
          <li>• Fill out the requirements to start the work</li>
          <li>
            • You'll receive your delivery in {gig.deliveryTime} day
            {gig.deliveryTime !== 1 ? "s" : ""}
          </li>
          <li>• You can message the seller anytime for updates</li>
          <li>• Add a tip after delivery if you're satisfied</li>
        </ul>
      </div>
      <div className="flex space-x-3">
        <button
          onClick={onClose}
          className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50"
        >
          Close
        </button>
        <button
          onClick={() => router.push("/orders")}
          className="flex-1 bg-purple-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-purple-700"
        >
          View Order
        </button>
      </div>
    </div>
  );

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="bg-gray-800 border-gray-700  text-white">
          <DialogHeader>
            <DialogTitle>
              {" "}
              <h2 className="text-xl font-semibold text-white">
                {step === "payment"
                  ? "Create Order"
                  : step === "checkout"
                  ? "Checkout"
                  : "Order Confirmed"}
              </h2>
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              {step === "payment"
                ? "Create an order on a gig"
                : step === "checkout"
                ? "Secure payment powered by Paypal"
                : ""}
            </DialogDescription>
          </DialogHeader>

          {step === "payment"
            ? renderPaymentStep()
            : step === "checkout"
            ? renderPaypalStep()
            : renderSuccessStep()}
        </DialogContent>
      </Dialog>

      {/* <div
        className="fixed inset-0 bg-black/50  flex items-center justify-center p-4 z-50"
        style={{ backdropFilter: "blur(4px)", zIndex: 1000 }}
      >
        <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">
              {step === "payment"
                ? "Create Order"
                : step === "checkout"
                ? "Checkout"
                : "Order Confirmed"}
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <X className="h-5 w-5 text-gray-500" />
            </button>
          </div>
          {step === "payment"
            ? renderPaymentStep()
            : step === "checkout"
            ? renderPaypalStep()
            : renderSuccessStep()}
        </div>
      </div> */}
    </>
  );
};

export default OrderModal;
