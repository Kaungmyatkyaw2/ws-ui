'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from '@/lib/router';
import { User, Phone, Mail, Calendar, TrendingUp, History, Copy, ShieldAlert, Sparkles, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';

import { Order } from '@/types/admin';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { api } from '@/lib/api';
import { Skeleton } from '@/components/ui/skeleton';

interface CustomerCardProps {
  order: Order;
}

export function CustomerCard({ order }: CustomerCardProps) {
  const { t } = useTranslation();

  const { data: stats, isLoading } = useQuery({
    queryKey: ['customer-stats', order.customerId],
    queryFn: () => api.getCustomerOrderStats(order.customerId, order.id)
  });

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success(t('orders.detail.toast.copied'));
  };

  const getTrustSignal = () => {
    if (!stats) return null;
    if (stats.isFirstOrder) return { 
      label: t('orders.detail.customer.trust.firstTime'), 
      icon: <Sparkles className="h-4 w-4" />, 
      className: "bg-blue-50 text-blue-700 border-blue-100" 
    };
    if (stats.rejectedCount > 0 && stats.previousCount === stats.rejectedCount) return { 
      label: t('orders.detail.customer.trust.allRejected'), 
      icon: <ShieldAlert className="h-4 w-4" />, 
      className: "bg-destructive/10 text-destructive border-destructive/20" 
    };
    if (stats.rejectedCount > 0) return { 
      label: t('orders.detail.customer.trust.withRejections', { count: stats.rejectedCount }), 
      icon: <ShieldAlert className="h-4 w-4" />, 
      className: "bg-amber-50 text-amber-700 border-amber-200" 
    };
    return { 
      label: t('orders.detail.customer.trust.returning', { count: stats.deliveredCount + (stats.previousCount - stats.deliveredCount - stats.rejectedCount) }), 
      icon: <CheckCircle2 className="h-4 w-4" />, 
      className: "bg-emerald-50 text-emerald-700 border-emerald-100" 
    };
  };

  const trustSignal = getTrustSignal();

  return (
    <Card className="rounded-2xl border-slate-100 shadow-sm overflow-hidden h-full">
      <CardHeader className="bg-slate-50/50 border-b border-slate-100 px-6 py-5">
        <div className="flex items-center gap-4">
          <Avatar className="h-12 w-12 border-2 border-white shadow-sm ring-1 ring-slate-100">
            <AvatarFallback className="bg-primary/10 text-primary font-bold text-lg">
              {order.customerName.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <h2 className="font-bold text-slate-900 truncate pr-4">{order.customerName}</h2>
            <Badge variant="secondary" className="mt-1 text-xs uppercase tracking-wider font-bold h-5 px-1.5 bg-slate-200/50 text-slate-600 font-display">
              {t('orders.detail.customer.phoneCustomer')}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        {/* Trust Signal */}
        {isLoading ? (
          <Skeleton className="h-10 w-full rounded-xl" />
        ) : trustSignal ? (
          <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-semibold ${trustSignal.className}`}>
            {trustSignal.icon}
            {trustSignal.label}
          </div>
        ) : null}

        {/* Contact info */}
        <div className="space-y-3">
          <div className="flex items-center justify-between group">
            <div className="flex items-center gap-3 text-sm text-slate-600">
              <Phone className="h-4 w-4 opacity-50" />
              <span className="font-medium">{order.customerPhone}</span>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => copyToClipboard(order.customerPhone)}
            >
              <Copy className="h-3 w-3" />
            </Button>
          </div>
          <div className="flex items-center justify-between group">
            <div className="flex items-center gap-3 text-sm text-slate-600">
              <Mail className="h-4 w-4 opacity-50" />
              <span className="font-medium truncate max-w-[180px]">customer@example.com</span>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => copyToClipboard("customer@example.com")}
            >
              <Copy className="h-3 w-3" />
            </Button>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-50 space-y-4">
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <Calendar className="h-4 w-4 opacity-70" />
            <span>{isLoading ? <Skeleton className="h-4 w-24 inline-block" /> : t('orders.detail.customer.joined', { time: stats?.joinedAt ? '2 weeks ago' : '' })}</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <History className="h-4 w-4 opacity-70" />
            <span>{isLoading ? <Skeleton className="h-4 w-24 inline-block" /> : t('orders.detail.customer.priorOrders', { count: stats?.previousCount })}</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <TrendingUp className="h-4 w-4 opacity-70" />
            <span>{isLoading ? <Skeleton className="h-4 w-32 inline-block" /> : t('orders.detail.customer.lifetimeSpent', { amount: `${stats?.lifetimeSpent.toLocaleString()} Ks` })}</span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="p-0 border-t border-slate-50">
        <Link 
          to={`/customers/${order.customerId}`}
          className="w-full py-4 text-sm font-bold text-center text-primary hover:bg-primary/5 transition-colors"
        >
          {t('orders.detail.customer.viewCustomer')} →
        </Link>
      </CardFooter>
    </Card>
  );
}


