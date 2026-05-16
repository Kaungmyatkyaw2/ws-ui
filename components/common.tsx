'use client';

import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { OrderStatus } from '@/types/admin';
import { useTranslation } from 'react-i18next';

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        destructive: "border-transparent bg-destructive text-destructive-foreground",
        outline: "text-foreground",
        success: "border-transparent bg-green-100 text-green-800",
        warning: "border-transparent bg-amber-100 text-amber-800",
        info: "border-transparent bg-blue-100 text-blue-800",
        muted: "border-transparent bg-gray-100 text-gray-800",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

interface StatusBadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {
  status: OrderStatus | 'active' | 'disabled' | 'in_stock' | 'out_of_stock';
  className?: string;
}

export function StatusBadge({ status, className, ...props }: StatusBadgeProps) {
  const { t } = useTranslation();
  
  const getVariant = (s: string): any => {
    switch (s) {
      case 'pending': return 'warning';
      case 'confirmed': return 'info';
      case 'delivered': return 'success';
      case 'rejected': return 'destructive';
      case 'active': return 'success';
      case 'disabled': return 'muted';
      case 'in_stock': return 'success';
      case 'out_of_stock': return 'muted';
      default: return 'default';
    }
  };

  return (
    <div className={cn(badgeVariants({ variant: getVariant(status) }), "rounded-lg border-none px-4 py-1.5 text-sm font-bold font-display uppercase", className)} {...props}>
      {t(`orders.${status}`, { defaultValue: status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ') })}
    </div>
  );
}

export function PageHeader({ description, actions }: { title?: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
      <div className="space-y-2">
        {description && <p className="text-lg text-slate-500 font-medium font-display leading-relaxed max-w-2xl">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-3">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, trend, icon: Icon }: { label: string; value: string | number; trend?: { value: string; positive: boolean }; icon: LucideIcon }) {
  return (
    <div className="h-full rounded-3xl border border-slate-200 bg-white p-8 shadow-sm hover:shadow-md transition-all duration-300">
      <div className="flex items-start justify-between">
        <div className="space-y-4">
          <div className="p-2.5 w-fit rounded-xl bg-slate-50 text-slate-400">
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest font-display mb-1">{label}</p>
            <h2 className="text-4xl font-bold text-slate-900 tracking-tight font-display">{value}</h2>
          </div>
          {trend && (
            <div className="mt-2">
              <span className={cn(
                "inline-flex items-center px-2 py-0.5 rounded-lg text-xs font-bold", 
                trend.positive ? "text-emerald-600 bg-emerald-50" : "text-amber-600 bg-amber-50"
              )}>
                {trend.value}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

