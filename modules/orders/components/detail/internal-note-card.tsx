'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { MessageSquare, Loader2, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { Order } from '@/types/admin';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/api';

interface InternalNoteCardProps {
  order: Order;
}

export function InternalNoteCard({ order }: InternalNoteCardProps) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [note, setNote] = React.useState(order.internalNote || '');
  const [isSuccess, setIsSuccess] = React.useState(false);

  const mutation = useMutation({
    mutationFn: (newNote: string) => api.updateOrderNote(order.id, newNote),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order', order.id] });
      setIsSuccess(true);
      setTimeout(() => setIsSuccess(false), 3000);
    }
  });

  const handleBlur = () => {
    if (note !== (order.internalNote || '')) {
      mutation.mutate(note);
    }
  };

  return (
    <Card className="rounded-2xl border-slate-100 shadow-sm overflow-hidden">
      <CardHeader className="bg-slate-50/50 border-b border-slate-100 px-6 py-4">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-slate-500" />
          <h2 className="font-semibold text-slate-900">{t('orders.detail.note.title')}</h2>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-4">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
            {t('orders.detail.note.helper')}
          </p>
          <div className="relative">
            <Textarea 
              value={note}
              onChange={(e) => setNote(e.target.value)}
              onBlur={handleBlur}
              placeholder={t('orders.detail.note.placeholder')}
              className="resize-none min-h-[120px] rounded-xl border-dashed border-slate-200 focus:border-primary transition-all p-4 bg-slate-50/30"
              maxLength={500}
            />
            <div className="absolute bottom-3 right-3 text-[10px] text-slate-400 font-medium bg-white/50 backdrop-blur-sm px-1.5 py-0.5 rounded">
              {note.length} / 500
            </div>
          </div>
          
          <div className="flex items-center justify-between min-h-[20px]">
            <div className="text-[10px] text-slate-400">
               {order.internalNoteUpdatedAt && t('orders.detail.note.lastUpdated', { 
                 who: order.internalNoteUpdatedByStaffName, 
                 time: '2 hours ago' 
               })}
            </div>
            
            <AnimatePresence>
              {mutation.isPending && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-1.5 text-[10px] font-bold text-primary"
                >
                  <Loader2 className="h-3 w-3 animate-spin" />
                  {t('orders.detail.note.saving')}
                </motion.div>
              )}
              {isSuccess && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-600"
                >
                  <Check className="h-3 w-3" />
                  {t('orders.detail.note.saved')}
                </motion.div>
              )}
              {mutation.isError && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-1.5 text-[10px] font-bold text-destructive"
                >
                  {t('orders.detail.note.error')} • <button onClick={handleBlur} className="underline">{t('orders.detail.note.retry')}</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

