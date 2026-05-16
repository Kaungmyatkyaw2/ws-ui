export type Role = 'owner' | 'manager' | 'staff';
export type Locale = 'en' | 'my';
export type CategoryId = string;

export interface StaffUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  status: 'active' | 'disabled';
  createdAt: string;
  lastLoginAt?: string;
}

export interface Category {
  id: CategoryId;
  nameEn: string;
  nameMy: string;
  slug: string;
  imageUrl: string;
  productCount: number;
  sortOrder: number;
  isActive: boolean;
}

export interface ProductVariant {
  id: string;
  attributes: Record<string, string>; // e.g. { Size: "M", Length: "18 inch" }
  sku: string;
  price?: number;
  stock: number;
  imageIndex?: number;
  isActive: boolean;
}

export interface WholesalePriceTier {
  id: string;
  minQuantity: number;
  discountPercentage: number;
}

export interface Product {
  id: string;
  sku: string;
  nameEn: string;
  nameMy: string;
  categoryId: CategoryId;
  price: number;        // MMK
  compareAtPrice?: number;
  wholesalePrices?: WholesalePriceTier[];
  stock: number;
  images: string[];
  descriptionEn: string;
  descriptionMy: string;
  isFeatured: boolean;
  isNew: boolean;
  isActive: boolean;    // soft hide
  hasVariants: boolean;
  variantAttributes?: string[]; // e.g. ["Size", "Length"]
  variants?: ProductVariant[];
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  authProvider: 'google' | 'apple' | 'phone';
  createdAt: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderAt?: string;
  isBlocked: boolean;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'rejected';

export interface OrderEvent {
  type: 'created' | 'confirmed' | 'packed' | 'shipped' | 'delivered' | 'rejected' | 'note_updated';
  at: string;
  byStaffId?: string;
  byStaffName?: string;
  metadata?: { 
    reason?: string; 
    trackingNote?: string; 
    previousNote?: string;
  };
}

export type PaymentMethod = 'kpay' | 'kbz_pay' | 'wave_pay';

export interface OrderItem {
  productId: string;
  productNameEn: string;
  productNameMy: string;
  productImage: string;
  quantity: number;
  priceAtOrder: number;
  lineTotal: number;
  variantId?: string;
  variantAttributes?: Record<string, string>;
}

export interface Order {
  id: string;            // e.g. ORD-20260427-0001
  customerId: string;
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
  subtotal: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentScreenshotUrl: string;
  shippingAddress: {
    fullName: string;
    phone: string;
    addressLine: string;
    city: string;
    township: string;
  };
  status: OrderStatus;
  rejectionReason?: string;
  trackingNote?: string;
  createdAt: string;
  confirmedAt?: string;
  packedAt?: string;
  shippedAt?: string;
  deliveredAt?: string;
  rejectedAt?: string;
  handledByStaffId?: string;
  handledByStaffName?: string;
  internalNote?: string;
  internalNoteUpdatedAt?: string;
  internalNoteUpdatedByStaffId?: string;
  internalNoteUpdatedByStaffName?: string;
  events: OrderEvent[];
}

export interface PaymentAccount {
  id: string;
  method: PaymentMethod;
  displayName: string;     // "KBZ Pay"
  number: string;
  accountName: string;
  isActive: boolean;
  updatedAt: string;
}

export interface Banner {
  id: string;
  imageUrl: string;
  titleEn?: string;
  titleMy?: string;
  linkType: 'category' | 'product' | 'none';
  linkTargetId?: string;
  sortOrder: number;
  isActive: boolean;
}

export interface AuditLogEntry {
  id: string;
  staffId: string;
  staffName: string;
  action: string;          // e.g. "order.confirmed"
  entityType: 'order' | 'product' | 'category' | 'customer' | 'banner' | 'payment' | 'staff';
  entityId: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface MonthlyRevenue {
  month: string;
  revenue: number;
  orders: number;
  customers: number;
}

export interface RevenueStats {
  totalRevenue: number;
  monthlyGrowth: number;
  averageOrderValue: number;
  revenueBySource: { source: string; amount: number }[];
  monthlyBreakdown: MonthlyRevenue[];
}

export interface OverviewStats {
  revenueToday: number;
  revenueThisWeek: number;
  revenueThisMonth: number;
  ordersToday: number;
  ordersPendingReview: number;
  newCustomersThisMonth: number;
  lowStockProducts: number;
  revenueTrend: { date: string; revenue: number; orderCount: number }[]; // last 30 days
  topProducts: { product: Product; soldCount: number; revenue: number }[]; // top 5
  recentOrders: Order[]; // 5 most recent
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}
