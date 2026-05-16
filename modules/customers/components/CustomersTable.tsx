'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { formatDistanceToNow, format } from 'date-fns';
import { MoreHorizontal, Eye, ShieldAlert, ShieldCheck, Smartphone, Globe, Apple, UserX, SearchX, Users } from 'lucide-react';
import { Link, useNavigate } from '@/lib/router';
import { Customer } from '@/types/admin';
import { cn } from '@/lib/utils';

interface CustomersTableProps {
  customers: Customer[];
  isLoading: boolean;
  onBlock: (customer: Customer) => void;
  canBlock: boolean;
  sortBy: string;
  sortDir: 'asc' | 'desc';
  onSort: (field: string) => void;
}

export function CustomersTable({
  customers,
  isLoading,
  onBlock,
  canBlock,
  sortBy,
  sortDir,
  onSort
}: CustomersTableProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [activeMenu, setActiveMenu] = React.useState<string | null>(null);

  const SortIcon = ({ field }: { field: string }) => {
    if (sortBy !== field) return null;
    return <span className="ml-1">{sortDir === 'asc' ? '↑' : '↓'}</span>;
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-b-[2.5rem] p-20 flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin" />
        <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Loading customers...</p>
      </div>
    );
  }

  if (customers.length === 0) {
    return (
      <div className="bg-white rounded-b-[2.5rem] p-20 flex flex-col items-center justify-center text-center">
        <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center text-slate-300 mb-6">
          <Users className="h-10 w-10" />
        </div>
        <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter mb-2">
          {t('customers.noResults.title')}
        </h3>
        <p className="text-sm font-bold text-slate-400 max-w-xs leading-relaxed mx-auto">
          {t('customers.noResults.description')}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto scrollbar-hide">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-50/80 border-b border-slate-100 font-display">
            <th className="px-6 py-4 text-sm font-bold text-slate-500 uppercase">
              {t('customers.columns.customer')}
            </th>
            <th 
              className="px-4 py-4 text-sm font-bold text-slate-500 uppercase text-right cursor-pointer hover:text-indigo-600 transition-colors"
              onClick={() => onSort('totalOrders')}
            >
              {t('customers.columns.totalOrders')} <SortIcon field="totalOrders" />
            </th>
            <th 
              className="px-4 py-4 text-sm font-bold text-slate-500 uppercase text-right cursor-pointer hover:text-indigo-600 transition-colors"
              onClick={() => onSort('totalSpent')}
            >
              {t('customers.columns.totalSpent')} <SortIcon field="totalSpent" />
            </th>
            <th 
              className="px-4 py-4 text-sm font-bold text-slate-500 uppercase text-right cursor-pointer hover:text-indigo-600 transition-colors"
              onClick={() => onSort('lastOrderAt')}
            >
              {t('customers.columns.lastOrder')} <SortIcon field="lastOrderAt" />
            </th>
            <th 
              className="px-4 py-4 text-sm font-bold text-slate-500 uppercase text-right cursor-pointer hover:text-indigo-600 transition-colors"
              onClick={() => onSort('createdAt')}
            >
              {t('customers.columns.joined')} <SortIcon field="createdAt" />
            </th>
            <th className="px-4 py-4 text-sm font-bold text-slate-500 uppercase text-center">
              {t('customers.columns.status')}
            </th>
            <th className="px-6 py-4 text-sm font-bold text-slate-500 uppercase text-right">
              {t('common.actions')}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {customers.map((customer) => (
            <tr 
              key={customer.id}
              onClick={() => navigate(`/customers/${customer.id}`)}
              className="group hover:bg-slate-50/50 transition-all cursor-pointer"
            >
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 font-bold text-sm shrink-0 border border-indigo-100">
                    {customer.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="text-base font-bold text-slate-900 leading-tight truncate uppercase group-hover:text-indigo-600 transition-colors">
                      {customer.name}
                    </div>
                    <div className="text-xs font-medium text-slate-400 leading-none mt-1.5">
                      {customer.phone || customer.email}
                    </div>
                  </div>
                </div>
              </td>
              <td className="px-4 py-4 text-base font-bold text-slate-600 text-right">
                {customer.totalOrders}
              </td>
              <td className="px-4 py-4 text-base font-bold text-slate-900 text-right">
                {customer.totalSpent.toLocaleString()} <span className="text-xs text-slate-400">{t('common.currency')}</span>
              </td>
              <td className="px-4 py-4 text-right">
                {customer.lastOrderAt ? (
                  <>
                    <div className="text-xs font-bold text-slate-900 uppercase">
                      {formatDistanceToNow(new Date(customer.lastOrderAt), { addSuffix: true })}
                    </div>
                    <div className="text-[10px] font-medium text-slate-400 uppercase mt-0.5">
                      {format(new Date(customer.lastOrderAt), 'MMM dd, HH:mm')}
                    </div>
                  </>
                ) : (
                  <span className="text-slate-300">—</span>
                )}
              </td>
              <td className="px-4 py-4 text-right">
                <div className="text-xs font-bold text-slate-900 uppercase">
                  {formatDistanceToNow(new Date(customer.createdAt), { addSuffix: true })}
                </div>
              </td>
              <td className="px-4 py-4 text-center">
                {customer.isBlocked ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-50 text-red-600 text-xs font-bold uppercase border border-red-100">
                    <ShieldAlert className="h-3.5 w-3.5" /> {t('customers.blocked')}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 text-slate-500 text-xs font-bold uppercase border border-slate-200">
                    {t('customers.active')}
                  </span>
                )}
              </td>
              <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-end gap-2">
                  <button 
                    onClick={() => navigate(`/customers/${customer.id}`)}
                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                    title={t('customers.actions.view')}
                  >
                    <Eye className="h-5 w-5" />
                  </button>
                  {canBlock && (
                    <button 
                      onClick={() => onBlock(customer)}
                      className={cn(
                        "p-2 rounded-xl transition-all",
                        customer.isBlocked 
                          ? "text-emerald-500 hover:bg-emerald-50" 
                          : "text-slate-400 hover:text-red-500 hover:bg-red-50"
                      )}
                      title={customer.isBlocked ? t('customers.actions.unblock') : t('customers.actions.block')}
                    >
                      {customer.isBlocked ? <ShieldCheck className="h-5 w-5" /> : <ShieldAlert className="h-5 w-5" />}
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}


