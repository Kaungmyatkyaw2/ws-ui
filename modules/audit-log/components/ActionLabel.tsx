'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { 
  PlusCircle, 
  RefreshCw, 
  Trash2, 
  CheckCircle2, 
  XCircle, 
  Truck, 
  Layers, 
  Lock, 
  UserPlus, 
  UserCog, 
  Ban, 
  UserCheck,
  AlertCircle,
  HelpCircle,
  LucideIcon
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ActionLabelProps {
  action: string;
}

export const ActionLabel: React.FC<ActionLabelProps> = ({ action }) => {
  const { t } = useTranslation();
  
  const getActionConfig = (action: string): { icon: LucideIcon, variant: string } => {
    if (/\.(created|enabled|unblocked|delivered)$/.test(action)) {
      return { icon: action.includes('delivered') ? Truck : (action.includes('unblocked') || action.includes('enabled') ? UserCheck : PlusCircle), variant: 'success' };
    }
    if (/\.(updated|reordered|confirmed|password_reset|role_changed|profile_updated)$/.test(action)) {
      return { icon: action.includes('confirmed') ? CheckCircle2 : (action.includes('password') ? Lock : RefreshCw), variant: 'info' };
    }
    if (/\.(disabled|blocked|rejected)$/.test(action)) {
      return { icon: action.includes('rejected') ? XCircle : (action.includes('blocked') ? Ban : AlertCircle), variant: 'warning' };
    }
    if (/\.deleted$/.test(action)) {
      return { icon: Trash2, variant: 'destructive' };
    }
    return { icon: HelpCircle, variant: 'muted' };
  };

  const { icon: Icon, variant } = getActionConfig(action);
  
  const variants: Record<string, string> = {
    success: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    info: 'bg-sky-50 text-sky-700 border-sky-100',
    warning: 'bg-amber-50 text-amber-700 border-amber-100',
    destructive: 'bg-red-50 text-red-600 border-red-100',
    muted: 'bg-slate-50 text-slate-400 border-slate-100'
  };

  return (
    <div className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10px] font-black uppercase tracking-tighter whitespace-nowrap", variants[variant])}>
      <Icon className="h-3 w-3" />
      {t(`audit.actions.${action}`, { defaultValue: action })}
    </div>
  );
};

