'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { Search, Filter, Download, MoreHorizontal, ExternalLink } from 'lucide-react';
import { api } from '@/lib/api';
import { PageHeader, StatusBadge } from '@/components/common';
import { formatCurrency, cn } from '@/lib/utils';
import { Link, useSearchParams } from '@/lib/router';
import { OrderStatus } from '@/types/admin';

export default function OrdersPage() {
  const { t, i18n } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = (searchParams.get('status') as OrderStatus) || 'all';

  const { data: result, isLoading } = useQuery({
    queryKey: ['orders', currentTab, searchParams.get('q')],
    queryFn: () => api.listOrders({ 
      status: currentTab === 'all' ? undefined : currentTab,
      search: searchParams.get('q') || undefined
    }),
  });

  const TABS: { label: string; value: OrderStatus | 'all' }[] = [
    { label: 'orders.all', value: 'all' },
    { label: 'orders.pending', value: 'pending' },
    { label: 'orders.confirmed', value: 'confirmed' },
    { label: 'orders.delivered', value: 'delivered' },
    { label: 'orders.rejected', value: 'rejected' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title={t('orders.title')} 
        actions={
          <button className="flex items-center gap-2 px-4 py-2 rounded-md border text-sm font-medium hover:bg-accent transition-colors">
            <Download className="h-4 w-4" />
            {t('common.export')}
          </button>
        }
      />

      <div className="space-y-4">
        {/* Tabs */}
        <div className="flex border-b overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.value}
              onClick={() => {
                if (tab.value === 'all') {
                  searchParams.delete('status');
                } else {
                  searchParams.set('status', tab.value);
                }
                setSearchParams(searchParams);
              }}
              className={cn(
                "px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                currentTab === tab.value 
                  ? "border-primary text-primary" 
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {t(tab.label)}
            </button>
          ))}
        </div>

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder={t('common.search')}
              onChange={(e) => {
                const q = e.target.value;
                if (!q) searchParams.delete('q');
                else searchParams.set('q', q);
                setSearchParams(searchParams);
              }}
              className="w-full bg-white pl-9 pr-4 py-2 rounded-md border text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 rounded-md border text-sm font-medium hover:bg-accent transition-colors bg-white shrink-0">
            <Filter className="h-4 w-4" />
            {t('common.filter')}
          </button>
        </div>

        {/* Table */}
        <div className="bg-white border rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50 text-sm font-bold text-slate-500 uppercase border-b border-slate-100 font-display">
                  <th className="px-6 py-4">{t('orders.orderId')}</th>
                  <th className="px-6 py-4">{t('orders.customer')}</th>
                  <th className="px-6 py-4">{t('orders.total')}</th>
                  <th className="px-6 py-4">{t('orders.paymentMethod')}</th>
                  <th className="px-6 py-4">{t('orders.status')}</th>
                  <th className="px-6 py-4">{t('orders.createdAt')}</th>
                  <th className="px-6 py-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y text-base">
                {isLoading ? (
                   Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={7} className="px-6 py-4 h-12 bg-slate-50/20"></td>
                    </tr>
                   ))
                ) : result?.data.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground italic">
                      {t('common.noResults')}
                    </td>
                  </tr>
                ) : (
                  result?.data.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50/50 transition-colors cursor-pointer" onClick={() => (window.location.href = `/orders/${order.id}`)}>
                      <td className="px-6 py-4 font-medium">{order.id}</td>
                      <td className="px-6 py-4">
                        <div className="font-bold">{order.customerName}</div>
                        <div className="text-sm text-slate-400">{order.customerPhone}</div>
                      </td>
                      <td className="px-6 py-4 font-bold">{formatCurrency(order.total, i18n.language)}</td>
                      <td className="px-6 py-4 uppercase text-sm font-bold text-slate-400 font-display">{order.paymentMethod.replace('_', ' ')}</td>
                      <td className="px-6 py-4">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-slate-400 font-display">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link 
                          to={`/orders/${order.id}`} 
                          onClick={(e) => e.stopPropagation()}
                          className="p-2 inline-block rounded-md hover:bg-accent text-muted-foreground"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}


