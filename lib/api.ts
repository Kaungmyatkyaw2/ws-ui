import { 
  Order, OrderEvent, Product, Category, Customer, StaffUser, PaymentAccount, 
  Banner, AuditLogEntry, OverviewStats, PaginatedResult, 
  OrderStatus, PaymentMethod, Role, RevenueStats, MonthlyRevenue 
} from '@/types/admin';
import { 
  MOCK_ORDERS, MOCK_PRODUCTS, MOCK_CATEGORIES, MOCK_CUSTOMERS, 
  MOCK_STAFF, MOCK_BANNERS, MOCK_PAYMENT_ACCOUNTS, MOCK_AUDIT_LOG 
} from '@/constants/mock-data';
import { subDays, format, isAfter, startOfToday, isSameDay } from 'date-fns';

const delay = (ms = 350) => new Promise(r => setTimeout(r, ms));

// Using local clones to simulate mutations
let orders = [...MOCK_ORDERS];
let products = [...MOCK_PRODUCTS];
let categories = [...MOCK_CATEGORIES];
let customers = [...MOCK_CUSTOMERS];
let staff = [...MOCK_STAFF];
let banners = [...MOCK_BANNERS];
let paymentAccounts = [...MOCK_PAYMENT_ACCOUNTS];
let auditLogs = [...MOCK_AUDIT_LOG];

