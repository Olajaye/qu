"use client";
import React, { useState, useEffect, useMemo } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  MessageCircle,
  Clock,
  DollarSign,
  Package,
  CheckCircle2,
  User as UserIcon,
  FileText,
  ArrowLeft,
  Upload,
  CalendarIcon,
  CheckCircle,
  NotebookPen,
} from "lucide-react";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";

import { createPageUrl } from "@/utils";
import { formatDistanceToNow, format } from "date-fns";
import DeliverWorkModal from "@/components/DeliverWorkModal";
import useIsMobile from "@/components/hooks/useIsMobile";
import ChatPopup from "@/components/ChatPopup"; // Import the new ChatPopup component
import { useAppSelector } from "@/store/hooks";
import { useLazyGetTaskByIdQuery, useUpdateTaskMutation } from "@/api/user";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { UserTask } from "@/types/task";
import { Order } from "@/types/gig";
import { toast } from "react-toastify";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const reviewSchema = z.object({
  comment: z.string().min(5, "Comment must be at least 5 characters"),
});

export type ReviewFormValues = z.infer<typeof reviewSchema>;

const StatusBadge = ({ status }: { status: string }) => {
  const statusConfig: Record<string, { label: string; className: string }> = {
    CREATED: {
      label: "CREATED",
      className: "bg-yellow-100 text-yellow-800 rounded-xl",
    },

    INPROGRESS: {
      label: "INPROGRESS",
      className: "bg-blue-100 text-blue-800 rounded-xl",
    },

    COMPLETED: {
      label: "COMPLETED",
      className: "bg-green-100 text-green-800 rounded-xl",
    },
  };

  const config = statusConfig[status] || statusConfig.pending;
  return <Badge className={config.className}>{config.label}</Badge>;
};

const DeliveryCountdown = ({ order }: any) => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  const [deliveryDate, setDeliveryDate] = useState<any>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      const orderDate = new Date(order.endDate);
      const targetDeliveryDate = new Date(orderDate);
      // targetDeliveryDate.setDate(targetDeliveryDate.getDate() + order.endDate);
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
      <h3 className="text-sm font-medium  mb-4">Time left for Task</h3>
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

      {/* {deliveryDate && (
        <div className="mb-4 text-center">
          <p className="text-sm text-gray-400">End date</p>
          <p className="text-white font-medium">
            {deliveryDate.toLocaleDateString()} at{" "}
            {deliveryDate.toLocaleTimeString()}
          </p>
        </div>
      )} */}
    </div>
  );
};

