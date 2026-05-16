'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useFormContext } from 'react-hook-form';
import { format } from 'date-fns';
import { Copy } from 'lucide-react';
import { toast } from 'sonner';

interface OrganizationCardProps {
  productId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export const OrganizationCard: React.FC<OrganizationCardProps> = ({ productId, createdAt, updatedAt }) => {
  const { t } = useTranslation();

  const handleCopyId = () => {
    if (productId) {
      navigator.clipboard.writeText(productId);
      toast.success("ID copied");
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6">
      <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{t('products.form.sections.organization')}</h3>
      
      <div className="space-y-4">
        {createdAt && (
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide leading-none">{t('products.form.fields.createdAt')}</span>
            <p className="text-xs font-bold text-slate-900 uppercase tracking-tight">
              {format(new Date(createdAt), 'MMM d, yyyy h:mm a')}
            </p>
          </div>
        )}
        {updatedAt && (
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide leading-none">{t('products.form.fields.updatedAt')}</span>
            <p className="text-xs font-bold text-slate-900 uppercase tracking-tight">
              {format(new Date(updatedAt), 'MMM d, yyyy h:mm a')}
            </p>
          </div>
        )}
        {productId && (
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide leading-none">{t('products.form.fields.productId')}</span>
            <div className="flex items-center justify-between gap-2 p-2 bg-slate-50 border border-slate-100 rounded-lg">
              <span className="text-[10px] font-mono font-bold text-slate-600 truncate">{productId}</span>
              <button 
                type="button"
                onClick={handleCopyId}
                className="text-slate-400 hover:text-indigo-600 transition-colors shrink-0"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

