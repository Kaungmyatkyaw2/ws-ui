'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Smartphone, Mail, Copy, ShieldAlert, ShieldCheck } from 'lucide-react';
import { Customer } from '@/types/admin';
import { toast } from 'sonner';

export function CustomerContactCard({ customer }: { customer: Customer }) {
  const { t } = useTranslation();

  const copy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  return (
    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
      <div className="px-8 py-6 border-b border-slate-50 bg-slate-50/30">
        <h3 className="text-base font-bold text-slate-500 uppercase font-display">
          {t('customers.detail.contact')}
        </h3>
      </div>
      <div className="p-8 space-y-8">
        <div className="flex items-center justify-between group">
          <div className="flex items-center gap-5">
            <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
              <Smartphone className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-400 uppercase font-display">Phone</p>
              <p className="text-lg font-bold text-slate-900">{customer.phone || '—'}</p>
            </div>
          </div>
          {customer.phone && (
            <button onClick={() => copy(customer.phone!)} className="p-2 text-slate-300 hover:text-indigo-600 rounded-xl opacity-0 group-hover:opacity-100 transition-all">
              <Copy className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between group">
          <div className="flex items-center gap-5">
            <div className="w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-600">
              <Mail className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-400 uppercase font-display">Email</p>
              <p className="text-lg font-bold text-slate-900 truncate max-w-[160px]">{customer.email || '—'}</p>
            </div>
          </div>
          {customer.email && (
            <button onClick={() => copy(customer.email!)} className="p-2 text-slate-300 hover:text-indigo-600 rounded-xl opacity-0 group-hover:opacity-100 transition-all">
              <Copy className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function CustomerAccountCard({ 
  customer, 
  canBlock, 
  onBlock, 
  isPending 
}: { 
  customer: Customer; 
  canBlock: boolean; 
  onBlock: () => void;
  isPending: boolean;
}) {
  const { t } = useTranslation();

  return (
    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
      <div className="px-8 py-6 border-b border-slate-50 bg-slate-50/30">
        <h3 className="text-base font-bold text-slate-500 uppercase font-display">
          {t('customers.detail.account')}
        </h3>
      </div>
      <div className="p-8 space-y-8">
        <div>
          <p className="text-sm font-bold text-slate-400 uppercase mb-2.5 font-display">Account ID</p>
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
            <code className="text-base font-bold text-slate-600 font-mono">{customer.id}</code>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <p className="text-sm font-bold text-slate-400 uppercase font-display">Status</p>
          {customer.isBlocked ? (
            <span className="px-4 py-1.5 rounded-full bg-red-50 text-red-600 text-xs font-bold uppercase border border-red-100 font-display">
              {t('customers.blocked')}
            </span>
          ) : (
            <span className="px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-600 text-xs font-bold uppercase border border-emerald-100 font-display">
              {t('customers.active')}
            </span>
          )}
        </div>

        {canBlock && (
          <button 
            onClick={onBlock}
            disabled={isPending}
            className={`w-full h-14 rounded-2xl font-bold uppercase text-sm transition-all active:scale-95 flex items-center justify-center gap-3 font-display ${
              customer.isBlocked 
                ? 'bg-emerald-500 text-white shadow-xl shadow-emerald-100 hover:bg-emerald-600' 
                : 'bg-red-500 text-white shadow-xl shadow-red-100 hover:bg-red-600'
            }`}
          >
            {customer.isBlocked ? (
              <><ShieldCheck className="h-5 w-5" /> {t('customers.actions.unblock')}</>
            ) : (
              <><ShieldAlert className="h-5 w-5" /> {t('customers.actions.block')}</>
            )}
          </button>
        )}
      </div>
    </div>
  );
}

