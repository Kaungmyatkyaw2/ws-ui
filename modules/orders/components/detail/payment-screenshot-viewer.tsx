'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { 
  X, ZoomIn, ZoomOut, RotateCcw, 
  Download, ExternalLink, Info 
} from 'lucide-react';
import { 
  TransformWrapper, 
  TransformComponent, 
  useControls 
} from 'react-zoom-pan-pinch';

import { Order } from '@/types/admin';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface PaymentScreenshotViewerProps {
  order: Order;
  isOpen: boolean;
  onClose: () => void;
}

const Controls = () => {
  const { zoomIn, zoomOut, resetTransform } = useControls();
  const { t } = useTranslation();

  return (
    <div className="flex items-center gap-2 p-2 bg-white/90 backdrop-blur rounded-full border border-slate-200 shadow-lg pointer-events-auto">
      <Button variant="ghost" size="icon" onClick={() => zoomOut()} className="rounded-full h-8 w-8">
        <ZoomOut className="h-4 w-4" />
      </Button>
      <div className="w-px h-4 bg-slate-200" />
      <Button variant="ghost" size="icon" onClick={() => zoomIn()} className="rounded-full h-8 w-8">
        <ZoomIn className="h-4 w-4" />
      </Button>
      <div className="w-px h-4 bg-slate-200" />
      <Button variant="ghost" size="icon" onClick={() => resetTransform()} className="rounded-full h-8 w-8">
        <RotateCcw className="h-4 w-4" />
      </Button>
    </div>
  );
};

export function PaymentScreenshotViewer({ order, isOpen, onClose }: PaymentScreenshotViewerProps) {
  const { t } = useTranslation();

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-[95vw] w-full h-[90vh] p-0 overflow-hidden flex flex-col border-none">
        <DialogHeader className="p-4 border-b bg-white flex-row items-center justify-between space-y-0">
          <DialogTitle className="text-sm font-bold truncate pr-8">
            {t('orders.detail.payment.fullscreenTitle', { orderId: order.id })}
          </DialogTitle>
          <div className="flex items-center gap-2 pr-10">
             <Button variant="ghost" size="sm" asChild className="h-8 gap-2">
               <a href={order.paymentScreenshotUrl} target="_blank" rel="noopener noreferrer">
                 <ExternalLink className="h-4 w-4" />
                 {t('orders.detail.payment.openOriginal')}
               </a>
             </Button>
          </div>
        </DialogHeader>

        <div className="flex-1 bg-slate-900 relative flex items-center justify-center overflow-hidden cursor-move">
          <TransformWrapper
            initialScale={1}
            centerOnInit
            minScale={0.5}
            maxScale={4}
          >
            {({ zoomIn, zoomOut, resetTransform, ...rest }) => (
              <>
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
                  <Controls />
                </div>
                <TransformComponent wrapperClass="!w-full !h-full" contentClass="!flex !items-center !justify-center !min-h-full !min-w-full">
                  <img 
                    src={order.paymentScreenshotUrl} 
                    alt="Payment Screenshot Full"
                    className="max-h-[80vh] w-auto shadow-2xl rounded-sm pointer-events-none select-none"
                    referrerPolicy="no-referrer"
                  />
                </TransformComponent>
              </>
            )}
          </TransformWrapper>
        </div>

        <div className="p-4 bg-slate-50 border-t flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
               <Info className="h-5 w-5" />
             </div>
             <div>
               <p className="text-xs font-bold text-slate-400 uppercase tracking-wider leading-none mb-1">
                 {t('orders.detail.payment.expectedAmount')}
               </p>
               <p className="text-lg font-black text-slate-900 leading-none">
                 {order.total.toLocaleString()} Ks
               </p>
             </div>
          </div>
          
          <div className="px-4 py-3 bg-white rounded-xl border border-slate-200 shadow-sm flex-1 md:max-w-md">
            <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">
              {t('orders.detail.payment.toAccount')}
            </p>
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900">{order.paymentMethod.toUpperCase()}</span>
              <span className="font-mono text-sm text-slate-600">09•••••8765</span>
              <span className="text-xs text-slate-500 italic">Dahlia Wholesale</span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

