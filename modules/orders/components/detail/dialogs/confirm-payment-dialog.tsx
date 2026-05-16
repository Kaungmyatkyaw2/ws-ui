'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Loader2, Info } from 'lucide-react';

import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter,
  DialogDescription
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Order } from '@/types/admin';

interface ConfirmPaymentDialogProps {
  order: Order;
  isOpen: boolean;
  isUpdating: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function ConfirmPaymentDialog({ order, isOpen, isUpdating, onClose, onConfirm }: ConfirmPaymentDialogProps) {
  const { t } = useTranslation();

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md rounded-3xl p-0 overflow-hidden border-none shadow-2xl">
        <DialogHeader className="p-6 bg-primary/5 text-left border-b border-primary/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
               <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold text-slate-900">{t('orders.detail.dialogs.confirm.title')}</DialogTitle>
            </div>
          </div>
        </DialogHeader>

        <div className="p-6 space-y-6">
          <p className="text-sm text-slate-600 leading-relaxed">
            {t('orders.detail.dialogs.confirm.description', { 
              amount: `${order.total.toLocaleString()} Ks`,
              method: order.paymentMethod.toUpperCase(),
              number: '09•••••8765',
              account: 'Dahlia Wholesale'
            })}
          </p>
          
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex items-center gap-4">
             <div className="h-20 w-12 rounded-lg bg-slate-200 overflow-hidden border border-white shadow-sm flex-shrink-0">
               <img src={order.paymentScreenshotUrl} className="w-full h-full object-cover" />
             </div>
             <div className="flex-1">
               <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                 <Info className="h-3 w-3" />
                 Last Review
               </div>
               <p className="text-sm font-bold text-slate-900">{order.total.toLocaleString()} Ks</p>
               <p className="text-xs text-slate-500">{order.paymentMethod.toUpperCase()} • {order.customerName}</p>
             </div>
          </div>
        </div>

        <DialogFooter className="p-6 bg-slate-50 border-t flex gap-3 sm:gap-0">
          <Button variant="ghost" onClick={onClose} disabled={isUpdating} className="flex-1 rounded-xl h-11 font-bold">
            {t('orders.detail.back')}
          </Button>
          <Button 
            onClick={onConfirm} 
            disabled={isUpdating}
            className="flex-1 rounded-xl h-11 font-bold shadow-lg shadow-primary/20"
          >
            {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {t('orders.detail.dialogs.confirm.submit')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

