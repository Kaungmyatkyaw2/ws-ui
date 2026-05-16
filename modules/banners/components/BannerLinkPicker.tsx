'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { BannerProductCombobox } from './BannerProductCombobox';
import { cn } from '@/lib/utils';
import { Tag, Package, Image as ImageIcon } from 'lucide-react';

interface LinkPickerProps {
  type: 'category' | 'product' | 'none';
  value?: string;
  onChange: (id: string) => void;
  error?: string;
}

export function BannerLinkPicker({ type, value, onChange, error }: LinkPickerProps) {
  const { t } = useTranslation();

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.listCategories(),
    enabled: type === 'category'
  });

  if (type === 'none') {
    return (
      <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 text-center">
        <p className="text-[10px] font-bold text-slate-400 italic">
          {t('banners.fields.linkNoneHelper')}
        </p>
      </div>
    );
  }

  if (type === 'category') {
    const selectedCategory = categories.find(c => c.id === value);

    return (
      <div className="space-y-4">
        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
          {t('banners.fields.linkTarget')}
        </label>
        <div className="grid grid-cols-2 gap-3">
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => onChange(category.id)}
              className={cn(
                "flex items-center gap-3 p-3 rounded-2xl border-2 transition-all text-left",
                value === category.id 
                  ? "border-indigo-600 bg-white shadow-lg shadow-indigo-50" 
                  : "border-slate-50 bg-slate-50 hover:border-slate-200"
              )}
            >
              <div className="w-8 h-8 rounded-lg overflow-hidden bg-white border border-slate-100 shrink-0">
                {category.imageUrl ? (
                  <img src={category.imageUrl} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300"><ImageIcon size={14} /></div>
                )}
              </div>
              <span className={cn(
                "text-[10px] font-black uppercase tracking-tight truncate",
                value === category.id ? "text-indigo-600" : "text-slate-600"
              )}>
                {category.nameEn}
              </span>
            </button>
          ))}
        </div>
        {error && <p className="text-[10px] font-bold text-red-500 ml-1 italic">{error}</p>}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
        {t('banners.fields.linkTarget')}
      </label>
      <BannerProductCombobox value={value || ''} onChange={onChange} error={error} />
      {error && <p className="text-[10px] font-bold text-red-500 ml-1 italic">{error}</p>}
    </div>
  );
}

