"use client";

import React, { useEffect, useState, useRef } from "react";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Upload,
  Video,
  Image,
  X,
  Plus,
  Info,
  Lightbulb,
  VideoIcon,
  ImageIcon,
  GripVertical,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { OrderRequirement } from "@/types/order";
import { useLazyGetCategoryQuery } from "@/api/common";
import { toast } from "react-toastify";
import { useAppSelector } from "@/store/hooks";
import { useRouter } from "next/navigation";
import { useCreateGigMutation, useUpdateGigMutation } from "@/api/gig";
import { useLazyGetProfileQuery } from "@/api/user";
import { User } from "@/store/userSlice";

interface Package {
  name: string;
  description: string;
  price: number;
  delivery_days: number;
  revisions: number;
  features: string[];
}

interface Requirement {
  id: string;
  question: string;
  type: string;
}

interface CreateOfferModalProps {
  isOpen: boolean;
  onClose: () => void;
  refetch: () => void;
  onSuccess: () => void;
}

// Utility functions for Cloudinary upload
const uploadtoCloud = async (file: File, name: string, folder: string) => {
  const data = new FormData();
  data.append("file", file);
  data.append("upload_preset", process.env.NEXT_PUBLIC_UPLOAD_NAME as string);
  data.append("cloud_name", process.env.UPLOAD_CODE as string);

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

// Tooltip component for displaying helpful information
const InfoTip = ({ content }: { content: string }) => (
  <TooltipProvider delayDuration={200}>
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          className="ml-2 text-gray-500 hover:text-indigo-400 transition-colors"
        >
          <Lightbulb className="w-4 h-4" />
        </button>
      </TooltipTrigger>
      <TooltipContent
        className="bg-indigo-900/80 border border-indigo-700 text-indigo-100 max-w-xs shadow-lg backdrop-blur-sm"
        side="right"
        sideOffset={10}
      >
        <div className="p-2">{content}</div>
      </TooltipContent>
    </Tooltip>
  </TooltipProvider>
);

// Main component for creating a new service offer
export default function CreateOfferModal({
  isOpen,
  onClose,
  onSuccess,
  refetch,
}: CreateOfferModalProps) {
  // State for form submission and navigation
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [step, setStep] = useState<number>(1);
  const [userProfile, setUserProfile] = useState<User>();
  const user = useAppSelector((state) => state.user);
  const router = useRouter();

  const [createGig, { isLoading }] = useCreateGigMutation();
  const [getCategory] = useLazyGetCategoryQuery();
  const [updateGig] = useUpdateGigMutation();
  const [getProfile] = useLazyGetProfileQuery();

  const [error, setError] = useState("");
  const [uploads, setUploads] = useState<any[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  const [gigImageUrl, setGigImageUrl] = useState("");

  useEffect(() => {
    getProfile({})
      .unwrap()
      .then((res) => {
        setUserProfile(res);
      });
  }, []);

  const [categories, setCategory] = useState([
    { name: "All" },
    { name: "Spokesperson" },
    { name: "UGC" },
    { name: "Acting" },
    { name: "Scriptwriting" },
    { name: "Short Form Editing" },
    { name: "Long Form Editing" },
    { name: "Ad Editing" },
    { name: "Cinematic Editing" },
  ]);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "UGC",
    price: "0",
    delivery_time: "3",
    revisions: "2",
    usage_rights: "Commercial use included",
    tips_enabled: true,
    featured_image: "",
    gallery_images: [] as string[],
    order_requirements: [] as OrderRequirement[],
    packages: [
      {
        name: "Basic",
        description: "",
        price: 0,
        delivery_time: 0,
        revisions: 0,
        features: ["", ""],
      },
    ],
  });

  // Available categories for the service
  // useEffect(() => {
  //   getCategory({})
  //     .unwrap()
  //     .then((res) => {
  //       setCategory(res.category);
  //     });
  // }, []);

  // Add this new function to handle package changes
  const handlePackageChange = (
    packageName: "Basic" | "Standard" | "Premium",
    isAdding: boolean
  ) => {
    setFormData((prev) => {
      const currentPackages = [...prev.packages];
      const packageIndex = currentPackages.findIndex(
        (pkg) => pkg.name === packageName
      );

      // If adding a package
      if (isAdding) {
        // Check if it already exists
        if (packageIndex !== -1) return prev;

        // Check prerequisites
        if (
          packageName === "Standard" &&
          !currentPackages.some((p) => p.name === "Basic")
        ) {
          toast.error("You must add Basic package before adding Standard");
          return prev;
        }
        if (
          packageName === "Premium" &&
          !currentPackages.some((p) => p.name === "Standard")
        ) {
          toast.error("You must add Standard package before adding Premium");
          return prev;
        }

        // Default package configurations
        const newPackage = {
          name: packageName,
          description: "",
          price:
            packageName === "Basic"
              ? 50
              : packageName === "Standard"
              ? 100
              : 200,
          delivery_time:
            packageName === "Basic" ? 3 : packageName === "Standard" ? 5 : 7,
          revisions:
            packageName === "Basic" ? 1 : packageName === "Standard" ? 2 : 3,
          features: [] as string[],
        };

        return {
          ...prev,
          packages: [...currentPackages, newPackage],
        };
      }
      // If removing a package
      else {
        // Check if it exists
        if (packageIndex === -1) return prev;

        // Check if removing would break dependencies
        if (
          packageName === "Basic" &&
          currentPackages.some((p) => p.name === "Standard")
        ) {
          toast.error("You must remove Standard package before removing Basic");
          return prev;
        }
        if (
          packageName === "Standard" &&
          currentPackages.some((p) => p.name === "Premium")
        ) {
          toast.error(
            "You must remove Premium package before removing Standard"
          );
          return prev;
        }

        // Remove the package
        return {
          ...prev,
          packages: currentPackages.filter((pkg) => pkg.name !== packageName),
        };
      }
    });
  };

  // Add this new function to update package details
  const updatePackage = (packageName: string, field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      packages: prev.packages.map((pkg) =>
        pkg.name === packageName ? { ...pkg, [field]: value } : pkg
      ),
    }));
  };

  // Add this new function to update package features
  const updatePackageFeature = (
    packageName: string,
    index: number,
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      packages: prev.packages.map((pkg) => {
        if (pkg.name === packageName) {
          const newFeatures = [...pkg.features];
          newFeatures[index] = value;
          return { ...pkg, features: newFeatures };
        }
        return pkg;
      }),
    }));
  };

  // Add this new function to add a feature to a package
  const addPackageFeature = (packageName: string) => {
    setFormData((prev) => ({
      ...prev,
      packages: prev.packages.map((pkg) =>
        pkg.name === packageName
          ? { ...pkg, features: [...pkg.features, ""] }
          : pkg
      ),
    }));
  };

  // Add this new function to remove a feature from a package
  const removePackageFeature = (packageName: string, index: number) => {
    setFormData((prev) => ({
      ...prev,
      packages: prev.packages.map((pkg) => {
        if (pkg.name === packageName) {
          return {
            ...pkg,
            features: pkg.features.filter((_, i) => i !== index),
          };
        }
        return pkg;
      }),
    }));
  };

  const areRequirementsValid = () => {
    // Require at least one requirement
    if (formData.order_requirements.length === 0) {
      return false;
    }

    // Check each requirement
    return formData.order_requirements.every((requirement) => {
      // Question is required and must not be empty
      if (!requirement.question.trim()) {
        return false;
      }

      // For MULTISELECT type, ensure there are options and they're not empty
      if (requirement.selectedType === "MULTISELECT") {
        if (!requirement.options || requirement.options.length === 0) {
          return false;
        }

        // Check that all options have non-empty text
        if (requirement.options.some((option) => !option.trim())) {
          return false;
        }
      }

      return true;
    });
  };

  const updateRequirement = (
    index: number,
    updates: Partial<OrderRequirement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      order_requirements: prev.order_requirements.map((req, i) =>
        i === index ? { ...req, ...updates } : req
      ),
    }));
  };

  const addOption = (reqIndex: number) => {
    const requirement = formData.order_requirements[reqIndex];
    const newOptions = [...(requirement.options || []), ""];
    updateRequirement(reqIndex, { options: newOptions });
  };

  const updateOption = (
    reqIndex: number,
    optionIndex: number,
    value: string
  ) => {
    const requirement = formData.order_requirements[reqIndex];
    const newOptions = [...(requirement.options || [])];
    newOptions[optionIndex] = value;
    updateRequirement(reqIndex, { options: newOptions });
  };

  const removeOption = (reqIndex: number, optionIndex: number) => {
    const requirement = formData.order_requirements[reqIndex];
    const newOptions = (requirement.options || []).filter(
      (_, i) => i !== optionIndex
    );
    updateRequirement(reqIndex, { options: newOptions });
  };

  // requirement
  const addRequirement = () => {
    const newRequirement: OrderRequirement = {
      _id: `req_${Date.now()}`,
      selectedType: "FREETEXT" as "FREETEXT",
      requirementDescription: "",
      required: true,
      question: "Why",
      orderIndex: formData.order_requirements.length,
      options: [],
    };
    setFormData((prev) => ({
      ...prev,
      order_requirements: [...prev.order_requirements, newRequirement],
    }));
  };

  const removeRequirement = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      order_requirements: prev.order_requirements.filter((_, i) => i !== index),
    }));
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    let file;
    if (e.target.files) {
      setGigImageUrl(URL.createObjectURL(e.target.files[0]));
      file = e.target.files[0];
    }
    if (!file) return;
    const data = new FormData();
    data.append("file", file);
    data.append("upload_preset", process.env.NEXT_PUBLIC_UPLOAD_NAME as string);
    data.append("cloud_name", process.env.NEXT_PUBLIC_UPLOAD_CODE as string);
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${
        process.env.NEXT_PUBLIC_UPLOAD_CODE as string
      }/image/upload`,
      {
        method: "POST",
        body: data,
      }
    );
    const uploadUrl = await res.json();
    setFormData((prv) => ({ ...prv, featured_image: uploadUrl.url }));
    setGigImageUrl(uploadUrl.url);

    const xhr = new XMLHttpRequest();
    xhr.open(
      "POST",
      `https://api.cloudinary.com/v1_1/${
        process.env.NEXT_PUBLIC_UPLOAD_CODE as string
      }/image/upload`
    );

    // 🚀 Start at 0 when we begin uploading
    setUploadProgress(0);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const percent = Math.round((event.loaded / event.total) * 100);
        setUploadProgress(percent);
      }
    };

    xhr.onload = () => {
      if (xhr.status === 200) {
        const response = JSON.parse(xhr.responseText);
        setFormData((prev) => ({
          ...prev,
          featured_image: response.url,
        }));
        setGigImageUrl(response.url);

        // make sure it reaches 100%
        setUploadProgress(100);

        // give the bar a short moment before hiding
        setTimeout(() => setUploadProgress(null), 800);
      } else {
        console.error("Upload failed:", xhr.responseText);
        setUploadProgress(null);
      }
    };

    xhr.onerror = () => {
      console.error("Upload error:", xhr.statusText);
      setUploadProgress(null);
    };

    xhr.send(data);
  };

  // Add these new functions
  const handleFileUpload = async (
    files: FileList | File[],
    type: "image" | "video"
  ) => {
    if (files && files.length > 0) {
      const newFiles = Array.from(files).map((file) => ({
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
                formData.title.replaceAll(" ", "_"),
                "gig_video"
              )
            );
          } else {
            promises.push(
              uploadtoCloud(
                upload.file as File,
                formData.title.replaceAll(" ", "_"),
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

        const galleryUrls = [
          ...uploadedImages.map((img) => img.secure_url),
          ...uploadedVideos.map((vid) => vid.secure_url),
        ];

        setFormData((prev) => ({
          ...prev,
          gallery_images:
            prev.gallery_images.length > 0
              ? [...prev.gallery_images, ...galleryUrls]
              : galleryUrls,
        }));

        setUploads((prev) => [...prev, ...newFiles]);
        return true;
      } catch (error) {
        console.error("Upload failed:", error);
        setError("Failed to upload media. Please try again.");
        return false;
      } finally {
        setIsUploading(false);
      }
    }
  };

  const removeUpload = (index: number) => {
    setUploads((prev) => prev.filter((_, i) => i !== index));
  };

  // Options for usage rights duration
  const usageRightOptions = [
    { value: "3 month", label: "3 months" },
    { value: "6 months", label: "6 months" },
    { value: "9 months", label: "9 months" },
    { value: "12 months", label: "12 months" },
  ];

  // Navigate to next step
  const nextStep = () => setStep(step + 1);

  // Navigate to previous step
  const prevStep = () => setStep(step - 1);

  const arePackagesValid = () => {
    // If no packages are selected, disable next button
    if (formData.packages.length === 0) {
      return false;
    }

    // Check each selected package
    return formData.packages.every((pkg) => {
      return (
        pkg.description.trim() !== "" &&
        pkg.price >= 5 &&
        pkg.features.length > 0 &&
        pkg.features.every((feature) => feature.trim() !== "") &&
        pkg.delivery_time >= 1 &&
        pkg.revisions >= 0
      );
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Check if user is inactive
    if (user.status === "inactive") {
      toast.error(
        "Your account is inactive. Please contact support to reactivate your account."
      );
      return;
    }

    if (!userProfile?.profilePicture && !userProfile?.userName) {
      toast.error("Update Your Profile to Create an Offer");
      return;
    }

    if (!userProfile?.paypalEmail) {
      toast.error("Update Your Paypal Email");
      return;
    }

    const payload = {
      title: formData.title,
      category: formData.category,
      description: formData.description,
      deliveryTime: parseInt(formData.delivery_time),
      revisions: parseInt(formData.revisions),
      price: 0,
      usageRight: formData.usage_rights,
      requirements:
        formData.order_requirements.length > 0
          ? formData.order_requirements
          : "",
      featuredImage: formData.featured_image || "",
      gallery: formData.gallery_images.map((url) => ({
        type: url.includes("video") ? "video" : "image",
        url,
      })),
      packages: formData.packages,
    };

    createGig(payload)
      .unwrap()
      .then((res) => {
        toast.success("Gig created successfully!");
        refetch();
        onClose();
      })
      .catch((error) => {
        if (error.data.notSubscribed === false) {
          router.push("/subscriptionPlans");
          toast.error(error?.data?.message || "Failed to create order");
        } else {
          toast.error(
            error?.data?.message ?? "Failed to create gig. Please try again."
          );
        }
      });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Create New Offer</DialogTitle>
          <p className="text-gray-400">Set up your video creation service</p>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Step Indicator */}
          <div className="flex items-center space-x-4 mb-6">
            {[1, 2, 3, 4].map((stepNum) => (
              <div key={stepNum} className="flex items-center space-x-2">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                    step >= stepNum
                      ? "bg-purple-600 text-white"
                      : "bg-gray-700 text-gray-400"
                  }`}
                >
                  {stepNum}
                </div>
                {stepNum < 4 && (
                  <div
                    className={`w-12 h-1 ${
                      step > stepNum ? "bg-purple-600" : "bg-gray-700"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Step 1: Basic Information */}
          {step === 1 && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Basic Information</h3>

              <div>
                <Label className="text-gray-200">Offer Title *</Label>
                <Input
                  value={formData.title}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="Get a professional spokesperson video for your brand"
                  className="bg-gray-700 border-gray-600 rounded-xl mt-2"
                  maxLength={80}
                />

                <p className="text-xs text-gray-400 mt-1">
                  {formData.title.length}/80 characters
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Tip: Start with "Get a..." instead of "I will..." for better
                  conversions
                </p>
              </div>

              <div>
                <Label className="text-gray-200">Category *</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) =>
                    setFormData((prev) => ({
                      ...prev,
                      category: value,
                    }))
                  }
                >
                  <SelectTrigger className="bg-gray-700 rounded-xl border-gray-600 mt-2">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 text-gray-300 border-gray-700">
                    {categories &&
                      categories.map((cat) => (
                        <SelectItem
                          key={cat.name}
                          value={cat.name}
                          className="text-gray-100"
                        >
                          {cat.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-gray-200">Description *</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Describe your service in detail. What will you deliver? What's your experience? What makes you unique?"
                  className="bg-gray-700 rounded-xl border-gray-600 mt-2 h-32"
                  maxLength={1200}
                />

                <p className="text-xs text-gray-400 mt-1">
                  {formData.description.length}/1200 characters
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* <div>
                  <Label className="text-gray-200">Price (USD) *</Label>
                  <Input
                    type="number"
                    value={formData.price}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        price: e.target.value,
                      }))
                    }
                    placeholder="50"
                    className="bg-gray-700 rounded-xl border-gray-600 mt-2"
                    min="5"
                    max="10000"
                  />
                </div> */}

                {/* <div>
                  <Label className="text-gray-200">Delivery Time *</Label>
                  <Select
                    value={formData.delivery_time}
                    onValueChange={(value) =>
                      setFormData((prev) => ({
                        ...prev,
                        delivery_time: value,
                      }))
                    }
                  >
                    <SelectTrigger className="bg-gray-700 rounded-xl border-gray-600 mt-2">
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 text-gray-300 border-gray-700">
                      {[
                        { _id: "1", name: "1 day" },
                        { _id: "2", name: "2 day" },
                        { _id: "3", name: "3 day" },
                        { _id: "5", name: "5 day" },
                        { _id: "7", name: "1 week" },
                        { _id: "14", name: "2 week" },
                        { _id: "21", name: "3 week" },
                        { _id: "30", name: "1 month" },
                      ].map((cat) => (
                        <SelectItem
                          key={cat._id}
                          value={cat.name}
                          className="text-gray-100"
                        >
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-gray-200">Revisions Included *</Label>
                  <Select
                    value={formData.revisions}
                    onValueChange={(value) =>
                      setFormData((prev) => ({
                        ...prev,
                        revisions: value,
                      }))
                    }
                  >
                    <SelectTrigger className="bg-gray-700 rounded-xl  border-gray-600 mt-2">
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 text-gray-300 border-gray-700">
                      {[
                        { _id: "0", name: "No revisions" },
                        { _id: "1", name: "1 revision" },
                        { _id: "2", name: "2 revisions" },
                        { _id: "3", name: "3 revisions" },
                        { _id: "4", name: "4 revisions" },
                        { _id: "5", name: "5 revisions" },
                      ].map((cat) => (
                        <SelectItem
                          key={cat._id}
                          value={cat.name}
                          className="text-gray-100"
                        >
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div> */}
              </div>

              <div>
                <Label className="text-gray-200">Usage Rights</Label>
                <Select
                  value={formData.usage_rights}
                  onValueChange={(value) =>
                    setFormData((prev) => ({
                      ...prev,
                      usage_rights: value,
                    }))
                  }
                >
                  <SelectTrigger className="bg-gray-700 rounded-xl border-gray-600 mt-2">
                    <SelectValue placeholder="Select usage duration" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 text-gray-300 border-gray-700">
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
                <p className="text-xs text-gray-400 mt-1">
                  Note: Perpetual rights are not allowed on the platform
                </p>
              </div>

              <div>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.tips_enabled}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        tips_enabled: e.target.checked,
                      }))
                    }
                    className="rounded border-gray-300"
                  />
                  <span className="ml-2 text-sm text-gray-300">
                    Allow tips (you keep 100% of tips)
                  </span>
                </label>
              </div>
            </div>
          )}

          {/* Step 2: Media Upload */}
          {step === 2 && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Media Upload</h3>

              <div className="bg-purple-900/20 border border-purple-700/50 p-4 rounded-xl">
                <div className="flex items-start space-x-3">
                  <Info className="w-5 h-5 text-purple-600  flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-purple-200 text-sm font-medium">
                      Upload Guidelines
                    </p>
                    <p className="text-purple-200/80 text-sm mt-1">
                      To comply with platform terms of service, make sure to
                      upload only content you either own or have the permission
                      or license to use.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <Label className="text-gray-200">Video (one only)</Label>
                <p className="text-gray-400 text-sm mb-3">
                  Capture buyers' attention with a thumbnail that showcases your
                  service.
                </p>

                <div
                  className="border-2 h-[200px] border-dashed border-gray-300 rounded-xl p-4 text-center flex justify-center items-center relative"
                  onDrop={(e) => {
                    e.preventDefault();
                    handleFileUpload(e.dataTransfer.files, "video");
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.currentTarget.classList.add(
                      "border-blue-400",
                      "bg-blue-50"
                    );
                  }}
                  onDragLeave={(e) => {
                    e.currentTarget.classList.remove(
                      "border-blue-400",
                      "bg-blue-50"
                    );
                  }}
                >
                  <input
                    type="file"
                    id="gallery_videos"
                    accept="video/*"
                    onChange={(e) => handleFileUpload(e.target.files!, "video")}
                    className="hidden"
                    multiple
                  />
                  <label
                    htmlFor="gallery_videos"
                    className="cursor-pointer block"
                  >
                    <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-2">
                      <VideoIcon className="w-6 h-6 text-gray-400" />
                    </div>
                    <p className="text-xs text-gray-700">Add or Drop Videos</p>
                    <p className="text-sm font-medium text-gray-300 mb-1">
                      Click or drag a video file here
                    </p>
                    <p className="text-xs text-gray-500">
                      MP4 format only. Max size: 500MB
                    </p>
                    <p className="text-xs text-gray-500">
                      Recommended resolution: 1280x720px (16:9)
                    </p>
                  </label>
                </div>

                <div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4">
                    {uploads.map((upload, index) => (
                      <div key={index} className="relative group">
                        {upload.type === "image" ? null : isUploading ? (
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

                {/* <div
                  className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
                    isDragging
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-600 hover:border-gray-500"
                  }`}
                  onDragOver={(e) => {
                    e.preventDefault();

                    try {
                      e.dataTransfer!.dropEffect = "copy";
                    } catch (_) {}
                    setIsDragging(true);
                  }}
                  onDragEnter={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e: React.DragEvent<HTMLDivElement>) => {
                    e.preventDefault();
                    setIsDragging(false);

                    const files = e.dataTransfer.files;
                    console.log("onDrop files:", files?.length);
                    if (!files || files.length === 0) return;

                    // Try to programmatically put the dropped file into the hidden input so your
                    // existing handleImageChange (which expects a ChangeEvent<HTMLInputElement>)
                    // runs exactly the same as if the user clicked + selected.
                    try {
                      const dt = new DataTransfer();
                      // append all dropped files (we only care about the first one in your handler)
                      for (let i = 0; i < files.length; i++)
                        dt.items.add(files[i]);

                      if (inputRef.current) {
                        // assign files and dispatch a real 'change' event
                        // some browsers allow this direct assignment
                        (inputRef.current as any).files = dt.files;
                        const evt = new Event("change", { bubbles: true });
                        inputRef.current.dispatchEvent(evt);
                        // clear the drag data
                        try {
                          e.dataTransfer.clearData();
                        } catch (_) {}
                        return;
                      }
                    } catch (err) {
                      console.warn(
                        "Could not set input.files directly, falling back to fake event",
                        err
                      );
                    }

                    // Fallback: fake the shape of the change event (works with your original handler)
                    const fakeEvent = {
                      target: { files },
                    } as unknown as React.ChangeEvent<HTMLInputElement>;
                    handleImageChange(fakeEvent);
                    try {
                      e.dataTransfer.clearData();
                    } catch (_) {}
                  }}
                >
                  <div className="rounded-lg p-2 text-center transition-colors">
                    <input
                      ref={inputRef}
                      type="file"
                      id="thumbnail_upload"
                      accept="image/jpeg,image/png,image/jpg"
                      onChange={handleImageChange} // unchanged
                      className="hidden"
                    />
                    <label
                      htmlFor="thumbnail_upload"
                      className="cursor-pointer"
                    >
                      <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                        <Upload className="w-8 h-8 text-gray-400 rounded-xl" />
                      </div>
                      <p className="text-sm font-medium text-gray-300 mb-1">
                        Click or drag an image here
                      </p>
                      <p className="text-xs text-gray-500">
                        JPG, PNG formats. Max 5MB
                      </p>
                      <p className="text-xs text-gray-500">
                        Recommended: 1280x720px (16:9)
                      </p>
                    </label>
                  </div>
                </div> */}
                {/* {uploadProgress !== null && (
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-4">
                    <div
                      className="bg-blue-500 h-2 rounded-full transition-all"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                )}

                {formData.featured_image && (
                  <div className="mt-4">
                    <p className="text-sm font-medium text-gray-700 mb-2">
                      Preview:
                    </p>
                    <div className="w-32 h-18 bg-gray-100 rounded-lg overflow-hidden">
                      <img
                        src={formData.featured_image}
                        alt="Thumbnail preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                )} */}

                <div className="bg-purple-900/20 border border-purple-700/50 p-4 rounded-xl mt-4">
                  <p className="text-purple-200 font-medium text-sm mb-2">
                    Thumbnail Tips:
                  </p>
                  <ul className="text-purple-200/80 text-sm space-y-1">
                    <li>• Use high-contrast text that's easy to read</li>
                    <li>• Show your face or the main subject clearly</li>
                    <li>• Keep text large and minimal</li>
                    <li>• Use bright, eye-catching colors</li>
                    <li>• Make it look professional and clickable</li>
                  </ul>
                </div>
              </div>

              <div>
                <Label className="text-gray-200">Thumbnail (one only)</Label>
                <p className="text-gray-400 text-sm mb-3">
                  Capture buyers' attention with a video that showcases your
                  service.
                </p>

                <div className="border-2 h-[200px] border-dashed border-gray-300 rounded-xl p-4 text-center flex justify-center items-center relative">
                  <div
                    className={`text-center transition-colors ${
                      isDragging
                        ? "border-purple-500 bg-purple-50"
                        : "border-gray-600 hover:border-gray-500"
                    }`}
                    onDragOver={(e) => {
                      e.preventDefault();

                      try {
                        e.dataTransfer!.dropEffect = "copy";
                      } catch (_) {}
                      setIsDragging(true);
                    }}
                    onDragEnter={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e: React.DragEvent<HTMLDivElement>) => {
                      e.preventDefault();
                      setIsDragging(false);

                      const files = e.dataTransfer.files;
                      console.log("onDrop files:", files?.length);
                      if (!files || files.length === 0) return;

                      // Try to programmatically put the dropped file into the hidden input so your
                      // existing handleImageChange (which expects a ChangeEvent<HTMLInputElement>)
                      // runs exactly the same as if the user clicked + selected.
                      try {
                        const dt = new DataTransfer();
                        // append all dropped files (we only care about the first one in your handler)
                        for (let i = 0; i < files.length; i++)
                          dt.items.add(files[i]);

                        if (inputRef.current) {
                          // assign files and dispatch a real 'change' event
                          // some browsers allow this direct assignment
                          (inputRef.current as any).files = dt.files;
                          const evt = new Event("change", { bubbles: true });
                          inputRef.current.dispatchEvent(evt);
                          // clear the drag data
                          try {
                            e.dataTransfer.clearData();
                          } catch (_) {}
                          return;
                        }
                      } catch (err) {
                        console.warn(
                          "Could not set input.files directly, falling back to fake event",
                          err
                        );
                      }

                      // Fallback: fake the shape of the change event (works with your original handler)
                      const fakeEvent = {
                        target: { files },
                      } as unknown as React.ChangeEvent<HTMLInputElement>;
                      handleImageChange(fakeEvent);
                      try {
                        e.dataTransfer.clearData();
                      } catch (_) {}
                    }}
                  >
                    <div className="rounded-lg p-2 text-center transition-colors">
                      <input
                        ref={inputRef}
                        type="file"
                        id="thumbnail_upload"
                        accept="image/jpeg,image/png,image/jpg"
                        onChange={handleImageChange} // unchanged
                        className="hidden"
                      />
                      <label
                        htmlFor="thumbnail_upload"
                        className="cursor-pointer"
                      >
                        <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                          <Upload className="w-8 h-8 text-gray-400 rounded-xl" />
                        </div>
                        <p className="text-sm font-medium text-gray-300 mb-1">
                          Click or drag an image here
                        </p>
                        <p className="text-xs text-gray-500">
                          JPG, PNG formats. Max 5MB
                        </p>
                        <p className="text-xs text-gray-500">
                          Recommended: 1280x720px (16:9)
                        </p>
                      </label>
                    </div>
                  </div>
                  {/* Image Upload */}
                  {/* <div
                    className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center relative"
                    onDrop={(e) => {
                      e.preventDefault();
                      handleFileUpload(e.dataTransfer.files, "image");
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.currentTarget.classList.add(
                        "border-blue-400",
                        "bg-blue-50"
                      );
                    }}
                    onDragLeave={(e) => {
                      e.currentTarget.classList.remove(
                        "border-blue-400",
                        "bg-blue-50"
                      );
                    }}
                  >
                    <input
                      type="file"
                      id="gallery_images"
                      accept="image/*"
                      onChange={(e) =>
                        handleFileUpload(e.target.files!, "image")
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
                      <p className="text-xs text-gray-700">
                        Add or Drop Images
                      </p>
                    </label>
                  </div> */}

                  {/* Video Upload */}
                  {/* <div
                    className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center relative"
                    onDrop={(e) => {
                      e.preventDefault();
                      handleFileUpload(e.dataTransfer.files, "video");
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.currentTarget.classList.add(
                        "border-blue-400",
                        "bg-blue-50"
                      );
                    }}
                    onDragLeave={(e) => {
                      e.currentTarget.classList.remove(
                        "border-blue-400",
                        "bg-blue-50"
                      );
                    }}
                  >
                    <input
                      type="file"
                      id="gallery_videos"
                      accept="video/*"
                      onChange={(e) =>
                        handleFileUpload(e.target.files!, "video")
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
                      <p className="text-xs text-gray-700">
                        Add or Drop Videos
                      </p>
                    </label>
                  </div> */}
                </div>

                {/* Gallery Upload */}
                {/* Upload Preview */}
                {/* <div>
                  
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
                </div> */}

                {uploadProgress !== null && (
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-4">
                    <div
                      className="bg-purple-500 h-2 rounded-full transition-all"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                )}

                {formData.featured_image && (
                  <div className="mt-4">
                    <p className="text-sm font-medium text-gray-700 mb-2">
                      Preview:
                    </p>
                    <div className="w-32 h-18 bg-gray-100 rounded-lg overflow-hidden">
                      <img
                        src={formData.featured_image}
                        alt="Thumbnail preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 3: Pricing Packages */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <h3 className="text-lg font-semibold">Pricing & Packages</h3>

                <div className="flex flex-wrap gap-2 sm:gap-4">
                  <button
                    type="button"
                    onClick={() =>
                      handlePackageChange(
                        "Basic",
                        !formData.packages.some((p) => p.name === "Basic")
                      )
                    }
                    className={`px-3 py-1 text-sm rounded-xl transition-colors w-full sm:w-auto ${
                      formData.packages.some((p) => p.name === "Basic")
                        ? "bg-purple-600 text-white border-purple-600"
                        : "bg-white text-gray-700 border-gray-300"
                    }`}
                  >
                    Basic Package
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handlePackageChange(
                        "Standard",
                        !formData.packages.some((p) => p.name === "Standard")
                      )
                    }
                    className={`px-3 py-1 text-sm rounded-xl transition-colors w-full sm:w-auto ${
                      formData.packages.some((p) => p.name === "Standard")
                        ? "bg-purple-600 text-white border-purple-600"
                        : "bg-white text-gray-700 border-gray-300"
                    }`}
                    disabled={
                      !formData.packages.some((p) => p.name === "Basic")
                    }
                  >
                    Standard Package
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handlePackageChange(
                        "Premium",
                        !formData.packages.some((p) => p.name === "Premium")
                      )
                    }
                    className={`px-3 py-1 text-sm rounded-xl transition-colors w-full sm:w-auto ${
                      formData.packages.some((p) => p.name === "Premium")
                        ? "bg-purple-600 text-white border-purple-600"
                        : "bg-white text-gray-700 border-gray-300"
                    }`}
                    disabled={
                      !formData.packages.some((p) => p.name === "Standard")
                    }
                  >
                    Premium Package
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {formData.packages.map((pkg, index) => (
                  <>
                    <Card
                      key={pkg.name}
                      className="bg-gray-700 border-gray-600 flex flex-col"
                    >
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm uppercase font-bold text-gray-300">
                          {pkg.name} Package
                        </CardTitle>
                      </CardHeader>

                      <CardContent className="space-y-4 flex-grow flex flex-col">
                        <div>
                          <Label className="text-xs text-gray-400 flex items-center">
                            Description
                            <InfoTip content="Summarize what this package offers buyers, and why you included these items." />
                          </Label>
                          <Textarea
                            value={pkg.description}
                            onChange={(e) =>
                              updatePackage(
                                pkg.name,
                                "description",
                                e.target.value
                              )
                            }
                            className="bg-gray-800 border-gray-600 rounded-xl text-sm text-white mt-1 h-20"
                            maxLength={150}
                            placeholder={`e.g., ${pkg.description}`}
                          />
                        </div>

                        <div>
                          <Label className="text-xs text-gray-400 flex items-center">
                            Price (USD)
                            <InfoTip content="Set the price for this package. The minimum price is $5." />
                          </Label>
                          <Input
                            type="number"
                            value={pkg.price}
                            onChange={(e) =>
                              updatePackage(
                                pkg.name,
                                "price",
                                Number(e.target.value)
                              )
                            }
                            className="bg-gray-800 border-gray-600 text-lg  rounded-xl font-bold text-white mt-1"
                            min="5"
                          />
                        </div>

                        <div className="flex-grow">
                          <Label className="text-xs text-gray-400 flex items-center">
                            Features
                            <InfoTip content="List the key features buyers will get with this package. Be specific!" />
                          </Label>
                          <div className="space-y-2 mt-2">
                            {pkg.features.map((feature, featureIndex) => (
                              <div
                                key={featureIndex}
                                className="flex items-center space-x-2"
                              >
                                <Input
                                  type="text"
                                  value={feature}
                                  onChange={(e) =>
                                    updatePackageFeature(
                                      pkg.name,
                                      featureIndex,
                                      e.target.value
                                    )
                                  }
                                  className="bg-gray-800 border-gray-600 rounded-xl text-sm text-white h-8"
                                />
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() =>
                                    removePackageFeature(pkg.name, featureIndex)
                                  }
                                  className="text-red-400 hover:bg-red-900/50 hover:text-red-300 h-8 w-8"
                                >
                                  <X className="w-4 h-4" />
                                </Button>
                              </div>
                            ))}
                            <Button
                              type="button"
                              onClick={() => addPackageFeature(pkg.name)}
                              variant="outline"
                              className="w-full border-dashed border-gray-500 rounded-xl text-gray-300 hover:bg-gray-700/50 text-xs h-8"
                            >
                              <Plus className="w-3 h-3 mr-2" /> Add Feature
                            </Button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 pt-4 border-t border-gray-600 mt-auto">
                          <div>
                            <Label className="text-xs text-gray-400">
                              Delivery
                            </Label>
                            <Input
                              type="number"
                              value={pkg.delivery_time}
                              onChange={(e) =>
                                updatePackage(
                                  pkg.name,
                                  "delivery_time",
                                  Number(e.target.value)
                                )
                              }
                              className="bg-gray-800 border-gray-600 rounded-xl text-sm text-white mt-1"
                              min="1"
                              max="30"
                            />
                          </div>
                          <div>
                            <Label className="text-xs text-gray-400">
                              Revisions
                            </Label>
                            <Input
                              type="number"
                              value={pkg.revisions}
                              onChange={(e) =>
                                updatePackage(
                                  pkg.name,
                                  "revisions",
                                  Number(e.target.value)
                                )
                              }
                              className="bg-gray-800 border-gray-600 rounded-xl text-sm text-white mt-1"
                              min="0"
                              max="10"
                            />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </>
                ))}
              </div>
            </div>
          )}

          {/* Step 4: Order Requirements */}
          {step === 4 && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Order Requirements</h3>
              <p className="text-gray-400">
                Set up questions that buyers must answer after placing an order.
                This helps you gather all the information needed to start
                working.
              </p>

              {/* Add validation message */}
              {formData.order_requirements.length === 0 && (
                <div className="bg-red-900/20 border border-red-700/50 p-4 rounded-xl">
                  <p className="text-red-200 font-medium text-sm">
                    ⚠️ At least one order requirement is required
                  </p>
                </div>
              )}

              <div className="space-y-6">
                {formData.order_requirements.map((requirement, index) => (
                  <div
                    key={requirement._id}
                    className="border border-gray-900 rounded-xl p-4"
                  >
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0 mt-2">
                        <GripVertical className="h-5 w-5 text-gray-400" />
                      </div>

                      <div className="flex-1 space-y-4">
                        {/* Question Type */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">
                              Question Type
                            </label>
                            <select
                              value={requirement.selectedType}
                              required
                              onChange={(e) =>
                                updateRequirement(index, {
                                  selectedType: e.target.value as any,
                                })
                              }
                              className="w-full text-black px-3 py-2 border border-gray-900 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                              <option value="FREETEXT">Free Text</option>
                              <option value="MULTISELECT">
                                Multiple Choice
                              </option>
                              <option value="FILEUPLOAD">File Upload</option>
                            </select>
                          </div>

                          <div className="flex items-center">
                            <label className="flex items-center">
                              <input
                                type="checkbox"
                                required
                                checked={requirement.required}
                                onChange={(e) =>
                                  updateRequirement(index, {
                                    required: e.target.checked,
                                  })
                                }
                                className="rounded-xl border-gray-300 text-blue-600 focus:ring-blue-500"
                              />
                              <span className="ml-2 text-sm text-gray-400">
                                Required
                              </span>
                            </label>
                          </div>
                        </div>

                        {/* Question */}
                        <div>
                          <label className="block text-sm font-medium text-gray-400 mb-2">
                            Question *
                          </label>
                          <input
                            type="text"
                            value={requirement.question}
                            required
                            onChange={(e) =>
                              updateRequirement(index, {
                                question: e.target.value,
                              })
                            }
                            className={`w-full text-black px-3 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                              !requirement.question.trim()
                                ? "border-red-500"
                                : "border-gray-900"
                            }`}
                            placeholder="Enter your question..."
                          />
                          {!requirement.question.trim() && (
                            <p className="text-red-400 text-xs mt-1">
                              Question is required
                            </p>
                          )}
                        </div>

                        {/* Description */}
                        <div>
                          <label className="block text-sm font-medium text-gray-400 mb-2">
                            Description
                          </label>
                          <textarea
                            required
                            value={requirement.requirementDescription}
                            onChange={(e) =>
                              updateRequirement(index, {
                                requirementDescription: e.target.value,
                              })
                            }
                            rows={2}
                            className="w-full text-black px-3 py-2 border border-gray-900 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Additional context or instructions..."
                          />
                        </div>

                        {/* Multiple Choice Options */}
                        {requirement.selectedType === "MULTISELECT" && (
                          <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">
                              Options *
                            </label>
                            <div className="space-y-2">
                              {(requirement.options || []).map(
                                (option, optionIndex) => (
                                  <div
                                    key={optionIndex}
                                    className="flex items-center space-x-2"
                                  >
                                    <input
                                      type="text"
                                      value={option}
                                      onChange={(e) =>
                                        updateOption(
                                          index,
                                          optionIndex,
                                          e.target.value
                                        )
                                      }
                                      className={`flex-1 text-black px-3 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                                        !option.trim()
                                          ? "border-red-500"
                                          : "border-gray-900"
                                      }`}
                                      placeholder={`Option ${optionIndex + 1}`}
                                    />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        removeOption(index, optionIndex)
                                      }
                                      className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                                    >
                                      <X className="h-4 w-4" />
                                    </button>
                                  </div>
                                )
                              )}
                              {(!requirement.options ||
                                requirement.options.length === 0 ||
                                requirement.options.some(
                                  (opt) => !opt.trim()
                                )) && (
                                <p className="text-red-400 text-xs">
                                  At least one valid option is required
                                </p>
                              )}
                              <button
                                type="button"
                                onClick={() => addOption(index)}
                                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                              >
                                + Add Option
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => removeRequirement(index)}
                        className="flex-shrink-0 p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <Button
                onClick={addRequirement}
                variant="outline"
                className="w-full border-dashed border-gray-500 rounded-xl text-gray-300 hover:bg-gray-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Requirement Question
              </Button>

              <div className="bg-purple-900/20 border  border-purple-700/50 p-4 rounded-xl">
                <p className="text-purple-200 font-medium text-sm mb-2">
                  How Order Requirements Work
                </p>
                <ul className="text-purple-200/80 text-sm space-y-1">
                  <li>
                    • After a buyer places an order, they must fill out these
                    requirements
                  </li>
                  <li>
                    • The order won't start until requirements are submitted
                  </li>
                  <li>
                    • You can review their answers and ask follow-up questions
                  </li>
                  <li>
                    • This ensures you have all the info needed before starting
                    work
                  </li>
                </ul>
              </div>
            </div>
          )}

          <div className="flex justify-between pt-6 border-t border-gray-700">
            <Button
              onClick={step === 1 ? onClose : prevStep}
              variant="outline"
              className="bg-background rounded-xl text-pruple-600 px-4 py-2 border-purple-600"
            >
              {step === 1 ? "Cancel" : "Back"}
            </Button>

            {step === 4 ? (
              <Button
                onClick={handleSubmit}
                disabled={!areRequirementsValid() || isSubmitting}
                className="bg-purple-600 hover:bg-purple-700 rounded-xl"
              >
                {isSubmitting ? "Creating Offer..." : "Create Offer"}
              </Button>
            ) : (
              <Button
                onClick={nextStep}
                className="bg-purple-600 rounded-xl hover:bg-purple-700"
                disabled={
                  (step === 1 &&
                    (!formData.title ||
                      !formData.category ||
                      !formData.description ||
                      !formData.price)) ||
                  (step === 2 && !formData.featured_image) ||
                  (step === 3 && !arePackagesValid())
                }
              >
                Next Step
              </Button>
            )}
          </div>

          {/* Navigation Buttons */}
          {/* <div className="flex justify-between pt-6 border-t border-gray-700">
            <Button
              onClick={step === 1 ? onClose : prevStep}
              variant="outline"
              className="bg-background rounded-xl text-pruple-600 px-4 py-2 border-purple-600"
            >
              {step === 1 ? "Cancel" : "Back"}
            </Button>

            {step === 4 ? (
              <Button
                onClick={handleSubmit}
                disabled={
                  (step === 4 && !areRequirementsValid()) || isSubmitting
                }
                className="bg-purple-600 hover:bg-purple-700 rounded-xl"
              >
                {isSubmitting ? "Creating Offer..." : "Create Offer"}
              </Button>
            ) : (
              <Button
                onClick={nextStep}
                className="bg-purple-600 rounded-xl hover:bg-indigo-700"
                disabled={
                  (step === 1 &&
                    (!formData.title ||
                      !formData.category ||
                      !formData.description ||
                      !formData.price)) ||
                  (step === 2 && !formData.featured_image) ||
                  (step === 3 && !arePackagesValid())
                }
              >
                Next Step
              </Button>
            )}
          </div> */}
        </div>
      </DialogContent>
    </Dialog>
  );
}
