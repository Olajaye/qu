// components/SettingsPage.tsx
"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Message,
  ChatSettings,
  NotificationSettings,
  ProfileData,
} from "@/types";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import {
  UserIcon,
  DollarSign,
  CreditCard,
  ShieldCheck,
  Bell,
  MessageSquare,
  History,
  Camera,
  Save,
  Plus,
  Trash2,
  MapPin,
  Volume2,
  Play,
  BellRing,
  Mails,
  Users,
  CheckCircle,
  XCircle,
} from "lucide-react";

import { useLazyGetProfileQuery, useUpdateProfileMutation } from "@/api/user";
import { User } from "@/store/userSlice";
import { useLazyGetCategoryQuery } from "@/api/common";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";

const mockMessageAPI = {
  filter: async (filters: {
    recipient_id: string;
    is_read: boolean;
  }): Promise<Message[]> => {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500));
    // Return mock unread messages
    return [
      { id: "1", recipient_id: "1", is_read: false },
      { id: "2", recipient_id: "1", is_read: false },
    ];
  },

  update: async (id: string, data: Partial<Message>): Promise<void> => {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 300));
    console.log(`Message ${id} updated:`, data);
  },
};

// Settings sections configuration
const settingsSections = [
  { id: "profile", name: "Profile", icon: UserIcon },
  // { id: "affiliates", name: "Affiliates", icon: DollarSign },
  { id: "payouts", name: "Payouts", icon: CreditCard },
  { id: "account", name: "Account", icon: ShieldCheck },
  { id: "notifications", name: "Notifications", icon: Bell },
  { id: "chat", name: "Chat", icon: MessageSquare },
  { id: "payment-methods", name: "Payment methods", icon: CreditCard },
  { id: "payment-history", name: "Payment history", icon: History },
];

