import React, { useState } from "react";
import {
  CheckCircle,
  Upload,
  X,
  AlertCircle,
  ImageIcon,
  VideoIcon,
} from "lucide-react";

import { OrderRequirement, OrderRequirementResponse } from "@/types/order";

const uploadtoCloud = async (file: File, name: string, folder: string) => {
  const data = new FormData();
  data.append("file", file);
  data.append("upload_preset", process.env.NEXT_PUBLIC_UPLOAD_NAME as string);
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
  data.append("upload_preset", process.env.UPLOAD_NAME as string);
  data.append("cloud_name", process.env.UPLOAD_CODE as string);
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

interface OrderRequirementsFormProps {
  requirements: OrderRequirement[];
  onSubmit: (responses: OrderRequirementResponse[]) => void;
  loading?: boolean;
}

const OrderRequirementsForm: React.FC<OrderRequirementsFormProps> = ({
  requirements,
  onSubmit,
  loading = false,
}) => {
  const [responses, setResponses] = useState<Record<string, any>>({});
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, any[]>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploads, setUploads] = useState<any[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const updateResponse = (requirementId: string, value: any) => {
    setResponses((prev) => ({
      ...prev,
      [requirementId]: value,
    }));

    // Clear error when user starts typing
    if (errors[requirementId]) {
      setErrors((prev) => ({
        ...prev,
        [requirementId]: "",
      }));
    }
  };

  const handleFileUpload3 = async (
    requirementId: string,
    e: React.ChangeEvent<HTMLInputElement>,
    type: "image" | "video"
  ) => {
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
            type: "vedio",
          })),
        ];

        setUploads((prev) => [...prev, ...newFiles]);

        setUploadedFiles((prev) => ({
          ...prev,
          [requirementId]: [...(prev[requirementId] || []), ...galleryUrls],
        }));
        return true;
      } catch (error) {
        console.error("Upload failed:", error);
        return false;
      } finally {
        setIsUploading(false);
      }
    }
  };

  const removeUpload3 = (index: number) => {
    setUploads((prev) => prev.filter((_, i) => i !== index));
  };

  const validateAndSubmit = () => {
    const newErrors: Record<string, string> = {};

    requirements.forEach((req) => {
      if (!req._id) return;
      if (req.required) {
        const response = responses[req._id];
        const files = uploadedFiles[req._id];

        if (req.selectedType === "FILEUPLOAD") {
          if (!files || files.length === 0) {
            newErrors[req._id] = "This field is required";
          }
        } else if (req.selectedType === "MULTISELECT") {
          if (!response || (Array.isArray(response) && response.length === 0)) {
            newErrors[req._id] = "This field is required";
          }
        } else if (req.selectedType === "FREETEXT") {
          if (
            !response ||
            (typeof response === "string" && response.trim() === "")
          ) {
            newErrors[req._id] = "This field is required";
          }
        }
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Convert to the expected format
    const formattedResponses: OrderRequirementResponse[] = requirements.map(
      (req) => ({
        requirementId: req._id,
        response: responses[req._id] || "",
        files: uploadedFiles[req._id]?.map((file) => file) || [],
      })
    );

    onSubmit(formattedResponses);
  };

  const renderRequirement = (requirement: OrderRequirement) => {
    const hasError = errors[requirement._id];
    return (
      <div key={requirement._id} className="space-y-3">
        <div className="flex items-start space-x-2">
          <div className="flex-shrink-0 mt-1">
            {requirement.selectedType === "FREETEXT" && (
              <div className="w-5 h-5 bg-gray-300 rounded flex items-center justify-center">
                <span className="text-xs text-gray-800">T</span>
              </div>
            )}
            {requirement.selectedType === "MULTISELECT" && (
              <div className="w-5 h-5 bg-blue-300 rounded flex items-center justify-center">
                <span className="text-xs text-blue-700">M</span>
              </div>
            )}
            {requirement.selectedType === "FILEUPLOAD" && (
              <div className="w-5 h-5 bg-green-300 rounded flex items-center justify-center">
                <Upload className="h-3 w-3 text-green-700" />
              </div>
            )}
          </div>

          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <h4 className="font-medium text-white">{requirement.question}</h4>
              {requirement.required && (
                <span className="text-red-500 text-sm">*</span>
              )}
            </div>

            {requirement.requirementDescription && (
              <p className="text-sm text-white mb-3">
                {requirement.requirementDescription}
              </p>
            )}

            {/* Text Input */}
            {requirement.selectedType === "FREETEXT" && (
              <textarea
                value={responses[requirement._id] || ""}
                onChange={(e) =>
                  updateResponse(requirement._id, e.target.value)
                }
                rows={3}
                className={`w-full px-3 py-2 border text-white bg-transparent rounded-lg focus:ring-0 focus:ring-gray-300 focus:border-transparent resize-none ${
                  hasError ? "border-red-300" : "border-gray-200"
                }`}
                placeholder="Enter your answer..."
              />
            )}

            {/* Multiple Choice */}
            {requirement.selectedType === "MULTISELECT" && (
              <div className="space-y-2">
                {requirement.options?.map((option, index) => (
                  <label key={index} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={(responses[requirement._id] || []).includes(
                        option
                      )}
                      onChange={(e) => {
                        const currentResponses =
                          responses[requirement._id] || [];
                        if (e.target.checked) {
                          updateResponse(requirement._id, [
                            ...currentResponses,
                            option,
                          ]);
                        } else {
                          updateResponse(
                            requirement._id,
                            currentResponses.filter((r: string) => r !== option)
                          );
                        }
                      }}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">{option}</span>
                  </label>
                ))}
              </div>
            )}

            {/* File Upload */}
            {requirement.selectedType === "FILEUPLOAD" && (
              <div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                  {/* Image Upload */}
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                    <input
                      type="file"
                      id="gallery_images"
                      accept="image/*"
                      onChange={(e) =>
                        handleFileUpload3(requirement._id, e, "image")
                      }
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
                      onChange={(e) =>
                        handleFileUpload3(requirement._id, e, "video")
                      }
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

                {/* {uploadedFiles[requirement._id] &&
                  uploadedFiles[requirement._id].length > 0 && (
                    <div className="mt-3 space-y-2">
                      {uploadedFiles[requirement._id].map((file, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-2 bg-gray-50 rounded"
                        >
                          <span className="text-sm text-gray-700">
                            {file.name}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeFile(requirement._id, index)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )} */}

                {/* Gallery Upload */}
                <div>
                  {/* Upload Preview */}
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
                          onClick={() => removeUpload3(index)}
                          className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-100 border-2 border-red-950 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-4 h-4 text-white" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {hasError && (
              <div className="flex items-center space-x-1 mt-2">
                <AlertCircle className="h-4 w-4 text-red-500" />
                <span className="text-sm text-red-600">{hasError}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="rounded-lg">
      <div className="mb-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold">
            1
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">
              Fill Out Order Requirements
            </h3>
            <p className="text-sm text-gray-300">
              Please provide the following information to begin your order
            </p>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start space-x-2">
            <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <p className="text-sm text-blue-800 font-medium">Important</p>
              <p className="text-sm text-blue-700">
                All information provided (script, service/product details,
                names, dates, orientations, etc.) must be accurate. Revisions
                due to incorrect or missing info may result in extra charges.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-6">{requirements.map(renderRequirement)}</div>

      <div className="mt-8 pt-6 border-t border-gray-200">
        <button
          onClick={validateAndSubmit}
          disabled={loading}
          className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
        >
          {loading ? (
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
          ) : (
            <CheckCircle className="h-5 w-5 mr-2" />
          )}
          {loading ? "Submitting..." : "Submit Requirements"}
        </button>
      </div>
    </div>
  );
};

export default OrderRequirementsForm;
