'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useFormContext } from 'react-hook-form';
import { cn } from '@/lib/utils';

export const StatusCard: React.FC = () => {
  const { t } = useTranslation();
  const { register, watch } = useFormContext();

  const fields = [
    { name: 'isActive', label: t('products.form.fields.active'), helper: t('products.form.fields.activeHelper') },
    { name: 'isFeatured', label: t('products.form.fields.featured'), helper: t('products.form.fields.featuredHelper') },
    { name: 'isNew', label: t('products.form.fields.isNew'), helper: t('products.form.fields.isNewHelper') },
  ];

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6">
      <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{t('products.form.sections.status')}</h3>
      
      <div className="space-y-4">
        {fields.map(f => (
          <div key={f.name} className="flex items-start gap-4">
            <label className="relative inline-flex items-center cursor-pointer mt-1">
              <input type="checkbox" {...register(f.name)} className="sr-only peer" />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
            </label>
            <div className="space-y-1">
              <span className="text-sm font-bold text-slate-900 uppercase tracking-tight leading-none">{f.label}</span>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide leading-tight">
                {f.helper}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

