'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Copy, Clock, AlertCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { PaymentAccount } from '@/types/admin';
import { ProviderLogo } from './ProviderLogo';

interface AccountCardProps {
  account: PaymentAccount;
  onEdit: (account: PaymentAccount) => void;
}

export const PaymentAccountCard: React.FC<AccountCardProps> = ({ account, onEdit }) => {
  const { t } = useTranslation();
  
  const copyToClipboard = () => {
    navigator.clipboard.writeText(account.number);
    toast.success(t('payment.card.copied'));
  };

  const isRecentlyUpdated = Date.now() - new Date(account.updatedAt).getTime() < 60000;

  return (
    <div className={cn(
      "group relative bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col transition-all",
      !account.isActive && "opacity-80 grayscale-[0.3]",
      isRecentlyUpdated && "ring-2 ring-indigo-500 animate-pulse-subtle shadow-lg shadow-indigo-100"
    )}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <ProviderLogo method={account.method} />
          <div>
            <h3 className="font-bold text-slate-900">{account.displayName}</h3>
            <div className={cn(
              "text-[10px] uppercase font-black tracking-widest px-2 py-0.5 rounded-full inline-block",
              account.isActive 
                ? "bg-emerald-50 text-emerald-600" 
                : "bg-slate-100 text-slate-500"
            )}>
              {account.isActive ? t('payment.card.active') : t('payment.card.inactive')}
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="space-y-6 flex-1">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] uppercase font-black text-slate-400 tracking-widest">
              {t('payment.fields.number')}
            </span>
            <button 
              onClick={copyToClipboard}
              className="p-1 text-slate-400 hover:text-indigo-600 transition-colors"
              title={t('payment.card.copyNumber')}
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="text-xl font-black text-slate-900 tracking-widest font-mono">
            {account.number.replace(/(\d{4})(\d{3})(\d{4})/, '$1 $2 $3')}
          </p>
        </div>

        <div className="pt-4 border-t border-slate-50">
          <span className="text-[10px] uppercase font-black text-slate-400 tracking-widest block mb-1">
            {t('payment.fields.accountName')}
          </span>
          <p className="text-sm font-bold text-slate-700">
            {account.accountName}
          </p>
        </div>

        <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-slate-400">
            <Clock className="h-3 w-3" />
            <span className="text-[10px] font-bold uppercase tracking-wider">
              {formatDistanceToNow(new Date(account.updatedAt), { addSuffix: true })}
            </span>
          </div>
        </div>

        {!account.isActive && (
          <div className="bg-amber-50 rounded-2xl p-3 flex gap-2 border border-amber-100">
            <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-[10px] font-bold text-amber-700 leading-tight italic">
              {t('payment.card.inactiveWarning')}
            </p>
          </div>
        )}
      </div>

      {/* Action */}
      <button 
        onClick={() => onEdit(account)}
        className="w-full mt-6 py-3 rounded-2xl bg-slate-50 text-slate-900 text-xs font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all shadow-sm active:scale-[0.98]"
      >
        {t('payment.card.edit')}
      </button>
    </div>
  );
}

