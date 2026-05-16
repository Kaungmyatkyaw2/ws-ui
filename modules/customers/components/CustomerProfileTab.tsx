'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Smartphone, Globe, Apple, Copy, CheckCircle2 } from 'lucide-react';
import { Customer } from '@/types/admin';
import { format } from 'date-fns';
import { toast } from 'sonner';

export function CustomerProfileTab({ customer }: { customer: Customer }) {
  const { t } = useTranslation();

  const copy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  const Field = ({ label, value, canCopy = false }: { label: string, value: string, canCopy?: boolean }) => (
    <div className="py-6 border-b border-slate-50 last:border-0 flex items-center justify-between group">
      <div>
        <p className="text-sm font-bold text-slate-500 uppercase font-display">{label}</p>
        <p className="text-base font-bold text-slate-900">{value}</p>
      </div>
      {canCopy && (
        <button 
          onClick={() => copy(value)}
          className="p-2 text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
        >
          <Copy className="h-4 w-4" />
        </button>
      )}
    </div>
  );

  return (
    <div className="p-8 max-w-2xl">
      <Field label={t('products.name')} value={customer.name} />
      <Field label={t('nav.staff') + ' (Phone)'} value={customer.phone || '—'} canCopy={!!customer.phone} />
      <Field label="Email" value={customer.email || '—'} canCopy={!!customer.email} />
      
      <div className="py-6 border-b border-slate-50 flex items-center justify-between">
        <div>
          <p className="text-sm font-bold text-slate-500 uppercase mb-2 font-display">{t('customers.authProvider')}</p>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-600">
              {customer.authProvider === 'google' && <Globe className="h-5 w-5" />}
              {customer.authProvider === 'apple' && <Apple className="h-5 w-5" />}
              {customer.authProvider === 'phone' && <Smartphone className="h-5 w-5" />}
            </div>
            <p className="text-base font-bold text-slate-900">
              {t(`customers.providers.${customer.authProvider}`)}
            </p>
          </div>
        </div>
      </div>

      <Field 
        label={t('customers.columns.joined')} 
        value={`${format(new Date(customer.createdAt), 'PPP')} (${format(new Date(customer.createdAt), 'HH:mm')})`} 
      />
      
      <Field 
        label={t('customers.columns.lastOrder')} 
        value={customer.lastOrderAt ? format(new Date(customer.lastOrderAt), 'PPP') : '—'} 
      />
    </div>
  );
}

