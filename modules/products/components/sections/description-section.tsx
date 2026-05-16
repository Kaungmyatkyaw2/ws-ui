'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useFormContext } from 'react-hook-form';
import { Languages, Repeat } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export const DescriptionSection: React.FC = () => {
  const { t } = useTranslation();
  const { register, watch, setValue, formState: { errors } } = useFormContext();
  const [activeTab, setActiveTab] = React.useState<'en' | 'my'>('en');

  const descEn = watch('descriptionEn') || '';
  const descMy = watch('descriptionMy') || '';

  const copyENtoMY = () => setValue('descriptionMy', descEn, { shouldDirty: true });
  const copyMYtoEN = () => setValue('descriptionEn', descMy, { shouldDirty: true });

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold text-slate-800 uppercase tracking-tight">{t('products.form.sections.description')}</h3>
          <p className="text-sm text-slate-500 mt-1">{t('products.form.sections.descriptionHelper')}</p>
        </div>
        <div className="flex p-1 bg-slate-100 rounded-xl">
          <button 
            type="button"
            onClick={() => setActiveTab('en')}
            className={cn(
              "px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wide transition-all",
              activeTab === 'en' ? "bg-white text-indigo-600 shadow-sm" : "text-slate-400 hover:text-slate-600"
            )}
          >
            English
          </button>
          <button 
            type="button"
            onClick={() => setActiveTab('my')}
            className={cn(
              "px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wide transition-all",
              activeTab === 'my' ? "bg-white text-indigo-600 shadow-sm" : "text-slate-400 hover:text-slate-600"
            )}
          >
            Burmese
          </button>
        </div>
      </div>

      <div className="relative">
        <AnimatePresence mode="wait">
          {activeTab === 'en' ? (
            <motion.div 
              key="en"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
            >
              <textarea 
                {...register('descriptionEn')}
                rows={6}
                className={cn(
                  "w-full bg-slate-50 border border-transparent rounded-2xl p-6 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-600 transition-all outline-none resize-none",
                  errors.descriptionEn && "border-red-500 bg-white"
                )}
              />
              <div className="absolute bottom-4 right-6 text-xs font-bold text-slate-300 uppercase tracking-wide">
                {t('products.form.fields.charCount', { count: descEn.length, max: 2000 })}
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="my"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
            >
              <textarea 
                {...register('descriptionMy')}
                rows={6}
                className={cn(
                  "w-full bg-slate-50 border border-transparent rounded-2xl p-6 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-600 transition-all outline-none resize-none font-padauk",
                  errors.descriptionMy && "border-red-500 bg-white"
                )}
                lang="my"
              />
              <div className="absolute bottom-4 right-6 text-xs font-bold text-slate-300 uppercase tracking-wide">
                {t('products.form.fields.charCount', { count: descMy.length, max: 2000 })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-2 text-slate-400">
          <Languages className="h-4 w-4" />
          <span className="text-xs font-semibold uppercase tracking-wide">{t('products.form.fields.descriptionFormatting')}</span>
        </div>
        
        <div className="flex items-center gap-6">
          <button 
            type="button"
            onClick={copyENtoMY}
            className="flex items-center gap-2 text-[10px] font-bold text-indigo-600 uppercase tracking-wide hover:underline group"
          >
            <Repeat className="h-3 w-3 group-hover:rotate-180 transition-transform duration-500" />
            {t('products.form.fields.copyEnToMy')}
          </button>
          <button 
            type="button"
            onClick={copyMYtoEN}
            className="flex items-center gap-2 text-[10px] font-bold text-indigo-600 uppercase tracking-wide hover:underline group"
          >
            <Repeat className="h-3 w-3 group-hover:rotate-180 transition-transform duration-500" />
            {t('products.form.fields.copyMyToEn')}
          </button>
        </div>
      </div>
    </div>
  );
};

