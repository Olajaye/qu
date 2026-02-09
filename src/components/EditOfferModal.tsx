"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Upload, Video, X, Save } from "lucide-react";
import { ServiceType, PackageType } from "@/types/index";
import { Gig } from "@/types/gig";

type EditOfferModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  service: Gig;
};

// ---------- Component ----------
export default function EditOfferModal({
  isOpen,
  onClose,
  onSuccess,
  service,
}: EditOfferModalProps) {
  console.log(service);
  // -------- Basic Information --------
  const [title, setTitle] = useState<string>(service.title || "");
  const [category, setCategory] = useState<string>(service.category || "");
  const [description, setDescription] = useState<string>(
    service.description || ""
  );
  const [usageRights, setUsageRights] = useState<string>(
    service.usage_rights?.toString() || "3"
  );

  // -------- Media --------
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailUrl, setThumbnailUrl] = useState<string>(
    service.featuredImage || ""
  );
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string>(
    service.gallery.find((item) => item.type === "video")?.url || ""
  );

  // -------- Pricing Packages --------
  const [basicPackage, setBasicPackage] = useState<PackageType>(() => {
    const found = service.packages.find((item) => item.name === "Basic");
    return found
      ? {
          name: found.name,
          description: found.description ?? "",
          price: found.price ?? 0,
          delivery_days:
            (found as any).delivery_days ?? (found as any).deliveryDays ?? 1,
          revisions: found.revisions ?? 0,
          features: found.features ?? [],
        }
      : {
          name: "Basic",
          description: "",
          price: 0,
          delivery_days: 1,
          revisions: 0,
          features: [],
        };
  });

  const [standardPackage, setStandardPackage] = useState<PackageType>(() => {
    const found = service.packages.find((item) => item.name === "Standard"); //Premium
    return found
      ? {
          name: found.name,
          description: found.description ?? "",
          price: found.price ?? 0,
          delivery_days:
            (found as any).delivery_days ?? (found as any).deliveryDays ?? 1,
          revisions: found.revisions ?? 0,
          features: found.features ?? [],
        }
      : {
          name: "Standard",
          description: "",
          price: 0,
          delivery_days: 1,
          revisions: 0,
          features: [],
        };
  });

  const [premiumPackage, setPremiumPackage] = useState<PackageType>(() => {
    const found = service.packages.find((item) => item.name === "Premium"); //
    return found
      ? {
          name: found.name,
          description: found.description ?? "",
          price: found.price ?? 0,
          delivery_days:
            (found as any).delivery_days ?? (found as any).deliveryDays ?? 1,
          revisions: found.revisions ?? 0,
          features: found.features ?? [],
        }
      : {
          name: "Premium",
          description: "",
          price: 0,
          delivery_days: 1,
          revisions: 0,
          features: [],
        };
  });

  // -------- State for submission --------
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // -------- Options --------
  const categories = [
    "Spokesperson",
    "UGC",
    "Acting",
    "Scriptwriting",
    "Short Form Editing",
    "Long Form Editing",
    "Ad Editing",
    "Cinematic Editing",
  ];

  const usageRightOptions = [
    { value: "3", label: "3 months" },
    { value: "6", label: "6 months" },
    { value: "9", label: "9 months" },
    { value: "12", label: "12 months" },
  ];

  // -------- Handlers --------
  const handleThumbnailUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
      setThumbnailFile(file);
      setThumbnailUrl(URL.createObjectURL(file));
    }
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith("video/")) {
      setVideoFile(file);
      setVideoUrl(URL.createObjectURL(file));
    }
  };

  const updatePackageField = (
    packageSetter: React.Dispatch<React.SetStateAction<PackageType>>,
    currentPackage: PackageType,
    field: keyof PackageType,
    value: string | number
  ) => {
    packageSetter({ ...currentPackage, [field]: value });
  };

  const handleFeatureChange = (
    packageSetter: React.Dispatch<React.SetStateAction<PackageType>>,
    currentPackage: PackageType,
    index: number,
    value: string
  ) => {
    const newFeatures = [...currentPackage.features];
    newFeatures[index] = value;
    packageSetter({ ...currentPackage, features: newFeatures });
  };

  const handleAddFeature = (
    packageSetter: React.Dispatch<React.SetStateAction<PackageType>>,
    currentPackage: PackageType
  ) => {
    packageSetter({
      ...currentPackage,
      features: [...currentPackage.features, "New Feature"],
    });
  };

  const handleRemoveFeature = (
    packageSetter: React.Dispatch<React.SetStateAction<PackageType>>,
    currentPackage: PackageType,
    index: number
  ) => {
    packageSetter({
      ...currentPackage,
      features: currentPackage.features.filter((_, i) => i !== index),
    });
  };

  // -------- Dummy Submit Handler --------
  const handleSubmit = async () => {
    if (!title || !category || !description) {
      alert("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);

    try {
      // Simulate a network request
      await new Promise((res) => setTimeout(res, 1000));

      // Log final payload for debugging
      console.log("Updated Service Data:", {
        title,
        description,
        category,
        cover_video_url: videoUrl,
        thumbnail_url: thumbnailUrl,
        usage_rights_months: parseInt(usageRights),
        basic_package: basicPackage,
        standard_package: standardPackage,
        premium_package: premiumPackage,
      });

      onSuccess(); // trigger parent callback
    } catch (error) {
      console.error("Failed to update offer:", error);
      alert("Failed to update offer. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ---------- JSX ----------
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Edit Offer</DialogTitle>
          <p className="text-gray-400">Update your service details</p>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* ---------- Basic Information ---------- */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Basic Information</h3>

            <div>
              <Label className="text-gray-200">Offer Title *</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-gray-700 border-gray-600 mt-2 rounded-xl"
                maxLength={80}
              />
              <p className="text-xs text-gray-400 mt-1">
                {title.length}/80 characters
              </p>
            </div>

            <div>
              <Label className="text-gray-200">Category *</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="bg-gray-700 border-gray-600 mt-2 rounded-xl">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700 rounded-xl">
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat} className="text-gray-100">
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-gray-200">Description *</Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="bg-gray-700 border-gray-600 mt-2 h-32 rounded-xl"
                maxLength={1200}
              />
              <p className="text-xs text-gray-400 mt-1">
                {description.length}/1200 characters
              </p>
            </div>

            <div>
              <Label className="text-gray-200">Usage Rights</Label>
              <Select value={usageRights} onValueChange={setUsageRights}>
                <SelectTrigger className="bg-gray-700 border-gray-600 mt-2 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700 rounded-xl">
                  {usageRightOptions.map((option) => (
                    <SelectItem
                      key={option.value}
                      value={option.value}
                      className="text-gray-100"
                    >
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* ---------- Media Upload ---------- */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Media</h3>

            {/* Thumbnail Upload */}
            <div>
              <Label className="text-gray-200">Thumbnail</Label>
              <div className="border-2 border-dashed border-gray-600 rounded-xl p-6 text-center mt-2">
                {thumbnailUrl ? (
                  <div className="relative inline-block">
                    <img
                      src={thumbnailUrl}
                      alt="Thumbnail"
                      className="max-h-32 rounded-lg"
                    />
                    <button
                      onClick={() => {
                        setThumbnailFile(null);
                        setThumbnailUrl("");
                      }}
                      className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-1 hover:bg-red-700"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleThumbnailUpload}
                      className="hidden"
                      id="thumbnail-upload"
                    />
                    <label
                      htmlFor="thumbnail-upload"
                      className="cursor-pointer"
                    >
                      <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-400">
                        Click to upload new thumbnail
                      </p>
                    </label>
                  </>
                )}
              </div>
            </div>

            {/* Video Upload */}
            <div>
              <Label className="text-gray-200">Video</Label>
              <div className="border-2 border-dashed border-gray-600 rounded-xl p-6 text-center mt-2">
                {videoUrl ? (
                  <div className="relative inline-block">
                    <video
                      src={videoUrl}
                      controls
                      className="max-h-32 rounded-lg"
                    />
                    <button
                      onClick={() => {
                        setVideoFile(null);
                        setVideoUrl("");
                      }}
                      className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-1 hover:bg-red-700"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <input
                      type="file"
                      accept="video/*"
                      onChange={handleVideoUpload}
                      className="hidden"
                      id="video-upload"
                    />
                    <label htmlFor="video-upload" className="cursor-pointer">
                      <Video className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-400">Click to upload new video</p>
                    </label>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* ---------- Pricing Packages ---------- */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Pricing Packages</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 ">
              {/* Basic Package */}
              {renderPackageEditor(
                "Basic Package",
                basicPackage,
                setBasicPackage,
                updatePackageField,
                handleFeatureChange,
                handleAddFeature,
                handleRemoveFeature
              )}

              {/* Standard Package */}
              {renderPackageEditor(
                "Standard Package",
                standardPackage,
                setStandardPackage,
                updatePackageField,
                handleFeatureChange,
                handleAddFeature,
                handleRemoveFeature
              )}

              {/* Premium Package */}
              {renderPackageEditor(
                "Premium Package",
                premiumPackage,
                setPremiumPackage,
                updatePackageField,
                handleFeatureChange,
                handleAddFeature,
                handleRemoveFeature
              )}
            </div>
          </div>

          {/* ---------- Action Buttons ---------- */}
          <div className="flex justify-between pt-6 border-t border-gray-700">
            <Button
              onClick={onClose}
              variant="outline"
              className="border-purple-600 hover:bg-purple-700 rounded-xl"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="bg-purple-600 hover:bg-purple-700 rounded-xl"
            >
              <Save className="w-4 h-4 mr-2" />
              {isSubmitting ? "Saving Changes..." : "Save Changes"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ---------- Helper Component for Package Editor ----------
function renderPackageEditor(
  title: string,
  pkg: PackageType,
  setPkg: React.Dispatch<React.SetStateAction<PackageType>>,
  updatePackageField: (
    setter: React.Dispatch<React.SetStateAction<PackageType>>,
    current: PackageType,
    field: keyof PackageType,
    value: string | number
  ) => void,
  handleFeatureChange: (
    setter: React.Dispatch<React.SetStateAction<PackageType>>,
    current: PackageType,
    index: number,
    value: string
  ) => void,
  handleAddFeature: (
    setter: React.Dispatch<React.SetStateAction<PackageType>>,
    current: PackageType
  ) => void,
  handleRemoveFeature: (
    setter: React.Dispatch<React.SetStateAction<PackageType>>,
    current: PackageType,
    index: number
  ) => void
) {
  return (
    <div className="bg-gray-700 p-4 rounded-xl">
      <h4 className="font-semibold text-white mb-3">{title}</h4>
      <div className="space-y-3">
        <Input
          placeholder="Description"
          value={pkg.description}
          onChange={(e) =>
            updatePackageField(setPkg, pkg, "description", e.target.value)
          }
          className="bg-gray-800 border-gray-600 text-sm rounded-xl"
        />
        <Input
          type="number"
          placeholder="Price"
          value={pkg.price}
          onChange={(e) =>
            updatePackageField(
              setPkg,
              pkg,
              "price",
              parseInt(e.target.value) || 0
            )
          }
          className="bg-gray-800 border-gray-600 text-sm rounded-xl"
        />
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            placeholder="Days"
            value={pkg.delivery_days}
            onChange={(e) =>
              updatePackageField(
                setPkg,
                pkg,
                "delivery_days",
                parseInt(e.target.value) || 1
              )
            }
            className="bg-gray-800 border-gray-600 text-sm rounded-xl"
          />
          <Input
            type="number"
            placeholder="Revisions"
            value={pkg.revisions}
            onChange={(e) =>
              updatePackageField(
                setPkg,
                pkg,
                "revisions",
                parseInt(e.target.value) || 0
              )
            }
            className="bg-gray-800 border-gray-600 text-sm rounded-xl"
          />
        </div>
        <div className="space-y-2">
          {pkg.features.map((feature, idx) => (
            <div key={idx} className="flex items-center space-x-2">
              <Input
                value={feature}
                onChange={(e) =>
                  handleFeatureChange(setPkg, pkg, idx, e.target.value)
                }
                className="bg-gray-800 border-gray-600 text-sm rounded-xl"
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleRemoveFeature(setPkg, pkg, idx)}
                className="text-red-400"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          ))}
          <Button
            onClick={() => handleAddFeature(setPkg, pkg)}
            variant="outline"
            size="sm"
            className="w-full text-xs rounded-xl"
          >
            Add Feature
          </Button>
        </div>
      </div>
    </div>
  );
}
