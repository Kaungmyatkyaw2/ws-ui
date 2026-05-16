'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useFormContext } from 'react-hook-form';
import { generateSku } from '../sku-utils';
import { Category, Product } from '@/types/admin';
import { cn } from '@/lib/utils';

interface BasicInfoSectionProps {
  categories: Category[];
  existingProducts: Product[];
}

export const BasicInfoSection: React.FC<BasicInfoSectionProps> = ({ categories, existingProducts }) => {
  const { t } = useTranslation();
  const { register, setValue, watch, formState: { errors } } = useFormContext();

  const handleAutoGenerateSku = () => {
    const categoryId = watch('categoryId');
    const category = categories.find(c => c.id === categoryId);
    if (category) {
      const newSku = generateSku(category, existingProducts);
      setValue('sku', newSku, { shouldDirty: true, shouldValidate: true });
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 space-y-8">
      <div>
        <h3 className="text-xl font-bold text-slate-800 uppercase tracking-tight">{t('products.form.sections.basicInfo')}</h3>
        <p className="text-sm text-slate-500 mt-1">{t('products.form.sections.basicInfoHelper')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide px-1">{t('products.form.fields.nameEn')}</label>
          <input 
            {...register('nameEn')}
            className={cn(
              "w-full h-12 bg-slate-50 border border-transparent rounded-xl px-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-600 transition-all outline-none",
              errors.nameEn && "border-red-500 bg-white"
            )}
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide px-1">{t('products.form.fields.nameMy')}</label>
          <input 
            {...register('nameMy')}
            className={cn(
              "w-full h-12 bg-slate-50 border border-transparent rounded-xl px-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-600 transition-all outline-none font-padauk",
              errors.nameMy && "border-red-500 bg-white"
            )}
            lang="my"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{t('products.form.fields.sku')}</label>
            <button 
              type="button"
              onClick={handleAutoGenerateSku}
              className="text-[10px] font-bold text-indigo-600 uppercase tracking-wide hover:underline"
            >
              {t('products.form.fields.skuAutoGenerate')}
            </button>
          </div>
          <input 
            {...register('sku')}
            className={cn(
              "w-full h-12 bg-slate-50 border border-transparent rounded-xl px-4 text-sm font-mono font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-600 transition-all outline-none",
              errors.sku && "border-red-500 bg-white"
            )}
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide px-1">{t('products.form.fields.category')}</label>
          <select 
            {...register('categoryId')}
            className={cn(
              "w-full h-12 bg-slate-50 border border-transparent rounded-xl px-4 text-sm font-medium text-slate-900 focus:bg-white focus:border-indigo-600 transition-all outline-none appearance-none",
              errors.categoryId && "border-red-500 bg-white"
            )}
          >
            <option value="">Select category</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.nameEn}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};

