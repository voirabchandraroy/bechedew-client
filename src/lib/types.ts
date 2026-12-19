export type Role = "admin" | "user" | "seller";
export type SellerStatus = "pending" | "approved" | "rejected";
export type Condition = "new" | "like-new" | "used" | "refurbished" | string;

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  meta?: { page?: number; limit?: number; total?: number; totalPages?: number };
  data: T;
}

export interface Category {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  icon?: string;
  listingCount?: number;
  count?: number;
  createdAt?: string;
}

export interface UserProfile {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  image?: string | null;
  role: Role;
  sellerStatus?: SellerStatus | null;
  isBanned?: boolean;
  phone?: string | null;
  address?: string | null;
  businessName?: string | null;
  businessDescription?: string | null;
  wishlist?: string[] | null;
  createdAt?: string;
}

export type Ref<T> = T | string | null | undefined;

export interface Listing {
  _id: string;
  title: string;
  description?: string;
  images?: string[];
  price: number;
  quantity?: number;
  categoryId?: Ref<Category>;
  category?: Ref<Category>;
  condition?: Condition;
  location?: string;
  sellerId?: Ref<UserProfile>;
  seller?: Ref<UserProfile>;
  status?: string;
  isFeatured?: boolean;
  views?: number;
  createdAt?: string;
  updatedAt?: string;
  // detail extras
  reviews?: Review[];
  sellerRating?: number;
  reviewCount?: number;
}

export interface Order {
  _id: string;
  listingId?: Ref<Listing>;
  listing?: Ref<Listing>;
  buyerId?: Ref<UserProfile>;
  sellerId?: Ref<UserProfile>;
  quantity?: number;
  amount?: number;
  totalAmount?: number;
  price?: number;
  status?: string;
  paymentStatus?: string;
  shippingAddress?: string;
  stripeSessionId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Review {
  _id: string;
  orderId?: Ref<Order>;
  listingId?: Ref<Listing>;
  buyerId?: Ref<UserProfile>;
  sellerId?: Ref<UserProfile>;
  userId?: Ref<UserProfile>;
  rating: number;
  comment?: string;
  createdAt?: string;
}

export interface AppNotification {
  _id: string;
  title?: string;
  message?: string;
  type?: string;
  isRead?: boolean;
  read?: boolean;
  link?: string;
  createdAt?: string;
}

export interface SellerApplication {
  _id: string;
  userId?: Ref<UserProfile>;
  businessName?: string | null;
  businessDescription?: string | null;
  phone?: string | null;
  address?: string | null;
  status?: string;
  createdAt?: string;
}

export interface Transaction {
  _id: string;
  orderId?: Ref<Order>;
  buyerId?: Ref<UserProfile>;
  sellerId?: Ref<UserProfile>;
  amount?: number;
  status?: string;
  paymentMethod?: string;
  stripeSessionId?: string;
  transactionId?: string;
  createdAt?: string;
}

export interface Analytics {
  [key: string]: unknown;
}
