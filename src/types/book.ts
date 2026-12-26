export interface Book {
  id: string;
  author: string;
  title: string;
  subTitle: string;
  imageLink: string;
  audioLink: string;
  totalRating: number;
  averageRating: number;
  keyIdeas: number;
  type: string;
  status: "selected" | "recommended" | "suggested" | string;
  subscriptionRequired: boolean;
  summary: string;
  tags: string[];
  bookDescription: string;
  authorDescription: string;
}

export type SubscriptionPlan = "basic" | "premium" | "premium-plus";

export interface UserProfile {
  uid: string;
  email: string;
  subscription: SubscriptionPlan;
  isGuest?: boolean;
  savedBookIds: string[];
  finishedBookIds: string[];
}

export type AuthModalMode = "login" | "register" | "forgot";

export type FontSize = "sm" | "md" | "lg" | "xl";
