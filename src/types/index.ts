import { store } from "@/store";

export interface LoginFormProps {
  email: string;
  password: string;
}

export interface SignupFormProps {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string;
  password: string;
  agrredToTerms: boolean;
}

export interface VerifyEmailProps {
  token: string;
}
export interface ResetPasswordArgs {
  password: string;
}

export interface AuthResponse {
  data: {
    user: {
      firstName: string;
      lastName: string;
      userName: string;
      phoneNumber: string;
      email: string;
      password: string;
      userType: "FREELANCER" | "CLIENT";
      _id: string;
      isAdmin: boolean;
    };
    token: string;
  };
}

export type PackageType = {
  name: string;
  description: string;
  price: number;
  delivery_days: number;
  revisions: number;
  features: string[];
};

export type ServiceType = {
  id: string;
  title: string;
  category: string;
  description: string;
  seller_id?: string | number;
  seller_name?: string;
  seller_profile_picture_url?: string;
  rating?: number;
  review_count?: number;
  usage_rights_months?: number;
  thumbnail_url?: string;
  cover_video_url?: string;
  basic_package?: PackageType;
  standard_package?: PackageType;
  premium_package?: PackageType;
};

// User type definition
export interface User {
  id: string;
  full_name?: string;
  tagline?: string;
  bio?: string;
  profile_picture_url?: string;
  profile_url_slug?: string;
  location?: string;
  skills?: string[];
  chat_settings?: ChatSettings;
  paypal_email?: string;
}

// Profile stats type definition
export interface ProfileStats {
  totalViews: number;
  totalOrders: number;
  avgRating: number;
}

// Component props type definition
export interface ProfileHeaderProps {
  user: User;
  stats: ProfileStats;
  fullName?: string;
  onImageUpdate?: (imageUrl: string) => void;
  isPublicView?: boolean;
}

// Add these to your existing types

// Props for ProfileImageUpload component
export interface ProfileImageUploadProps {
  initialImage?: string;
  onImageUpdate?: (imageUrl: string) => void;
  isEditable?: boolean;
}

// Tab item structure
export interface TabItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

// Props for ProfileTabs component
export interface ProfileTabsProps {
  tabs: TabItem[];
  activeTab: string;
  setActiveTab: (tabId: string) => void;
}

export interface Quip {
  id: string;
  video_url?: string;
  view_count?: number;
  // Add other quip properties as needed
}

// Props for ProfileQuipsGrid component
export interface ProfileQuipsGridProps {
  quips: Quip[];
}

export interface Review {
  gig: {
    _id: string;
    title: string;
  };
  user: {
    _id: string;
    firstName: string;
    lastName: string;
    profilePicture: string;
    averageRating: number;
  };
  comment: string;
  createdAt: string;
  _id: string;
}

export interface ProfileReviewsListProps {
  reviews: Review[];
}

export interface Message {
  id: string;
  recipient_id: string;
  is_read: boolean;
}

export interface ChatSettings {
  notification_sound_enabled: boolean;
  notification_sound_name: string;
  desktop_notifications_enabled: boolean;
  email_notifications_enabled: boolean;
  blinking_tab_enabled: boolean;
  who_can_message: string;
}

export interface NotificationSettings {
  orderUpdates: boolean;
  messages: boolean;
  reviews: boolean;
  marketing: boolean;
  newsletter: boolean;
}

export interface ProfileData {
  full_name: string;
  tagline: string;
  profile_url_slug: string;
  bio: string;
  location: string;
  skills: string[];
  profile_picture_url: string;
}

export interface HelpCategory {
  id: string;
  name: string;
  icon: string;
  description?: string;
}

export interface HelpArticle {
  id: string;
  title: string;
  content: string;
  category_id: string;
  category_name: string;
  view_count: number;
  is_popular: boolean;
  is_faq: boolean;
  created_at: string;
  updated_at: string;
}

export type OrderStatus =
  | "pending"
  | "in_progress"
  | "in_revision"
  | "delivered"
  | "incomplete"
  | "complete"
  | "canceled";

export type Orderss = {
  id: string;
  service_id: string;
  service_title: string;
  amount: number;
  commission: number;
  status: OrderStatus;
  package_type: "basic" | "standard" | "premium";
  delivery_days: number;
  requirements: string;
  color_tag: string | null;
  seller_id: string;
  seller_name: string;
  seller_profile_picture_url: string;
  buyer_id: string;
  buyer_name: string;
  buyer_profile_picture_url: string;
  created_date?: string;
};

interface PaymentDetails {
  provider: string;
  paypalOrderId: string;
}

interface Payout {
  payoutStatus: string;
}
export interface Order {
  gig: string;
  buyer: string;
  freelancer: string;
  amount: number;
  status: string;
  paymentDetails: PaymentDetails;
  payout: Payout;
  _id: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface PayPalOrderResponse {
  message: string;
  approvalUrl: string;
  newOrder: Order;
}

export interface CreateadminPayload {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string;
  password: string;
  userType: string;
  isSubAdmin: boolean;
}

export type RootState = ReturnType<typeof store.getState>;
