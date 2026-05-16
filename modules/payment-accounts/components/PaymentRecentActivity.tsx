'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { formatDistanceToNow } from 'date-fns';
import { History, User, Activity } from 'lucide-react';
import { AuditLogEntry } from '@/types/admin';
import { cn } from '@/lib/utils';

interface ActivityProps {
  entries: AuditLogEntry[];
  isLoading: boolean;
}

export function PaymentRecentActivity({ entries, isLoading }: ActivityProps) {
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-12 bg-slate-100 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (entries.length === 0) return null;

  return (
    <div className="mt-12 bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
          <History className="h-5 w-5" />
        </div>
        <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">
          {t('payment.activity.title')}
        </h3>
      </div>

      <div className="space-y-1">
        {entries.map((entry) => (
          <div 
            key={entry.id} 
            className="group flex flex-col md:flex-row md:items-center justify-between py-4 border-b border-slate-50 last:border-0 hover:px-2 rounded-xl transition-all"
          >
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                <Activity className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-700 leading-none">
                  {/* Simplistic formatting based on metadata if available or generic string */}
                  {entry.action === 'payment.account_updated' ? (
                     <span>
                       <span className="text-indigo-600 font-black">
                         {t(`payment.providers.${(entry.metadata?.patch as any)?.method || 'kpay'}`)}
                       </span> updated
                     </span>
                  ) : entry.action}
                </p>
                <div className="flex items-center gap-2 mt-1.5 opacity-60">
                   <User className="h-3 w-3" />
                   <span className="text-[10px] font-bold uppercase tracking-wider">{entry.staffName}</span>
                </div>
              </div>
            </div>
            <div className="mt-2 md:mt-0 text-[10px] font-bold text-slate-400 uppercase tracking-widest md:text-right">
              {formatDistanceToNow(new Date(entry.createdAt), { addSuffix: true })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

