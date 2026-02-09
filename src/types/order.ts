import { Gig } from "./gig";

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
  deadline?: string;
  created_date?: string;
};

export type Orders = {
  paymentDetails: {
    provider: string;
    paypalOrderId: string;
  };
  payout: {
    payoutStatus: "pending" | "completed" | "failed"; // Add other possible statuses if needed
  };
  deliveryDateTime: Date;
  _id: string;
  gig: Gig;
  buyer: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    profilePicture: string;
    isVerified: boolean;
  };
  freelancer: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    profilePicture: string;
  };
  amount: number;
  status: string; // Extend this based on your logic
  createdAt: Date; // ISO date string
  updatedAt: Date; // ISO date string
  __v: number;
  color_tag?: string;
};

interface PaymentDetails {
  provider: "paypal" | string;
  paypalOrderId: string;
}

interface Payout {
  payoutStatus: "pending" | "completed" | "failed" | string;
}

interface GalleryItem {
  _id: string;
  type: "image" | "video";
  url: string;
}

export interface OrderDetails {
  _id: string;
  paymentDetails: PaymentDetails;
  deliveryDateTime: Date;
  payout: Payout;
  gig: Gig;
  deliverables: {
    deliveryMessage: string;
    deliveries: Array<{
      url: string;
      type: "image" | "video";
      _id: string;
    }>;
    _id: string;
  }[];
  requirementResponses: any[];
  requirementsSubmitted: boolean;
  buyer: User;
  freelancer: User;
  amount: number;
  status: "paid" | "pending" | "cancelled" | string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

type User = {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  profilePicture: string;
};

export interface OrderRequirement {
  _id: string;
  selectedType: "FREETEXT" | "MULTISELECT" | "FILEUPLOAD";
  requirementDescription?: string;
  required: boolean;
  question: string;
  options?: string[]; // For multiple choice
  orderIndex: number;
}

export interface OrderRequirementResponse {
  requirementId: string;
  response: string | string[];
  files?: any;
}
