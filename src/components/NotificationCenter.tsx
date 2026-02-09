"use client";

import { useState, useEffect, SetStateAction, Dispatch } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Bell,
  Check,
  Trash2,
  MessageCircle,
  Package,
  DollarSign,
  Star,
  Settings,
  MoreHorizontal,
  Circle as CircleIcon,
  Volume2,
  Settings2,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { AnyAaaaRecord } from "node:dns";
import {
  useDeleteNotificationMutation,
  useMarkNotificationAsReadMutation,
} from "@/api/user";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setContactID } from "@/store/userSlice";
import { toast } from "react-toastify";

/* ====================== */
/* === TYPE DEFINITIONS === */
/* ====================== */

type NotificationType =
  | "order"
  | "message"
  | "payment"
  | "review"
  | "system"
  | "comment";

interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  is_read: boolean;
  created_date: Date | string;
  action_url?: string;
}

interface User {
  id: string;
}

/* ====================== */
/* === DUMMY DATA API === */
/* ====================== */

const notificationIcons = {
  order: Package,
  message: MessageCircle,
  payment: DollarSign,
  review: Star,
  system: Settings,
  comment: MessageCircle,
} as const;

/* ===================== */
/* === SUB-COMPONENTS === */
/* ===================== */

interface Notification {
  _id: string;
  title: string;
  content: string;
  read: boolean;
  createdAt: Date;
}
interface NotificationItemProps {
  notification: Notification;
  onNotificationClick: (notification: Notification) => void;
  onToggleRead: (notification: Notification) => void;
}

const NotificationItem = ({
  notification,
  onNotificationClick,
  onToggleRead,
}: // onDelete,
NotificationItemProps) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isRead, setIsRead] = useState(notification.read);
  const [deleteNotification] = useDeleteNotificationMutation();

  const createdDate =
    typeof notification.created_date === "string"
      ? new Date(notification.created_date)
      : notification.created_date;

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    setIsDeleting(true);
    try {
      deleteNotification({ id: notification._id })
        .unwrap()
        .then((res) => {
          toast.success(res.message);
          window.location.reload();
        });
    } catch (error) {
      console.error("Failed to delete notification:", error);
      setIsDeleting(false);
    } finally {
      () => {
        setIsDeleting(false);
      };
    }
  };

  const handleToggleRead = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const newReadState = !isRead;
    setIsRead(newReadState);

    try {
      await onToggleRead(notification);
    } catch (error) {
      console.error("Failed to toggle read status:", error);
      // Revert on error
      setIsRead(!newReadState);
    }
  };

  const handleNotificationClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // Mark as read when clicked if not already read
    if (!isRead) {
      setIsRead(true);
      onToggleRead(notification);
    }

    onNotificationClick(notification);
  };

  if (isDeleting) {
    return (
      <DropdownMenuItem className="p-3 flex items-center justify-center bg-gray-700/50 rounded-lg">
        <div className="flex items-center space-x-2 text-gray-400">
          <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm">Deleting...</span>
        </div>
      </DropdownMenuItem>
    );
  }

  return (
    <DropdownMenuItem
      className={`p-3 flex items-start space-x-3 cursor-pointer focus:bg-gray-700/80 rounded-lg transition-all ${
        !notification.read ? "bg-indigo-900/30" : "bg-transparent"
      }`}
      onSelect={(e) => {
        e.preventDefault();
      }}
      onClick={handleNotificationClick}
    >
      {/* Read Status Indicator */}
      <div className="flex-shrink-0 mt-2.5">
        {!isRead && <div className="w-2 h-2 bg-indigo-400 rounded-full" />}
      </div>

      {!notification.read && (
        <div className="w-2 h-2 bg-indigo-400 rounded-full mt-2.5 flex-shrink-0"></div>
      )}

      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm text-white line-clamp-2">
          {notification.title}
        </p>
        <p className="text-gray-300 text-xs mt-1 line-clamp-2">
          {notification.content}
        </p>
        <p className="text-gray-500 text-xs mt-2">
          {formatDistanceToNow(notification.createdAt, { addSuffix: true })}
        </p>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="flex-shrink-0 text-gray-400 hover:text-white h-8 w-8"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            <MoreHorizontal className="w-4 h-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          className="bg-gray-900/80 backdrop-blur-sm border-gray-700 text-white"
          align="end"
        >
          <DropdownMenuItem
            onSelect={(e) => e.preventDefault()}
            onClick={handleToggleRead}
            className="cursor-pointer focus:bg-gray-700/50"
            disabled={isDeleting}
          >
            {isRead ? (
              <CircleIcon className="w-4 h-4 mr-2 text-gray-400" />
            ) : (
              <Check className="w-4 h-4 mr-2 text-green-400" />
            )}
            <span>{isRead ? "Mark as unread" : "Mark as read"}</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={(e) => e.preventDefault()}
            onClick={handleDelete}
            className="cursor-pointer focus:bg-red-900/20 text-red-400 focus:text-red-300"
            disabled={isDeleting}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            <span>Delete</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </DropdownMenuItem>
  );
};

/* ===================== */
/* === MAIN COMPONENT === */
/* ===================== */

interface NotificationCenterProps {
  trigger: React.ReactNode;
  onUpdateCount?: (count: number) => void;
  data: any;
}

