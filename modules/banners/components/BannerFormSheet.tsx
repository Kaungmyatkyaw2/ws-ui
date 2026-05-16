'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'motion/react';
import { X, Image as ImageIcon, Loader2, Minus, Tag, Package, Layout } from 'lucide-react';
import { Banner } from '@/types/admin';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import { CategoryImageUploader } from '../categories/CategoryImageUploader'; // Reuse the uploader
import { BannerLinkPicker } from './BannerLinkPicker';

interface FormSheetProps {
  banner: Banner | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function BannerFormSheet({ banner, isOpen, onClose, onSuccess }: FormSheetProps) {
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const schema = z.object({
    imageUrl: z.string().min(1, t('banners.validation.imageRequired')),
    titleEn: z.string().max(60).optional(),
    titleMy: z.string().max(60).optional(),
    linkType: z.enum(['category', 'product', 'none']),
    linkTargetId: z.string().optional(),
    isActive: z.boolean(),
    sortOrder: z.number().default(0),
  }).refine((data) => {
    if (data.linkType !== 'none' && !data.linkTargetId) return false;
    return true;
  }, {
    message: t('banners.validation.targetRequired'),
    path: ['linkTargetId']
  });

  type FormData = z.infer<typeof schema>;

  const { register, handleSubmit, control, watch, setValue, formState: { errors }, reset } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      imageUrl: '',
      titleEn: '',
      titleMy: '',
      linkType: 'none',
      linkTargetId: '',
      isActive: true,
      sortOrder: 0
    }
  });

  React.useEffect(() => {
    if (banner) {
      reset({
        imageUrl: banner.imageUrl,
        titleEn: banner.titleEn || '',
        titleMy: banner.titleMy || '',
        linkType: banner.linkType,
        linkTargetId: banner.linkTargetId || '',
        isActive: banner.isActive,
        sortOrder: banner.sortOrder
      });
    } else {
      reset({
        imageUrl: '',
        titleEn: '',
        titleMy: '',
        linkType: 'none',
        linkTargetId: '',
        isActive: true,
        sortOrder: 0
      });
    }
  }, [banner, reset, isOpen]);

  const linkType = watch('linkType');

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    try {
      const bannerData = {
        imageUrl: data.imageUrl,
        titleEn: data.titleEn,
        titleMy: data.titleMy,
        linkType: data.linkType,
        linkTargetId: data.linkTargetId,
        isActive: data.isActive,
        sortOrder: data.sortOrder || 0
      };

      if (banner) {
        await api.updateBanner(banner.id, bannerData);
      } else {
        await api.createBanner(bannerData);
      }
      onSuccess();
      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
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
            className="fixed right-0 top-0 h-full w-full max-w-lg bg-white z-[90] shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="p-8 border-b border-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
                  <ImageIcon className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 leading-none uppercase">
                    {banner ? t('banners.editBanner') : t('banners.newBanner')}
                  </h3>
                  <p className="text-sm text-slate-400 font-medium uppercase mt-1">
                    {t('banners.description')}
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
              <div className="space-y-4">
                <CategoryImageUploader 
                  value={watch('imageUrl')} 
                  onChange={(val) => setValue('imageUrl', val, { shouldDirty: true })} 
                />
                <p className="text-xs font-medium text-slate-400 italic text-center uppercase opacity-60">
                  {t('banners.fields.imageHelper')}
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-400 uppercase ml-1">
                    {t('banners.fields.titleEn')}
                  </label>
                  <input 
                    {...register('titleEn')}
                    className="w-full h-14 bg-slate-50 border-2 border-slate-50 rounded-2xl px-5 text-base font-medium focus:bg-white focus:border-indigo-600 focus:outline-none transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-400 uppercase ml-1">
                    {t('banners.fields.titleMy')}
                  </label>
                  <input 
                    {...register('titleMy')}
                    className="w-full h-14 bg-slate-50 border-2 border-slate-50 rounded-2xl px-5 text-base font-medium focus:bg-white focus:border-indigo-600 focus:outline-none transition-all font-pyidaungsu"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-sm font-bold text-slate-400 uppercase ml-1">
                  {t('banners.fields.linkType')}
                </label>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { id: 'none', label: t('banners.fields.linkNone'), icon: Minus },
                    { id: 'category', label: t('banners.fields.linkCategory'), icon: Tag },
                    { id: 'product', label: t('banners.fields.linkProduct'), icon: Package }
                  ].map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => {
                        setValue('linkType', option.id as any);
                        setValue('linkTargetId', '');
                      }}
                      className={cn(
                        "flex flex-col items-center justify-center gap-3 p-4 rounded-3xl border-2 transition-all",
                        linkType === option.id 
                          ? "border-indigo-600 bg-white shadow-xl shadow-indigo-50" 
                          : "border-slate-50 bg-slate-50 hover:border-slate-200"
                      )}
                    >
                      <option.icon className={cn(
                        "h-5 w-5",
                        linkType === option.id ? "text-indigo-600" : "text-slate-400"
                      )} />
                      <span className={cn(
                        "text-xs font-bold uppercase",
                        linkType === option.id ? "text-indigo-600" : "text-slate-400"
                      )}>{option.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <BannerLinkPicker 
                type={linkType} 
                value={watch('linkTargetId')} 
                onChange={(id) => setValue('linkTargetId', id, { shouldDirty: true })}
                error={errors.linkTargetId?.message}
              />

              <div className="bg-slate-50 rounded-[2rem] p-6 border border-slate-100 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 uppercase">{t('banners.fields.active')}</h4>
                  <p className="text-xs text-slate-400 font-medium mt-0.5">{t('banners.fields.activeHelper')}</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" {...register('isActive')} className="sr-only peer" />
                  <div className="w-12 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                </label>
              </div>
            </form>

            {/* Footer */}
            <div className="p-8 border-t border-slate-50 flex gap-4">
              <button 
                onClick={onClose}
                className="flex-1 h-14 rounded-2xl text-slate-400 font-bold uppercase text-sm border-2 border-slate-50 hover:bg-slate-50 transition-all active:scale-95"
              >
                Cancel
              </button>
              <button 
                onClick={handleSubmit(onSubmit)}
                disabled={isSubmitting}
                className="flex-[2] h-14 rounded-2xl bg-indigo-600 text-white font-bold uppercase text-sm shadow-xl shadow-indigo-100 hover:bg-indigo-500 hover:-translate-y-1 transition-all active:translate-y-0 disabled:opacity-50 disabled:translate-y-0 flex items-center justify-center gap-2"
              >
                {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Save Banner'}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

