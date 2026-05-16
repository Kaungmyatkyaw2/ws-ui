'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from '@/lib/router';
import { ChevronLeft, MoreVertical, Copy, Trash2, ExternalLink, ArrowLeft } from 'lucide-react';
import { PageHeader } from '@/components/common';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { api } from '@/lib/api';

interface ProductFormHeaderProps {
  mode: 'create' | 'edit';
  name?: string;
  productId?: string;
  isDirty: boolean;
  onDelete?: () => void;
  onDuplicate?: () => void;
}

export const ProductFormHeader: React.FC<ProductFormHeaderProps> = ({ 
  mode, 
  name, 
  productId,
  isDirty,
  onDelete,
  onDuplicate
}) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [showMore, setShowMore] = React.useState(false);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button 
          onClick={() => navigate('/products')}
          className="w-10 h-10 rounded-xl bg-white border-2 border-slate-50 flex items-center justify-center text-slate-400 hover:text-indigo-600 transition-all hover:scale-110"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2 text-xs font-medium text-slate-400 uppercase tracking-wide">
          <span>Products</span>
          <ChevronLeft className="h-3 w-3 rotate-180" />
          <span className="text-slate-900 font-bold">{mode === 'create' ? t('products.form.newTitle') : name}</span>
        </div>
      </div>

      <PageHeader 
        title={mode === 'create' ? t('products.form.newTitle') : name || ''}
        description={mode === 'edit' ? productId : undefined}
        actions={
          <div className="flex items-center gap-3">
            {mode === 'edit' && (
              <>
                <button 
                  type="button"
                  onClick={() => toast.info(t('products.form.comingSoon'))}
                  className="h-14 w-14 bg-white border-2 border-slate-50 rounded-2xl flex items-center justify-center text-slate-400 hover:text-indigo-600 transition-all active:scale-95 shadow-sm"
                  title={t('products.form.viewInApp')}
                >
                  <ExternalLink className="h-5 w-5" />
                </button>
                <button 
                  type="button"
                  onClick={onDuplicate}
                  className="h-14 px-6 bg-white border border-slate-200 rounded-2xl flex items-center gap-3 text-xs font-semibold text-slate-600 hover:text-indigo-600 uppercase tracking-wide transition-all active:scale-95 shadow-sm"
                >
                  <Copy className="h-4 w-4" />
                  {t('products.form.duplicate')}
                </button>
                <div className="relative">
                  <button 
                    type="button"
                    onClick={() => setShowMore(!showMore)}
                    className="h-14 w-14 bg-white border-2 border-slate-50 rounded-2xl flex items-center justify-center text-slate-400 hover:text-indigo-600 transition-all active:scale-95 shadow-sm"
                  >
                    <MoreVertical className="h-5 w-5" />
                  </button>
                  {showMore && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setShowMore(false)} />
                      <div className="absolute right-0 top-full mt-2 z-50 w-48 bg-white rounded-2xl border-2 border-slate-50 shadow-2xl p-2 animate-in fade-in zoom-in-95 duration-200">
                        <button 
                          onClick={() => { setShowMore(false); onDelete?.(); }}
                          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 text-xs font-semibold uppercase tracking-wide transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                          {t('products.form.delete')}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        }
      />
    </div>
  );
};


