import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type Contact = {
  // You can define fields inside based on the actual structure of each contact
  [key: string]: any;
};

type SubscriptionPaymentDetails = {
  provider: string;
  paypalOrderId: string;
  paymentStatus: string;
  paypalPaymentId: string;
};
export interface User {
  _id: string;
  agreedToTerms: boolean;
  averageRating: number;
  bio: string;
  contactList: Contact[];
  createdAt: string; // ISO date string
  email: string;
  firstName: string;
  isAdmin: boolean;
  isSubAdmin: boolean;
  isVerified: boolean;
  lastName: string;
  location: string;
  orders: any[]; // Replace `any` with a proper `Order` type if available
  paypalEmail: string;
  phoneNumber: string;
  profilePicture: string;
  profileUrl: string;
  ratingCount: number;
  reviews: any[]; // Replace with proper `Review` type if available
  skills: string[];
  status: "PENDING" | "APPROVED" | "REJECTED" | string; // Add more statuses if applicable
  subscriptionEndDate: string;
  subscriptionPaymentDetails: SubscriptionPaymentDetails;
  subscriptionStartDate: string;
  subscriptionStatus: "active" | "inactive" | "cancelled" | string; // Add more if needed
  tagLine: string;
  trialStartDate: string;
  updatedAt: string;
  userName: string;
  __v: number;
}

interface UserState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  message: number;
}

const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  message: 0,
  contactID: null,
};

export interface forgotPasswordPayload {
  email: string;
}

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    // ✅ Set user + token after login
    setCredentials: (state, action) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
    },
    setMessageCount: (state, action) => {
      state.message = action.payload;
    },
    setContactID: (state, action) => {
      state.contactID = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
    },
  },
});

export const { setCredentials, setMessageCount, logout, setContactID } =
  userSlice.actions;
export default userSlice.reducer;
