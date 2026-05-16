'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Package, Truck, CheckCircle2, Loader2 } from 'lucide-react';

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

interface ActionDialogProps {
  isOpen: boolean;
  isUpdating: boolean;
  onClose: () => void;
  onConfirm: (metadata?: string) => void;
  type: 'packed' | 'shipped' | 'delivered';
}

export function ActionDialog({ isOpen, isUpdating, onClose, onConfirm, type }: ActionDialogProps) {
  const { t } = useTranslation();
  const [trackingNote, setTrackingNote] = React.useState('');

  const config = {
    packed: {
      icon: <Package className="h-5 w-5 text-indigo-600" />,
      bg: 'bg-indigo-50',
      border: 'border-indigo-100',
      title: t('orders.detail.dialogs.packed.title'),
      description: t('orders.detail.dialogs.packed.description'),
      submit: t('orders.detail.dialogs.packed.submit'),
    },
    shipped: {
      icon: <Truck className="h-5 w-5 text-purple-600" />,
      bg: 'bg-purple-50',
      border: 'border-purple-100',
      title: t('orders.detail.dialogs.shipped.title'),
      description: t('orders.detail.dialogs.shipped.description'),
      submit: t('orders.detail.dialogs.shipped.submit'),
    },
    delivered: {
      icon: <CheckCircle2 className="h-5 w-5 text-emerald-600" />,
      bg: 'bg-emerald-50',
      border: 'border-emerald-100',
      title: t('orders.detail.dialogs.delivered.title'),
      description: t('orders.detail.dialogs.delivered.description'),
      submit: t('orders.detail.dialogs.delivered.submit'),
    },
  };

  const active = config[type];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md rounded-3xl p-0 overflow-hidden border-none shadow-2xl">
        <DialogHeader className={`p-6 ${active.bg} text-left border-b ${active.border}`}>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full bg-white flex items-center justify-center`}>
               {active.icon}
            </div>
            <div>
              <DialogTitle className="text-xl font-bold text-slate-900">{active.title}</DialogTitle>
            </div>
          </div>
        </DialogHeader>

        <div className="p-6 space-y-6">
          <p className="text-sm text-slate-600 leading-relaxed">
            {active.description}
          </p>

          {type === 'shipped' && (
            <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
              <Label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {t('orders.detail.dialogs.shipped.trackingLabel')}
              </Label>
              <Input 
                value={trackingNote}
                onChange={(e) => setTrackingNote(e.target.value)}
                placeholder={t('orders.detail.dialogs.shipped.trackingPlaceholder')}
                className="rounded-xl border-slate-200 h-11"
              />
              <p className="text-[10px] text-slate-400 italic">
                {t('orders.detail.dialogs.shipped.trackingHelper')}
              </p>
            </div>
          )}
          
          {type === 'packed' && (
             <div className="p-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">
               <p className="text-xs font-medium text-slate-500 italic">Visual checklist feature coming soon.</p>
             </div>
          )}
        </div>

        <DialogFooter className="p-6 bg-slate-50 border-t flex gap-3 sm:gap-0">
          <Button variant="ghost" onClick={onClose} disabled={isUpdating} className="flex-1 rounded-xl h-11 font-bold">
            {t('orders.detail.back')}
          </Button>
          <Button 
            onClick={() => onConfirm(type === 'shipped' ? trackingNote : undefined)} 
            disabled={isUpdating}
            className={`flex-1 rounded-xl h-11 font-bold shadow-lg ${type === 'delivered' ? 'bg-emerald-600 hover:bg-emerald-700' : ''}`}
          >
            {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {active.submit}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

