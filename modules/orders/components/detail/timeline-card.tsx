'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { History, User, Package, Check, X, Truck, MessageSquare, Clock } from 'lucide-react';
import { motion } from 'motion/react';

import { Order, OrderEvent } from '@/types/admin';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface TimelineCardProps {
  order: Order;
}

export function TimelineCard({ order }: TimelineCardProps) {
  const { t } = useTranslation();

  const getEventIcon = (type: OrderEvent['type']) => {
    switch (type) {
      case 'created': return <Clock className="h-3.5 w-3.5" />;
      case 'confirmed': return <Check className="h-3.5 w-3.5" />;
      case 'packed': return <Package className="h-3.5 w-3.5" />;
      case 'shipped': return <Truck className="h-3.5 w-3.5" />;
      case 'delivered': return <Check className="h-3.5 w-3.5" />;
      case 'rejected': return <X className="h-3.5 w-3.5" />;
      case 'note_updated': return <MessageSquare className="h-3.5 w-3.5" />;
      default: return <History className="h-3.5 w-3.5" />;
    }
  };

  const sortedEvents = [...(order.events || [])].sort((a, b) => 
    new Date(b.at).getTime() - new Date(a.at).getTime()
  );

  return (
    <Card className="rounded-2xl border-slate-100 shadow-sm overflow-hidden">
      <CardHeader className="bg-slate-50/50 border-b border-slate-100 px-6 py-4">
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-slate-500" />
          <h2 className="font-semibold text-slate-900">{t('orders.detail.timeline.title')}</h2>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="relative space-y-0">
          {sortedEvents.length === 0 ? (
             <div className="flex flex-col items-center justify-center py-8 text-slate-400">
               <History className="h-10 w-10 opacity-20 mb-2" />
               <p className="text-sm italic">No events recorded yet</p>
             </div>
          ) : sortedEvents.map((event, index) => {
            const isLatest = index === 0;
            return (
              <div key={`${event.type}-${event.at}`} className="relative pl-8 pb-8 last:pb-0 group">
                {/* Vertical Line */}
                {index !== sortedEvents.length - 1 && (
                  <div className="absolute left-[11px] top-6 bottom-0 w-0.5 bg-slate-100 group-hover:bg-slate-200 transition-colors" />
                )}
                
                {/* Dot */}
                <div className={cn(
                  "absolute left-0 top-1.5 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all z-10 shadow-sm",
                  isLatest ? "bg-primary border-primary text-black" : "bg-white border-slate-100 text-slate-400"
                )}>
                  {getEventIcon(event.type)}
                </div>

                <div className="flex flex-col">
                  <div className="flex items-center justify-between gap-4">
                    <h4 className={cn(
                      "text-sm font-bold",
                      isLatest ? "text-slate-900" : "text-slate-600"
                    )}>
                      {t(`orders.detail.timeline.events.${event.type}`)}
                    </h4>
                    <span className="text-xs font-bold text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded whitespace-nowrap uppercase tracking-tight font-display">
                      {new Date(event.at).toLocaleString([], { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <User className="h-3 w-3 text-slate-300" />
                    <p className="text-xs text-slate-500">
                      {t('orders.detail.timeline.by', { who: event.byStaffName || order.customerName })}
                    </p>
                  </div>

                  {event.metadata && (
                    <div className="mt-2 text-xs text-slate-600 bg-slate-50/50 p-2 rounded-lg border border-slate-100 border-dashed">
                      {event.metadata.reason && (
                        <p className="flex gap-2">
                           <span className="font-bold opacity-50">•</span>
                           {t('orders.detail.timeline.reason', { reason: event.metadata.reason })}
                        </p>
                      )}
                      {event.metadata.trackingNote && (
                        <p className="flex gap-2">
                           <span className="font-bold opacity-50">•</span>
                           {t('orders.detail.timeline.tracking', { note: event.metadata.trackingNote })}
                        </p>
                      )}
                      {event.type === 'note_updated' && (
                        <p className="flex gap-2">
                           <span className="font-bold opacity-50">•</span>
                           Note was updated
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

