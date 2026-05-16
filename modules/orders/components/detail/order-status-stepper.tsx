'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Check, X } from 'lucide-react';
import { motion } from 'motion/react';

import { Order, OrderStatus } from '@/types/admin';
import { cn } from '@/lib/utils';

interface OrderStatusStepperProps {
  order: Order;
}

export function OrderStatusStepper({ order }: OrderStatusStepperProps) {
  const { t } = useTranslation();

  const steps: { status: OrderStatus; label: string; date?: string }[] = [
    { status: 'pending', label: t('orders.detail.stepper.placed'), date: order.createdAt },
    { status: 'confirmed', label: t('orders.detail.stepper.confirmed'), date: order.confirmedAt },
    { status: 'packed', label: t('orders.detail.stepper.packed'), date: order.packedAt },
    { status: 'shipped', label: t('orders.detail.stepper.shipped'), date: order.shippedAt },
    { status: 'delivered', label: t('orders.detail.stepper.delivered'), date: order.deliveredAt },
  ];

  if (order.status === 'rejected') {
    return (
      <div className="mb-8 p-6 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="flex items-center gap-6">
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
              <Check className="h-5 w-5" />
            </div>
            <span className="text-xs font-medium text-slate-500">{t('orders.detail.stepper.placed')}</span>
          </div>
          <div className="h-px flex-1 bg-slate-100" />
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center text-destructive">
              <X className="h-5 w-5" />
            </div>
            <span className="text-xs font-medium text-destructive">{t('orders.detail.stepper.rejected')}</span>
          </div>
          <div className="flex-[4] flex flex-col justify-center">
             <p className="text-sm font-medium text-slate-900">{order.rejectionReason}</p>
             <p className="text-xs text-slate-500">{new Date(order.rejectedAt || '').toLocaleString()}</p>
          </div>
        </div>
      </div>
    );
  }

  const currentStatusIndex = steps.findIndex(s => s.status === order.status);

  return (
    <div className="mb-8 p-6 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-x-auto scrollbar-hide">
      <div className="flex items-start justify-between min-w-[600px]">
        {steps.map((step, index) => {
          const isCompleted = index < currentStatusIndex || order.status === 'delivered';
          const isCurrent = index === currentStatusIndex;
          const isUpcoming = index > currentStatusIndex;

          return (
            <React.Fragment key={step.status}>
              <div className="flex flex-col items-center gap-3 relative z-10">
                <motion.div 
                  initial={false}
                  animate={{
                    backgroundColor: isCompleted || isCurrent ? 'var(--color-primary-500)' : 'transparent',
                    borderColor: isCompleted || isCurrent ? 'var(--color-primary-500)' : 'var(--color-slate-200)',
                  }}
                  className={cn(
                    "w-10 h-10 rounded-full border-2 flex items-center justify-center transition-colors relative",
                    isCompleted ? "bg-primary text-black" : 
                    isCurrent ? "bg-primary text-black" : "text-slate-400"
                  )}
                >
                  {isCompleted ? (
                    <Check className="h-5 w-5" strokeWidth={3} />
                  ) : isCurrent ? (
                    <motion.div 
                      animate={{ scale: [1, 1.2, 1] }} 
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="w-2.5 h-2.5 rounded-full bg-current" 
                    />
                  ) : (
                    <div className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                  )}
                  
                  {isCurrent && (
                    <motion.div 
                      layoutId="stepper-highlight"
                      className="absolute -inset-1.5 rounded-full border border-primary/20 animate-pulse" 
                    />
                  )}
                </motion.div>
                <div className="flex flex-col items-center text-center">
                  <span className={cn(
                    "text-xs font-semibold whitespace-nowrap",
                    isCurrent ? "text-primary-600" : isCompleted ? "text-slate-900" : "text-slate-400"
                  )}>
                    {step.label}
                  </span>
                  {step.date && (
                    <span className="text-[10px] text-slate-400 whitespace-nowrap mt-0.5">
                      {new Date(step.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  )}
                </div>
              </div>
              
              {index < steps.length - 1 && (
                <div className="flex-1 mt-5 h-0.5 relative overflow-hidden bg-slate-100">
                  {isCompleted && (
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: '100%' }}
                      className="absolute inset-0 bg-primary"
                    />
                  )}
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

