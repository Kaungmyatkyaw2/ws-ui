'use client';

import React from 'react';
import { NavLink, useNavigate, useLocation } from '@/lib/router';
import { useTranslation } from 'react-i18next';
import { 
  LayoutDashboard, ShoppingBag, Package, Tag, Users, Image, CreditCard, 
  UserCog, History, Settings, LogOut, ChevronLeft, ChevronRight, Bell, 
  Globe, Search, TrendingUp
} from 'lucide-react';
import { useUIStore, useAuthStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { Toaster } from 'sonner';

const NAV_ITEMS: { icon: any; label: string; path: string; badge?: boolean }[] = [
  { icon: LayoutDashboard, label: 'nav.overview', path: '/overview' },
  { icon: TrendingUp, label: 'nav.revenue', path: '/revenue' },
  { icon: ShoppingBag, label: 'nav.orders', path: '/orders', badge: true },
  { icon: Package, label: 'nav.products', path: '/products' },
  { icon: Tag, label: 'nav.categories', path: '/categories' },
  { icon: Users, label: 'nav.customers', path: '/customers' },
  { icon: Image, label: 'nav.banners', path: '/banners' },
];

const OWNER_ITEMS: { icon: any; label: string; path: string; badge?: boolean }[] = [
  { icon: CreditCard, label: 'nav.paymentAccounts', path: '/payment-accounts' },
  { icon: UserCog, label: 'nav.staff', path: '/staff' },
  { icon: History, label: 'nav.auditLog', path: '/audit-log' },
];

function Sidebar() {
  const { sidebarCollapsed, toggleSidebar } = useUIStore();
  const { user } = useAuthStore();
  const { t } = useTranslation();
  
  const displayUser = user || { name: 'U Dahlia', role: 'owner' };
  const isOwner = displayUser.role === 'owner';
  const items = [
    ...NAV_ITEMS, 
    ...OWNER_ITEMS, 
    { icon: Settings, label: 'nav.settings', path: '/settings' }
  ];

  return (
    <aside className={cn(
      "fixed left-0 top-0 h-full bg-slate-900 text-slate-400 transition-all duration-300 z-50 border-r border-slate-800",
      sidebarCollapsed ? "w-20" : "w-64"
    )}>
      <div className="flex flex-col h-full">
        {/* Logo */}
        <div className="h-20 flex items-center px-6">
          <div className="flex items-center gap-3">
            <img 
              src="/logo.jpg" 
              alt="Dahlia Logo" 
              className={cn("h-10 w-auto transition-all", sidebarCollapsed && "h-8")}
              referrerPolicy="no-referrer"
            />
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-4 space-y-1">
          {items.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all group",
                isActive 
                  ? "bg-slate-800 text-white shadow-sm" 
                  : "text-slate-400 hover:text-white hover:bg-slate-800/50",
                sidebarCollapsed && "justify-center px-0"
              )}
              title={sidebarCollapsed ? t(item.label) : undefined}
            >
              <item.icon className={cn("h-5 w-5 shrink-0 opacity-70 group-hover:opacity-100 transition-opacity")} />
              {!sidebarCollapsed && <span>{t(item.label)}</span>}
              {!sidebarCollapsed && item.badge && (
                <div className="ml-auto w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.5)]" />
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom Section */}
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={toggleSidebar}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-400 hover:text-white transition-colors"
          >
            {sidebarCollapsed ? <ChevronRight className="h-5 w-5 mx-auto" /> : <><ChevronLeft className="h-5 w-5" /> <span>Collapse</span></>}
          </button>
        </div>
      </div>
    </aside>
  );
}

function Topbar() {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const displayUser = user || { name: 'U Dahlia', role: 'owner' };

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'my' : 'en';
    i18n.changeLanguage(newLang);
    document.documentElement.lang = newLang;
  };

  const breadcrumbs = location.pathname.split('/').filter(Boolean).map(segment => segment.charAt(0).toUpperCase() + segment.slice(1));

  return (
    <header className="h-20 bg-white border-b border-slate-200 sticky top-0 z-40 flex items-center justify-between px-8">
      <div className="flex flex-col">
        <nav className="flex items-center text-xs text-slate-400 font-bold uppercase">
          {breadcrumbs.map((crumb, i) => (
            <React.Fragment key={crumb}>
              {i > 0 && <span className="mx-1.5 text-slate-300">/</span>}
              <span className={i === breadcrumbs.length - 1 ? "text-indigo-600" : ""}>{crumb}</span>
            </React.Fragment>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden md:flex items-center bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 gap-2 focus-within:ring-1 focus-within:ring-indigo-500 transition-shadow">
          <Search className="h-4 w-4 text-slate-400" />
          <input type="text" placeholder="Search data..." className="bg-transparent border-none text-sm font-medium focus:outline-none w-32 lg:w-48" />
        </div>

        <button className="p-2.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 transition-colors relative">
          <Bell className="h-4 w-4" />
          <div className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-indigo-600 border-2 border-white" />
        </button>

        <button 
          onClick={toggleLanguage}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors text-xs font-bold text-slate-700"
        >
          <Globe className="h-4 w-4 text-slate-400" />
          {i18n.language === 'en' ? 'MY' : 'EN'}
        </button>

        <div className="h-8 w-px bg-slate-200 mx-1" />

        <div className="flex items-center gap-3">
          <div className="text-right hidden lg:block">
            <p className="text-sm font-bold text-slate-900 leading-none">{displayUser?.name}</p>
            <p className="text-xs text-slate-400 font-bold uppercase mt-1">{displayUser?.role}</p>
          </div>
          <div className="group relative">
            <button className="w-10 h-10 rounded-xl bg-indigo-50 border-2 border-indigo-100 flex items-center justify-center font-bold text-indigo-600 transition-transform active:scale-95">
               {displayUser?.name?.[0].toUpperCase()}
            </button>
            <div className="absolute right-0 mt-3 w-52 bg-white border border-slate-200 rounded-xl shadow-xl py-2 hidden group-hover:block z-50 animate-in fade-in slide-in-from-top-1">
               <div className="px-4 py-2 border-b border-slate-50 mb-1 lg:hidden">
                 <p className="text-sm font-bold text-slate-900 leading-none">{displayUser?.name}</p>
               </div>
               <button 
                onClick={() => navigate('/settings')}
                className="w-full text-left px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-indigo-600 flex items-center gap-2 transition-colors"
               >
                 <Settings className="h-4 w-4" /> {t('nav.settings')}
               </button>
               <button 
                onClick={() => { logout(); navigate('/login'); }}
                className="w-full text-left px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
               >
                 <LogOut className="h-4 w-4" /> {t('nav.logout')}
               </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { sidebarCollapsed } = useUIStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  // If no user, we still show the layout for exploration, but we could also 
  // just force login if we wanted strictness. For now, we prefer showing the UI.
  
  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />
      <div className={cn(
        "transition-all duration-300 min-h-screen flex flex-col",
        sidebarCollapsed ? "pl-20" : "pl-64"
      )}>
        <Topbar />
        <main className="flex-1 p-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
      <Toaster position="top-right" closeButton richColors />
    </div>
  );
}


