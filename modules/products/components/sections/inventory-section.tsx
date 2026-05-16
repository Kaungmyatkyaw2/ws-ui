'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useFormContext } from 'react-hook-form';
import { cn } from '@/lib/utils';
import { ProductVariant } from '@/types/admin';

export const InventorySection: React.FC = () => {
  const { t } = useTranslation();
  const { register, watch, formState: { errors } } = useFormContext();
  const hasVariants = watch('hasVariants');
  const variants = watch('variants') as ProductVariant[] || [];
  const trackInventory = watch('trackInventory');

  const totalStock = variants.reduce((sum, v) => sum + (v.stock || 0), 0);

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 space-y-8">
      <div>
        <h3 className="text-xl font-bold text-slate-800 uppercase tracking-tight">{t('products.form.sections.inventory')}</h3>
        <p className="text-sm text-slate-500 mt-1">{t('products.form.sections.inventoryHelper')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide px-1">{t('products.form.fields.stock')}</label>
          {hasVariants ? (
            <div className="space-y-2">
              <div className="h-12 bg-slate-50 border border-slate-100 rounded-xl px-4 flex items-center text-sm font-medium text-slate-400">
                {t('products.form.fields.stockWithVariants')}
              </div>
              <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-wide px-1">
                {t('products.form.fields.totalStock', { total: totalStock, n: variants.length })}
              </p>
            </div>
          ) : (
            <input 
              type="number"
              disabled={!trackInventory}
              {...register('stock', { valueAsNumber: true })}
              className={cn(
                "w-full h-12 bg-slate-50 border border-transparent rounded-xl px-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-600 transition-all outline-none disabled:opacity-30",
                errors.stock && "border-red-500 bg-white"
              )}
            />
          )}
        </div>
        <div className="space-y-4">
           <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide px-1">{t('products.form.fields.lowStockThreshold')}</label>
            <input 
              type="number"
              {...register('lowStockThreshold', { valueAsNumber: true })}
              className={cn(
                "w-full h-12 bg-slate-50 border border-transparent rounded-xl px-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-600 transition-all outline-none",
                errors.lowStockThreshold && "border-red-500 bg-white"
              )}
            />
          </div>
          
          <div className="flex items-center gap-4 px-1 pt-2">
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" {...register('trackInventory')} className="sr-only peer" />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
            </label>
            <div>
              <span className="text-xs font-bold text-slate-900 uppercase tracking-tight">{t('products.form.fields.trackInventory')}</span>
              {!trackInventory && (
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight mt-0.5">{t('products.form.fields.trackInventoryOff')}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

