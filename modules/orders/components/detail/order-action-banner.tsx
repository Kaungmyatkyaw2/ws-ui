'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Clock, CheckCircle2, Package, Truck, 
  Check, XCircle, AlertCircle, Loader2 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { Order } from '@/types/admin';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface OrderActionBannerProps {
  order: Order;
  isUpdating: boolean;
  onConfirm: () => void;
  onReject: () => void;
  onMarkPacked: () => void;
  onMarkShipped: () => void;
  onMarkDelivered: () => void;
}

export function OrderActionBanner({ 
  order, isUpdating, onConfirm, onReject, 
  onMarkPacked, onMarkShipped, onMarkDelivered 
}: OrderActionBannerProps) {
  const { t } = useTranslation();

  const getBannerConfig = () => {
    switch (order.status) {
      case 'pending':
        return {
          icon: <Clock className="h-5 w-5 text-amber-600" />,
          title: t('orders.detail.banner.pending.title'),
          description: t('orders.detail.banner.pending.description'),
          bg: 'bg-amber-50',
          border: 'border-amber-200',
          actions: (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={onReject} disabled={isUpdating} className="border-destructive text-destructive hover:bg-destructive/5">
                {t('orders.detail.banner.pending.reject')}
              </Button>
              <Button size="sm" onClick={onConfirm} disabled={isUpdating} className="gap-2">
                {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                {t('orders.detail.banner.pending.confirm')}
              </Button>
            </div>
          )
        };
      case 'confirmed':
        return {
          icon: <CheckCircle2 className="h-5 w-5 text-blue-600" />,
          title: t('orders.detail.banner.confirmed.title', { who: order.handledByStaffName, time: new Date(order.confirmedAt!).toLocaleTimeString() }),
          description: t('orders.detail.banner.confirmed.description'),
          bg: 'bg-blue-50',
          border: 'border-blue-200',
          actions: (
            <Button size="sm" onClick={onMarkPacked} disabled={isUpdating} className="gap-2">
              {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Package className="h-4 w-4" />}
              {t('orders.detail.banner.confirmed.action')}
            </Button>
          )
        };
      case 'packed':
        return {
          icon: <Package className="h-5 w-5 text-indigo-600" />,
          title: t('orders.detail.banner.packed.title', { who: order.handledByStaffName, time: new Date(order.packedAt!).toLocaleTimeString() }),
          description: t('orders.detail.banner.packed.description'),
          bg: 'bg-indigo-50',
          border: 'border-indigo-200',
          actions: (
            <Button size="sm" onClick={onMarkShipped} disabled={isUpdating} className="gap-2">
              {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Truck className="h-4 w-4" />}
              {t('orders.detail.banner.packed.action')}
            </Button>
          )
        };
      case 'shipped':
        return {
          icon: <Truck className="h-5 w-5 text-purple-600" />,
          title: t('orders.detail.banner.shipped.title', { who: order.handledByStaffName, time: new Date(order.shippedAt!).toLocaleTimeString() }),
          description: order.trackingNote 
            ? t('orders.detail.banner.shipped.tracking', { note: order.trackingNote })
            : t('orders.detail.banner.shipped.description'),
          bg: 'bg-purple-50',
          border: 'border-purple-200',
          actions: (
            <Button size="sm" onClick={onMarkDelivered} disabled={isUpdating} className="gap-2">
              {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              {t('orders.detail.banner.shipped.action')}
            </Button>
          )
        };
      case 'delivered':
        return {
          icon: <CheckCircle2 className="h-5 w-5 text-emerald-600" />,
          title: t('orders.detail.banner.delivered.title', { date: new Date(order.deliveredAt!).toLocaleDateString(), time: new Date(order.deliveredAt!).toLocaleTimeString() }),
          description: t('orders.detail.banner.delivered.description'),
          bg: 'bg-emerald-50',
          border: 'border-emerald-200',
          actions: null
        };
      case 'rejected':
        return {
          icon: <XCircle className="h-5 w-5 text-destructive" />,
          title: t('orders.detail.banner.rejected.title', { who: order.handledByStaffName, time: new Date(order.rejectedAt!).toLocaleTimeString() }),
          description: t('orders.detail.banner.rejected.reason', { reason: order.rejectionReason }),
          bg: 'bg-destructive/5',
          border: 'border-destructive/20',
          actions: null
        };
      default:
        return null;
    }
  };

  const config = getBannerConfig();
  if (!config) return null;

  return (
    <AnimatePresence mode="wait">
      <motion.div 
        key={order.status}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className={cn(
          "mb-8 p-4 md:p-6 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm",
          config.bg,
          config.border
        )}
      >
        <div className="flex items-start gap-4">
          <div className="mt-1">{config.icon}</div>
          <div>
            <h3 className="font-semibold text-slate-900">{config.title}</h3>
            <p className="text-sm text-slate-600 mt-0.5">{config.description}</p>
          </div>
        </div>
        <div className="flex-shrink-0">
          {config.actions}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

