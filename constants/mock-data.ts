import { 
  Category, Product, StaffUser, Customer, Order, 
  PaymentAccount, Banner, AuditLogEntry, OverviewStats 
} from '@/types/admin';
import { subDays, startOfToday, format, isAfter } from 'date-fns';

// ── Categories ───────────────────────────────────────────────────
export const MOCK_CATEGORIES: Category[] = [
  {
    id: 'cat-1',
    nameEn: 'Stainless Steel',
    nameMy: 'Stainless Steel',
    slug: 'stainless-steel',
    imageUrl: 'https://images.unsplash.com/photo-1611085583191-a3b1a646c3ef?w=400&q=80',
    productCount: 15,
    sortOrder: 1,
    isActive: true,
  },
  {
    id: 'cat-2',
    nameEn: 'Thai Gold-Plated',
    nameMy: 'ယိုးဒယားရွှေရည်စိမ်',
    slug: 'thai-gold-plated',
    imageUrl: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&q=80',
    productCount: 12,
    sortOrder: 2,
    isActive: true,
  },
  {
    id: 'cat-3',
    nameEn: 'Xuping',
    nameMy: 'Xuping',
    slug: 'xuping',
    imageUrl: 'https://images.unsplash.com/photo-1599643478123-53d71c5b050a?w=400&q=80',
    productCount: 13,
    sortOrder: 3,
    isActive: true,
  },
];

// ── Products ─────────────────────────────────────────────────────
const JEWELRY_IMAGES = [
  '/regenerated_image_1777575616858.png',
  '/regenerated_image_1777575619475.png',
  'https://images.unsplash.com/photo-1599643478123-53d71c5b050a',
  'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338',
  'https://images.unsplash.com/photo-1611085583191-a3b1a646c3ef',
];

export const MOCK_PRODUCTS: Product[] = Array.from({ length: 40 }).map((_, i) => {
  const cat = MOCK_CATEGORIES[i % 3];
  const prefixes = { 'cat-1': 'SS', 'cat-2': 'TG', 'cat-3': 'XP' };
  const categories = { 'cat-1': 'Necklace', 'cat-2': 'Earrings', 'cat-3': 'Ring' };
  const prefix = prefixes[cat.id as keyof typeof prefixes];
  const type = categories[cat.id as keyof typeof categories];
  
  return {
    id: `prod-${i + 1}`,
    sku: `${prefix}-${type.toUpperCase().slice(0, 3)}-${String(i + 1).padStart(3, '0')}`,
    nameEn: `${cat.nameEn} ${type} Style ${i + 1}`,
    nameMy: `${cat.nameMy} ${cat.id === 'cat-2' ? 'နားကပ်' : 'ဆွဲကြိုး'} ဒီဇိုင်း ${i + 1}`,
    categoryId: cat.id,
    price: 8000 + (Math.floor(Math.random() * 200) * 1000),
    compareAtPrice: Math.random() > 0.7 ? 15000 + (Math.floor(Math.random() * 200) * 1000) : undefined,
    stock: Math.floor(Math.random() * 50),
    images: [
      JEWELRY_IMAGES[i % JEWELRY_IMAGES.length].startsWith('http') 
        ? `${JEWELRY_IMAGES[i % JEWELRY_IMAGES.length]}?w=800&q=80`
        : JEWELRY_IMAGES[i % JEWELRY_IMAGES.length],
      JEWELRY_IMAGES[(i + 1) % JEWELRY_IMAGES.length].startsWith('http')
        ? `${JEWELRY_IMAGES[(i + 1) % JEWELRY_IMAGES.length]}?w=800&q=80`
        : JEWELRY_IMAGES[(i + 1) % JEWELRY_IMAGES.length],
    ],
    descriptionEn: 'High quality jewelry piece, perfect for daily wear or special occasions. Fade-resistant and skin-friendly.',
    descriptionMy: 'နေ့စဉ် ဝတ်ဆင်ရန် သို့မဟုတ် အထူးပွဲများတွက် သင့်တော်သော အရည်အသွေးမြင့် လက်ဝတ်ရတနာ ဖြစ်ပါသည်။ အရောင်မပြောင်းဘဲ အရေပြားနှင့် သင့်တော်ပါသည်။',
    isFeatured: Math.random() > 0.8,
    isNew: Math.random() > 0.8,
    isActive: true,
    hasVariants: false,
    wholesalePrices: i % 5 === 0 ? [
      { id: `w-${i}-1`, minQuantity: 10, discountPercentage: 5 },
      { id: `w-${i}-2`, minQuantity: 20, discountPercentage: 10 },
    ] : [],
    createdAt: subDays(new Date(), i).toISOString(),
    updatedAt: subDays(new Date(), i).toISOString(),
  };
});

