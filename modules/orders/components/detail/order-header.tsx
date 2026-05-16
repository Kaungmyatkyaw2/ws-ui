'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from '@/lib/router';
import { 
  ChevronLeft, Printer, Copy, MoreHorizontal, 
  User, History, Trash2, ExternalLink, Check 
} from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'motion/react';

import { Order } from '@/types/admin';
import { Button } from '@/components/ui/button';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import { StatusBadge } from '../../common';
import { cn } from '@/lib/utils';
import { RoleGate } from '../../common/RoleGate';

interface OrderHeaderProps {
  order: Order;
  onDelete: () => void;
  onPrint: () => void;
  copyAsText: () => void;
}

export function OrderHeader({ order, onDelete, onPrint, copyAsText }: OrderHeaderProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const copyOrderId = () => {
    navigator.clipboard.writeText(order.id);
    toast.success(t('orders.detail.toast.copied'));
  };

  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-8">
      <div className="flex items-center gap-4">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => navigate('/orders')}
          className="rounded-full"
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <motion.h1 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-2xl font-mono font-bold tracking-tight cursor-default group flex items-center gap-2"
              onClick={copyOrderId}
            >
              {order.id}
              <Copy className="h-4 w-4 opacity-0 group-hover:opacity-50 transition-opacity cursor-pointer" />
            </motion.h1>
            <StatusBadge status={order.status} className="ml-2" />
          </div>
          <p className="text-sm text-slate-500">
            {t('orders.detail.placedAt', { time: new Date(order.createdAt).toLocaleString() })}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={onPrint} className="hidden sm:flex gap-2">
          <Printer className="h-4 w-4" />
          {t('orders.detail.actions.print')}
        </Button>
        <Button variant="outline" size="sm" onClick={copyAsText} className="hidden sm:flex gap-2">
          <Copy className="h-4 w-4" />
          {t('orders.detail.actions.copy')}
        </Button>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" className="h-9 w-9">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onClick={() => navigate(`/customers/${order.customerId}`)}>
              <User className="mr-2 h-4 w-4" />
              {t('orders.detail.actions.viewCustomer')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate(`/audit-log?entityType=order&entityId=${order.id}`)}>
              <History className="mr-2 h-4 w-4" />
              {t('orders.detail.actions.viewAuditLog')}
            </DropdownMenuItem>
            
            <DropdownMenuSeparator className="sm:hidden" />
            <DropdownMenuItem className="sm:hidden" onClick={onPrint}>
              <Printer className="mr-2 h-4 w-4" />
              {t('orders.detail.actions.print')}
            </DropdownMenuItem>
            <DropdownMenuItem className="sm:hidden" onClick={copyAsText}>
              <Copy className="mr-2 h-4 w-4" />
              {t('orders.detail.actions.copy')}
            </DropdownMenuItem>
            
            <RoleGate allowedRoles={['owner', 'manager']}>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onDelete} className="text-destructive focus:text-destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                {t('orders.detail.actions.delete')}
              </DropdownMenuItem>
            </RoleGate>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}


