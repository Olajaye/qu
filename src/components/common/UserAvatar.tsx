"use client";

import React from "react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

import { cn } from "@/lib/utils";

interface User {
  full_name: string;
  profile_picture_url?: string | null;
}

interface UserAvatarProps {
  user?: User | null;
  className?: string;
  fallbackClassName?: string;
  email?: string;
}

// ✅ Helper: derive initials from a user's full name
const getInitials = (name?: string): string => {
  if (!name) return "U";
  const names = name.split(" ").filter(Boolean);
  if (names.length === 0) return "U";
  const initials = names.map((n) => n[0]).join("");
  return initials.substring(0, 2).toUpperCase();
};

// ✅ Main Avatar component
const UserAvatar: React.FC<UserAvatarProps> = ({
  user,
  email,
  className,
  fallbackClassName,
}) => {
  if (!user) {
    return (
      <Avatar className={cn("bg-gray-700", className)}>
        <AvatarFallback className={fallbackClassName}>U</AvatarFallback>
      </Avatar>
    );
  }

  return (
    <Avatar className={cn(className)}>
      {/* ✅ If user has a profile picture, display it */}
      {user.profile_picture_url && (
        <AvatarImage src={user.profile_picture_url} alt={user.full_name} />
      )}

      {/* ✅ If no profile picture, fallback to initials */}
      <AvatarFallback
        className={cn(
          "bg-indigo-600 text-white font-semibold",
          fallbackClassName
        )}
      >
        {getInitials(user.full_name)}
      </AvatarFallback>
    </Avatar>
  );
};

export default UserAvatar;
