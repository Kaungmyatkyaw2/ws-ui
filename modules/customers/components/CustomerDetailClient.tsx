'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, useNavigate } from '@/lib/router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { format } from 'date-fns';
import { PageHeader } from '@/components/common';
import { CustomerStats } from './CustomerStats';
import { CustomerOrdersTab } from './CustomerOrdersTab';
import { CustomerProfileTab } from './CustomerProfileTab';
import { CustomerContactCard, CustomerAccountCard } from './CustomerSidebarCards';
import { BlockCustomerDialog } from './BlockCustomerDialog';
import { useAuthStore } from '@/lib/store';
import { toast } from 'sonner';
import { Loader2, UserX, ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

export function CustomerDetailClient() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const canBlock = user?.role === 'owner' || user?.role === 'manager';

  const [activeTab, setActiveTab] = React.useState<'orders' | 'profile'>('orders');
  const [isBlockDialogOpen, setIsBlockDialogOpen] = React.useState(false);

  // Queries
  const { data: customer, isLoading: isLoadingCustomer } = useQuery({
    queryKey: ['customer', id],
    queryFn: () => api.getCustomer(id!),
    enabled: !!id
  });

  const { data: orders, isLoading: isLoadingOrders } = useQuery({
    queryKey: ['customer-orders', id],
    queryFn: () => api.getCustomerOrders(id!),
    enabled: !!id
  });

  // Mutations
  const blockMutation = useMutation({
    mutationFn: (blocked: boolean) => api.setCustomerBlocked(id!, blocked),
    onSuccess: (data) => {
      queryClient.setQueryData(['customer', id], data);
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      toast.success(data.isBlocked ? t('customers.block.blockedToast') : t('customers.block.unblockedToast'));
      setIsBlockDialogOpen(false);
    }
  });

  if (isLoadingCustomer) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-16 h-16 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin" />
        <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] animate-pulse">Fetching details...</p>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm mx-auto max-w-lg mt-12">
        <div className="w-24 h-24 bg-red-50 rounded-[2.5rem] flex items-center justify-center text-red-500 mb-8 border-2 border-red-100">
          <UserX className="h-12 w-12" />
        </div>
        <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase mb-4">{t('customers.detail.notFound.title')}</h2>
        <p className="text-slate-400 font-bold mb-8 max-w-xs">{t('customers.detail.notFound.description')}</p>
        <button 
          onClick={() => navigate('/customers')}
          className="h-14 px-10 rounded-2xl bg-indigo-600 text-white font-black uppercase tracking-widest text-xs shadow-xl shadow-indigo-100 hover:bg-indigo-700 active:scale-95 transition-all flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" /> {t('customers.detail.notFound.back')}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-20">
      <PageHeader 
        title={customer.name}
        description={t('customers.detail.joined', { time: format(new Date(customer.createdAt), 'PPP') })}
      />

      {/* Stats */}
      <CustomerStats 
        totalOrders={customer.totalOrders}
        totalSpent={customer.totalSpent}
        joinedDate={customer.createdAt}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
            {/* Tabs Header */}
            <div className="flex border-b border-slate-50">
              <button 
                onClick={() => setActiveTab('orders')}
                className={cn(
                  "flex-1 py-6 text-base font-bold uppercase transition-all relative font-display",
                  activeTab === 'orders' ? "text-indigo-600" : "text-slate-400 hover:text-slate-600"
                )}
              >
                {t('customers.detail.tabsOrders')}
                {activeTab === 'orders' && <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-indigo-600 rounded-full" />}
              </button>
              <button 
                onClick={() => setActiveTab('profile')}
                className={cn(
                  "flex-1 py-6 text-base font-bold uppercase transition-all relative font-display",
                  activeTab === 'profile' ? "text-indigo-600" : "text-slate-400 hover:text-slate-600"
                )}
              >
                {t('customers.detail.tabsProfile')}
                {activeTab === 'profile' && <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-indigo-600 rounded-full" />}
              </button>
            </div>

            {/* Tab Content */}
            <div className="min-h-[400px]">
              {activeTab === 'orders' ? (
                <CustomerOrdersTab orders={orders || []} isLoading={isLoadingOrders} />
              ) : (
                <CustomerProfileTab customer={customer} />
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <CustomerContactCard customer={customer} />
          <CustomerAccountCard 
            customer={customer} 
            canBlock={canBlock} 
            onBlock={() => setIsBlockDialogOpen(true)} 
            isPending={blockMutation.isPending}
          />
        </div>
      </div>

      <BlockCustomerDialog 
        customer={customer}
        isOpen={isBlockDialogOpen}
        isLoading={blockMutation.isPending}
        onClose={() => setIsBlockDialogOpen(false)}
        onConfirm={() => blockMutation.mutate(!customer.isBlocked)}
      />
    </div>
  );
}


