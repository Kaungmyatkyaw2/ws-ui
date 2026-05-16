'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';

interface ProductFormFooterProps {
  isDirty: boolean;
  isSubmitting: boolean;
  onCancel: () => void;
  lastSaved?: Date | null;
  mode: 'create' | 'edit';
}

export const ProductFormFooter: React.FC<ProductFormFooterProps> = ({ isDirty, isSubmitting, onCancel, mode }) => {
  const { t } = useTranslation();

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[80] p-6 flex justify-center pointer-events-none">
      <AnimatePresence>
        {isDirty && (
          <motion.div 
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="w-full max-w-4xl bg-white/90 backdrop-blur-xl rounded-3xl border border-slate-200 shadow-2xl shadow-indigo-200/40 p-4 flex items-center justify-between pointer-events-auto"
          >
            <div className="flex items-center gap-4 px-4">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-indigo-600 rounded-full animate-pulse" />
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wide">{t('products.form.unsavedChanges')}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button 
                type="button"
                onClick={onCancel}
                className="px-6 h-12 text-xs font-semibold text-slate-400 hover:text-slate-900 uppercase tracking-wide transition-colors"
              >
                {t('products.form.cancel')}
              </button>
              
              <div className="flex h-12">
                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="px-8 h-full bg-indigo-600 text-white rounded-l-xl text-xs font-bold uppercase tracking-wide shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95 disabled:opacity-50 disabled:grayscale flex items-center gap-2"
                >
                  {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {mode === 'create' ? t('products.form.save') : t('products.form.saveChanges')}
                </button>
                <div className="w-[1px] bg-indigo-500 my-2 opacity-30" />
                <button 
                  type="button"
                  className="px-4 h-full bg-indigo-600 text-white rounded-r-xl hover:bg-indigo-700 transition-colors"
                >
                  <ChevronDown className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

