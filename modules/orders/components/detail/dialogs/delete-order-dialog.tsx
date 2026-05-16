'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Trash2, Loader2, AlertCircle } from 'lucide-react';

import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter,
  DialogDescription
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface DeleteOrderDialogProps {
  orderId: string;
  isOpen: boolean;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeleteOrderDialog({ orderId, isOpen, isDeleting, onClose, onConfirm }: DeleteOrderDialogProps) {
  const { t } = useTranslation();
  const [confirmId, setConfirmId] = React.useState('');

  const isValid = confirmId === orderId;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md rounded-3xl p-0 overflow-hidden border-none shadow-2xl">
        <DialogHeader className="p-6 bg-destructive/5 text-left border-b border-destructive/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center text-destructive">
               <AlertCircle className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold text-slate-900">
                {t('orders.detail.dialogs.delete.title', { orderId })}
              </DialogTitle>
            </div>
          </div>
        </DialogHeader>

        <div className="p-6 space-y-6">
          <p className="text-sm text-slate-600 leading-relaxed">
            {t('orders.detail.dialogs.delete.description')}
          </p>

          <div className="space-y-2">
            <Label className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {t('orders.detail.dialogs.delete.typeToConfirm', { orderId })}
            </Label>
            <Input 
              value={confirmId}
              onChange={(e) => setConfirmId(e.target.value)}
              placeholder={orderId}
              className="rounded-xl border-destructive/20 h-11 font-mono tracking-widest text-center"
              autoFocus
            />
          </div>
        </div>

        <DialogFooter className="p-6 bg-slate-50 border-t flex gap-3 sm:gap-0">
          <Button variant="ghost" onClick={onClose} disabled={isDeleting} className="flex-1 rounded-xl h-11 font-bold">
            {t('orders.detail.back')}
          </Button>
          <Button 
            variant="destructive"
            onClick={onConfirm} 
            disabled={!isValid || isDeleting}
            className="flex-1 rounded-xl h-11 font-bold shadow-lg shadow-destructive/20"
          >
            {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {t('orders.detail.dialogs.delete.submit')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

