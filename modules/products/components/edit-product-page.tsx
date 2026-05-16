'use client';

import React from 'react';
import { useParams, Link } from '@/lib/router';
import { useQuery } from '@tanstack/react-query';
import { PackageX, ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { api } from '@/lib/api';
import { ProductFormClient } from './product-form-client';

export default function EditProductPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  
  const { data: product, isLoading, error } = useQuery({
    queryKey: ['product', id],
    queryFn: () => api.getProduct(id!),
    enabled: !!id
  });

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 animate-pulse">
        <div className="h-20 bg-slate-100 rounded-3xl w-1/3" />
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1 space-y-8">
            <div className="h-64 bg-slate-100 rounded-[2.5rem]" />
            <div className="h-32 bg-slate-100 rounded-[2.5rem]" />
          </div>
          <div className="w-80 space-y-8">
            <div className="h-48 bg-slate-100 rounded-3xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-xl mx-auto px-4 py-32 text-center space-y-8">
        <div className="w-24 h-24 bg-slate-50 rounded-[2.5rem] flex items-center justify-center mx-auto">
          <PackageX className="h-12 w-12 text-slate-200" />
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">{t('products.form.notFound.title')}</h2>
          <p className="text-sm font-bold text-slate-400 leading-relaxed uppercase tracking-widest">{t('products.form.notFound.description')}</p>
        </div>
        <Link 
          to="/products"
          className="inline-flex items-center gap-2 text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('products.form.notFound.back')}
        </Link>
      </div>
    );
  }

  return <ProductFormClient mode="edit" productId={id} initialData={product} />;
}