// ── Staff ────────────────────────────────────────────────────────
export const MOCK_STAFF: StaffUser[] = [
  {
    id: 'staff-1',
    name: 'U Dahlia',
    email: 'owner@dahlia.mm',
    role: 'owner',
    status: 'active',
    createdAt: subDays(new Date(), 365).toISOString(),
    lastLoginAt: subDays(new Date(), 0).toISOString(),
  },
  {
    id: 'staff-2',
    name: 'Kyaw Kyaw',
    email: 'manager@dahlia.mm',
    role: 'manager',
    status: 'active',
    createdAt: subDays(new Date(), 200).toISOString(),
    lastLoginAt: subDays(new Date(), 1).toISOString(),
  },
  {
    id: 'staff-3',
    name: 'Su Su',
    email: 'staff@dahlia.mm',
    role: 'staff',
    status: 'active',
    createdAt: subDays(new Date(), 100).toISOString(),
    lastLoginAt: subDays(new Date(), 2).toISOString(),
  },
];

// ── Customers ────────────────────────────────────────────────────
export const MOCK_CUSTOMERS: Customer[] = Array.from({ length: 80 }).map((_, i) => ({
  id: `cust-${i + 1}`,
  name: i % 2 === 0 ? `Ma Ma ${i + 1}` : `အောင်အောင် ${i + 1}`,
  phone: `+95 9${Math.floor(Math.random() * 89999999 + 10000000)}`,
  email: `customer${i + 1}@gmail.com`,
  authProvider: i % 3 === 0 ? 'google' : i % 3 === 1 ? 'apple' : 'phone',
  createdAt: subDays(new Date(), i * 2).toISOString(),
  totalOrders: Math.floor(Math.random() * 10),
  totalSpent: Math.floor(Math.random() * 1000000),
  lastOrderAt: Math.random() > 0.3 ? subDays(new Date(), i).toISOString() : undefined,
  isBlocked: Math.random() > 0.95,
}));

// ── Orders ───────────────────────────────────────────────────────
const STATUSES = ['pending', 'confirmed', 'delivered', 'rejected'] as const;
const PAYMENT_METHODS = ['kpay', 'kbz_pay', 'wave_pay'] as const;

