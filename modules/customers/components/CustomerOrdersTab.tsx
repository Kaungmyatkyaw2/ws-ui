'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';
import { Package, ChevronRight } from 'lucide-react';
import { useNavigate } from '@/lib/router';
import { Order } from '@/types/admin';

export function CustomerOrdersTab({ orders, isLoading }: { orders: Order[]; isLoading: boolean }) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="p-8 space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-16 bg-slate-50 animate-pulse rounded-2xl" />
        ))}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="p-20 flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 bg-slate-50 rounded-[1.5rem] flex items-center justify-center text-slate-300 mb-4">
          <Package className="h-8 w-8" />
        </div>
        <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">{t('customers.detail.noOrders')}</h3>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr className="bg-slate-50/50 border-b border-slate-100 font-display">
            <th className="px-6 py-4 text-sm font-bold text-slate-500 uppercase">{t('orders.orderId')}</th>
            <th className="px-4 py-4 text-sm font-bold text-slate-500 uppercase">{t('orders.createdAt')}</th>
            <th className="px-4 py-4 text-sm font-bold text-slate-500 uppercase text-right">{t('orders.items')}</th>
            <th className="px-4 py-4 text-sm font-bold text-slate-500 uppercase text-right">{t('orders.total')}</th>
            <th className="px-4 py-4 text-sm font-bold text-slate-500 uppercase text-center">{t('orders.status')}</th>
            <th className="px-6 py-4"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {orders.map((order) => (
            <tr 
              key={order.id}
              onClick={() => navigate(`/orders/${order.id}`)}
              className="group hover:bg-slate-50/50 cursor-pointer transition-all"
            >
              <td className="px-6 py-4">
                <span className="text-base font-bold text-slate-900 uppercase group-hover:text-indigo-600 transition-colors">
                  {order.id}
                </span>
              </td>
              <td className="px-4 py-4">
                <div className="text-sm font-medium text-slate-500 uppercase font-display">
                  {format(new Date(order.createdAt), 'PPP')}
                </div>
              </td>
              <td className="px-4 py-4 text-base font-bold text-slate-600 text-right font-display">
                {order.items.length}
              </td>
              <td className="px-4 py-4 text-base font-bold text-slate-900 text-right font-display">
                {order.total.toLocaleString()} <span className="text-sm text-slate-400">{t('common.currency')}</span>
              </td>
              <td className="px-4 py-4 text-center">
                <span className={cn(
                  "px-4 py-1.5 rounded-full text-xs font-bold uppercase border font-display",
                  order.status === 'pending' && "bg-amber-50 text-amber-600 border-amber-100",
                  order.status === 'confirmed' && "bg-blue-50 text-blue-600 border-blue-100",
                  order.status === 'delivered' && "bg-emerald-50 text-emerald-600 border-emerald-100",
                  order.status === 'rejected' && "bg-red-50 text-red-600 border-red-100"
                )}>
                  {t(`orders.${order.status}`)}
                </span>
              </td>
              <td className="px-6 py-4 text-right">
                <ChevronRight className="h-5 w-5 text-slate-300 group-hover:text-indigo-600 transition-all translate-x-0 group-hover:translate-x-1" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Inline helper because I missed it
function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}


