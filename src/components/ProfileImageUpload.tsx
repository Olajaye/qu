"use client"; // Mark as client component

import React, { useState, useRef } from "react";
import { Camera } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ProfileImageUploadProps } from "@/types";

export default function ProfileImageUpload({
  initialImage,
  onImageUpdate,
  isEditable = false,
}: ProfileImageUploadProps) {
  // State for upload loading status
  const [isUploading, setIsUploading] = useState(false);
  // Ref for file input element
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Simulate file upload process
  const simulateFileUpload = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      // Create a mock URL for the uploaded file
      const mockFileUrl = URL.createObjectURL(file);

      // Simulate network delay
      setTimeout(() => {
        resolve(mockFileUrl);
      }, 1500);
    });
  };

  // Handle file selection and upload
  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];

    // Validate file type
    if (!file.type.startsWith("image/")) {
      alert("Please select an image file");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be less than 5MB");
      return;
    }

    setIsUploading(true);
    try {
      // Simulate file upload
      const fileUrl = await simulateFileUpload(file);

      // Simulate user data update
      console.log("Simulating user profile update with:", fileUrl);

      // Call the provided callback with the new image URL
      if (onImageUpdate) {
        onImageUpdate(fileUrl);
      }

      alert("Profile picture updated successfully!");
    } catch (error) {
      console.error("Failed to upload profile picture:", error);
      alert("Failed to upload image. Please try again.");
    } finally {
      setIsUploading(false);
      // Clear the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  // Get initials for fallback avatar
  const getInitials = () => {
    // If initialImage is actually a name string (unlikely but based on original code)
    if (
      initialImage &&
      !initialImage.startsWith("http") &&
      initialImage.includes(" ")
    ) {
      return initialImage
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase();
    }
    // Default to user initial
    return "U";
  };

  return (
    <div className="relative group flex-shrink-0">
      {/* Avatar display */}
      <Avatar className="w-32 h-32 text-4xl border-4 border-gray-700">
        <AvatarImage
          src={initialImage}
          className="object-cover"
          alt="Profile"
        />
        <AvatarFallback className="bg-gray-600 text-white font-semibold">
          {getInitials()}
        </AvatarFallback>
      </Avatar>

      {/* Editable overlay with camera icon */}
      {/* {isEditable && (
        <>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="absolute bottom-0 right-0 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full p-2 border-2 border-gray-900 shadow-lg transition-all duration-200 opacity-0 group-hover:opacity-100 flex items-center justify-center"
            title="Change Profile Photo"
            disabled={isUploading}
            type="button"
          >
            {isUploading ? (
             
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            ) : (
              <Camera className="w-5 h-5" />
            )}
          </button>

        
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            ref={fileInputRef}
            className="hidden"
            disabled={isUploading}
          />
        </>
      )} */}
    </div>
  );
}
