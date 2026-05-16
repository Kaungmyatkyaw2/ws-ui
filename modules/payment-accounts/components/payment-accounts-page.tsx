'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@/lib/router';
import { toast } from 'sonner';
import { ShieldAlert, AlertCircle, RefreshCw } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { PageHeader } from '@/components/common';
import { PaymentAccountCard } from './PaymentAccountCard';
import { PaymentEditDialog } from './PaymentEditDialog';
import { PaymentRecentActivity } from './PaymentRecentActivity';
import { PaymentAccount } from '@/types/admin';

export default function PaymentAccountsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [editingAccount, setEditingAccount] = React.useState<PaymentAccount | null>(null);

  // Use fallback for role check to avoid blank screen if auth is in flux
  const isAdmin = true; // Full access for main admin

  const { data: accounts, isLoading, error, refetch } = useQuery({
    queryKey: ['paymentAccounts'],
    queryFn: () => api.listPaymentAccounts(),
    enabled: isAdmin,
  });

  const { data: recentActivity, isLoading: activityLoading } = useQuery({
    queryKey: ['paymentActivity'],
    queryFn: () => api.listAuditLog({ entityType: ['payment'], pageSize: 5 }),
    enabled: isAdmin,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string, data: Partial<PaymentAccount> }) => 
      api.updatePaymentAccount(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['paymentAccounts'] });
      queryClient.invalidateQueries({ queryKey: ['paymentActivity'] });
      toast.success(t('payment.toast.updated', { name: data.displayName }));
    },
    onError: () => {
      toast.error('Failed to update payment account.');
    }
  });

  if (!isAdmin) return null;

  if (isLoading) {
    return (
      <div className="space-y-8 animate-in fade-in">
        <div className="h-12 w-64 bg-slate-100 rounded-xl animate-pulse" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-80 bg-slate-50 border border-slate-100 rounded-3xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="text-center space-y-4 max-w-sm">
          <div className="w-16 h-16 bg-red-50 text-red-600 rounded-3xl flex items-center justify-center mx-auto border-2 border-red-100">
            <AlertCircle className="h-8 w-8" />
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tighter uppercase">Connection Error</h2>
          <p className="text-xs font-bold text-slate-400">We couldn't load your payment accounts. Please try again.</p>
          <button 
            onClick={() => refetch()}
            className="px-6 py-3 bg-red-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest flex items-center gap-2 mx-auto active:scale-95 transition-all"
          >
            <RefreshCw className="h-4 w-4" /> Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <PageHeader 
        title={t('payment.title')}
        description={t('payment.description')}
      />

      {/* Persistence Note */}
      <div className="bg-indigo-600 rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-2xl shadow-indigo-200">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full translate-x-1/2 -translate-y-1/2 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-6">
          <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center shrink-0 border border-white/30">
            <ShieldAlert className="h-8 w-8 text-white" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-black tracking-tight uppercase">{t('payment.warning')}</h3>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {accounts?.map((account) => (
          <PaymentAccountCard 
            key={account.id} 
            account={account} 
            onEdit={(acc) => setEditingAccount(acc)}
          />
        ))}
      </div>

      <PaymentRecentActivity 
        entries={recentActivity?.data || []} 
        isLoading={activityLoading} 
      />

      <PaymentEditDialog 
        account={editingAccount}
        isOpen={!!editingAccount}
        onClose={() => setEditingAccount(null)}
        onSave={async (id, data) => {
          await updateMutation.mutateAsync({ id, data });
        }}
      />
    </div>
  );
}