interface Notification {
  _id: string;
  title: string;
  content: string;
  read: boolean;
  createdAt: Date;
  referenceId: string;
  receiver: string;
  sender: {
    _id: string;
  };
}

export default function NotificationCenter({
  trigger,
  onUpdateCount,
  data,
}: NotificationCenterProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const { user } = useAppSelector((state) => state.user);
  const [markNotification] = useMarkNotificationAsReadMutation();

  const dispatch = useAppDispatch();

  // const loadNotifications = async (userId: string) => {
  //   setIsLoading(true);
  //   try {
  //     const fetchedNotifications = await mockNotificationAPI.filter();
  //     setNotifications(fetchedNotifications);
  //     onUpdateCount?.(fetchedNotifications.filter((n) => !n.is_read).length);
  //   } catch (error) {
  //     console.error("Failed to load notifications:", error);
  //     setNotifications([]);
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  // const handleToggleReadStatus = async (notification: Notification) => {
  //   const newStatus = !notification.is_read;
  //   try {
  //     await mockNotificationAPI.update(notification.id, { is_read: newStatus });
  //     setNotifications((prev) =>
  //       prev.map((n) =>
  //         n.id === notification.id ? { ...n, is_read: newStatus } : n
  //       )
  //     );
  //     const newUnreadCount =
  //       notifications.filter((n) => !n.is_read).length + (newStatus ? -1 : 1);
  //     onUpdateCount?.(newUnreadCount);
  //   } catch (error) {
  //     console.error("Failed to update notification status:", error);
  //   }
  // };

  const handleNotificationClick = async (notification: Notification) => {
    if (!notification.read) {
      markNotification({ id: notification._id }).unwrap().then();
    }

    const isSellerMode = notification.receiver === user._id;

    if (notification.type === "order") {
      window.location.href = `/dashboard/orderdetails?orderId=${
        notification.referenceId
      }+&detailsType=${isSellerMode ? "seller" : "buyer"}`;
      setOpen(false);
    } else if (notification.type === "message") {
      window.location.href = "/messages";
      dispatch(setContactID(notification.sender._id));
    }

    // if (!notification.is_read) {
    //   try {
    //     await mockNotificationAPI.update(notification.id, { is_read: true });
    //     setNotifications((prev) =>
    //       prev.map((n) =>
    //         n.id === notification.id ? { ...n, is_read: true } : n
    //       )
    //     );
    //     onUpdateCount?.(notifications.filter((n) => !n.is_read).length - 1);
    //   } catch (e) {
    //     console.error("Failed to mark notification as read:", e);
    //   }
    // }
  };

  const handleMarkAsRead = () => {};

  const markAllAsRead = async () => {
    if (
      !user ||
      data.notifications.filter((n: Notification) => !n.read).length === 0
    )
      return;

    setIsLoading(true);
    try {
      const unreadNotifications = data.notifications.filter(
        (n: Notification) => !n.read
      );
      await Promise.all(
        unreadNotifications.map((n: Notification) =>
          markNotification({ id: n._id })
        )
      );

      // onUpdateCount?.(0);
    } catch (error) {
      console.error("Failed to mark all as read:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // const deleteNotification = async (notificationId: string) => {
  //   try {
  //     await mockNotificationAPI.delete(notificationId);
  //     setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
  //     onUpdateCount?.(
  //       notifications.filter((n) => !n.is_read && n.id !== notificationId)
  //         .length
  //     );
  //   } catch (error) {
  //     console.error("Failed to delete notification:", error);
  //   }
  // };

  const unreadCount = 0;

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="bg-gray-800/95 backdrop-blur-lg border-gray-700 text-white w-[380px] shadow-2xl rounded-2xl p-0 flex flex-col h-[70vh]"
      >
        <div className="p-4 border-b border-gray-700/50">
          <DropdownMenuLabel className="text-base font-bold flex items-center justify-between p-0">
            <span>Notifications</span>
            {data && data?.notifications.lenght > 0 && (
              <Badge variant="destructive" className="h-6">
                {data.notifications.lenght}
              </Badge>
            )}
          </DropdownMenuLabel>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {isLoading ? (
            <div className="p-4 text-center text-gray-400">Loading...</div>
          ) : data && data.length === 0 ? (
            <div className="text-center py-16 px-4">
              <Bell className="w-16 h-16 text-gray-600 mx-auto mb-6" />
              <p className="text-lg font-semibold text-gray-300">
                You're all caught up
              </p>
              <p className="text-sm text-gray-400 mt-2">
                Check back later for new notifications.
              </p>
            </div>
          ) : (
            data &&
            data.notifications.map((notification: Notification) => (
              <NotificationItem
                key={notification._id}
                notification={notification}
                onNotificationClick={handleNotificationClick}
                onToggleRead={markAllAsRead}
                // onDelete={() => handleDelete(notification._id)}
              />
            ))
          )}
        </div>

        <div className="p-2 border-t border-gray-700/50 flex items-center justify-between sticky bottom-0 bg-gray-800/95">
          <Button
            variant="ghost"
            size="icon"
            className="text-gray-400 hover:text-white"
          >
            <Volume2 className="w-5 h-5" />
          </Button>
          <Button
            variant="link"
            className="text-indigo-400"
            onClick={handleMarkAsRead}
            disabled={data && data.notifications.lenght === 0}
          >
            Mark all as read
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-gray-400 hover:text-white"
          >
            <Settings2 className="w-5 h-5" />
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
