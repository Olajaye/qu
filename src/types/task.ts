export interface UserProfile {
  firstName: string;
  lastName: string;
  profilePicture: string;
  _id: string;
}

export interface UserTask {
  _id: string;
  title: string;
  description: string;
  service: string;
  priority: "low" | "medium" | "high" | string;
  createdAt: string; // ISO 8601 Date string
  updatedAt: string;
  user: UserProfile;
  status: string;
  endDate: Date;
  comment: { message: string; createdAt: Date; _id: string }[];
}
