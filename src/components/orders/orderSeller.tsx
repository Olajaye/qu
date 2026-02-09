"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  MessageCircle,
  Clock,
  Calendar,
  DollarSign,
  Package,
  CheckCircle2,
  User as UserIcon,
  FileText,
  ArrowLeft,
  Upload,
  AlertCircle,
  CheckCircle,
  Send,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import Link from "next/link";
import { createPageUrl } from "@/utils";
import {
  differenceInDays,
  formatDistanceToNow,
  parseISO,
  format,
  formatDistanceStrict,
} from "date-fns";
import DeliverWorkModal from "@/components/DeliverWorkModal";
import useIsMobile from "@/components/hooks/useIsMobile";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  useLazyGetMyOrdersByIdQuery,
  useLazyGetOrdersStatusByIdQuery,
  useSubmitOrderRequirementMutation,
  useUpdateOrderMutation,
} from "@/api/order";
import { useRouter, useSearchParams } from "next/navigation";
import {
  OrderDetails,
  OrderRequirement,
  OrderRequirementResponse,
  Orders,
} from "@/types/order";
import OrderRequirementsForm from "@/components/OrderRequirementsForm";
import { toast } from "react-toastify";
import { Deliveries } from "../Deliveries";
import {
  useAddToContactMutation,
  useLazyGetMyRetainUserQuery,
  useRetainMeMutation,
} from "@/api/user";
import { setContactID } from "@/store/userSlice";

type TabType =
  | "activity"
  | "details"
  | "requirements"
  | "stock_media"
  | "orderDeliveries";

const StatusBadge = ({ status }: { status: string }) => {
  const statusConfig: Record<string, { label: string; className: string }> = {
    pending: {
      label: "Pending",
      className: "bg-yellow-100 text-yellow-800 rounded-xl",
    },
    paid: {
      label: "Paid",
      className: "bg-green-300 text-green-900 rounded-xl",
    },
    in_progress: {
      label: "In Progress",
      className: "bg-blue-100 text-blue-800 rounded-xl",
    },

    delivered: {
      label: "Delivered",
      className: "bg-green-100 text-green-800 rounded-xl",
    },

    delivered_accepted: {
      label: "Delivered Accepted",
      className: "bg-teal-100 text-teal-800 rounded-xl",
    },

    in_complete: {
      label: "InComplete",
      className: "bg-orange-100 text-orange-800 rounded-xl",
    },

    complete: {
      label: "Complete",
      className: "bg-green-100 text-green-800 rounded-xl",
    },
    canceled: {
      label: "Canceled",
      className: "bg-red-100 text-red-800 rounded-xl",
    },
  };

  const config = statusConfig[status] || statusConfig.pending;
  return <Badge className={config.className}>{config.label}</Badge>;
};

const DeliveryCountdown = ({ order, onDeliverClick }: any) => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  const [deliveryDate, setDeliveryDate] = useState<any>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      const orderDate = new Date(order.created_date);
      const targetDeliveryDate = new Date(orderDate);
      targetDeliveryDate.setDate(
        targetDeliveryDate.getDate() + order.delivery_days
      );
      setDeliveryDate(targetDeliveryDate);

      const now = new Date();
      const difference = targetDeliveryDate.getTime() - now.getTime();

      if (difference > 0) {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor(
          (difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
        );
        const minutes = Math.floor(
          (difference % (1000 * 60 * 60)) / (1000 * 60)
        );
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);

        setTimeLeft({ days, hours, minutes, seconds });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [order]);

  return (
    <div className="text-center p-6 bg-gray-700/50 rounded-lg">
      <h3 className="text-sm font-medium  mb-4">Time left to deliver</h3>
      <div className="grid grid-cols-4 gap-3 mb-6">
        <div className="text-center">
          <div className="text-3xl font-bold text-white">
            {timeLeft.days.toString().padStart(2, "0")}
          </div>
          <div className="text-xs text-gray-400">Days</div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold text-white">
            {timeLeft.hours.toString().padStart(2, "0")}
          </div>
          <div className="text-xs text-gray-400">Hours</div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold text-white">
            {timeLeft.minutes.toString().padStart(2, "0")}
          </div>
          <div className="text-xs text-gray-400">Minutes</div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold text-white">
            {timeLeft.seconds.toString().padStart(2, "0")}
          </div>
          <div className="text-xs text-gray-400">Seconds</div>
        </div>
      </div>

      {deliveryDate && (
        <div className="mb-4 text-center">
          <p className="text-sm text-gray-400">Delivery date</p>
          <p className="text-white font-medium">
            {deliveryDate.toLocaleDateString()} at{" "}
            {deliveryDate.toLocaleTimeString()}
          </p>
        </div>
      )}

      <div className="space-y-3">
        <Button
          variant="outline"
          className="w-full border-gray-600 text-gray-300 hover:bg-gray-600"
        >
          Extend delivery date
        </Button>
        <Button
          // onClick={onDeliverClick}
          className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium"
        >
          Deliver now
        </Button>
      </div>
    </div>
  );
};

