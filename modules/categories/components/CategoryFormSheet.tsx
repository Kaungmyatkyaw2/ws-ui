'use client';

import React from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'motion/react';
import { X, Tag, Loader2, Link2 } from 'lucide-react';
import { Category } from '@/types/admin';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import { CategoryImageUploader } from './CategoryImageUploader';

interface FormSheetProps {
  category: Category | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  existingSlugs: string[];
}

export function CategoryFormSheet({ category, isOpen, onClose, onSuccess, existingSlugs }: FormSheetProps) {
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const schema = z.object({
    nameEn: z.string().min(2, t('categories.validation.minLength', { n: 2 })).max(60),
    nameMy: z.string().min(1).max(60),
    slug: z.string().regex(/^[a-z0-9_-]+$/, t('categories.validation.slugFormat')).min(2).max(40),
    imageUrl: z.string().min(1, t('categories.validation.imageRequired')),
    isActive: z.boolean(),
    sortOrder: z.number().default(0),
  });

  type FormData = z.infer<typeof schema>;

  const { register, handleSubmit, watch, setValue, formState: { errors, isDirty }, reset } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      nameEn: '',
      nameMy: '',
      slug: '',
      imageUrl: '',
      isActive: true,
      sortOrder: 0,
    }
  });

  React.useEffect(() => {
    if (category) {
      reset({
        nameEn: category.nameEn,
        nameMy: category.nameMy,
        slug: category.slug,
        imageUrl: category.imageUrl,
        isActive: category.isActive,
        sortOrder: category.sortOrder,
      });
    } else {
      reset({
        nameEn: '',
        nameMy: '',
        slug: '',
        imageUrl: '',
        isActive: true,
        sortOrder: 0,
      });
    }
  }, [category, reset, isOpen]);

  const nameEn = watch('nameEn');
  const slug = watch('slug');

  // Auto-slugify
  React.useEffect(() => {
    if (!category && nameEn && !isDirty) {
      const generated = nameEn.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
      setValue('slug', generated);
    }
  }, [nameEn, setValue, category, isDirty]);

  const onSubmit = async (data: FormData) => {
    // Slug uniqueness
    const otherSlugs = existingSlugs.filter(s => s !== category?.slug);
    if (otherSlugs.includes(data.slug)) {
      alert(t('categories.validation.slugTaken'));
      return;
    }

    setIsSubmitting(true);
    try {
      if (category) {
        await api.updateCategory(category.id, data as Partial<Category>);
      } else {
        await api.createCategory(data as Omit<Category, 'id' | 'productCount'>);
      }
      onSuccess();
      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[80]"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-[90] shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="p-8 border-b border-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
                  <Tag className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-900 leading-none uppercase tracking-tighter">
                    {category ? t('categories.editCategory') : t('categories.newCategory')}
                  </h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                    {t('categories.description')}
                  </p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-all"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Body */}
            <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto p-8 space-y-8 scrollbar-hide">
              <CategoryImageUploader 
                value={watch('imageUrl')} 
                onChange={(val) => setValue('imageUrl', val, { shouldDirty: true })} 
              />

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                    {t('categories.nameEn')}
                  </label>
                  <input 
                    {...register('nameEn')}
                    className={cn(
                      "w-full h-14 bg-slate-50 border-2 border-slate-50 rounded-2xl px-5 text-sm font-bold focus:bg-white focus:border-indigo-600 focus:outline-none transition-all",
                      errors.nameEn && "border-red-500 bg-red-50"
                    )}
                  />
                  {errors.nameEn && <p className="text-[10px] font-bold text-red-500 ml-1 italic">{errors.nameEn.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                    {t('categories.nameMy')}
                  </label>
                  <input 
                    {...register('nameMy')}
                    className={cn(
                      "w-full h-14 bg-slate-50 border-2 border-slate-50 rounded-2xl px-5 text-sm font-bold focus:bg-white focus:border-indigo-600 focus:outline-none transition-all font-pyidaungsu",
                      errors.nameMy && "border-red-500 bg-red-50"
                    )}
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between ml-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      {t('categories.slug')}
                    </label>
                    <Link2 className="h-3 w-3 text-slate-300" />
                  </div>
                  <input 
                    {...register('slug')}
                    className={cn(
                      "w-full h-14 bg-slate-50 border-2 border-slate-50 rounded-2xl px-5 text-xs font-mono font-bold focus:bg-white focus:border-indigo-600 focus:outline-none transition-all",
                      errors.slug && "border-red-500 bg-red-50"
                    )}
                  />
                  <p className="text-[10px] font-bold text-slate-400 ml-1 opacity-60 italic">{t('categories.slugHelper')}</p>
                </div>

                <div className="bg-slate-50 rounded-[2rem] p-6 border border-slate-100 flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest">{t('categories.status')}</h4>
                    <p className="text-[10px] text-slate-400 font-bold mt-0.5">{t('categories.activeHelper')}</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" {...register('isActive')} className="sr-only peer" />
                    <div className="w-12 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                  </label>
                </div>
              </div>
            </form>

            {/* Footer */}
            <div className="p-8 border-t border-slate-50 flex gap-4">
              <button 
                onClick={onClose}
                className="flex-1 h-14 rounded-2xl text-slate-400 font-black uppercase tracking-widest text-[10px] border-2 border-slate-50 hover:bg-slate-50 transition-all active:scale-95"
              >
                Cancel
              </button>
              <button 
                onClick={handleSubmit(onSubmit)}
                disabled={isSubmitting}
                className="flex-[2] h-14 rounded-2xl bg-indigo-600 text-white font-black uppercase tracking-widest text-[10px] shadow-xl shadow-indigo-100 hover:bg-indigo-500 hover:-translate-y-1 transition-all active:translate-y-0 disabled:opacity-50 disabled:translate-y-0 flex items-center justify-center gap-2"
              >
                {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Save Category'}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
    ,
    document.body
  );
}

