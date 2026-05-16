'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, Loader2 } from 'lucide-react';

import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter,
  DialogDescription
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';

interface RejectOrderDialogProps {
  isOpen: boolean;
  isUpdating: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}

export function RejectOrderDialog({ isOpen, isUpdating, onClose, onConfirm }: RejectOrderDialogProps) {
  const { t } = useTranslation();
  const [selectedReason, setSelectedReason] = React.useState<string>('');
  const [customReason, setCustomReason] = React.useState<string>('');

  const reasons = [
    { id: 'amountMismatch', label: t('orders.detail.dialogs.reject.reasons.amountMismatch') },
    { id: 'wrongAccount', label: t('orders.detail.dialogs.reject.reasons.wrongAccount') },
    { id: 'unclear', label: t('orders.detail.dialogs.reject.reasons.unclear') },
    { id: 'unreachable', label: t('orders.detail.dialogs.reject.reasons.unreachable') },
    { id: 'outOfStock', label: t('orders.detail.dialogs.reject.reasons.outOfStock') },
    { id: 'addressIncomplete', label: t('orders.detail.dialogs.reject.reasons.addressIncomplete') },
    { id: 'other', label: t('orders.detail.dialogs.reject.reasons.other') },
  ];

  const handleConfirm = () => {
    let finalReason = selectedReason === 'other' ? customReason : reasons.find(r => r.id === selectedReason)?.label || '';
    if (selectedReason !== 'other' && customReason) {
      finalReason += ` — ${customReason}`;
    }
    onConfirm(finalReason);
  };

  const isInvalid = !selectedReason || (selectedReason === 'other' && customReason.length < 10);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md rounded-3xl p-0 overflow-hidden border-none shadow-2xl">
        <DialogHeader className="p-6 bg-destructive/5 text-left border-b border-destructive/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center text-destructive">
               <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold text-slate-900">{t('orders.detail.dialogs.reject.title')}</DialogTitle>
              <DialogDescription className="text-slate-500 mt-1">
                {t('orders.detail.dialogs.reject.description')}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="p-6 space-y-6">
          <RadioGroup 
            value={selectedReason} 
            onValueChange={setSelectedReason}
            className="grid gap-3"
          >
            {reasons.map((reason) => (
              <Label
                key={reason.id}
                htmlFor={reason.id}
                className={`
                  flex items-center justify-between p-4 rounded-2xl border-2 cursor-pointer transition-all
                  ${selectedReason === reason.id 
                    ? 'border-primary bg-primary/5 shadow-sm' 
                    : 'border-slate-100 hover:border-slate-200 bg-white'}
                `}
              >
                <div className="flex items-center gap-3">
                  <RadioGroupItem value={reason.id} id={reason.id} className="sr-only" />
                  <span className={`text-sm font-bold ${selectedReason === reason.id ? 'text-primary-700' : 'text-slate-600'}`}>
                    {reason.label}
                  </span>
                </div>
                {selectedReason === reason.id && (
                  <div className="w-4 h-4 rounded-full border-4 border-primary" />
                )}
              </Label>
            ))}
          </RadioGroup>

          {(selectedReason || selectedReason === 'other') && (
            <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
              <Label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {selectedReason === 'other' ? t('orders.detail.dialogs.reject.customRequiredLabel') : t('orders.detail.dialogs.reject.customLabel')}
              </Label>
              <Textarea 
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                placeholder={t('orders.detail.dialogs.reject.customPlaceholder')}
                className="rounded-2xl border-slate-200 min-h-[100px] bg-slate-50/50 p-4"
              />
              {selectedReason === 'other' && customReason.length < 10 && customReason.length > 0 && (
                <p className="text-[10px] text-destructive font-medium italic">Min. 10 characters required</p>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="p-6 bg-slate-50 border-t flex gap-3 sm:gap-0">
          <Button variant="ghost" onClick={onClose} disabled={isUpdating} className="flex-1 rounded-xl h-11 font-bold">
            {t('orders.detail.back')}
          </Button>
          <Button 
            variant="destructive" 
            onClick={handleConfirm} 
            disabled={isInvalid || isUpdating}
            className="flex-1 rounded-xl h-11 font-bold shadow-lg shadow-destructive/20"
          >
            {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {t('orders.detail.dialogs.reject.submit')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

