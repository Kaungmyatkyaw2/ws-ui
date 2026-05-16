'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from '@/lib/router';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'motion/react';

import { api } from '@/lib/api';
import { Product } from '@/types/admin';
import { ProductFormHeader } from './product-form-header';
import { ProductFormFooter } from './product-form-footer';
import { BasicInfoSection } from './sections/basic-info-section';
import { PricingSection } from './sections/pricing-section';
import { InventorySection } from './sections/inventory-section';
import { ProductImageUploader } from './image-uploader/product-image-uploader';
import { DescriptionSection } from './sections/description-section';
import { VariantsSection } from './sections/variants-section';
import { StatusCard } from './sidebar/status-card';
import { OrganizationCard } from './sidebar/organization-card';

const variantSchema = z.object({
  id: z.string(),
  attributes: z.record(z.string(), z.string().min(1)),
  sku: z.string().min(3).max(48).regex(/^[A-Z0-9-_]+$/),
  price: z.number().int().min(0).optional(),
  stock: z.number().int().min(0).max(999_999),
  imageIndex: z.number().int().min(0).optional(),
  isActive: z.boolean(),
});

const wholesaleTierSchema = z.object({
  id: z.string(),
  minQuantity: z.number().int().min(2).max(10000),
  discountPercentage: z.number().int().min(1).max(100),
});

const baseProductSchema = z.object({
  nameEn: z.string().min(1).max(120),
  nameMy: z.string().min(1).max(120),
  sku: z.string().min(3).max(32).regex(/^[A-Z0-9-_]+$/),
  categoryId: z.string().min(1),
  price: z.number().int().min(1).max(99_999_999),
  compareAtPrice: z.number().int().min(0).optional(),
  wholesalePrices: z.array(wholesaleTierSchema).optional(),
  stock: z.number().int().min(0).max(999_999).optional(),
  lowStockThreshold: z.number().int().min(0).optional(),
  trackInventory: z.boolean(),
  images: z.array(z.string()).min(1).max(10),
  descriptionEn: z.string().min(1).max(2000),
  descriptionMy: z.string().min(1).max(2000),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
  isNew: z.boolean(),
  hasVariants: z.boolean(),
  variantAttributes: z.array(z.string()).max(3).optional(),
  variants: z.array(variantSchema).optional(),
});

interface ProductFormClientProps {
  mode: 'create' | 'edit';
  productId?: string;
  initialData?: Product | null;
}

export const ProductFormClient: React.FC<ProductFormClientProps> = ({ mode, productId, initialData }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const methods = useForm<any>({
    resolver: zodResolver(baseProductSchema),
    defaultValues: initialData || {
      nameEn: '',
      nameMy: '',
      sku: '',
      categoryId: '',
      price: 0,
      stock: 0,
      trackInventory: true,
      images: [],
      descriptionEn: '',
      descriptionMy: '',
      isActive: true,
      isFeatured: false,
      isNew: true,
      hasVariants: false,
      wholesalePrices: [],
      variantAttributes: [],
      variants: []
    }
  });

  const { handleSubmit, control, watch, reset, setValue, formState: { isDirty, isSubmitting, errors } } = methods;

  const { data: categories = [] } = useQuery({ queryKey: ['categories'], queryFn: api.listCategories });
  const { data: products = [] } = useQuery({ queryKey: ['products'], queryFn: () => api.listProducts({ pageSize: 1000 }).then(r => r.data) });

  const formValues = watch();
  
  const createMutation = useMutation({
    mutationFn: (data: any) => api.createProduct(data),
    onSuccess: (p) => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success(t('products.form.toast.created'));
      navigate(`/products/${p.id}`);
    }
  });

  const updateMutation = useMutation({
    mutationFn: (data: any) => api.updateProduct(productId!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['product', productId] });
      toast.success(t('products.form.toast.saved'));
      reset(formValues);
    }
  });

  const onSubmit = (data: any) => {
    if (mode === 'create') createMutation.mutate(data);
    else updateMutation.mutate(data);
  };

  const nameEn = watch('nameEn');

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)} className="pb-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 mt-8">
          <ProductFormHeader 
            mode={mode} 
            name={nameEn} 
            productId={productId}
            isDirty={isDirty}
            onDelete={productId ? async () => {
              await api.deleteProduct(productId);
              toast.success(t('products.form.toast.deleted'));
              navigate('/products');
            } : undefined}
            onDuplicate={productId ? async () => {
              const p = await api.duplicateProduct(productId);
              navigate(`/products/${p.id}`);
              toast.success(t('products.form.toast.duplicated'));
            } : undefined}
          />

          <div className="flex flex-col lg:flex-row gap-8">
            <div className="flex-1 space-y-8 min-w-0">
               <BasicInfoSection categories={categories} existingProducts={products} />
               <PricingSection />
               <InventorySection />
               <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 space-y-8">
                  <div>
                    <h3 className="text-xl font-bold text-slate-800 uppercase tracking-tight">{t('products.form.sections.images')}</h3>
                    <p className="text-sm text-slate-500 mt-1">{t('products.form.sections.imagesHelper')}</p>
                  </div>
                  <ProductImageUploader 
                    value={watch('images') || []}
                    onChange={val => setValue('images', val, { shouldDirty: true, shouldValidate: true })}
                  />
                  {errors.images && <p className="text-[10px] font-bold text-red-500 uppercase">{String(errors.images.message)}</p>}
               </div>
               <DescriptionSection />
               <VariantsSection />
            </div>

            <div className="w-full lg:w-80 space-y-8 shrink-0">
              <StatusCard />
              <OrganizationCard 
                productId={productId} 
                createdAt={initialData?.createdAt} 
                updatedAt={initialData?.updatedAt} 
              />
            </div>
          </div>
        </div>

        <ProductFormFooter 
          isDirty={isDirty}
          isSubmitting={isSubmitting}
          onCancel={() => {
            if (confirm(t('products.form.cancel'))) {
              reset(initialData);
            }
          }}
          mode={mode}
        />
      </form>
    </FormProvider>
  );
};


