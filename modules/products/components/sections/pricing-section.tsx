'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useFormContext, useFieldArray } from 'react-hook-form';
import { Plus, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export const PricingSection: React.FC = () => {
  const { t } = useTranslation();
  const { register, watch, control, formState: { errors } } = useFormContext();
  const hasVariants = watch('hasVariants');

  const { fields, append, remove } = useFieldArray({
    control,
    name: "wholesalePrices"
  });

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 space-y-8">
      <div>
        <h3 className="text-xl font-bold text-slate-800 uppercase tracking-tight">{t('products.form.sections.pricing')}</h3>
        <p className="text-sm text-slate-500 mt-1">{t('products.form.sections.pricingHelper')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide px-1">{t('products.form.fields.price')}</label>
          <div className="relative">
            <input 
              type="number"
              {...register('price', { valueAsNumber: true })}
              className={cn(
                "w-full h-12 bg-slate-50 border border-transparent rounded-xl pl-4 pr-12 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-600 transition-all outline-none",
                errors.price && "border-red-500 bg-white"
              )}
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 uppercase">Ks</span>
          </div>
          {hasVariants && (
            <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-wide px-1">
              {t('products.form.fields.priceWithVariantsHelper')}
            </p>
          )}
        </div>
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide px-1">{t('products.form.fields.compareAtPrice')}</label>
          <div className="relative">
            <input 
              type="number"
              {...register('compareAtPrice', { valueAsNumber: true })}
              className={cn(
                "w-full h-12 bg-slate-50 border border-transparent rounded-xl pl-4 pr-12 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-600 transition-all outline-none",
                errors.compareAtPrice && "border-red-500 bg-white"
              )}
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 uppercase">Ks</span>
          </div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide px-1">
            {t('products.form.fields.compareAtHelper')}
          </p>
        </div>
      </div>

      {/* Wholesale Pricing Section */}
      <div className="pt-6 border-t border-slate-50 space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Wholesale Pricing</h4>
            <p className="text-xs text-slate-500">Add quantity-based discounts for bulk orders.</p>
          </div>
          <button
            type="button"
            onClick={() => append({ id: Math.random().toString(36).substr(2, 9), minQuantity: 10, discountPercentage: 5 })}
            className="flex items-center gap-2 px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-xl text-xs font-bold uppercase tracking-wider transition-all"
          >
            <Plus className="h-4 w-4" />
            Add Tier
          </button>
        </div>

        {fields.length > 0 ? (
          <div className="space-y-3">
            {fields.map((field, index) => (
              <div key={field.id} className="flex items-end gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="flex-1 grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Buy at least</label>
                    <div className="relative">
                      <input 
                        type="number"
                        {...register(`wholesalePrices.${index}.minQuantity`, { valueAsNumber: true })}
                        className="w-full h-10 bg-white border border-slate-100 rounded-lg pl-3 pr-8 text-xs font-bold text-slate-800 outline-none focus:border-indigo-500 transition-all"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 uppercase">Qty</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Discount</label>
                    <div className="relative">
                      <input 
                        type="number"
                        {...register(`wholesalePrices.${index}.discountPercentage`, { valueAsNumber: true })}
                        className="w-full h-10 bg-white border border-slate-100 rounded-lg pl-3 pr-8 text-xs font-bold text-slate-800 outline-none focus:border-indigo-500 transition-all"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 uppercase">% OFF</span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="h-10 w-10 flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all mb-0.5"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 border border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-center">
            <p className="text-xs font-medium text-slate-400 italic">No wholesale tiers added yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

