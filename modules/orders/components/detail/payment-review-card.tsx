'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { CreditCard, CheckCircle2, XCircle, Maximize2, Eye, EyeOff, Copy } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';

import { Order } from '@/types/admin';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Popover, 
  PopoverContent, 
  PopoverTrigger 
} from '@/components/ui/popover';

interface PaymentReviewCardProps {
  order: Order;
  onViewScreenshot: () => void;
}

export function PaymentReviewCard({ order, onViewScreenshot }: PaymentReviewCardProps) {
  const { t } = useTranslation();
  const [showNumber, setShowNumber] = React.useState(false);

  // Mock account data (in a real app, fetch based on order.paymentMethod)
  const accountInfo = {
    method: order.paymentMethod.toUpperCase(),
    number: "0979301620",
    name: "Dahlia Wholesale"
  };

  const copyNumber = () => {
    navigator.clipboard.writeText(accountInfo.number);
    toast.success(t('orders.detail.toast.copied'));
  };

  return (
    <Card className="rounded-2xl border-slate-100 shadow-sm overflow-hidden">
      <CardHeader className="bg-slate-50/50 border-b border-slate-100 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-slate-500" />
            <h2 className="font-semibold text-slate-900">{t('orders.detail.payment.title')}</h2>
          </div>
          <span className="text-sm font-bold uppercase text-primary-600">{order.paymentMethod}</span>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="flex flex-col lg:flex-row">
          {/* Comparison Panel */}
          <div className="flex-1 p-6 space-y-8 border-b lg:border-b-0 lg:border-r border-slate-100">
            <div>
              <label className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block mb-1">
                {t('orders.detail.payment.expectedAmount')}
              </label>
              <div className="text-3xl font-black text-primary-600">
                {order.total.toLocaleString()} Ks
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block mb-1">
                {t('orders.detail.payment.toAccount')}
              </label>
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 relative group">
                <div className="font-bold text-slate-900">{accountInfo.method}</div>
                <div className="flex items-center gap-2 mt-1">
                  <div className="font-mono text-sm tracking-tighter">
                    {showNumber ? accountInfo.number : `09•••••${accountInfo.number.slice(-4)}`}
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-6 w-6" 
                    onClick={() => setShowNumber(!showNumber)}
                    title={t('orders.detail.payment.showFullNumber')}
                  >
                    {showNumber ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-6 w-6" 
                    onClick={copyNumber}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
                <div className="text-xs text-slate-500 mt-1">{accountInfo.name}</div>
              </div>
            </div>

            <div>
              <label className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block mb-3">
                {t('orders.detail.payment.status')}
              </label>
              {order.status === 'pending' ? (
                <div className="flex items-center gap-2 text-slate-400 italic text-sm">
                  <div className="w-4 h-4 rounded-full border-2 border-slate-200" />
                  {t('orders.detail.payment.unverified')}
                </div>
              ) : order.status === 'rejected' ? (
                <div className="flex items-center gap-2 text-destructive font-medium text-sm">
                  <XCircle className="h-4 w-4" />
                  {t('orders.detail.payment.rejected')}
                </div>
              ) : (
                <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm">
                  <CheckCircle2 className="h-4 w-4" />
                  {t('orders.detail.payment.verifiedBy', { 
                    who: order.handledByStaffName, 
                    time: new Date(order.confirmedAt!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Screenshot */}
          <div className="lg:w-[360px] p-6 bg-slate-50/50 flex flex-col items-center justify-center gap-4">
            <div 
              className="relative w-full max-w-[280px] group cursor-zoom-in"
              onClick={onViewScreenshot}
            >
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors z-10 rounded-2xl" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                <div className="bg-white/90 backdrop-blur-sm p-3 rounded-full shadow-lg">
                  <Maximize2 className="h-6 w-6 text-slate-900" />
                </div>
              </div>
              <motion.div 
                whileHover={{ scale: 1.02 }}
                className="rounded-2xl border-4 border-white shadow-xl overflow-hidden aspect-[9/16] bg-slate-200"
              >
                {order.paymentScreenshotUrl ? (
                  <img 
                    src={order.paymentScreenshotUrl} 
                    alt="Payment Screenshot"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400">
                    No Screenshot
                  </div>
                )}
                {order.status === 'rejected' && (
                  <div className="absolute inset-0 bg-destructive/60 flex items-center justify-center">
                    <span className="text-white font-black text-2xl uppercase rotate-[-20deg] border-4 border-white px-4 py-2">
                       {t('orders.detail.payment.rejected')}
                    </span>
                  </div>
                )}
              </motion.div>
            </div>
            <Button variant="ghost" size="sm" onClick={onViewScreenshot} className="text-slate-500 gap-2">
              <Maximize2 className="h-4 w-4" />
              {t('orders.detail.payment.viewFullscreen')}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