export default function TaskDetailsPage() {
  const { user } = useAppSelector((state) => state.user);
  const searchParams = useSearchParams();
  const taskId = searchParams.get("taskId");
  const [getTask] = useLazyGetTaskByIdQuery();
  const [date, setDate] = useState<Date | undefined>();
  const [task, setTask] = useState<UserTask | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [updateTask] = useUpdateTaskMutation();
  const [refetchData, setReetchData] = useState<string>("");
  const isMobile = useIsMobile();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
  });

  useEffect(() => {
    if (taskId) {
      getTask(taskId)
        .unwrap()
        .then((res) => {
          setTask(res.task);
          setIsLoading(false);
        })
        .catch((error) => {
          toast.error(error);
          setIsLoading(false);
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  }, [refetchData]);

  const handleCompleteWork = () => {
    const payload = {
      status: "COMPLETED",
    };

    updateTask({ id: taskId, body: payload })
      .unwrap()
      .then((res) => {
        toast.success(`Task is completed`);
        setReetchData(`${Math.random().toString()}`);
      });
  };

  const handleUpdateTask = () => {
    const payload = {
      status: "INPROGRESS",
    };

    updateTask({ id: taskId, body: payload })
      .unwrap()
      .then((res) => {
        toast.success(`Task is in progress`);
        setReetchData(`${Math.random().toString()}`);
      });
  };

  const handleExtendTask = () => {
    if (!date) {
      return toast.error("Select A date to extend to");
    }
    const payload = {
      endDate: date,
    };
    updateTask({ id: taskId, body: payload })
      .unwrap()
      .then((res) => {
        toast.success(`Task End Date has been extendet to ${date}`);
        setReetchData(`${Math.random().toString()}`);
      });
  };

  const onSubmit = (data: ReviewFormValues) => {
    if (!task) return;
    const payload = {
      comment: { message: data.comment },
    };

    updateTask({ id: taskId, body: payload })
      .unwrap()
      .then((res) => {
        setReetchData(`${Math.random().toString()}`);
      });
  };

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

  if (!task) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-7xl text-center">
        <Card className="bg-gray-800 border-gray-700 max-w-md mx-auto">
          <CardContent className="p-8">
            <h1 className="text-2xl font-bold text-white mb-4">
              Task Not Found
            </h1>
            <p className="text-gray-400 mb-6">
              The task you're looking for doesn't exist or you don't have access
              to it.
            </p>
            <Link href={"/"}>
              <Button className="bg-purple-600 hover:bg-purple-700">
                Back to Dashboard
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // --- Desktop View ---
  return (
    <>
      <div className="container mx-auto px-4 py-8 max-w-7xl pb-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Link href={"/"} className="text-gray-400 hover:text-white">
              <ArrowLeft className="w-6 h-6" />
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-white">Task Details</h1>
              <p className="text-gray-400">Task #{task._id.slice(-8)}</p>
            </div>
          </div>
          <StatusBadge status={task.status} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center justify-between">
                  <span>Task Started</span>
                  <span className="text-sm text-gray-400">
                    {formatDistanceToNow(new Date(task.createdAt))} ago
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-start space-x-4">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={task.user.profilePicture} />
                    <AvatarFallback className="bg-gray-700">
                      {task.user.firstName?.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="text-white font-medium">
                      {task.user.firstName} {task.user.lastName}
                    </p>
                    <p className="text-gray-400 text-sm mb-4">
                      "sent all the information you need so you can start
                      working on this task. You got this!"
                    </p>
                    <div className="p-4 bg-gray-700/50 rounded-xl">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-white">
                          {task.title}
                        </span>
                        {/* <span className="font-bold text-white">
                          ${order.amount}
                        </span> */}
                      </div>
                      {/* <div className="text-sm text-gray-400">
                        <span>
                          {order.package_type} package • {order.delivery_days}{" "}
                          days delivery
                        </span>
                      </div> */}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <FileText className="w-5 h-5 mr-3 text-purple-400" />
                  Task
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-gray-700/30 rounded-xl p-6">
                  <div className="space-y-6">
                    <div className="space-y-4">
                      <div className="border-b border-gray-600 pb-4">
                        <h4 className="font-semibold text-white mb-2">
                          Task Information
                        </h4>
                        <div className="prose prose-invert max-w-none">
                          <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">
                            {task.service ||
                              "No specific requirements provided."}
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm font-medium text-gray-400 mb-1">
                            Task Type
                          </p>
                          <p className="text-white capitalize">
                            {task.priority}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-400 mb-1">
                            End Date
                          </p>
                          <p className="text-white">
                            {format(task.endDate, "MMMM d, yyyy 'at' h:mm a")}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-400 mb-1">
                            TASK Value
                          </p>
                          <p className="text-white font-semibold">TASK</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-400 mb-1">
                            TASK Status
                          </p>
                          <StatusBadge status={task.status} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-900 border border-gray-700 shadow-lg rounded-2xl">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <NotebookPen className="w-5 h-5 mr-3 text-purple-400" />
                  Private Note
                </CardTitle>
              </CardHeader>
              <CardContent>
                {/* Comments List */}
                <div className="space-y-6 max-h-64 overflow-y-auto pr-2 mt-3 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
                  {task.comment.length > 0 ? (
                    task.comment.map((review, index) => (
                      <div
                        key={index}
                        className="border-b border-gray-700 pb-4 last:border-0"
                      >
                        <div className="flex items-start space-x-3">
                          <Avatar className="w-12 h-12">
                            <AvatarImage src={task.user.profilePicture} />
                            <AvatarFallback className="bg-purple-600 text-white font-bold">
                              {task.user.firstName?.charAt(0) || "U"}
                            </AvatarFallback>
                          </Avatar>

                          <div className="flex-1">
                            <p className="text-gray-200 leading-relaxed">
                              {review.message}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              {formatDistanceToNow(review.createdAt, {
                                addSuffix: true,
                              })}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-center py-6">
                      No comments yet
                    </p>
                  )}
                </div>
              </CardContent>

              {/* Comment Form */}
              <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  {/* Comment Input */}
                  <textarea
                    {...register("comment")}
                    placeholder="Write your note..."
                    rows={4}
                    className="w-full p-3 border border-gray-700 bg-gray-800 text-white rounded-xl resize-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none"
                  />
                  {errors.comment && (
                    <p className="text-red-500 text-sm">
                      {errors.comment.message}
                    </p>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-medium transition duration-200 shadow-md hover:shadow-lg"
                  >
                    Leave Note
                  </button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar (Right Column) */}
          <div className="lg:col-span-1 space-y-6">
            {/* Order Details Card */}
            <Card className="bg-gray-800 border-gray-700 ">
              <CardHeader>
                <CardTitle className="text-white">Task Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center p-4 bg-gray-700/30 rounded-xl">
                  <div className="w-16 h-16 bg-purple-600 rounded-xl mx-auto mb-3 flex items-center justify-center">
                    <Package className="w-8 h-8 text-white" />
                  </div>
                  <p className="font-medium text-white">{task.title}</p>
                  <StatusBadge status={task.status} />
                </div>

                <div className="border-t border-gray-700 pt-4 space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Created by</span>
                    <span className="text-white font-medium">
                      {task.user.firstName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Task placed</span>
                    <span className="text-white">
                      {new Date(task.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Task price</span>
                    <span className="text-white font-bold">
                      {/* ${order.amount} */} TASK
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Task number</span>
                    <span className="text-white">#{task._id.slice(-8)}</span>
                  </div>
                </div>

                {/* Delivery Countdown */}
                {["INPROGRESS"].includes(task.status) ? (
                  <DeliveryCountdown order={task} />
                ) : (
                  <Button
                    onClick={handleUpdateTask}
                    className="w-full bg-purple-600 hover:bg-purple-700 rounded-xl text-gray-100 "
                  >
                    Update Task to In progress
                  </Button>
                )}

                {/* Order Progress */}
                <div className="border-t border-gray-700 pt-4">
                  <h4 className="font-medium text-white mb-3">Track Order</h4>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <CheckCircle className={`h-5 w-5 text-green-600`} />
                      <span className="text-sm text-gray-300">
                        Task created
                      </span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <CheckCircle
                        className={`h-5 w-5 ${
                          ["INPROGRESS", "COMPLETED"].includes(task.status)
                            ? "text-green-600"
                            : "text-gray-400"
                        } `}
                      />
                      <span className="text-sm text-gray-300">
                        Task in progress
                      </span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <CheckCircle
                        className={`h-5 w-5 ${
                          ["INPROGRESS", "COMPLETED"].includes(task.status)
                            ? "text-green-600"
                            : "text-gray-400"
                        } `}
                      />
                      <span className="text-sm text-gray-300">
                        Task completed
                      </span>
                    </div>
                  </div>
                  <div className="space-y-3 mt-5">
                    <div className="flex-1 space-y-2">
                      <Label>Select extend Date</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className="w-full justify-start bg-gray-800 border-gray-700 text-left font-normal"
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {date ? format(date, "PPP") : "Pick a date"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0 bg-gray-900 text-white border-gray-700">
                          <Calendar
                            mode="single"
                            selected={date}
                            onSelect={setDate}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <Button
                      onClick={handleExtendTask}
                      className="w-full bg-purple-600 hover:bg-purple-700 text-gray-300 rounded-xl "
                    >
                      Submite Extend task date
                    </Button>
                    <Button
                      onClick={handleCompleteWork}
                      className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-xl"
                    >
                      Complete Task
                    </Button>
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

        {/* Deliver Work Modal */}
        {/* <DeliverWorkModal
          isOpen={showDeliverModal}
          onClose={() => setShowDeliverModal(false)}
          onDeliver={handleDeliverWork}
          order={order}
        /> */}
      </div>
    </>
  );
}
