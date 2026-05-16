'use client';

import React from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Trash2, X, AlertCircle } from 'lucide-react';
import { Category } from '@/types/admin';

interface DeleteDialogProps {
  category: Category | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isDeleting: boolean;
}

export function CategoryDeleteDialog({ category, isOpen, onClose, onConfirm, isDeleting }: DeleteDialogProps) {
  const { t } = useTranslation();

  if (!category || !isOpen) return null;

  if (typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl shadow-red-500/10 overflow-hidden p-8 text-center"
        >
          <div className="w-20 h-20 bg-red-50 rounded-[2rem] flex items-center justify-center text-red-600 mx-auto mb-6 border-2 border-red-100">
            <Trash2 className="h-10 w-10" />
          </div>

          <h3 className="text-2xl font-black text-slate-900 tracking-tighter uppercase mb-2">
            {t('categories.delete.title')}
          </h3>
          <p className="text-sm font-bold text-slate-500 mb-8 leading-relaxed">
            {t('categories.delete.description', { name: category.nameEn, count: category.productCount })}
          </p>

          {category.productCount > 0 && (
            <div className="bg-amber-50 rounded-2xl p-4 flex gap-3 border border-amber-100 mb-8 text-left">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-xs font-bold text-amber-900 leading-tight">
                {t('categories.delete.warningWithProducts')}
              </p>
            </div>
          )}

          <div className="flex gap-4">
            <button 
              onClick={onClose}
              disabled={isDeleting}
              className="flex-1 h-14 rounded-2xl border-2 border-slate-100 text-slate-400 font-black uppercase tracking-widest text-[10px] hover:bg-slate-50 transition-all active:scale-95 disabled:opacity-50"
            >
              Cancel
            </button>
            <button 
              onClick={onConfirm}
              disabled={isDeleting}
              className="flex-1 h-14 rounded-2xl bg-red-500 text-white font-black uppercase tracking-widest text-[10px] shadow-xl shadow-red-100 hover:bg-red-600 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isDeleting ? 'Deleting...' : 'Delete Now'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
    ,
    document.body
  );
}