export default function OrderSellerDetailsPage({
  orderID,
}: {
  orderID: string;
}) {
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const { user } = useAppSelector((state) => state.user);

  const [isLoading, setIsLoading] = useState(true);
  const [showDeliverModal, setShowDeliverModal] = useState(false);
  const [showInboxConversations, setShowInboxConversations] = useState(false);
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [isSellerMode, setIsSellerMode] = useState(true);
  const [isChatOpen, setIsChatOpen] = useState(false); // State to control chat pop-up
  const [retainUser, setRetainUser] = useState();

  const isMobile = useIsMobile();

  const [getMyOrderById] = useLazyGetMyOrdersByIdQuery();
  const [submitOrderRequirement] = useSubmitOrderRequirementMutation();
  const [getOrderStatus] = useLazyGetOrdersStatusByIdQuery();
  const [updateOrder] = useUpdateOrderMutation();
  const [getMyRetainedUser] = useLazyGetMyRetainUserQuery();
  const [retainMe] = useRetainMeMutation();

  const [orderStatus, setOrderStatus] = useState([]);
  const [orderRequirement, setOrderRequirement] = useState<OrderRequirement[]>(
    []
  );

  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  const [updateSate, setUpdateSate] = useState("");
  const [orderStep, setOrderStep] = useState<
    "requirements" | "review" | "in_progress"
  >("requirements");
  const [activeTab, setActiveTab] = useState<TabType>("activity");
  const [addToContact] = useAddToContactMutation();
  const dispatch = useAppDispatch();
  const router = useRouter();

  // Handle messaging user functionality
  const handleMessageUser = async () => {
    // Check if user is logged in
    // if (!currentUser) {
    //   toast.error("Please log in to message this user.");
    //   return;
    // }

    // Can't message yourself
    // if (currentUser._id === user._id) {
    //   toast.error("Can't message yourself");
    //   return;
    // }

    // Simulate conversation creation
    // setIsLoadingChat(true);

    const payload = {
      contactId: order?.buyer._id,
    };
    addToContact(payload)
      .unwrap()
      .then((res) => {
        dispatch(setContactID(res.data._id));
        // setIsLoadingChat(false);
        router.replace("/messages");
      })
      .catch((error) => {
        toast.error("Error");
      });
  };

  useEffect(() => {
    if (!orderID) return;
    const fetchOrder = async () => {
      try {
        const res = await getMyOrderById(orderID).unwrap();
        setOrder(res.data);
        setOrderRequirement(res.data.gig.requirements);

        if (res.data.requirementsSubmitted) {
          setOrderStep("review");
        }

        if (
          [
            "in_progress",
            "delivered",
            "delivered_accepted",
            "delivered_auto_completed",
            "clearing",
            "available_for_withdrawal",
            "completed",
          ].includes(res.data.status)
        ) {
          setOrderStep("in_progress");
        }

        setIsLoading(false);
      } catch (error) {
        console.error("Failed to fetch order:", error);
      }
    };
    fetchOrder();
  }, [orderID, getMyOrderById, updateSate]);

  // Order status
  useEffect(() => {
    const fetchOrderStatus = async () => {
      try {
        const res = await getOrderStatus(orderID).unwrap();
        setOrderStatus(res);
      } catch (error) {
        console.error("Failed to fetch order status:", error);
      }
    };

    fetchOrderStatus();
  }, [orderStep, orderID, getOrderStatus]);

  const handleAccepOrder = useCallback(async () => {
    if (!user._id) {
      toast.error("Please sign in");
      return;
    }

    try {
      const res = await updateOrder({
        body: {
          status: "in_progress",
        },
        id: orderID,
      }).unwrap();

      toast.success("Order delivery date updated");
      setUpdateSate("accetp");
    } catch (err) {
      toast.error("Failed to update order");
    }
  }, [user, orderID, updateOrder]);

  const today = new Date(); // Current date
  const targetDate = order ? new Date(order.deliveryDateTime) : ""; // Delivery deadline

  // Memoized requirement responses rendering
  const renderRequirementResponses = useMemo(() => {
    if (!order?.requirementResponses?.length) return null;
    return order.requirementResponses.map((response) => {
      const requirement = orderRequirement.find(
        (req) => req._id === response.requirementId
      );
      if (!requirement) return null;

      return (
        <div
          key={response.requirementId}
          className="border border-gray-200 rounded-lg p-4"
        >
          <h4 className="font-medium text-gray-900 mb-2">
            {requirement.question}
          </h4>
          <div className="bg-gray-50 rounded p-3">
            {Array.isArray(response.response) ? (
              <ul className="space-y-1">
                {response.response.map((item: any, i: number) => (
                  <li key={i} className="text-sm text-gray-700">
                    • {item}
                  </li>
                ))}
              </ul>
            ) : response.response.length > 1 ? (
              <p className="text-sm text-gray-700">{response.response}</p>
            ) : (
              <div className="flex space-x-4">
                {response.files.map((upload: any, index: number) => (
                  <div key={index} className="relative group">
                    {upload.type === "image" ? (
                      <img
                        src={upload.url}
                        alt={`Upload ${index}`}
                        className="h-32 w-full object-cover rounded-lg"
                        loading="lazy"
                      />
                    ) : (
                      <video
                        src={upload.url}
                        className="h-32 w-full object-cover rounded-lg"
                        controls
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      );
    });
  }, [order?.requirementResponses, orderRequirement]);

  // Order deliver time countdown
  useEffect(() => {
    if (!order?.deliveryDateTime) return;

    const updateTimeLeft = () => {
      const now = new Date();
      const delivery = new Date(order.deliveryDateTime);
      const diffMs = delivery.getTime() - now.getTime();

      if (diffMs < 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      const hours = Math.floor(
        (diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
      );
      const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds });
    };

    updateTimeLeft();
    const interval = setInterval(updateTimeLeft, 1000);

    return () => clearInterval(interval);
  }, [order?.deliveryDateTime]);

  useEffect(() => {
    getMyRetainedUser({})
      .unwrap()
      .then((res) => {
        // console.log(res.map((id: any) => id.serviceProvider._id));
        const ids = res.map((id: any) => id.serviceProvider._id);
        setRetainUser(ids);
      });
  }, []);

  const handleRetainMe = (serviceProviderId: string) => {
    retainMe({ serviceProviderId })
      .unwrap()
      .then((res) => {
        toast.success(res.message);
      })
      .catch((error) => {
        toast.error(error.data.message);
      });
  };

  // Memoized delivery date formatter
  const DeliveryDateTime = useCallback((dateString: Date | string) => {
    if (!dateString) return null;
    const date = parseISO(dateString.toString());
    return format(date, "MMM d 'at' h:mm a");
  }, []);

  // Memoized tabs configuration
  const Tabs = useMemo(
    () => [
      { id: "activity", label: "ACTIVITY" },
      { id: "details", label: "DETAILS" },
      { id: "requirements", label: "REQUIREMENTS" },
      { id: "stock_media", label: "STOCK MEDIA" },
      { id: "orderDeliveries", label: "DELIVERIES" },
    ],
    []
  );

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-800 rounded w-1/4 mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="h-64 bg-gray-800 rounded-lg" />
              <div className="h-96 bg-gray-800 rounded-lg" />
            </div>
            <div className="h-96 bg-gray-800 rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-7xl text-center">
        <Card className="bg-gray-800 border-gray-700 max-w-md mx-auto">
          <CardContent className="p-8">
            <h1 className="text-2xl font-bold text-white mb-4">
              Order Not Found
            </h1>
            <p className="text-gray-400 mb-6">
              The order you're looking for doesn't exist or you don't have
              access to it.
            </p>
            <Link href={createPageUrl("Dashboard")}>
              <Button className="bg-purple-600 hover:bg-purple-700">
                Back to Dashboard
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // --- Mobile View ---
  if (isMobile) {
    return (
      <div className="container mx-auto px-4 py-8 pb-24 ">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Link
              href={createPageUrl("Dashboard")}
              className="text-gray-400 hover:text-white"
            >
              <ArrowLeft className="w-6 h-6" />
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-white">Order Details</h1>
              <p className="text-gray-400">Order #{order._id.slice(-8)}</p>
            </div>
          </div>
          <StatusBadge status={order.status} />
        </div>

        {/* Main Content */}
        <div className="space-y-6">
          {/* Order Started */}
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center justify-between">
                <span>Order Created</span>
                <span className="text-sm text-gray-400">
                  {formatDistanceToNow(new Date(order.createdAt))} ago
                </span>
              </CardTitle>
            </CardHeader>

            <CardContent>
              <div className="flex items-start space-x-4">
                <Avatar className="w-12 h-12">
                  <AvatarImage src={order.buyer.firstName} />
                  <AvatarFallback className="bg-gray-700">
                    {order.buyer.firstName?.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="text-white font-medium">
                    {order.buyer.firstName}
                  </p>
                  <p className="text-gray-400 text-sm mb-4">
                    {isSellerMode
                      ? "sent all the information you need so you can start working on this order. You got this!"
                      : "placed this order"}
                  </p>
                  <div className="p-4 bg-gray-700/50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-white">
                        {order.gig.title}
                      </span>
                      <span className="font-bold text-white">
                        ${order.amount}
                      </span>
                    </div>
                    <div className="text-sm text-gray-400">
                      <span>
                        {/* {order.package_type} package • {order.delivery_days}{" "} */}
                        days delivery
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Order Requirements */}
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <FileText className="w-5 h-5 mr-3 text-purple-400" />
                Order Requirements
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-700/30 rounded-lg p-6">
                <div className="space-y-6">
                  <div className="space-y-4">
                    <div className="border-b border-gray-600 pb-4">
                      <h4 className="font-semibold text-white mb-2">
                        Project Requirements
                      </h4>
                      <div className="prose prose-invert max-w-none">
                        <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">
                          {/* {order?.gig?.order_requirements?.length > 0 || */}
                          "No specific requirements provided."
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium text-gray-400 mb-1">
                          Package Type
                        </p>
                        <p className="text-white capitalize">
                          {/* {order.package_type} */}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-400 mb-1">
                          Delivery Timeline
                        </p>
                        <p className="text-white">
                          {formatDistanceStrict(
                            new Date(order.createdAt),
                            new Date(order.deliveryDateTime)
                          )}{" "}
                          days
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-400 mb-1">
                          Order Value
                        </p>
                        <p className="text-white font-semibold">
                          ${order.amount}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-400 mb-1">
                          Order Status
                        </p>
                        <StatusBadge status={order.status} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Order Details Card (moved from sidebar for mobile) */}
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white">Order Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center p-4 bg-gray-700/30 rounded-lg">
                <div className="w-16 h-16 bg-purple-600 rounded-lg mx-auto mb-3 flex items-center justify-center">
                  <Package className="w-8 h-8 text-white" />
                </div>
                <p className="font-medium text-white">{order.gig.title}</p>
                <StatusBadge status={order.status} />
              </div>

              {/* Delivery Countdown */}
              {["pending", "in_progress", "in_revision"].includes(
                order.status
              ) &&
                isSellerMode && (
                  <DeliveryCountdown
                    order={order}
                    onDeliverClick={() => setShowDeliverModal(true)}
                  />
                )}

              <div className="border-t border-gray-700 pt-4 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Ordered by</span>
                  <span className="text-white font-medium">
                    {isSellerMode ? order.buyer.firstName : "You"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Order placed</span>
                  <span className="text-white">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Total price</span>
                  <span className="text-white font-bold">${order.amount}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Order number</span>
                  <span className="text-white">#{order._id.slice(-8)}</span>
                </div>
              </div>

              {[
                "delivered",
                "delivered_accepted",
                "delivered_auto_completed",
                "clearing",
                "available_for_withdrawal",
                "completed",
              ].includes(order.status) && retainUser
                ? (retainUser as string[]).includes(order.freelancer._id)
                : false && (
                    <button
                      onClick={() =>
                        handleRetainMe(order?.freelancer._id ?? "")
                      }
                      className="w-full bg-w  text-white py-3 px-4 rounded-lg font-medium hover:bg-gray-800 transition-colors"
                    >
                      Retain This Buyer
                    </button>
                  )}

              {/* Order Progress */}
              <div className="border-t border-gray-700 pt-4">
                <h4 className="font-medium text-white mb-3">Track Order</h4>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <CheckCircle2 className="w-5 h-5 text-green-400" />
                    <span className="text-sm text-gray-300">
                      Requirements submitted
                    </span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-5 h-5 rounded-full border-2 border-gray-600 flex items-center justify-center">
                      <div
                        className={`w-2 h-2 rounded-full ${
                          ["in_progress", "delivered", "complete"].includes(
                            order.status
                          )
                            ? "bg-blue-400"
                            : "bg-gray-600"
                        }`}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-300">
                      Order in progress
                    </span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-5 h-5 rounded-full border-2 border-gray-600 flex items-center justify-center">
                      <div
                        className={`w-2 h-2 rounded-full ${
                          ["delivered", "complete"].includes(order.status)
                            ? "bg-green-400"
                            : "bg-gray-600"
                        }`}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-300">
                      Order delivered
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Support Card (moved from sidebar for mobile) */}
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-4">
              <h4 className="font-medium text-white mb-3">Support</h4>
              <div className="space-y-3">
                <button className="w-full flex items-center justify-between text-sm text-gray-300 hover:text-white p-2 rounded hover:bg-gray-700">
                  <span>FAQs</span>
                  <span>›</span>
                </button>
                <button className="w-full flex items-center justify-between text-sm text-gray-300 hover:text-white p-2 rounded hover:bg-gray-700">
                  <span>Resolution center</span>
                  <span>›</span>
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // --- Desktop View ---
  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl pb-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <Link
            href={createPageUrl("Dashboard")}
            className="text-gray-400 hover:text-white"
          >
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-white">Order Details</h1>
            <p className="text-gray-400">Order #{order._id.slice(-8)}</p>
          </div>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content (Left Column) */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center justify-between">
                <span>Order Created</span>
                <span className="text-sm text-gray-400">
                  {formatDistanceToNow(new Date(order.createdAt))} ago
                </span>
              </CardTitle>
            </CardHeader>

            <CardContent>
              <div className="flex items-start space-x-4">
                <Link href={`/publicprofile?user_id=${order.buyer._id}`}>
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={order.buyer.profilePicture} />
                    <AvatarFallback className="bg-gray-700">
                      {order.buyer.firstName?.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                </Link>
                <div className="flex-1">
                  <Link href={`/publicprofile?user_id=${order.buyer._id}`}>
                    <p className="text-white font-medium">
                      {order.buyer.firstName}
                    </p>
                  </Link>
                  <p className="text-gray-400 text-sm mb-4">
                    placed this order
                  </p>
                  <div className="p-4 bg-gray-700/50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-white">
                        {order.gig.title}
                      </span>
                      <span className="font-bold text-white">
                        ${order.amount}
                      </span>
                    </div>
                    <div className="text-sm text-gray-400">
                      <span>
                        {order.deliveryDateTime
                          ? differenceInDays(targetDate, today)
                          : ""}{" "}
                        days delivery
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Steps Progress */}
              <div className="rounded-xl bg-gray-700/30 p-3 mt-8 ">
                <h3 className="text-lg font-semibold text-white mb-4">
                  Order Progress
                </h3>

                <div className="flex items-center space-x-4">
                  {/* Step 1 */}
                  <div className="flex items-center space-x-2">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm ${
                        order.requirementsSubmitted
                          ? "bg-green-600 text-white"
                          : orderStep === "requirements"
                          ? "bg-blue-600 text-white"
                          : "bg-gray-200 text-gray-300"
                      }`}
                    >
                      {order.requirementsSubmitted ? (
                        <CheckCircle className="h-4 w-4" />
                      ) : (
                        "1"
                      )}
                    </div>
                    <span
                      className={`text-sm font-medium ${
                        order.requirementsSubmitted
                          ? "text-green-600"
                          : orderStep === "requirements"
                          ? "text-blue-600"
                          : "text-gray-300"
                      }`}
                    >
                      Requirements
                    </span>
                  </div>

                  <div
                    className={`h-0.5 w-8 ${
                      order.requirementsSubmitted
                        ? "bg-green-600"
                        : "bg-gray-300"
                    }`}
                  ></div>

                  {/* Step 2 */}
                  <div className="flex items-center space-x-2">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm ${
                        orderStep === "in_progress"
                          ? "bg-green-600 text-white"
                          : orderStep === "review"
                          ? "bg-blue-600 text-white"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {orderStep === "in_progress" ? (
                        <CheckCircle className="h-4 w-4" />
                      ) : (
                        "2"
                      )}
                    </div>
                    <span
                      className={`text-sm font-medium ${
                        orderStep === "in_progress"
                          ? "text-green-600"
                          : orderStep === "review"
                          ? "text-blue-600"
                          : "text-gray-600"
                      }`}
                    >
                      Review
                    </span>
                  </div>

                  <div
                    className={`h-0.5 w-8 ${
                      orderStep === "in_progress"
                        ? "bg-green-600"
                        : "bg-gray-200"
                    }`}
                  ></div>

                  {/* Step 3 */}
                  <div className="flex items-center space-x-2">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm ${
                        [
                          "delivered",
                          "delivered_accepted",
                          "delivered_auto_completed",
                          "clearing",
                          "available_for_withdrawal",
                          "completed",
                        ].includes(order.status)
                          ? "bg-green-600 text-white"
                          : orderStep === "in_progress"
                          ? "bg-blue-600 text-white"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {[
                        "delivered",
                        "delivered_accepted",
                        "delivered_auto_completed",
                        "clearing",
                        "available_for_withdrawal",
                        "completed",
                      ].includes(order.status) ? (
                        <CheckCircle className="h-4 w-4" />
                      ) : (
                        "3"
                      )}
                    </div>
                    <span
                      className={`text-sm font-medium ${
                        [
                          "delivered",
                          "delivered_accepted",
                          "delivered_auto_completed",
                          "clearing",
                          "available_for_withdrawal",
                          "completed",
                        ].includes(order.status)
                          ? "text-green-600"
                          : orderStep === "in_progress"
                          ? "text-blue-600"
                          : "text-gray-600"
                      }`}
                    >
                      In Progress
                    </span>
                  </div>

                  <div
                    className={`h-0.5 w-8 ${
                      [
                        "delivered",
                        "delivered_accepted",
                        "delivered_auto_completed",
                        "clearing",
                        "available_for_withdrawal",
                        "completed",
                      ].includes(order.status)
                        ? "bg-green-600"
                        : "bg-gray-200"
                    }`}
                  ></div>

                  {/* Step 4 */}
                  <div className="flex items-center space-x-2">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm ${
                        [
                          "delivered",
                          "delivered_accepted",
                          "delivered_auto_completed",
                          "clearing",
                          "available_for_withdrawal",
                          "completed",
                        ].includes(order.status)
                          ? "bg-green-600 text-white"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {[
                        "delivered",
                        "delivered_accepted",
                        "delivered_auto_completed",
                        "clearing",
                        "available_for_withdrawal",
                        "completed",
                      ].includes(order.status) ? (
                        <CheckCircle className="h-4 w-4" />
                      ) : (
                        "4"
                      )}
                    </div>
                    <span
                      className={`text-sm font-medium ${
                        [
                          "delivered",
                          "delivered_accepted",
                          "delivered_auto_completed",
                          "clearing",
                          "available_for_withdrawal",
                          "completed",
                        ].includes(order.status)
                          ? "text-green-600"
                          : "text-gray-600"
                      }`}
                    >
                      Delivered
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Order Requirements */}
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <FileText className="w-5 h-5 mr-3 text-purple-400" />
                Order Requirements
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-700/30 rounded-lg p-6">
                <div className="space-y-6">
                  <div className="space-y-4">
                    <div className="border-b border-gray-600 pb-4">
                      <div className="prose prose-invert max-w-none">
                        {/* Review Step */}
                        {order.requirementsSubmitted &&
                        orderStep === "review" ? (
                          <div className=" rounded-lg  mb-6">
                            <h4 className="font-semibold text-white mb-2">
                              Project Requirements
                            </h4>
                            <div className="flex items-center space-x-3 mb-4">
                              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold">
                                2
                              </div>
                              <div>
                                <h3 className="text-lg font-semibold text-gray-200">
                                  Review Requirements
                                </h3>
                                <p className="text-sm text-gray-400">
                                  Review the buyer's requirements and ask any
                                  follow-up questions
                                </p>
                              </div>
                            </div>

                            <div className="space-y-4 mb-6">
                              {order.requirementResponses?.map(
                                (response, index) => {
                                  const requirement = orderRequirement.find(
                                    (req) => req._id === response.requirementId
                                  );
                                  if (!requirement) return null;

                                  return (
                                    <div
                                      key={Math.random()}
                                      className="border  p-3 border-gray-200 rounded-xl"
                                    >
                                      <h4 className="font-medium text-white mb-2">
                                        {requirement.question}
                                      </h4>
                                      <div className=" rounded p-3">
                                        {Array.isArray(response.response) ? (
                                          <ul className="space-y-1">
                                            {response.response.map(
                                              (item: any, i: number) => (
                                                <li
                                                  key={i}
                                                  className="text-sm text-white"
                                                >
                                                  • {item}
                                                </li>
                                              )
                                            )}
                                          </ul>
                                        ) : response.response.length > 1 ? (
                                          <p className="text-sm text-white">
                                            {response.response}
                                          </p>
                                        ) : (
                                          <div className="flex space-x-4">
                                            {response.files.map(
                                              (
                                                upload: {
                                                  url: string;
                                                  type: string;
                                                },
                                                index: number
                                              ) => (
                                                <div
                                                  key={index}
                                                  className="relative group"
                                                >
                                                  {upload.type === "image" ? (
                                                    <img
                                                      src={upload.url}
                                                      alt={`Upload ${index}`}
                                                      className="h-32 w-full object-cover rounded-lg"
                                                    />
                                                  ) : (
                                                    <video
                                                      src={upload.url}
                                                      className="h-32 w-full object-cover rounded-lg"
                                                      controls
                                                    />
                                                  )}
                                                </div>
                                              )
                                            )}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  );
                                }
                              )}
                            </div>

                            <div className="flex space-x-3">
                              <button
                                onClick={handleAccepOrder}
                                className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                              >
                                Start Working on Order
                              </button>
                              {/* <button className="px-4 py-3 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                                    Ask Questions
                                  </button> */}
                            </div>
                          </div>
                        ) : !order.requirementsSubmitted ? (
                          <div className="bg-blue-50 border-l-4 border-blue-400 p-4">
                            <div className="flex items-start">
                              <div className="flex-shrink-0">
                                <svg
                                  className="h-5 w-5 text-blue-400"
                                  xmlns="http://www.w3.org/2000/svg"
                                  viewBox="0 0 20 20"
                                  fill="currentColor"
                                >
                                  <path
                                    fillRule="evenodd"
                                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                              </div>
                              <div className="ml-3">
                                <p className="text-sm text-blue-700">
                                  <span className="font-medium">
                                    Action Required:
                                  </span>{" "}
                                  The buyer has not yet submitted the project
                                  requirements.
                                </p>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <></>
                        )}

                        {/* Tabs */}
                        {orderStep === "in_progress" && (
                          <div className=" rounded-lg border  mb-6">
                            <div className="border-b">
                              <nav className="flex space-x-8 px-6">
                                {Tabs.filter((tab) => {
                                  if (
                                    [
                                      "delivered",
                                      "delivered_accepted",
                                      "delivered_auto_completed",
                                      "clearing",
                                      "available_for_withdrawal",
                                      "completed",
                                    ].includes(order.status)
                                  ) {
                                    return tab;
                                  } else {
                                    if (tab.id !== "orderDeliveries") {
                                      return tab;
                                    }
                                  }
                                }).map((tab) => (
                                  <button
                                    key={tab.id}
                                    onClick={() =>
                                      setActiveTab(tab.id as TabType)
                                    }
                                    className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                                      activeTab === tab.id
                                        ? "border-green-500 text-green-600"
                                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                                    }`}
                                  >
                                    {tab.label}
                                  </button>
                                ))}
                              </nav>
                            </div>

                            <div className="p-6">
                              {/* Activity Tab */}
                              {activeTab === "activity" && (
                                <>
                                  <div className="flex items-center space-x-3 mb-1">
                                    <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold">
                                      {[
                                        "delivered",
                                        "delivered_accepted",
                                        "delivered_auto_completed",
                                        "clearing",
                                        "available_for_withdrawal",
                                        "completed",
                                      ].includes(order.status)
                                        ? " 4"
                                        : 3}
                                    </div>
                                    <div>
                                      <h3 className="text-lg font-semibold text-white">
                                        {[
                                          "delivered",
                                          "delivered_accepted",
                                          "delivered_auto_completed",
                                          "clearing",
                                          "available_for_withdrawal",
                                          "completed",
                                        ].includes(order.status)
                                          ? "Order Delivered"
                                          : "Order In Progress"}
                                      </h3>
                                      <p className="text-sm text-gray-300">
                                        Work on the order and provide updates as
                                        needed
                                      </p>
                                    </div>
                                  </div>

                                  {/* Order Started */}
                                  <div className="border-l-4 border-blue-500 pl-4">
                                    <h3 className="text-lg font-semibold text-white mb-2">
                                      Order started
                                    </h3>
                                    <p className="text-gray-300">
                                      Proud of your work? Add a sample to your
                                      Offer's gallery to showcase your talent
                                      and attract more buyers!
                                    </p>
                                  </div>

                                  {/* Inbox Conversations */}
                                  <div className="border border-gray-200 rounded-lg my-4">
                                    <button
                                      onClick={() =>
                                        setShowInboxConversations(
                                          !showInboxConversations
                                        )
                                      }
                                      className={`w-full flex items-center justify-between p-4 text-left `}
                                    >
                                      <div className="flex items-center space-x-3">
                                        <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                                          <Send className="h-4 w-4 text-purple-600" />
                                        </div>
                                        <span
                                          className={`font-medium  ${
                                            showInboxConversations
                                              ? "text-white"
                                              : "text-white/70"
                                          }`}
                                        >
                                          {/* Your recent inbox conversations with{" "} */}
                                          Your resent Order status with{" "}
                                          {order.buyer.firstName}
                                        </span>
                                      </div>
                                      {showInboxConversations ? (
                                        <ChevronUp className="h-5 w-5 text-gray-400" />
                                      ) : (
                                        <ChevronDown className="h-5 w-5 text-gray-400" />
                                      )}
                                    </button>

                                    {showInboxConversations && (
                                      <div className="border-t border-gray-200 ">
                                        <div className="p-4 rounded-lg shadow overflow-hidden">
                                          <div className="border-b border-gray-200">
                                            <h2 className="text-xl font-semibold text-white">
                                              Order Activity
                                            </h2>
                                          </div>

                                          <div className="divide-y divide-gray-200">
                                            {orderStatus.length === 0 ? (
                                              <div className="px-6 py-12 text-center">
                                                <p className="text-gray-500">
                                                  No activity to display
                                                </p>
                                              </div>
                                            ) : (
                                              orderStatus.map(
                                                (activity: {
                                                  title: string;
                                                  _id: string;
                                                  type: string;
                                                  createdAt: Date;
                                                  content: string;
                                                  order: string;
                                                }) => (
                                                  <div
                                                    key={activity._id}
                                                    className="px-6 py-4 hover:bg-gray-50 transition-colors"
                                                  >
                                                    <div className="flex items-start">
                                                      <div className="flex-shrink-0 mt-1">
                                                        <div
                                                          className={`h-3 w-3 rounded-full ${
                                                            activity.type ===
                                                            "order"
                                                              ? "bg-blue-500"
                                                              : "bg-green-500"
                                                          }`}
                                                        ></div>
                                                      </div>

                                                      <div className="ml-4 flex-1">
                                                        <div className="flex items-center justify-between">
                                                          <h3 className="text-sm font-medium text-white">
                                                            {activity.title}
                                                          </h3>
                                                          <span className="text-xs text-gray-300">
                                                            {formatDistanceToNow(
                                                              new Date(
                                                                activity.createdAt
                                                              ),
                                                              {
                                                                addSuffix: true,
                                                              }
                                                            )}
                                                          </span>
                                                        </div>

                                                        {activity.content && (
                                                          <p className="mt-1 text-sm text-gray-300">
                                                            {activity.content.replace(
                                                              "undefined",
                                                              "System"
                                                            )}
                                                          </p>
                                                        )}
                                                      </div>
                                                    </div>
                                                  </div>
                                                )
                                              )
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                    )}
                                  </div>

                                  {/* Order Details */}
                                  <div className="border border-gray-200 rounded-lg">
                                    <button
                                      onClick={() =>
                                        setShowOrderDetails(!showOrderDetails)
                                      }
                                      className="w-full flex items-center justify-between p-4 text-left"
                                    >
                                      <div className="flex items-center space-x-3">
                                        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                                          <CheckCircle className="h-4 w-4 text-blue-600" />
                                        </div>
                                        <span
                                          className={`font-medium  ${
                                            showOrderDetails
                                              ? "text-white"
                                              : "text-white/70"
                                          }`}
                                        >
                                          Your order details
                                        </span>
                                      </div>
                                      {showOrderDetails ? (
                                        <ChevronUp className="h-5 w-5 text-gray-400" />
                                      ) : (
                                        <ChevronDown className="h-5 w-5 text-gray-400" />
                                      )}
                                    </button>

                                    {showOrderDetails && (
                                      <div className="border-t border-gray-200 p-4">
                                        <div className="mb-4">
                                          <p className="text-sm text-white mb-2">
                                            Ordered by{" "}
                                            <strong>
                                              {order.buyer.firstName}
                                            </strong>{" "}
                                            (view history) | Date ordered{" "}
                                            <strong>
                                              {" "}
                                              {DeliveryDateTime(
                                                order.createdAt
                                              )}
                                            </strong>
                                          </p>
                                        </div>

                                        {/* Order Table */}
                                        <div className="border border-gray-200 rounded-lg overflow-hidden">
                                          <table className="w-full">
                                            <thead className="">
                                              <tr>
                                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase">
                                                  Item
                                                </th>
                                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase">
                                                  Status
                                                </th>
                                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase">
                                                  {/* Duration */}Delivery Date
                                                </th>
                                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase">
                                                  Price
                                                </th>
                                              </tr>
                                            </thead>
                                            <tbody className="">
                                              <tr>
                                                <td className="px-4 py-4">
                                                  <div>
                                                    <p className="font-medium text-white">
                                                      {order.gig.title}
                                                    </p>
                                                  </div>
                                                </td>
                                                <td className="px-4 py-4 text-sm text-white">
                                                  {order.status}
                                                </td>
                                                <td className="px-4 py-4 text-sm text-white">
                                                  {DeliveryDateTime(
                                                    order.deliveryDateTime
                                                  )}
                                                </td>
                                                <td className="px-4 py-4 text-sm text-white">
                                                  ${order.amount}
                                                </td>
                                              </tr>
                                              <tr className="border-t border-gray-200 ">
                                                <td className="px-4 py-3 font-medium text-white">
                                                  Total
                                                </td>
                                                <td className="px-4 py-3"></td>
                                                <td className="px-4 py-3"></td>
                                                <td className="px-4 py-3 font-medium text-white">
                                                  ${order.amount}
                                                </td>
                                              </tr>
                                            </tbody>
                                          </table>
                                        </div>
                                      </div>
                                    )}
                                  </div>

                                  <div className="text-center text-sm text-gray-500">
                                    {DeliveryDateTime(order.deliveryDateTime)}
                                  </div>
                                </>
                              )}

                              {/* Details Tab */}
                              {activeTab === "details" && (
                                <div className="space-y-4">
                                  <h3 className="text-lg font-semibold text-white">
                                    Order Details
                                  </h3>
                                  <div className=" rounded-lg p-4">
                                    <p className="text-sm text-gray-300">
                                      Order Number: {order._id}
                                    </p>
                                    <p className="text-sm text-gray-300">
                                      Created:{" "}
                                      {new Date(
                                        order.createdAt
                                      ).toLocaleDateString()}
                                    </p>
                                    <p className="text-sm text-gray-300">
                                      Status: {order.status}
                                    </p>
                                  </div>
                                </div>
                              )}

                              {/* Requirements Tab */}
                              {activeTab === "requirements" && (
                                <div className="space-y-4">
                                  <h3 className="text-lg font-semibold text-white">
                                    Requirements
                                  </h3>
                                  <div className="rounded-lg p-4">
                                    {order.requirementResponses?.map(
                                      (response, index) => {
                                        const requirement =
                                          orderRequirement.find(
                                            (req) =>
                                              req._id === response.requirementId
                                          );
                                        if (!requirement) return null;

                                        return (
                                          <div
                                            key={Math.random()}
                                            className="border border-gray-200 rounded-lg p-4"
                                          >
                                            <h4 className="font-medium text-gray-100 mb-2">
                                              {requirement.question}
                                            </h4>
                                            <div className="bg-[#1f2937] rounded p-3">
                                              {Array.isArray(
                                                response.response
                                              ) ? (
                                                <ul className="space-y-1">
                                                  {response.response.map(
                                                    (item: any, i: number) => (
                                                      <li
                                                        key={i}
                                                        className="text-sm text-white"
                                                      >
                                                        • {item}
                                                      </li>
                                                    )
                                                  )}
                                                </ul>
                                              ) : response.response.length >
                                                1 ? (
                                                <p className="text-sm text-gray-700">
                                                  {response.response}
                                                </p>
                                              ) : (
                                                <div className="flex space-x-4">
                                                  {response.files.map(
                                                    (
                                                      upload: {
                                                        url: string;
                                                        type: string;
                                                      },
                                                      index: number
                                                    ) => (
                                                      <div
                                                        key={index}
                                                        className="relative group"
                                                      >
                                                        {upload.type ===
                                                        "image" ? (
                                                          <img
                                                            src={upload.url}
                                                            alt={`Upload ${index}`}
                                                            className="h-32 w-full object-cover rounded-lg"
                                                          />
                                                        ) : (
                                                          <video
                                                            src={upload.url}
                                                            className="h-32 w-full object-cover rounded-lg"
                                                            controls
                                                          />
                                                        )}
                                                      </div>
                                                    )
                                                  )}
                                                </div>
                                              )}
                                            </div>
                                          </div>
                                        );
                                      }
                                    )}
                                  </div>
                                </div>
                              )}

                              {/* Stock Media Tab */}
                              {activeTab === "stock_media" && (
                                <div className="space-y-4">
                                  <h3 className="text-lg font-semibold text-gray-300">
                                    Stock Media
                                  </h3>
                                  <p className="text-gray-600">
                                    No stock media files uploaded yet.
                                  </p>
                                </div>
                              )}

                              {activeTab === "orderDeliveries" && (
                                <div className="space-y-4">
                                  deliveries
                                  <Deliveries
                                    deliveries={order.deliverables}
                                    order={order}
                                    handleAcceptOrder={() => console.log("")}
                                  />
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium text-gray-400 mb-1">
                          Package Type
                        </p>
                        <p className="text-white capitalize">
                          {/* {order.package_type} */}
                          pakage
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-400 mb-1">
                          Delivery Timeline
                        </p>
                        <p className="text-white">
                          {/* {order.deliveryDateTime.toLocaleDateString()} days */}
                          days
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-400 mb-1">
                          Order Value
                        </p>
                        <p className="text-white font-semibold">
                          ${order.amount}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-400 mb-1">
                          Order Status
                        </p>
                        <StatusBadge status={order.status} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          {/* Order Started */}
        </div>

        {/* Sidebar (Right Column) */}
        <div className="lg:col-span-1 space-y-6">
          {/* Order Details Card */}
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white">Order Details</CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="flex space-x-3 mb-4 bg-gray-700/30  rounded-lg p-4">
                <div className="w-16 h-16  rounded-lg overflow-hidden">
                  <img
                    src={order.gig.featuredImage}
                    alt={order.gig.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-300 text-sm mb-1">
                    {order.gig.title}
                  </h4>
                  <StatusBadge status={order.status} />
                </div>
              </div>

              {/* Delivery Countdown */}
              <div className="mb-3  p-6 bg-gray-700/50 rounded-lg">
                <h4 className="font-medium text-center text-gray-300 mb-2">
                  {[
                    "delivered",
                    "delivered_accepted",
                    "delivered_auto_completed",
                    "clearing",
                    "available_for_withdrawal",
                    "completed",
                  ].includes(order.status) ? (
                    <div className="flex items-center text-green-600">
                      <CheckCircle className="h-5 w-5 mr-2" />
                      Order Delivered
                    </div>
                  ) : order.status === "in_progress" &&
                    timeLeft.days <= 0 &&
                    timeLeft.hours <= 0 ? (
                    <div className="mt-4">
                      <div className="rounded-lg bg-red-50 p-4 border-l-4 border-red-600">
                        <div className="flex items-start">
                          <div className="flex-shrink-0">
                            <AlertCircle className="h-5 w-5 text-red-600" />
                          </div>
                          <div className="ml-3 flex-1">
                            <div className="flex justify-between items-start">
                              <h3 className="text-sm font-medium text-red-800">
                                Delivery Overdue
                              </h3>
                            </div>
                            <div className="mt-1 text-sm text-red-700">
                              <p>
                                The delivery deadline has passed. Please contact
                                the seller or request an extension.
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-gray-400">
                      {" "}
                      {order.status === "in_progress"
                        ? "Time left to deliver"
                        : "Yet to start order"}
                    </div>
                  )}
                </h4>

                {["in_progress"].includes(order.status) && (
                  <div className="grid grid-cols-4 gap-3 mb-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-white">
                        {timeLeft.days.toString().padStart(2, "0")}
                      </div>
                      <div className="text-xs text-gray-400">Days</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-white">
                        {timeLeft.hours.toString().padStart(2, "0")}
                      </div>
                      <div className="text-xs text-gray-400">Hours</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-white">
                        {timeLeft.minutes.toString().padStart(2, "0")}
                      </div>
                      <div className="text-xs text-gray-400">Minutes</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-white">
                        {timeLeft.seconds.toString().padStart(2, "0")}
                      </div>
                      <div className="text-xs text-gray-400">Seconds</div>
                    </div>
                  </div>
                )}

                {!["paid", "pending"].includes(order.status) && (
                  <Button
                    onClick={() => setShowDeliverModal(true)}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium"
                  >
                    {order.status === "delivered"
                      ? "Redeliver Order"
                      : "Deliver now"}
                  </Button>
                )}
              </div>

              <div className="border-t border-gray-700 pt-4 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Ordered by</span>
                  <span className="text-white font-medium">
                    {order.buyer.firstName}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Order placed</span>
                  <span className="text-white">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Total price</span>
                  <span className="text-white font-bold">${order.amount}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Order number</span>
                  <span className="text-white">#{order._id.slice(-8)}</span>
                </div>
              </div>

              <div>
                {[
                  "delivered",
                  "delivered_accepted",
                  "delivered_auto_completed",
                  "clearing",
                  "available_for_withdrawal",
                  "completed",
                ].includes(order.status) &&
                retainUser &&
                !(retainUser as string[]).includes(order.buyer._id) ? (
                  <button
                    onClick={() => handleRetainMe(order.buyer._id ?? "")}
                    className="w-full bg-gray-900 text-white py-3 px-4 rounded-lg font-medium hover:bg-gray-800 transition-colors"
                  >
                    Retain This Buyer
                  </button>
                ) : retainUser &&
                  (retainUser as string[]).includes(order.freelancer._id) ? (
                  <div className="text-center text-sm text-gray-500">
                    You have already retained this Buyer.
                  </div>
                ) : (
                  ""
                )}
              </div>

              {/* Order Progress */}
              <div className="border-t border-gray-700 pt-4">
                <h4 className="font-medium text-white mb-3">Track Order</h4>

                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <CheckCircle
                      className={`h-5 w-5 ${
                        order.requirementsSubmitted
                          ? "text-green-600"
                          : "text-gray-400"
                      } `}
                    />
                    <span className="text-sm text-white">
                      Requirements submitted
                    </span>
                  </div>

                  <div className="flex items-center space-x-3">
                    <CheckCircle
                      className={`h-5 w-5 ${
                        [
                          "in_progress",
                          "delivered",
                          "delivered_accepted",
                          "delivered_auto_completed",
                          "clearing",
                          "available_for_withdrawal",
                          "completed",
                        ].includes(order.status)
                          ? "text-green-600"
                          : "text-gray-400"
                      } `}
                    />
                    <span className="text-sm text-white">
                      Order in progress
                    </span>
                  </div>

                  <div className="flex items-center space-x-3">
                    <CheckCircle
                      className={`h-5 w-5 ${
                        [
                          "delivered",
                          "delivered_accepted",
                          "delivered_auto_completed",
                          "clearing",
                          "available_for_withdrawal",
                          "completed",
                        ].includes(order.status)
                          ? "text-green-600"
                          : "text-gray-400"
                      } `}
                    />
                    <span className="text-sm text-white">Order delivered</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Support Card */}
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-4">
              <h4 className="font-medium text-white mb-3">Support</h4>
              <div className="space-y-3">
                <button className="w-full flex items-center justify-between text-sm text-gray-300 hover:text-white p-2 rounded hover:bg-gray-700">
                  <span>FAQs</span>
                  <span>›</span>
                </button>
                <button className="w-full flex items-center justify-between text-sm text-gray-300 hover:text-white p-2 rounded hover:bg-gray-700">
                  <span>Resolution center</span>
                  <span>›</span>
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="fixed bottom-8 right-8 z-40">
        <Button
          onClick={handleMessageUser}
          className="bg-purple-600 hover:bg-purple-700 text-white rounded-full w-16 h-16 shadow-2xl flex items-center justify-center border-2 border-purple-400"
        >
          <MessageCircle className="w-8 h-8" />
        </Button>
      </div>

      {/* Deliver Work Modal */}
      <DeliverWorkModal
        isOpen={showDeliverModal}
        onClose={() => setShowDeliverModal(false)}
        setUpdateSate={setUpdateSate}
        order={order}
      />
    </div>
  );
}
