'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, ShieldAlert, X, Loader2 } from 'lucide-react';
import { Customer } from '@/types/admin';

interface BlockCustomerDialogProps {
  customer: Customer | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading: boolean;
}

export function BlockCustomerDialog({ customer, isOpen, onClose, onConfirm, isLoading }: BlockCustomerDialogProps) {
  const { t } = useTranslation();

  if (!customer || !isOpen) return null;

  const isBlocking = !customer.isBlocked;

  return (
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
          className="relative w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl overflow-hidden p-8 text-center"
        >
          <div className={`w-20 h-20 rounded-[2rem] flex items-center justify-center mx-auto mb-6 border-2 ${
            isBlocking ? 'bg-red-50 text-red-600 border-red-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100'
          }`}>
            {isBlocking ? <ShieldAlert className="h-10 w-10" /> : <AlertCircle className="h-10 w-10" />}
          </div>

          <h3 className="text-2xl font-black text-slate-900 tracking-tighter uppercase mb-2">
            {isBlocking ? t('customers.block.blockTitle') : t('customers.block.unblockTitle')}
          </h3>
          <p className="text-sm font-bold text-slate-500 mb-8 leading-relaxed">
            {isBlocking 
              ? t('customers.block.blockDescription', { name: customer.name }) 
              : t('customers.block.unblockDescription', { name: customer.name })}
          </p>

          <div className="flex gap-4">
            <button 
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 h-14 rounded-2xl border-2 border-slate-100 text-slate-400 font-black uppercase tracking-widest text-[10px] hover:bg-slate-50 transition-all active:scale-95 disabled:opacity-50"
            >
              {t('common.cancel')}
            </button>
            <button 
              onClick={onConfirm}
              disabled={isLoading}
              className={`flex-[2] h-14 rounded-2xl text-white font-black uppercase tracking-widest text-[10px] shadow-xl transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 ${
                isBlocking 
                  ? 'bg-red-500 shadow-red-100 hover:bg-red-600' 
                  : 'bg-emerald-500 shadow-emerald-100 hover:bg-emerald-600'
              }`}
            >
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                isBlocking ? t('customers.block.blockButton') : t('customers.block.unblockButton')
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

