'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from '@/lib/router';
import { Package, ExternalLink } from 'lucide-react';
import { motion } from 'motion/react';

import { Order } from '@/types/admin';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface ItemsCardProps {
  order: Order;
}

export function ItemsCard({ order }: ItemsCardProps) {
  const { t } = useTranslation();

  return (
    <Card className="rounded-2xl border-slate-100 shadow-sm overflow-hidden">
      <CardHeader className="bg-slate-50/50 border-b border-slate-100 px-6 py-4">
        <div className="flex items-center gap-2">
          <Package className="h-5 w-5 text-slate-500" />
          <h2 className="font-semibold text-slate-900">{t('orders.detail.items.title')}</h2>
          <Badge variant="outline" className="ml-2 bg-white">
            {order.items.length}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-slate-50">
          {order.items.map((item, index) => (
            <motion.div 
              key={`${item.productId}-${index}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="px-6 py-4 flex items-center gap-4 group hover:bg-slate-50/50 transition-colors"
            >
              <div className="h-16 w-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-100 flex-shrink-0 relative">
                <img 
                  src={item.productImage} 
                  alt={item.productNameEn}
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="flex-1 min-w-0">
                <Link 
                  to={`/products/${item.productId}`}
                  className="font-medium text-slate-900 hover:text-primary transition-colors flex items-center gap-1.5"
                >
                  {item.productNameEn}
                  <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
                <p className="text-xs font-mono text-slate-500 mt-0.5">
                  SKU: {item.productId.slice(0, 8).toUpperCase()}
                </p>
                {item.variantAttributes && Object.keys(item.variantAttributes).length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-1.5">
                    {Object.entries(item.variantAttributes).map(([key, value]) => (
                      <span key={key} className="text-xs px-1.5 py-0.5 bg-slate-100 rounded text-slate-600 font-medium capitalize font-display">
                        {key}: {value}
                      </span>
                    ))}
                  </div>
                )}
                <div className="flex items-center gap-2 mt-1 md:hidden">
                  <span className="text-xs text-slate-500">{item.quantity} × {item.priceAtOrder.toLocaleString()} Ks</span>
                </div>
              </div>
              <div className="hidden md:flex flex-col items-end text-right">
                <div className="text-sm font-semibold text-slate-900">{item.lineTotal.toLocaleString()} Ks</div>
                <div className="text-xs text-slate-500">{item.quantity} × {item.priceAtOrder.toLocaleString()} Ks</div>
              </div>
              <div className="md:hidden text-right">
                <div className="text-sm font-semibold text-slate-900">{item.lineTotal.toLocaleString()} Ks</div>
              </div>
            </motion.div>
          ))}
        </div>
        
        <div className="bg-slate-50/30 p-6 space-y-3">
          <div className="flex justify-between text-sm text-slate-600">
            <span>{t('orders.detail.items.subtotal')}</span>
            <span>{order.subtotal.toLocaleString()} Ks</span>
          </div>
          <div className="flex justify-between items-center pt-3 border-t border-slate-100">
            <div className="flex flex-col">
              <span className="text-lg font-bold text-slate-900">{t('orders.detail.items.total')}</span>
              <span className="text-xs text-slate-400 italic mb-1">{t('orders.detail.items.noShipping')}</span>
            </div>
            <span className="text-xl font-black text-primary-600">{order.total.toLocaleString()} Ks</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}