export const MOCK_ORDERS: Order[] = Array.from({ length: 120 }).map((_, i) => {
  const customer = MOCK_CUSTOMERS[i % MOCK_CUSTOMERS.length];
  const itemCount = 1 + Math.floor(Math.random() * 3);
  const items = Array.from({ length: itemCount }).map((_, j) => {
    const product = MOCK_PRODUCTS[(i + j) % MOCK_PRODUCTS.length];
    const qty = 1 + Math.floor(Math.random() * 2);
    return {
      productId: product.id,
      productNameEn: product.nameEn,
      productNameMy: product.nameMy,
      productImage: product.images[0],
      quantity: qty,
      priceAtOrder: product.price,
      lineTotal: qty * product.price,
    };
  });
  
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const status = i < 30 ? 'pending' : i < 60 ? 'confirmed' : i < 110 ? 'delivered' : 'rejected';
  
  return {
    id: `ORD-${20260427 - i}-${String(i + 1).padStart(4, '0')}`,
    customerId: customer.id,
    customerName: customer.name,
    customerPhone: customer.phone || '+95 912345678',
    items,
    subtotal,
    total: subtotal,
    paymentMethod: PAYMENT_METHODS[i % PAYMENT_METHODS.length],
    paymentScreenshotUrl: 'https://images.unsplash.com/photo-1554224155-1696413565d3?w=800&q=80',
    shippingAddress: {
      fullName: customer.name,
      phone: customer.phone || '+95 912345678',
      addressLine: 'No 123, 45th Street',
      city: 'Yangon',
      township: 'Bahan',
    },
    status: status as any,
    rejectionReason: status === 'rejected' ? 'Screenshot mismatch' : undefined,
    createdAt: subDays(new Date(), i / 2).toISOString(),
    confirmedAt: status !== 'pending' ? subDays(new Date(), i / 2 - 0.1).toISOString() : undefined,
    deliveredAt: status === 'delivered' ? subDays(new Date(), i / 2 - 0.5).toISOString() : undefined,
    rejectedAt: status === 'rejected' ? subDays(new Date(), i / 2 - 0.1).toISOString() : undefined,
    note: i % 10 === 0 ? 'Fragile item, handle with care' : undefined,
    events: [
      {
        type: 'created',
        at: subDays(new Date(), i / 2).toISOString(),
        byStaffName: 'System'
      },
      ...(status !== 'pending' ? [{
        type: 'confirmed' as const,
        at: subDays(new Date(), i / 2 - 0.1).toISOString(),
        byStaffName: MOCK_STAFF[i % MOCK_STAFF.length].name
      }] : []),
      ...(status === 'delivered' ? [{
        type: 'delivered' as const,
        at: subDays(new Date(), i / 2 - 0.5).toISOString(),
        byStaffName: MOCK_STAFF[(i + 1) % MOCK_STAFF.length].name
      }] : []),
      ...(status === 'rejected' ? [{
        type: 'rejected' as const,
        at: subDays(new Date(), i / 2 - 0.1).toISOString(),
        byStaffName: MOCK_STAFF[i % MOCK_STAFF.length].name,
        metadata: { reason: 'Screenshot mismatch' }
      }] : [])
    ]
  };
});

// ── Payment Accounts ─────────────────────────────────────────────
export const MOCK_PAYMENT_ACCOUNTS: PaymentAccount[] = [
  { id: 'pa-1', method: 'kpay', displayName: 'KPay', number: '09912345678', accountName: 'Dahlia Wholesale', isActive: true, updatedAt: new Date().toISOString() },
  { id: 'pa-2', method: 'kbz_pay', displayName: 'KBZ Pay', number: '09412345678', accountName: 'Dahlia Wholesale', isActive: true, updatedAt: new Date().toISOString() },
  { id: 'pa-3', method: 'wave_pay', displayName: 'Wave Pay', number: '09712345678', accountName: 'Dahlia Wholesale', isActive: true, updatedAt: new Date().toISOString() },
];

// ── Banners ──────────────────────────────────────────────────────
export const MOCK_BANNERS: Banner[] = [
  { id: 'ban-1', imageUrl: 'https://images.unsplash.com/photo-1599643478123-53d71c5b050a?w=1200&q=80', titleEn: 'New Collection', titleMy: 'အသစ်ထွက်ဒီဇိုင်းများ', linkType: 'category', linkTargetId: 'cat-2', sortOrder: 1, isActive: true },
  { id: 'ban-2', imageUrl: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1200&q=80', titleEn: 'Special Offers', titleMy: 'ပရိုမိုးရှင်းပွဲ', linkType: 'none', sortOrder: 2, isActive: true },
];

// ── Audit Log ────────────────────────────────────────────────────
export const MOCK_AUDIT_LOG: AuditLogEntry[] = Array.from({ length: 200 }).map((_, i) => ({
  id: `audit-${i + 1}`,
  staffId: MOCK_STAFF[i % MOCK_STAFF.length].id,
  staffName: MOCK_STAFF[i % MOCK_STAFF.length].name,
  action: i % 10 === 0 ? 'product.update' : 'order.confirm',
  entityType: i % 10 === 0 ? 'product' : 'order',
  entityId: i % 10 === 0 ? MOCK_PRODUCTS[0].id : MOCK_ORDERS[0].id,
  createdAt: subDays(new Date(), i / 5).toISOString(),
}));

