'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { MapPin, Copy, Phone } from 'lucide-react';
import { toast } from 'sonner';

import { Order } from '@/types/admin';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface ShippingAddressCardProps {
  order: Order;
}

export function ShippingAddressCard({ order }: ShippingAddressCardProps) {
  const { t } = useTranslation();

  const copyAddress = () => {
    const addr = `${order.shippingAddress.fullName}\n${order.shippingAddress.phone}\n${order.shippingAddress.addressLine}\n${order.shippingAddress.township}, ${order.shippingAddress.city}`;
    navigator.clipboard.writeText(addr);
    toast.success(t('orders.detail.toast.addressCopied'));
  };

  const copyPhone = () => {
    navigator.clipboard.writeText(order.shippingAddress.phone);
    toast.success(t('orders.detail.toast.phoneCopied'));
  };

  return (
    <Card className="rounded-2xl border-slate-100 shadow-sm overflow-hidden">
      <CardHeader className="bg-slate-50/50 border-b border-slate-100 px-6 py-4">
        <div className="flex items-center gap-2">
          <MapPin className="h-5 w-5 text-slate-500" />
          <h2 className="font-semibold text-slate-900">{t('orders.detail.shipping.title')}</h2>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-4">
          <div>
            <p className="font-bold text-slate-900 text-lg leading-tight">{order.shippingAddress.fullName}</p>
            <p className="text-slate-600 font-medium mt-1">{order.shippingAddress.phone}</p>
          </div>
          
          <div className="text-slate-700 leading-relaxed">
            <p>{order.shippingAddress.addressLine}</p>
            <p>{order.shippingAddress.township}</p>
            <p>{order.shippingAddress.city}</p>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={copyAddress} className="gap-2 text-xs h-8">
              <Copy className="h-3.5 w-3.5" />
              {t('orders.detail.shipping.copyAddress')}
            </Button>
            <Button variant="outline" size="sm" onClick={copyPhone} className="gap-2 text-xs h-8">
              <Phone className="h-3.5 w-3.5" />
              {t('orders.detail.shipping.copyPhone')}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

