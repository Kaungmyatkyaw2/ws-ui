'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';

interface StatCardProps {
  label: string;
  value: string | number;
  helper?: string;
  isLoading?: boolean;
}

export function StatCard({ label, value, helper, isLoading }: StatCardProps) {
  if (isLoading) {
    return (
      <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm animate-pulse">
        <div className="h-3 w-20 bg-slate-100 rounded mb-4" />
        <div className="h-8 w-32 bg-slate-200 rounded mb-2" />
        <div className="h-2 w-16 bg-slate-50 rounded" />
      </div>
    );
  }

  return (
    <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm transition-all hover:scale-[1.02] hover:shadow-xl hover:shadow-indigo-50/50">
      <p className="text-base font-bold text-slate-500 uppercase font-display">{label}</p>
      <div className="text-4xl font-bold text-slate-900 uppercase">{value}</div>
      {helper && <p className="text-sm font-bold text-slate-400 uppercase mt-2 font-display">{helper}</p>}
    </div>
  );
}

export function CustomerStats({ 
  totalOrders, 
  totalSpent, 
  joinedDate,
  isLoading 
}: { 
  totalOrders: number; 
  totalSpent: number; 
  joinedDate: string;
  isLoading?: boolean;
}) {
  const { t } = useTranslation();
  const averageOrder = totalOrders > 0 ? (totalSpent / totalOrders).toLocaleString() : '—';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard 
        label={t('customers.totalOrders')} 
        value={totalOrders} 
        helper={t('customers.detail.allTime')}
        isLoading={isLoading}
      />
      <StatCard 
        label={t('customers.totalSpent')} 
        value={`${totalSpent.toLocaleString()} ${t('common.currency')}`} 
        helper={t('customers.detail.allTime')}
        isLoading={isLoading}
      />
      <StatCard 
        label={t('customers.detail.averageOrder')} 
        value={averageOrder !== '—' ? `${averageOrder} ${t('common.currency')}` : averageOrder} 
        helper={t('customers.detail.perOrder')}
        isLoading={isLoading}
      />
      <StatCard 
        label={t('customers.detail.memberSince')} 
        value={format(new Date(joinedDate), 'MMM yyyy')} 
        helper={format(new Date(joinedDate), 'PPP')}
        isLoading={isLoading}
      />
    </div>
  );
}

