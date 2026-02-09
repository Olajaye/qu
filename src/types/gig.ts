import { store } from "@/store";

export interface Gig {
  _id: string;
  freelancer_id: string;
  title: string;
  description: string;
  category: string;
  averageRating: number;
  price: number;
  is_active?: "ACTIVE" | "PAUSED" | "DELETED";
  deliveryTime: number;
  revisions: number;
  reviews: {
    gig: string;
    user: {
      _id: string;
      firstName: string;
      lastName: string;
      profilePicture: string;
      averageRating: number;
    };
    comment: string;
    createdAt: string; // ISO date string
    _id: string;
  }[];
  usage_rights: string;
  tips_enabled: boolean;
  packages: GigPackage[];
  featuredImage?: string;
  gallery: { type: string; url: string }[];
  order_requirements?: OrderRequirement[];
  created_at: string;
  updated_at: string;
  active: boolean;
  freelancer?: FreelancerProfile;
  featuredtwo_image?: string;
}
export interface FreelancerProfile {
  _id: string;
  user_id: string;
  userName: string;
  firstName: string;
  profilePicture: string;
  bio: string;
  averageRating: number;
  totalReviews: number;
  total_orders: number;
  verified: boolean;
  gigs?: Gig[];
  category: string;
  invite_code: string | null;
  invite_bonus_expires_at: string | null;
  status: "approved" | "pending" | "rejected";
  created_at: string; // ISO date string
  updated_at: string; // ISO date string
}

type GigPackage = {
  name: string;
  description: string;
  delivery_time: number;
  price: number;
  delivery: number;
  revisions: number;
  features: string[];
  _id: string;
};

export interface GigPackages {
  Basic: GigPackage;
  Standard: GigPackage;
  Premium: GigPackage;
}

export interface OrderRequirement {
  id: string;
  selectedType: "FREETEXT" | "MULTISELECT" | "FILEUPLOAD";
  requirementDescription?: string;
  required: boolean;
  question: string;
  options?: string[]; // For multiple choice
  orderIndex: number;
}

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

export type Category =
  | "spokesperson"
  | "ugc"
  | "acting"
  | "scriptwriting"
  | "short-form-editing"
  | "long-form-editing"
  | "ad-editing"
  | "cinematic-editing"
  | "organic-editing"
  | "vsl-editing"
  | "ai-avatar-licensing";

export interface CreateadminPayload {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string;
  password: string;
  userType: string;
  isSubAdmin: boolean;
}

export interface CreateOrderResponse {
  message: string;
  orderID: string;
  order: Order;
}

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

// export interface RootState {
//   user: UserState;
//   userApi: any;
//   auth: any;

// }
export type RootState = ReturnType<typeof store.getState>;
