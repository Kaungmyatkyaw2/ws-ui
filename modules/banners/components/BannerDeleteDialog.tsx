'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { Image as ImageIcon, Trash2, X } from 'lucide-react';
import { Banner } from '@/types/admin';

interface DeleteDialogProps {
  banner: Banner | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isDeleting: boolean;
}

export function BannerDeleteDialog({ banner, isOpen, onClose, onConfirm, isDeleting }: DeleteDialogProps) {
  const { t } = useTranslation();

  return (
    <AnimatePresence>
      {isOpen && banner && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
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
            className="relative w-full max-w-sm bg-white rounded-[2.5rem] shadow-2xl overflow-hidden p-8 text-center"
          >
            <div className="w-20 h-20 bg-red-50 rounded-[2rem] flex items-center justify-center text-red-600 mx-auto mb-6 border-2 border-red-100">
              <Trash2 className="h-10 w-10" />
            </div>

            <h3 className="text-xl font-bold text-slate-900 uppercase mb-2">
              {t('banners.delete.title')}
            </h3>
            <p className="text-base font-medium text-slate-500 mb-8 leading-relaxed">
              {t('banners.delete.description')}
            </p>

            <div className="flex gap-4">
              <button 
                onClick={onClose}
                disabled={isDeleting}
                className="flex-1 h-14 rounded-2xl border-2 border-slate-100 text-slate-400 font-bold uppercase text-xs hover:bg-slate-50 transition-all active:scale-95 disabled:opacity-50"
              >
                Cancel
              </button>
              <button 
                onClick={onConfirm}
                disabled={isDeleting}
                className="flex-[2] h-14 rounded-2xl bg-red-500 text-white font-bold uppercase text-xs shadow-xl shadow-red-100 hover:bg-red-600 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isDeleting ? 'Deleting...' : t('banners.delete.button')}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