export default function SettingsPage() {
  // State management
  const [profile, setProfile] = useState({
    username: "",
    bio: "",
    primary_category: "",
    paypal_email: "",
    profilePicture: "",
    profileUrl: "",
    tagline: "Tagline goes here",
    location: "Nigeria",
    skills: [] as string[],
  });
  const [activeSection, setActiveSection] = useState("profile");
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [isChatSaving, setIsChatSaving] = useState(false);
  const [showChatSaved, setShowChatSaved] = useState(false);
  const [paypalEmail, setPaypalEmail] = useState("");
  const [paypalInput, setPaypalInput] = useState("");

  const [profileImageUrl, setProfileImageUrl] = useState(
    profile.profilePicture
  );
  const router = useRouter();
  const [updateProfile, { isLoading: isSaving }] = useUpdateProfileMutation();
  const [getCategory] = useLazyGetCategoryQuery();
  const [getProfile] = useLazyGetProfileQuery();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      profilePicture: profileImageUrl,
      userName: profile.username,
      bio: profile.bio,
      paypalEmail: paypalInput,
      userCategory: profile.primary_category,
      location: profile.location,
      profileUrl: profile.profileUrl,
      tagLine: profile.tagline,
      skills: profile.skills,
    };

    await updateProfile(payload)
      .unwrap()
      .then((res) => {
        toast.success("Profile updated successfully!");
        // router.replace("/profile");
      });
  };

  const handleDisconnectPaypal = async () => {
    const payload = {
      paypalEmail: "",
    };
    await updateProfile(payload)
      .unwrap()
      .then((res) => {
        setPaypalInput("");
        toast.success("PayPal disconnected successfully!");
        // router.replace("/profile");
      })
      .catch((error) => {
        toast.error("Failed to disconnect PayPal. Please try again.");
      });
  };

  useEffect(() => {
    getProfile({})
      .unwrap()
      .then((res) => {
        setUser(res);
        setProfile({
          username: res?.userName,
          bio: res?.bio,
          primary_category: res?.category,
          paypal_email: res?.paypalEmail,
          tagline: res?.tagLine,
          profileUrl: res.profileUrl,
          profilePicture: res?.profilePicture,
          location: res?.location,
          skills: res?.skills,
        });
        setPaypalInput(res.paypalEmail ? res.paypalEmail : "");
        setProfileImageUrl(res.profilePicture);
        setIsLoading(false);
      });
  }, []);

  const [notificationSettings, setNotificationSettings] =
    useState<NotificationSettings>({
      orderUpdates: true,
      messages: true,
      reviews: true,
      marketing: false,
      newsletter: false,
    });

  const [chatSettings, setChatSettings] = useState<ChatSettings>({
    notification_sound_enabled: true,
    notification_sound_name: "camera-shutter",
    desktop_notifications_enabled: true,
    email_notifications_enabled: true,
    blinking_tab_enabled: true,
    who_can_message: "anyone",
  });

  // Refs for DOM elements
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioPlayerRef = useRef<HTMLAudioElement>(null);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Handler for chat setting changes
  const handleChatSettingChange = (key: keyof ChatSettings, value: any) => {
    const newSettings = { ...chatSettings, [key]: value };
    setChatSettings(newSettings);
    // handleSaveChatSettings(newSettings);
  };

  // Handler for profile picture upload
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    let file;
    if (e.target.files) {
      setProfileImageUrl(URL.createObjectURL(e.target.files[0]));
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
    setProfileImageUrl(uploadUrl.url);
  };

  // Render profile section
  const renderProfileSection = () => (
    <div className="space-y-6">
      {/* Profile Header/Avatar Section */}
      <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-6 pb-6 border-b border-gray-700">
        <div className="relative group">
          <Avatar className="w-28 h-28 sm:w-32 sm:h-32 rounded-full border-4 border-gray-700 flex-shrink-0">
            <AvatarImage
              src={profileImageUrl}
              alt="Profile"
              className="object-cover"
            />
            <AvatarFallback className="text-4xl bg-gray-600 text-white font-semibold">
              {profile.username?.charAt(0) || "U"}
            </AvatarFallback>
          </Avatar>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="absolute bottom-0 right-0 bg-purple-600 group-hover:bg-purple-700 text-white rounded-full p-2 border border-gray-700 shadow-md"
            title="Change Profile Photo"
            style={{ zIndex: 20 }}
          >
            <Camera className="w-5 h-5" />
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageChange}
            className="hidden"
            accept="image/png, image/jpeg, image/jpg"
          />
        </div>

        <div className="flex flex-col items-center sm:items-start text-center sm:text-left mt-4 sm:mt-0">
          <h2 className="text-2xl font-bold text-white mb-1">
            {profile.username || "Your Name"}
          </h2>
          <p className="text-gray-300 text-md mb-2">
            {profile.tagline || "Tagline goes here"}
          </p>
          <div className="flex items-center text-gray-400 text-sm">
            <span className="mr-1 whitespace-nowrap">quewd.com/@</span>
            <span className="font-medium text-purple-400">
              {profile.profileUrl || "your-profile"}
            </span>
          </div>
          {profile.location && (
            <p className="text-gray-400 text-sm flex items-center mt-2">
              <MapPin className="w-4 h-4 mr-1" />
              {profile.location}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-200 mb-2">
            User Name
          </label>
          <Input
            value={profile.username}
            onChange={(e) =>
              setProfile((prev) => ({
                ...prev,
                username: e.target.value,
              }))
            }
            className="bg-gray-700 border-gray-600 rounded-xl"
          />
        </div>

        {/* Tagline field */}
        <div>
          <label className="block text-sm font-medium text-gray-200 mb-2">
            Tagline
          </label>
          <Input
            value={profile.tagline}
            onChange={(e) =>
              setProfile((prev) => ({
                ...prev,
                tagline: e.target.value,
              }))
            }
            className="bg-gray-700 border-gray-600 rounded-xl"
            placeholder="e.g. Professional Video Creator, UGC Expert, etc."
          />
          <p className="text-xs text-gray-400 mt-1">
            This appears under your name on your profile
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-200 mb-2">
            Profile URL
          </label>
          <div className="flex items-center rounded-xl bg-gray-700 border border-gray-600">
            <span className="px-3 text-gray-400 whitespace-nowrap">
              quewd.com/@
            </span>
            <Input
              value={profile.profileUrl}
              onChange={(e) =>
                setProfile((prev) => ({
                  ...prev,
                  profileUrl: e.target.value
                    .replace(/[^a-zA-Z0-9-]/g, "")
                    .toLowerCase(),
                }))
              }
              className="bg-transparent border-0 flex-1 focus-visible:ring-0 focus-visible:ring-offset-0"
              placeholder="your-unique-url"
            />
          </div>
          <p className="text-xs text-gray-400 mt-2">
            You can only change your URL once, so be careful!
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-200 mb-2">
            Bio
          </label>
          <Textarea
            value={profile.bio}
            onChange={(e) =>
              setProfile((prev) => ({ ...prev, bio: e.target.value }))
            }
            className="bg-gray-700 border-gray-600 h-24 rounded-xl"
            placeholder="Tell others about yourself..."
            maxLength={150}
          />
          <p className="text-xs text-gray-400 text-right mt-1">
            {profile.bio?.length || 0}/150
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-200 mb-2">
            Location
          </label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              value={profile.location}
              onChange={(e) =>
                setProfile((prev) => ({ ...prev, location: e.target.value }))
              }
              className="bg-gray-700 border-gray-600 pl-10 rounded-xl"
              placeholder="e.g. Tampa, Florida"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-200 mb-2">
            Skills
          </label>
          <div className="flex flex-wrap gap-2 mb-2">
            {profile.skills?.map((skill, index) => (
              <Badge
                key={index}
                variant="outline"
                className="border-gray-600 text-gray-200 bg-gray-800 "
              >
                {skill}
                <Button
                  variant="ghost"
                  size="sm"
                  className="ml-1 h-auto p-0 text-gray-400 hover:text-red-400"
                  onClick={() => {
                    const newSkills = profile.skills.filter(
                      (_, i) => i !== index
                    );
                    setProfile({ ...profile, skills: newSkills });
                  }}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </Badge>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              id="skill-input"
              placeholder="Add a skill..."
              className="bg-gray-700 border-gray-600 rounded-xl"
              onKeyPress={(e) => {
                if (e.key === "Enter") {
                  const skillInput = e.target as HTMLInputElement;
                  if (skillInput.value.trim()) {
                    const newSkills = [
                      ...(profile.skills || []),
                      skillInput.value.trim(),
                    ];
                    setProfile({ ...profile, skills: newSkills });
                    skillInput.value = ""; // Clear input
                  }
                }
              }}
            />
            <Button
            
              size="icon"
              className="bg-purple-600 hover:bg-purple-700 text-white rounded-xl"
              onClick={() => {
                const skillInput = document.getElementById(
                  "skill-input"
                ) as HTMLInputElement;
                if (skillInput && skillInput.value.trim()) {
                  const newSkills = [
                    ...(profile.skills || []),
                    skillInput.value.trim(),
                  ];
                  setProfile({ ...profile, skills: newSkills });
                  skillInput.value = ""; // Clear input
                }
              }}
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <Button
          disabled={isSaving}
          className="w-full bg-purple-600 rounded-xl hover:bg-purple-700"
          onClick={handleSubmit}
        >
          <Save className="w-4 h-4 mr-2" />
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );

  // Render payouts section
  const renderPayoutsSection = () => {
    const maskEmail = (email: string) => {
      if (!email) return "";
      const [name, domain] = email.split("@");
      if (!domain) return email;
      // Mask all but the first char of the name part
      const maskedName = name.charAt(0) + "*".repeat(name.length - 1);
      return `${maskedName}@${domain}`;
    };

    return (
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-medium text-white mb-2">
            Payout Settings
          </h3>
          <p className="text-gray-400 mb-6">
            Configure how you receive payments for your services
          </p>
        </div>

        {/* PayPal Connection Card */}
        <Card className="bg-gray-700 border-gray-600">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-4 mb-6">
              <div className="w-16 h-12 bg-blue-600 rounded flex items-center justify-center flex-shrink-0">
                <span className="text-white font-bold text-sm">PayPal</span>
              </div>
              <div className="text-center sm:text-left">
                <h4 className="font-semibold text-white text-lg">
                  PayPal Account
                </h4>
                <p className="text-gray-400 text-sm">
                  {paypalInput
                    ? `Connected: ${maskEmail(paypalInput)}`
                    : "No account connected"}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">
                  {paypalInput
                    ? "Update PayPal Email"
                    : "Enter your PayPal Email"}
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    value={paypalInput}
                    onChange={(e) => setPaypalInput(e.target.value)}
                    className="bg-gray-800 border-gray-500 text-white rounded-xl placeholder-gray-400 flex-1"
                  />
                  <Button
                    onClick={handleSubmit}
                    disabled={isSaving || !paypalInput.trim()}
                    className="bg-purple-600 rounded-xl hover:bg-purple-700 w-full sm:w-auto"
                  >
                    {isSaving ? "Saving..." : "Save"}
                  </Button>
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  This email will be used for all your payouts from Quewd.
                </p>
              </div>

              {paypalInput && (
                <div className="pt-4 border-t border-gray-600">
                  <Button
                    variant="outline"
                    onClick={handleDisconnectPaypal}
                    disabled={isSaving}
                    className="border-red-600 text-red-400 hover:bg-red-600 hover:text-white w-full"
                  >
                    {isSaving
                      ? "Disconnecting..."
                      : "Disconnect PayPal Account"}
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Payout Schedule Information */}
        <Card className="bg-gray-800/50 border-gray-600">
          <CardContent className="p-6">
            <h4 className="font-semibold text-white mb-4">Payout Schedule</h4>
            <div className="space-y-3 text-sm">
              <div className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-green-400 rounded-full mt-2 flex-shrink-0"></div>
                <p className="text-gray-300">
                  Payments are processed within 24 hours of withdrawal request
                </p>
              </div>
              <div className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
                <p className="text-gray-300">Minimum withdrawal amount: $10</p>
              </div>
              <div className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-purple-400 rounded-full mt-2 flex-shrink-0"></div>
                <p className="text-gray-300">
                  Maximum withdrawal amount: $5,000 per transaction
                </p>
              </div>
              <div className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-yellow-400 rounded-full mt-2 flex-shrink-0"></div>
                <p className="text-gray-300">
                  3-day clearance period after order completion
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  // Render notifications section
  const renderNotificationsSection = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-white mb-4">
          Email Notifications
        </h3>
        <div className="space-y-4">
          {[
            {
              key: "orderUpdates",
              label: "Order updates",
              description: "Get notified when your orders change status",
            },
            {
              key: "messages",
              label: "New messages",
              description: "Receive notifications for new chat messages",
            },
            {
              key: "reviews",
              label: "Reviews",
              description: "Get notified when you receive new reviews",
            },
            {
              key: "marketing",
              label: "Marketing emails",
              description: "Receive promotional and marketing content",
            },
            {
              key: "newsletter",
              label: "Newsletter",
              description: "Weekly updates and platform news",
            },
          ].map(({ key, label, description }) => (
            <div
              key={key}
              className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-gray-700 rounded-xl space-y-2 sm:space-y-0"
            >
              <div className="flex-1">
                <p className="font-medium text-white">{label}</p>
                <p className="text-sm text-gray-400">{description}</p>
              </div>
              <Switch
                checked={
                  notificationSettings[key as keyof NotificationSettings]
                }
                onCheckedChange={(checked) =>
                  setNotificationSettings({
                    ...notificationSettings,
                    [key]: checked,
                  })
                }
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Render chat section
  const renderChatSection = () => {
    const soundOptions = [
      {
        id: "camera-shutter",
        name: "Camera Shutter",
        url: "https://cdn.freesound.org/previews/25/25448_27849-lq.mp3",
      },
      {
        id: "chime",
        name: "Default Chime",
        url: "https://cdn.freesound.org/previews/41/41486_353483-lq.mp3",
      },
      {
        id: "ping",
        name: "Soft Ping",
        url: "https://cdn.freesound.org/previews/51/51427_634166-lq.mp3",
      },
    ];

    const playSound = (url: string) => {
      if (audioPlayerRef.current) {
        audioPlayerRef.current.src = url;
        audioPlayerRef.current
          .play()
          .catch((e) => console.error("Audio playback failed:", e));
      }
    };

    // Mock function to mark all messages as read
    const handleMarkAllRead = async () => {
      if (
        !confirm(
          "Are you sure you want to mark all messages as read? This action cannot be undone."
        )
      )
        return;

      try {
        // Fetch unread messages for the current user
        const unreadMessages = await mockMessageAPI.filter({
          recipient_id: user?._id || "1",
          is_read: false,
        });

        if (unreadMessages.length === 0) {
          alert("No unread messages to mark.");
          return;
        }

        // Process in batches to avoid rate limiting or large payload issues
        const batchSize = 10;
        for (let i = 0; i < unreadMessages.length; i += batchSize) {
          const batch = unreadMessages.slice(i, i + batchSize);
          // Update each message in the batch to be read
          await Promise.all(
            batch.map((msg) => mockMessageAPI.update(msg.id, { is_read: true }))
          );
          await new Promise((resolve) => setTimeout(resolve, 500)); // Delay between batches
        }

        // Trigger a global event to update UI components that show unread counts
        window.dispatchEvent(new CustomEvent("notificationsUpdated"));
        alert(`${unreadMessages.length} messages marked as read.`);
      } catch (error) {
        console.error("Failed to mark all messages as read:", error);
        alert("An error occurred. Please try again.");
      }
    };

    return (
      <div className="space-y-8">
        <audio ref={audioPlayerRef} className="hidden" />

        {/* Save Status Indicator */}
        <div className="h-6 flex items-center">
          {isChatSaving && (
            <p className="text-sm text-gray-400 animate-pulse">Saving...</p>
          )}
          {showChatSaved && (
            <div className="flex items-center text-sm text-green-400">
              <CheckCircle className="w-4 h-4 mr-2" />
              <span>Settings saved</span>
            </div>
          )}
        </div>

        {/* Sound Settings */}
        <Card className="bg-gray-700/50 border-gray-600 ">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Volume2 /> Sound
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <Label htmlFor="sound-enabled" className="text-gray-200">
                Notification Sound
              </Label>
              <Switch
                id="sound-enabled"
                checked={chatSettings.notification_sound_enabled}
                onCheckedChange={(checked) =>
                  handleChatSettingChange("notification_sound_enabled", checked)
                }
              />
            </div>

            {chatSettings.notification_sound_enabled && (
              <div>
                <Label className="block text-gray-200 mb-3">
                  Sound Options
                </Label>
                <div className="space-y-3">
                  {soundOptions.map((sound) => (
                    <div
                      key={sound.id}
                      className={`flex items-center justify-between p-3 rounded-xl border transition-colors ${
                        chatSettings.notification_sound_name === sound.id
                          ? "bg-indigo-600/20 border-purple-500"
                          : "border-gray-600"
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <input
                          type="radio"
                          id={sound.id}
                          name="sound_option"
                          value={sound.id}
                          checked={
                            chatSettings.notification_sound_name === sound.id
                          }
                          onChange={() =>
                            handleChatSettingChange(
                              "notification_sound_name",
                              sound.id
                            )
                          }
                          className="w-4 h-4 text-purple-600 bg-gray-700 border-gray-500 focus:ring-purple-500"
                        />
                        <Label htmlFor={sound.id} className="text-gray-200">
                          {sound.name}
                        </Label>
                      </div>

                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => playSound(sound.url)}
                      >
                        <Play className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Notification Preferences */}
        <Card className="bg-gray-700/50 border-gray-600">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <BellRing /> Preferences
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="desktop-notif" className="text-gray-200">
                Desktop Notifications
              </Label>
              <Switch
                id="desktop-notif"
                checked={chatSettings.desktop_notifications_enabled}
                onCheckedChange={(checked) =>
                  handleChatSettingChange(
                    "desktop_notifications_enabled",
                    checked
                  )
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="email-notif" className="text-gray-200">
                Email When Offline
              </Label>
              <Switch
                id="email-notif"
                checked={chatSettings.email_notifications_enabled}
                onCheckedChange={(checked) =>
                  handleChatSettingChange(
                    "email_notifications_enabled",
                    checked
                  )
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="tab-notif" className="text-gray-200">
                Blinking Tab Indicator
              </Label>
              <Switch
                id="tab-notif"
                checked={chatSettings.blinking_tab_enabled}
                onCheckedChange={(checked) =>
                  handleChatSettingChange("blinking_tab_enabled", checked)
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* Privacy */}
        <Card className="bg-gray-700/50 border-gray-600">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Users /> Privacy
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Label htmlFor="who-can-message" className="text-gray-200">
              Who can message me?
            </Label>
            <Select
              value={chatSettings.who_can_message}
              onValueChange={(value) =>
                handleChatSettingChange("who_can_message", value)
              }
            >
              <SelectTrigger
                id="who-can-message"
                className="mt-2 bg-gray-800 border-gray-600 rounded-xl"
              >
                <SelectValue placeholder="Select a setting" />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700 text-white rounded-xl">
                <SelectItem value="anyone">Anyone</SelectItem>
                <SelectItem value="connections_only">
                  Only people I've ordered from or sold to
                </SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-400 mt-2">
              "Connections" are users you have an active or past order with.
            </p>
          </CardContent>
        </Card>

        {/* Actions */}
        <Card className="bg-red-900/20 border-red-500/30">
          <CardHeader>
            <CardTitle className="text-red-400 flex items-center gap-2">
              <XCircle /> Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-white">Mark all as read</p>
                <p className="text-sm text-gray-400">
                  This will clear all unread message notifications.
                </p>
              </div>
              <Button
                variant="destructive"
                onClick={handleMarkAllRead}
                disabled={isSaving}
              >
                {isSaving ? "Processing..." : "Mark Read"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  // Render payment methods section
  const renderPaymentMethodsSection = () => (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <h3 className="text-lg font-medium text-white">Payment Methods</h3>
        <Button className="bg-purple-600 rounded-xl hover:bg-purple-700 w-full sm:w-auto">
          <Plus className="w-4 h-4 mr-2" />
          Add Payment Method
        </Button>
      </div>

      <div className="space-y-4">
        <Card className="bg-gray-700 border-gray-600">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-6 bg-purple-500 rounded flex items-center justify-center text-white text-xs font-bold">
                  VISA
                </div>
                <div>
                  <p className="text-white">•••• •••• •••• 4242</p>
                  <p className="text-sm text-gray-400">Expires 12/25</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-red-400 hover:text-red-300"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-700 border-gray-600">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-6 bg-gray-800 rounded flex items-center justify-center text-white text-xs">
                  PP
                </div>
                <div>
                  <p className="text-white">PayPal</p>
                  <p className="text-sm text-gray-400">john@example.com</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-red-400 hover:text-red-300"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // Render account section
  const renderAccountSection = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-white mb-4">
          Account Security
        </h3>
        <div className="space-y-4">
          <Card className="bg-gray-700 border-gray-600">
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-2 sm:space-y-0">
                <div className="flex-1">
                  <p className="font-medium text-white">Password</p>
                  <p className="text-sm text-gray-400">
                    Last changed 3 months ago
                  </p>
                </div>
                <Button
                  variant="outline"
                  className="w-full  rounded-xl sm:w-auto"
                >
                  Change Password
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-700 border-gray-600">
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-2 sm:space-y-0">
                <div className="flex-1">
                  <p className="font-medium text-white">
                    Two-Factor Authentication
                  </p>
                  <p className="text-sm text-gray-400">
                    Add an extra layer of security
                  </p>
                </div>
                <Button
                  variant="outline"
                  className="w-full rounded-xl sm:w-auto"
                >
                  Enable 2FA
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Separator className="bg-gray-700" />

      <div>
        <h3 className="text-lg font-medium text-red-400 mb-4">Danger Zone</h3>
        <Card className="bg-red-900/20 border-red-500/20">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-2 sm:space-y-0">
              <div className="flex-1">
                <p className="font-medium text-red-400">Delete Account</p>
                <p className="text-sm text-gray-400">
                  Permanently delete your account and all data
                </p>
              </div>
              <Button variant="destructive" className="w-full sm:w-auto">
                Delete Account
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // Render payment history section
  const renderPaymentHistorySection = () => (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <h3 className="text-lg font-medium text-white">Payment History</h3>
        <Button variant="outline" className="w-full rounded-xl  sm:w-auto">
          Download Report
        </Button>
      </div>

      <div className="space-y-4">
        {[
          {
            id: "#12345",
            date: "2024-01-15",
            amount: "$450",
            status: "Completed",
            type: "Payout",
          },
          {
            id: "#12344",
            date: "2024-01-10",
            amount: "$120",
            status: "Completed",
            type: "Purchase",
          },
          {
            id: "#12343",
            date: "2024-01-05",
            amount: "$300",
            status: "Pending",
            type: "Payout",
          },
        ].map((payment) => (
          <Card key={payment.id} className="bg-gray-700 border-gray-600">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div>
                    <p className="font-medium text-white">{payment.id}</p>
                    <p className="text-sm text-gray-400">
                      {payment.date} • {payment.type}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-white">{payment.amount}</p>
                  <Badge
                    variant={
                      payment.status === "Completed" ? "default" : "secondary"
                    }
                  >
                    {payment.status}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  // Render the appropriate section content based on active section
  const renderSectionContent = () => {
    switch (activeSection) {
      case "profile":
        return renderProfileSection();
      case "payouts":
        return renderPayoutsSection();
      case "notifications":
        return renderNotificationsSection();
      case "chat":
        return renderChatSection();
      case "payment-methods":
        return renderPaymentMethodsSection();
      case "account":
        return renderAccountSection();
      case "payment-history":
        return renderPaymentHistorySection();
      case "affiliates":
        return (
          <div className="text-center py-12">
            <DollarSign className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">Affiliate program coming soon!</p>
          </div>
        );
      default:
        return renderProfileSection();
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-800 rounded w-1/4 mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="h-96 bg-gray-800 rounded-lg" />
            <div className="lg:col-span-3 h-96 bg-gray-800 rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  // Main render
  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <h1 className="text-3xl font-bold text-white mb-8">Settings</h1>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar */}
        <div className="lg:col-span-1 ">
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-0">
              <div className="space-y-1 p-3">
                {settingsSections.map((section) => {
                  const Icon = section.icon;
                  return (
                    <button
                      key={section.id}
                      onClick={() => setActiveSection(section.id)}
                      className={`w-full flex items-center rounded-xl space-x-3 px-4 py-3 text-left transition-colors ${
                        activeSection === section.id
                          ? "bg-purple-600 text-white"
                          : "text-gray-300 hover:bg-purple-700"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">{section.name}</span>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white">
                {settingsSections.find((s) => s.id === activeSection)?.name}
              </CardTitle>
            </CardHeader>
            <CardContent>{renderSectionContent()}</CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