export const api = {
  // ── Auth ─────────────────────────────────────────────────────────
  async login(email: string, password: string): Promise<StaffUser> {
    await delay(600);
    const foundUser = staff.find(s => s.email === email);
    // Relaxed for exploration: any password works if user exists, 
    // or return owner if no user found
    return foundUser || staff[0];
  },

  async getCurrentUser(): Promise<StaffUser | null> {
    const saved = localStorage.getItem('dahlia_auth_user');
    return saved ? JSON.parse(saved) : null;
  },

  // ── Overview ─────────────────────────────────────────────────────
  async getOverview(): Promise<OverviewStats> {
    await delay(400);
    const today = startOfToday();
    const todayOrders = orders.filter(o => isSameDay(new Date(o.createdAt), today));
    const pendingOrders = orders.filter(o => o.status === 'pending');
    
    const revenueTrend = Array.from({ length: 30 }).map((_, i) => {
      const date = subDays(new Date(), 29 - i);
      const dayOrders = orders.filter(o => isSameDay(new Date(o.createdAt), date));
      return {
        date: format(date, 'MMM dd'),
        revenue: dayOrders.reduce((sum, o) => sum + o.total, 0),
        orderCount: dayOrders.length,
      };
    });

    return {
      revenueToday: todayOrders.reduce((sum, o) => sum + o.total, 0),
      revenueThisWeek: orders.filter(o => isAfter(new Date(o.createdAt), subDays(new Date(), 7))).reduce((sum, o) => sum + o.total, 0),
      revenueThisMonth: orders.filter(o => isAfter(new Date(o.createdAt), subDays(new Date(), 30))).reduce((sum, o) => sum + o.total, 0),
      ordersToday: todayOrders.length,
      ordersPendingReview: pendingOrders.length,
      newCustomersThisMonth: customers.filter(c => isAfter(new Date(c.createdAt), subDays(new Date(), 30))).length,
      lowStockProducts: products.filter(p => {
        const stock = p.hasVariants ? (p.variants?.reduce((sum, v) => sum + v.stock, 0) || 0) : p.stock;
        return stock <= 5;
      }).length,
      revenueTrend,
      topProducts: products.slice(0, 5).map(p => ({
        product: p,
        soldCount: 15 + Math.floor(Math.random() * 20),
        revenue: p.price * (15 + Math.floor(Math.random() * 20)),
      })),
      recentOrders: orders.slice(0, 5),
    };
  },
  
  async getRevenueStats(): Promise<RevenueStats> {
    await delay(500);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const breakdown: MonthlyRevenue[] = months.map((month, i) => ({
      month,
      revenue: 800000 + Math.floor(Math.random() * 500000) + (i * 50000),
      orders: 120 + Math.floor(Math.random() * 80) + (i * 10),
      customers: 40 + Math.floor(Math.random() * 30) + (i * 5),
    }));

    const totalRevenue = breakdown.reduce((sum, m) => sum + m.revenue, 0);
    const lastMonth = breakdown[breakdown.length - 1];
    const prevMonth = breakdown[breakdown.length - 2];
    const growth = ((lastMonth.revenue - prevMonth.revenue) / prevMonth.revenue) * 100;

    return {
      totalRevenue,
      monthlyGrowth: growth,
      averageOrderValue: totalRevenue / breakdown.reduce((sum, m) => sum + m.orders, 0),
      revenueBySource: [
        { source: 'KBZ Pay', amount: totalRevenue * 0.45 },
        { source: 'KPay', amount: totalRevenue * 0.35 },
        { source: 'Wave Pay', amount: totalRevenue * 0.20 },
      ],
      monthlyBreakdown: breakdown,
    };
  },

  // ── Orders ───────────────────────────────────────────────────────
  async listOrders(params: {
    page?: number; pageSize?: number;
    status?: OrderStatus | OrderStatus[];
    paymentMethod?: PaymentMethod;
    search?: string;
  }): Promise<PaginatedResult<Order>> {
    await delay();
    let filtered = [...orders];
    
    if (params.status) {
      const statusArr = Array.isArray(params.status) ? params.status : [params.status];
      filtered = filtered.filter(o => statusArr.includes(o.status));
    }
    
    if (params.search) {
      const q = params.search.toLowerCase();
      filtered = filtered.filter(o => 
        o.id.toLowerCase().includes(q) || 
        o.customerName.toLowerCase().includes(q) || 
        o.customerPhone.includes(q)
      );
    }

    const page = params.page || 1;
    const pageSize = params.pageSize || 20;
    
    return {
      data: filtered.slice((page - 1) * pageSize, page * pageSize),
      total: filtered.length,
      page,
      pageSize
    };
  },

  async getOrder(id: string): Promise<Order | null> {
    await delay();
    return orders.find(o => o.id === id) || null;
  },

  async confirmOrder(id: string): Promise<Order> {
    await delay();
    const idx = orders.findIndex(o => o.id === id);
    if (idx === -1) throw new Error('Order not found');
    const currentUser = JSON.parse(localStorage.getItem('dahlia_auth_user') || '{}');
    
    const event: OrderEvent = {
      type: 'confirmed',
      at: new Date().toISOString(),
      byStaffId: currentUser.id,
      byStaffName: currentUser.name
    };

    orders[idx] = { 
      ...orders[idx], 
      status: 'confirmed', 
      confirmedAt: event.at,
      handledByStaffId: currentUser.id,
      handledByStaffName: currentUser.name,
      events: [...(orders[idx].events || []), event]
    };
    return orders[idx];
  },

  async rejectOrder(id: string, reason: string): Promise<Order> {
    await delay();
    const idx = orders.findIndex(o => o.id === id);
    if (idx === -1) throw new Error('Order not found');
    const currentUser = JSON.parse(localStorage.getItem('dahlia_auth_user') || '{}');
    
    const event: OrderEvent = {
      type: 'rejected',
      at: new Date().toISOString(),
      byStaffId: currentUser.id,
      byStaffName: currentUser.name,
      metadata: { reason }
    };

    orders[idx] = { 
      ...orders[idx], 
      status: 'rejected', 
      rejectedAt: event.at, 
      rejectionReason: reason,
      handledByStaffId: currentUser.id,
      handledByStaffName: currentUser.name,
      events: [...(orders[idx].events || []), event]
    };
    return orders[idx];
  },

  async markPacked(id: string): Promise<Order> {
    await delay();
    const idx = orders.findIndex(o => o.id === id);
    if (idx === -1) throw new Error('Order not found');
    const currentUser = JSON.parse(localStorage.getItem('dahlia_auth_user') || '{}');
    
    const event: OrderEvent = {
      type: 'packed',
      at: new Date().toISOString(),
      byStaffId: currentUser.id,
      byStaffName: currentUser.name
    };

    orders[idx] = { 
      ...orders[idx], 
      status: 'packed', 
      packedAt: event.at,
      handledByStaffId: currentUser.id,
      handledByStaffName: currentUser.name,
      events: [...(orders[idx].events || []), event]
    };
    return orders[idx];
  },

  async markShipped(id: string, trackingNote?: string): Promise<Order> {
    await delay();
    const idx = orders.findIndex(o => o.id === id);
    if (idx === -1) throw new Error('Order not found');
    const currentUser = JSON.parse(localStorage.getItem('dahlia_auth_user') || '{}');
    
    const event: OrderEvent = {
      type: 'shipped',
      at: new Date().toISOString(),
      byStaffId: currentUser.id,
      byStaffName: currentUser.name,
      metadata: { trackingNote }
    };

    orders[idx] = { 
      ...orders[idx], 
      status: 'shipped', 
      shippedAt: event.at,
      trackingNote,
      handledByStaffId: currentUser.id,
      handledByStaffName: currentUser.name,
      events: [...(orders[idx].events || []), event]
    };
    return orders[idx];
  },

  async markDelivered(id: string): Promise<Order> {
    await delay();
    const idx = orders.findIndex(o => o.id === id);
    if (idx === -1) throw new Error('Order not found');
    const currentUser = JSON.parse(localStorage.getItem('dahlia_auth_user') || '{}');
    
    const event: OrderEvent = {
      type: 'delivered',
      at: new Date().toISOString(),
      byStaffId: currentUser.id,
      byStaffName: currentUser.name
    };

    orders[idx] = { 
      ...orders[idx], 
      status: 'delivered', 
      deliveredAt: event.at,
      handledByStaffId: currentUser.id,
      handledByStaffName: currentUser.name,
      events: [...(orders[idx].events || []), event]
    };
    return orders[idx];
  },

  async updateOrderNote(id: string, note: string): Promise<Order> {
    await delay();
    const idx = orders.findIndex(o => o.id === id);
    if (idx === -1) throw new Error('Order not found');
    const currentUser = JSON.parse(localStorage.getItem('dahlia_auth_user') || '{}');
    
    const event: OrderEvent = {
      type: 'note_updated',
      at: new Date().toISOString(),
      byStaffId: currentUser.id,
      byStaffName: currentUser.name,
      metadata: { previousNote: orders[idx].internalNote }
    };

    orders[idx] = { 
      ...orders[idx], 
      internalNote: note,
      internalNoteUpdatedAt: event.at,
      internalNoteUpdatedByStaffId: currentUser.id,
      internalNoteUpdatedByStaffName: currentUser.name,
      events: [...(orders[idx].events || []), event]
    };
    return orders[idx];
  },

  async deleteOrder(id: string): Promise<void> {
    await delay();
    orders = orders.filter(o => o.id !== id);
  },

  async getCustomerOrderStats(customerId: string, excludingOrderId?: string): Promise<{
    previousCount: number;
    deliveredCount: number;
    rejectedCount: number;
    lifetimeSpent: number;
    isFirstOrder: boolean;
    joinedAt: string;
  }> {
    await delay();
    const customerOrders = orders.filter(o => o.customerId === customerId && o.id !== excludingOrderId);
    const customer = customers.find(c => c.id === customerId);

    return {
      previousCount: customerOrders.length,
      deliveredCount: customerOrders.filter(o => o.status === 'delivered').length,
      rejectedCount: customerOrders.filter(o => o.status === 'rejected').length,
      lifetimeSpent: customerOrders.filter(o => o.status !== 'rejected').reduce((sum, o) => sum + o.total, 0),
      isFirstOrder: customerOrders.length === 0,
      joinedAt: customer?.createdAt || new Date().toISOString()
    };
  },

  // ── Products ─────────────────────────────────────────────────────
  async listProducts(params: { categoryId?: string; search?: string; pageSize?: number }): Promise<PaginatedResult<Product>> {
    await delay();
    let filtered = [...products];
    if (params.categoryId) filtered = filtered.filter(p => p.categoryId === params.categoryId);
    if (params.search) {
      const q = params.search.toLowerCase();
      filtered = filtered.filter(p => p.nameEn.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q));
    }
    const pageSize = params.pageSize || filtered.length;
    return { data: filtered.slice(0, pageSize), total: filtered.length, page: 1, pageSize };
  },

  async getProduct(id: string): Promise<Product | null> {
    await delay();
    return products.find(p => p.id === id) || null;
  },

  async createProduct(input: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> {
    await delay();
    const newProduct: Product = {
      ...input,
      id: Math.random().toString(36).substring(7),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    products.push(newProduct);

    const currentUser = JSON.parse(localStorage.getItem('dahlia_auth_user') || '{}');
    this.createAuditLog({
      staffId: currentUser.id || 'unknown',
      staffName: currentUser.name || 'Unknown',
      action: 'product.created',
      entityType: 'product',
      entityId: newProduct.id,
      metadata: { name: newProduct.nameEn, sku: newProduct.sku }
    });

    return newProduct;
  },

  async updateProduct(id: string, patch: Partial<Product>): Promise<Product> {
    await delay();
    const idx = products.findIndex(p => p.id === id);
    if (idx === -1) throw new Error('Product not found');
    
    products[idx] = { 
      ...products[idx], 
      ...patch, 
      updatedAt: new Date().toISOString() 
    };

    const currentUser = JSON.parse(localStorage.getItem('dahlia_auth_user') || '{}');
    this.createAuditLog({
      staffId: currentUser.id || 'unknown',
      staffName: currentUser.name || 'Unknown',
      action: 'product.updated',
      entityType: 'product',
      entityId: id,
      metadata: { patch }
    });

    return products[idx];
  },

  async deleteProduct(id: string): Promise<void> {
    await delay();
    const product = products.find(p => p.id === id);
    if (!product) throw new Error('Product not found');
    
    products = products.filter(p => p.id !== id);

    const currentUser = JSON.parse(localStorage.getItem('dahlia_auth_user') || '{}');
    this.createAuditLog({
      staffId: currentUser.id || 'unknown',
      staffName: currentUser.name || 'Unknown',
      action: 'product.deleted',
      entityType: 'product',
      entityId: id,
      metadata: { name: product.nameEn, snapshot: product }
    });
  },

  async duplicateProduct(id: string): Promise<Product> {
    await delay(500);
    const original = products.find(p => p.id === id);
    if (!original) throw new Error('Product not found');

    const newProduct: Product = {
      ...original,
      id: Math.random().toString(36).substring(7),
      sku: `${original.sku}-COPY-${Math.floor(Math.random() * 1000)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    products.push(newProduct);

    const currentUser = JSON.parse(localStorage.getItem('dahlia_auth_user') || '{}');
    this.createAuditLog({
      staffId: currentUser.id || 'unknown',
      staffName: currentUser.name || 'Unknown',
      action: 'product.created', // Logged as created
      entityType: 'product',
      entityId: newProduct.id,
      metadata: { name: newProduct.nameEn, sku: newProduct.sku, duplicatedFrom: id }
    });

    return newProduct;
  },

  // ── Categories ───────────────────────────────────────────────────
  async listCategories(): Promise<Category[]> {
    return [...categories].sort((a, b) => a.sortOrder - b.sortOrder);
  },

  async createCategory(input: Omit<Category, 'id' | 'productCount'>): Promise<Category> {
    await delay();
    const newCategory: Category = {
      ...input,
      id: Math.random().toString(36).substring(7),
      productCount: 0,
      sortOrder: categories.length > 0 ? Math.max(...categories.map(c => c.sortOrder)) + 1 : 0
    };
    categories.push(newCategory);
    
    // Log
    const currentUser = JSON.parse(localStorage.getItem('dahlia_auth_user') || '{}');
    this.createAuditLog({
      staffId: currentUser.id || 'unknown',
      staffName: currentUser.name || 'Unknown',
      action: 'category.created',
      entityType: 'category',
      entityId: newCategory.id,
      metadata: { name: newCategory.nameEn }
    });

    return newCategory;
  },

  async updateCategory(id: string, patch: Partial<Category>): Promise<Category> {
    await delay();
    const idx = categories.findIndex(c => c.id === id);
    if (idx === -1) throw new Error('Category not found');
    
    categories[idx] = { ...categories[idx], ...patch };

    // Log
    const currentUser = JSON.parse(localStorage.getItem('dahlia_auth_user') || '{}');
    this.createAuditLog({
      staffId: currentUser.id || 'unknown',
      staffName: currentUser.name || 'Unknown',
      action: 'category.updated',
      entityType: 'category',
      entityId: id,
      metadata: { patch }
    });

    return categories[idx];
  },

  async deleteCategory(id: string): Promise<void> {
    await delay();
    const cat = categories.find(c => c.id === id);
    if (!cat) throw new Error('Category not found');
    
    categories = categories.filter(c => c.id !== id);

    // Log
    const currentUser = JSON.parse(localStorage.getItem('dahlia_auth_user') || '{}');
    this.createAuditLog({
      staffId: currentUser.id || 'unknown',
      staffName: currentUser.name || 'Unknown',
      action: 'category.deleted',
      entityType: 'category',
      entityId: id,
      metadata: { name: cat.nameEn }
    });
  },

  async reorderCategories(orderedIds: string[]): Promise<void> {
    await delay();
    orderedIds.forEach((id, index) => {
      const idx = categories.findIndex(c => c.id === id);
      if (idx !== -1) {
        categories[idx] = { ...categories[idx], sortOrder: index };
      }
    });

    // Log
    const currentUser = JSON.parse(localStorage.getItem('dahlia_auth_user') || '{}');
    this.createAuditLog({
      staffId: currentUser.id || 'unknown',
      staffName: currentUser.name || 'Unknown',
      action: 'category.reordered',
      entityType: 'category',
      entityId: 'all',
      metadata: { orderedIds }
    });
  },

  // ── Banners ──────────────────────────────────────────────────────
  async listBanners(): Promise<Banner[]> {
    await delay();
    return [...banners].sort((a, b) => a.sortOrder - b.sortOrder);
  },

  async createBanner(input: Omit<Banner, 'id'>): Promise<Banner> {
    await delay();
    const newBanner: Banner = {
      ...input,
      id: Math.random().toString(36).substring(7),
      sortOrder: banners.length > 0 ? Math.max(...banners.map(b => b.sortOrder)) + 1 : 0
    };
    banners.push(newBanner);

    // Log
    const currentUser = JSON.parse(localStorage.getItem('dahlia_auth_user') || '{}');
    this.createAuditLog({
      staffId: currentUser.id || 'unknown',
      staffName: currentUser.name || 'Unknown',
      action: 'banner.created',
      entityType: 'banner',
      entityId: newBanner.id,
      metadata: { title: newBanner.titleEn }
    });

    return newBanner;
  },

  async updateBanner(id: string, patch: Partial<Banner>): Promise<Banner> {
    await delay();
    const idx = banners.findIndex(b => b.id === id);
    if (idx === -1) throw new Error('Banner not found');
    
    banners[idx] = { ...banners[idx], ...patch };

    // Log
    const currentUser = JSON.parse(localStorage.getItem('dahlia_auth_user') || '{}');
    this.createAuditLog({
      staffId: currentUser.id || 'unknown',
      staffName: currentUser.name || 'Unknown',
      action: 'banner.updated',
      entityType: 'banner',
      entityId: id,
      metadata: { patch }
    });

    return banners[idx];
  },

  async deleteBanner(id: string): Promise<void> {
    await delay();
    const banner = banners.find(b => b.id === id);
    if (!banner) throw new Error('Banner not found');
    
    banners = banners.filter(b => b.id !== id);

    // Log
    const currentUser = JSON.parse(localStorage.getItem('dahlia_auth_user') || '{}');
    this.createAuditLog({
      staffId: currentUser.id || 'unknown',
      staffName: currentUser.name || 'Unknown',
      action: 'banner.deleted',
      entityType: 'banner',
      entityId: id,
      metadata: { title: banner.titleEn }
    });
  },

  async reorderBanners(orderedIds: string[]): Promise<void> {
    await delay();
    orderedIds.forEach((id, index) => {
      const idx = banners.findIndex(b => b.id === id);
      if (idx !== -1) {
        banners[idx] = { ...banners[idx], sortOrder: index };
      }
    });

    // Log
    const currentUser = JSON.parse(localStorage.getItem('dahlia_auth_user') || '{}');
    this.createAuditLog({
      staffId: currentUser.id || 'unknown',
      staffName: currentUser.name || 'Unknown',
      action: 'banner.reordered',
      entityType: 'banner',
      entityId: 'all',
      metadata: { orderedIds }
    });
  },

  // ── Staff ────────────────────────────────────────────────────────
  async listStaff(): Promise<StaffUser[]> {
    await delay();
    return [...staff].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  async createStaff(input: { name: string; email: string; phone?: string; role: Role; password: string }): Promise<StaffUser> {
    await delay();
    const newStaff: StaffUser = {
      id: Math.random().toString(36).substring(7),
      name: input.name,
      email: input.email,
      phone: input.phone,
      role: input.role,
      status: 'active',
      createdAt: new Date().toISOString()
    };
    staff.push(newStaff);

    const currentUser = JSON.parse(localStorage.getItem('dahlia_auth_user') || '{}');
    this.createAuditLog({
      staffId: currentUser.id || 'unknown',
      staffName: currentUser.name || 'Unknown',
      action: 'staff.created',
      entityType: 'staff',
      entityId: newStaff.id,
      metadata: { name: newStaff.name, role: newStaff.role }
    });

    return newStaff;
  },

  async updateStaff(id: string, patch: Partial<Pick<StaffUser, 'name' | 'phone' | 'role' | 'status'>>): Promise<StaffUser> {
    await delay();
    const idx = staff.findIndex(s => s.id === id);
    if (idx === -1) throw new Error('Staff not found');
    
    staff[idx] = { ...staff[idx], ...patch };

    const currentUser = JSON.parse(localStorage.getItem('dahlia_auth_user') || '{}');
    this.createAuditLog({
      staffId: currentUser.id || 'unknown',
      staffName: currentUser.name || 'Unknown',
      action: 'staff.updated',
      entityType: 'staff',
      entityId: id,
      metadata: { patch }
    });

    return staff[idx];
  },

  async resetStaffPassword(id: string, newPassword: string): Promise<void> {
    await delay();
    const user = staff.find(s => s.id === id);
    if (!user) throw new Error('Staff not found');

    const currentUser = JSON.parse(localStorage.getItem('dahlia_auth_user') || '{}');
    this.createAuditLog({
      staffId: currentUser.id || 'unknown',
      staffName: currentUser.name || 'Unknown',
      action: 'staff.password_reset',
      entityType: 'staff',
      entityId: id,
      metadata: { name: user.name }
    });
  },

  async updateProfile(patch: { name?: string; phone?: string }): Promise<StaffUser> {
    await delay();
    const saved = localStorage.getItem('dahlia_auth_user');
    const currentUser = saved ? JSON.parse(saved) : staff[0];

    const idx = staff.findIndex(s => s.id === currentUser.id);
    if (idx === -1) throw new Error('User not found');

    staff[idx] = { ...staff[idx], ...patch };
    const updatedUser = staff[idx];
    
    // Sync local storage
    localStorage.setItem('dahlia_auth_user', JSON.stringify(updatedUser));

    this.createAuditLog({
      staffId: updatedUser.id,
      staffName: updatedUser.name,
      action: 'settings.profile_updated',
      entityType: 'staff',
      entityId: updatedUser.id,
      metadata: { patch }
    });

    return updatedUser;
  },

  async changePassword(currentPw: string, newPw: string): Promise<void> {
    await delay(800);
    const saved = localStorage.getItem('dahlia_auth_user');
    const currentUser = saved ? JSON.parse(saved) : staff[0];

    // In a real app, verify currentPw here.
    if (currentPw === 'wrong') throw new Error('Current password is incorrect');

    this.createAuditLog({
      staffId: currentUser.id,
      staffName: currentUser.name,
      action: 'settings.password_changed',
      entityType: 'staff',
      entityId: currentUser.id
    });
  },

  async listAuditLog(params: {
    page?: number;
    pageSize?: number;
    staffId?: string[];
    entityType?: string[];
    action?: string[];
    dateFrom?: string;
    dateTo?: string;
  }): Promise<PaginatedResult<AuditLogEntry>> {
    await delay(300);
    let filtered = [...auditLogs].sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    if (params.staffId?.length) {
      filtered = filtered.filter(item => params.staffId?.includes(item.staffId));
    }
    if (params.entityType?.length) {
      filtered = filtered.filter(item => params.entityType?.includes(item.entityType));
    }
    if (params.action?.length) {
      filtered = filtered.filter(item => params.action?.includes(item.action));
    }
    if (params.dateFrom) {
      const from = new Date(params.dateFrom).getTime();
      filtered = filtered.filter(item => new Date(item.createdAt).getTime() >= from);
    }
    if (params.dateTo) {
      const to = new Date(params.dateTo).getTime();
      filtered = filtered.filter(item => new Date(item.createdAt).getTime() <= to);
    }

    const page = params.page || 1;
    const pageSize = params.pageSize || 20;
    const start = (page - 1) * pageSize;
    const end = start + pageSize;

    return {
      data: filtered.slice(start, end),
      total: filtered.length,
      page,
      pageSize
    };
  },

  async deleteStaff(id: string): Promise<void> {
    await delay();
    const user = staff.find(s => s.id === id);
    if (!user) throw new Error('Staff not found');
    
    staff = staff.filter(s => s.id !== id);

    const currentUser = JSON.parse(localStorage.getItem('dahlia_auth_user') || '{}');
    this.createAuditLog({
      staffId: currentUser.id || 'unknown',
      staffName: currentUser.name || 'Unknown',
      action: 'staff.deleted',
      entityType: 'staff',
      entityId: id,
      metadata: { name: user.name }
    });
  },

  // ── Customers ────────────────────────────────────────────────────
  async listCustomers(params: { 
    page?: number; pageSize?: number;
    search?: string; isBlocked?: boolean;
    authProvider?: 'google' | 'apple' | 'phone';
    sortBy?: 'createdAt' | 'totalSpent' | 'totalOrders' | 'lastOrderAt';
    sortDir?: 'asc' | 'desc';
  }): Promise<PaginatedResult<Customer>> {
    await delay();
    let filtered = [...customers];

    if (params.search) {
      const q = params.search.toLowerCase();
      filtered = filtered.filter(c => 
        c.name.toLowerCase().includes(q) || 
        c.phone?.includes(q) || 
        c.email?.includes(q)
      );
    }

    if (params.isBlocked !== undefined) {
      filtered = filtered.filter(c => c.isBlocked === params.isBlocked);
    }

    if (params.authProvider) {
      filtered = filtered.filter(c => c.authProvider === params.authProvider);
    }

    if (params.sortBy) {
      const dir = params.sortDir === 'asc' ? 1 : -1;
      filtered.sort((a, b) => {
        const valA = a[params.sortBy!] || '';
        const valB = b[params.sortBy!] || '';
        if (valA < valB) return -1 * dir;
        if (valA > valB) return 1 * dir;
        return 0;
      });
    } else {
      // Default sort lastOrderAt desc
      filtered.sort((a, b) => {
        const valA = a.lastOrderAt || '';
        const valB = b.lastOrderAt || '';
        if (valA < valB) return 1;
        if (valA > valB) return -1;
        return 0;
      });
    }

    const page = params.page || 1;
    const pageSize = params.pageSize || 20;
    
    return { 
      data: filtered.slice((page - 1) * pageSize, page * pageSize), 
      total: filtered.length, 
      page, 
      pageSize 
    };
  },
  
  async getCustomer(id: string): Promise<Customer | null> {
    await delay();
    return customers.find(c => c.id === id) || null;
  },

  async getCustomerOrders(id: string): Promise<Order[]> {
    await delay();
    return orders.filter(o => o.customerId === id).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  async setCustomerBlocked(id: string, blocked: boolean): Promise<Customer> {
    await delay();
    const idx = customers.findIndex(c => c.id === id);
    if (idx === -1) throw new Error('Customer not found');
    
    customers[idx] = { ...customers[idx], isBlocked: blocked };

    // Log
    const currentUser = JSON.parse(localStorage.getItem('dahlia_auth_user') || '{}');
    this.createAuditLog({
      staffId: currentUser.id || 'unknown',
      staffName: currentUser.name || 'Unknown',
      action: blocked ? 'customer.blocked' : 'customer.unblocked',
      entityType: 'customer',
      entityId: id,
      metadata: { name: customers[idx].name }
    });

    return customers[idx];
  },

  // ── Payment ──────────────────────────────────────────────────────
  async listPaymentAccounts(): Promise<PaymentAccount[]> {
    return paymentAccounts;
  },

  async updatePaymentAccount(id: string, patch: Partial<PaymentAccount>): Promise<PaymentAccount> {
    await delay();
    const idx = paymentAccounts.findIndex(p => p.id === id);
    if (idx === -1) throw new Error('Account not found');
    
    paymentAccounts[idx] = { 
      ...paymentAccounts[idx], 
      ...patch, 
      updatedAt: new Date().toISOString() 
    };

    // Log this action
    const currentUser = JSON.parse(localStorage.getItem('dahlia_auth_user') || '{}');
    this.createAuditLog({
      staffId: currentUser.id || 'unknown',
      staffName: currentUser.name || 'Unknown',
      action: `payment.account_updated`,
      entityType: 'payment',
      entityId: id,
      metadata: { patch }
    });

    return paymentAccounts[idx];
  },

  // ── Audit Log ────────────────────────────────────────────────────
  async createAuditLog(entry: Omit<AuditLogEntry, 'id' | 'createdAt'>): Promise<AuditLogEntry> {
    const newEntry: AuditLogEntry = {
      ...entry,
      id: Math.random().toString(36).substring(7),
      createdAt: new Date().toISOString()
    };
    auditLogs.unshift(newEntry);
    return newEntry;
  },

  // ── Notifications ────────────────────────────────────────────────
  async pollPendingOrderCount(): Promise<{ pendingCount: number }> {
    return { pendingCount: orders.filter(o => o.status === 'pending').length };
  }
};

