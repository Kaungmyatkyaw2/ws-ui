'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Search, Filter, X, Smartphone, Globe, Apple } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CustomersToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  onStatusChange: (value: string) => void;
  authFilter: string;
  onAuthChange: (value: string) => void;
  onClearFilters: () => void;
}

export function CustomersToolbar({
  search,
  onSearchChange,
  statusFilter,
  onStatusChange,
  authFilter,
  onAuthChange,
  onClearFilters
}: CustomersToolbarProps) {
  const { t } = useTranslation();

  const hasFilters = search || statusFilter !== 'all' || authFilter !== 'all';

  return (
    <div className="p-4 bg-white border-b border-slate-50 flex flex-col md:flex-row gap-4 items-center">
      {/* Search */}
      <div className="relative flex-1 w-full">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input 
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={t('customers.searchPlaceholder')}
          className="w-full h-12 bg-slate-50 border-2 border-slate-50 rounded-2xl pl-11 pr-4 text-sm font-bold focus:bg-white focus:border-indigo-600 focus:outline-none transition-all"
        />
        {search && (
          <button 
            onClick={() => onSearchChange('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-3 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
        {/* Status Filter */}
        <div className="flex bg-slate-50 p-1 rounded-2xl border-2 border-slate-50 shrink-0">
          {['all', 'active', 'blocked'].map((status) => (
            <button
              key={status}
              onClick={() => onStatusChange(status)}
              className={cn(
                "px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                statusFilter === status 
                  ? "bg-white text-indigo-600 shadow-sm" 
                  : "text-slate-400 hover:text-slate-600"
              )}
            >
              {status === 'all' ? 'All' : t(`customers.${status}`)}
            </button>
          ))}
        </div>

        {/* Auth Filter */}
        <div className="flex bg-slate-50 p-1 rounded-2xl border-2 border-slate-50 shrink-0">
          {['all', 'google', 'apple', 'phone'].map((auth) => (
            <button
              key={auth}
              onClick={() => onAuthChange(auth)}
              className={cn(
                "px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2",
                authFilter === auth 
                  ? "bg-white text-indigo-600 shadow-sm" 
                  : "text-slate-400 hover:text-slate-600"
              )}
            >
              {auth === 'all' ? 'All Auth' : (
                <>
                  {auth === 'google' && <Globe className="h-3 w-3" />}
                  {auth === 'apple' && <Apple className="h-3 w-3" />}
                  {auth === 'phone' && <Smartphone className="h-3 w-3" />}
                  {t(`customers.providers.${auth}`)}
                </>
              )}
            </button>
          ))}
        </div>

        {/* Clear */}
        {hasFilters && (
          <button 
            onClick={onClearFilters}
            className="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-red-500 hover:bg-red-50 rounded-xl transition-all shrink-0"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}

