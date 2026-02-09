import React, { useCallback, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { ImageIcon, Upload, VideoIcon, X } from "lucide-react";
import { OrderDetails } from "@/types/order";
import { toast } from "react-toastify";
import { useDeliverOrderMutation } from "@/api/order";

const uploadtoCloud = async (file: File, name: string, folder: string) => {
  const data = new FormData();
  data.append("file", file);
  data.append("upload_preset", process.env.NEXT_PUBLIC_ as string);
  data.append("cloud_name", process.env.NEXT_PUBLIC_UPLOAD_CODE as string);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${
      process.env.NEXT_PUBLIC_UPLOAD_CODE as string
    }/image/upload`,
    {
      method: "POST",
      body: data,
    }
  );

  return response.json();
};

const uploadVideotoCloud = async (file: File, name: string, folder: string) => {
  const data = new FormData();
  data.append("file", file);
  data.append("upload_preset", process.env.NEXT_PUBLIC_UPLOAD_NAME as string);
  data.append("cloud_name", process.env.NEXT_PUBLIC_UPLOAD_CODE as string);
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${
      process.env.NEXT_PUBLIC_UPLOAD_CODE as string
    }/video/upload`,
    {
      method: "POST",
      body: data,
    }
  );

  return response.json();
};

export default function DeliverWorkModal({
  isOpen,
  onClose,
  setUpdateSate,
  order,
}: {
  isOpen: boolean;
  onClose: () => void;
  setUpdateSate: (state: string) => void;
  order: OrderDetails;
}) {
  const orderID = order?._id;

  const [isUploading, setIsUploading] = useState(false);
  const [isDrafting, setIsDrafting] = useState(false);
  const [isDelivering, setIsDelivering] = useState(false);

  const [message, setMessage] = useState("");
  const [uploads, setUploads] = useState<any[]>([]);
  const [deliveryUpdate, setDeliveryUpdate] = useState<any[]>([]);

  const [deliverOrder] = useDeliverOrderMutation();

  const handleFileUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>, type: "image" | "video") => {
      if (e.target.files && e.target.files.length > 0) {
        const newFiles = Array.from(e.target.files).map((file) => ({
          file,
          type,
        }));

        setIsUploading(true);
        const promises: Promise<any>[] = [];
        let items: any[] = [];

        try {
          newFiles.forEach((upload) => {
            if (upload.type === "video") {
              promises.push(
                uploadVideotoCloud(
                  upload.file as File,
                  `${Math.random()}`,
                  "gig_video"
                )
              );
            } else {
              promises.push(
                uploadtoCloud(
                  upload.file as File,
                  `${Math.random()}`,
                  "gig_image"
                )
              );
            }
          });

          items = await Promise.all(promises);
          const uploadedImages = items.filter(
            (item) =>
              item?.secure_url?.includes("cloudinary") &&
              item.resource_type === "image"
          );
          const uploadedVideos = items.filter(
            (item) =>
              item?.secure_url?.includes("cloudinary") &&
              item.resource_type === "video"
          );

          // Set gallery images
          const galleryUrls = [
            ...uploadedImages.map((img) => ({
              url: img.secure_url,
              type: "image",
            })),
            ...uploadedVideos.map((vid) => ({
              url: vid.secure_url,
              type: "video",
            })),
          ];

          setUploads((prev) => [...prev, ...newFiles]);
          setDeliveryUpdate((prev: any) => [...prev, ...galleryUrls]);
        } catch (error) {
          console.error("Upload failed:", error);
          return false;
        } finally {
          setIsUploading(false);
        }
      }
    },
    []
  );

  const removeUpload = useCallback((index: number) => {
    setUploads((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleSaveDraft = async () => {
    setIsDrafting(true);
    try {
      // Save as draft logic - could update order with draft data
      alert("Draft saved successfully!");
      onClose();
    } catch (error) {
      console.error("Failed to save draft:", error);
      alert("Failed to save draft. Please try again.");
    } finally {
      setIsDrafting(false);
    }
  };

  const handleDelivery = useCallback(async () => {
    if (!message || deliveryUpdate.length === 0) {
      toast.error("You can't submit an empty delivery");
      return;
    }

    await deliverOrder({
      body: {
        deliveryMessage: message,
        deliveries: deliveryUpdate,
      },
      id: orderID,
    })
      .unwrap()
      .then((res) => {
        toast.success("Order delivered successfully");
        setUpdateSate("delivery");
        onClose();
      })
      .catch((error) => {
        toast.error("Failed to deliver order");
      });
  }, [message, deliveryUpdate, orderID, deliverOrder]);

  const resetForm = () => {
    setMessage("");
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="border-b border-gray-700 pb-4">
          <DialogTitle className="text-xl font-semibold">
            Deliver your work
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-6">
          {/* Delivery Message */}
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-2">
              Describe your delivery in details
            </label>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe your delivery in details"
              className="bg-gray-700 border-gray-600 text-white min-h-[120px] resize-none"
              maxLength={2500}
            />
            <div className="flex justify-between items-center mt-2">
              <span className="text-xs text-gray-400">
                {message.length} / 2,500
              </span>
            </div>
          </div>

          {/* File Upload Section */}
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-2">
              Upload work
            </label>

            {/* {!uploadedFile ? (
              <div className="border-2 border-dashed border-gray-600 rounded-lg p-8 text-center hover:border-purple-500 transition-colors">
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-300 mb-2">Click to upload your work</p>
                <p className="text-xs text-gray-400 mb-4">
                  Supports: Images, Videos, Documents (Max 100MB)
                </p>
                <div className="relative">
                  <input
                    type="file"
                    onChange={handleFileUpload}
                    disabled={isUploading}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    accept="image/*,video/*,.pdf,.doc,.docx,.txt"
                  />
                  <Button
                    variant="outline"
                    disabled={isUploading}
                    className="bg-purple-600 hover:bg-purple-700 text-white border-purple-600"
                  >
                    {isUploading ? "Uploading..." : "Choose File"}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="bg-gray-700/50 rounded-lg p-4 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
                    <Upload className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-white">
                      {uploadedFile.name}
                      uploaded_file_name.ext
                    </p>
                    <p className="text-xs text-gray-400">
                      {formatFileSize(uploadedFile.size)}
                      uploaded_file_size
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setUploadedFile(null)}
                  className="text-gray-400 hover:text-red-400"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            )} */}

            <div className="grid grid-cols-2 gap-4 mb-4">
              {/* Image Upload */}
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                <input
                  type="file"
                  id="gallery_images"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, "image")}
                  className="hidden"
                  multiple
                />
                <label
                  htmlFor="gallery_images"
                  className="cursor-pointer block"
                >
                  <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <ImageIcon className="w-6 h-6 text-gray-400" />
                  </div>
                  <p className="text-xs text-gray-700">Add Images</p>
                </label>
              </div>

              {/* Video Upload */}
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                <input
                  type="file"
                  id="gallery_videos"
                  accept="video/*"
                  onChange={(e) => handleFileUpload(e, "video")}
                  className="hidden"
                  multiple
                />
                <label
                  htmlFor="gallery_videos"
                  className="cursor-pointer block"
                >
                  <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <VideoIcon className="w-6 h-6 text-gray-400" />
                  </div>
                  <p className="text-xs text-gray-700">Add Videos</p>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {uploads.map((upload, index) => (
                <div key={index} className="relative group">
                  {upload.type === "image" ? (
                    isUploading ? (
                      <div className="h-32 w-full flex items-center justify-center rounded-lg bg-gray-100">
                        <svg
                          className="animate-spin h-5 w-5 text-blue-600"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          />
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                          />
                        </svg>
                      </div>
                    ) : (
                      <img
                        src={URL.createObjectURL(upload.file as File)}
                        alt={`Upload ${index}`}
                        className="h-32 w-full object-cover rounded-lg"
                      />
                    )
                  ) : isUploading ? (
                    <div className="h-32 w-full flex items-center justify-center rounded-lg bg-gray-100">
                      <svg
                        className="animate-spin h-5 w-5 text-blue-600"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                        />
                      </svg>
                    </div>
                  ) : (
                    <video
                      src={URL.createObjectURL(upload.file as File)}
                      className="h-32 w-full object-cover rounded-lg"
                      controls
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => removeUpload(index)}
                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-100 border-2 border-red-950 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-4 h-4 text-white" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Order Info */}
          <div className="bg-gray-700/30 rounded-lg p-4">
            <h4 className="font-medium text-white mb-2">Order Summary</h4>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">Service:</span>
                <span className="text-white">{order?.gig.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Order #:</span>
                <span className="text-white">#{order?._id.slice(-8)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Amount:</span>
                <span className="text-white font-semibold">
                  ${order?.amount}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="flex justify-between items-center pt-4 border-t border-gray-700">
          <Button
            variant="outline"
            onClick={handleSaveDraft}
            disabled={isDrafting || isDelivering}
            className="border-gray-600 text-gray-300 hover:bg-gray-700"
          >
            {isDrafting ? "Saving..." : "Save Draft"}
          </Button>
          <Button
            onClick={handleDelivery}
            disabled={isDelivering || isDrafting || !message.trim()}
            className="bg-purple-600 hover:bg-purple-700 text-white font-medium px-8"
          >
            {isDelivering ? "Delivering..." : "Deliver"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
