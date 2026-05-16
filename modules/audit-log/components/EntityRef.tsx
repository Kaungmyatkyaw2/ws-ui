'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from '@/lib/router';
import { Package, ShoppingBag, Folder, Users, Image, CreditCard, UserCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AuditLogEntry } from '@/types/admin';

interface EntityRefProps {
  entry: AuditLogEntry;
}

export const EntityRef: React.FC<EntityRefProps> = ({ entry }) => {
  const { t } = useTranslation();
  const { entityType, entityId, metadata } = entry;
  
  const isDeleted = entry.action.endsWith('.deleted');
  const snapshot = metadata?.entitySnapshot as any;
  const name = snapshot?.name || snapshot?.label || snapshot?.provider || metadata?.name || entityId;

  const getIcon = () => {
    switch (entityType) {
      case 'product': return Package;
      case 'order': return ShoppingBag;
      case 'category': return Folder;
      case 'customer': return Users;
      case 'banner': return Image;
      case 'payment': return CreditCard;
      case 'staff': return UserCircle;
      default: return Package;
    }
  };

  const getPath = () => {
    if (isDeleted) return null;
    switch (entityType) {
      case 'product': return `/products/${entityId}`;
      case 'order': return `/orders/${entityId}`;
      case 'category': return `/categories`;
      case 'customer': return `/customers/${entityId}`;
      case 'banner': return `/banners`;
      case 'payment': return `/payment-accounts`;
      case 'staff': return `/staff`;
      default: return null;
    }
  };

  const Icon = getIcon();
  const path = getPath();
  const label = `${t(`audit.entities.${entityType}`)}: ${name}`;

  const content = (
    <div className={cn(
      "flex items-center gap-2 text-[10px] font-bold uppercase tracking-tight transition-colors",
      isDeleted ? "text-slate-400" : "text-slate-900 group-hover:text-indigo-600"
    )}>
      <div className={cn(
        "w-6 h-6 rounded-lg flex items-center justify-center border",
        isDeleted ? "bg-slate-50 border-slate-100" : "bg-white border-slate-200 group-hover:border-indigo-200 group-hover:bg-indigo-50"
      )}>
        <Icon className="h-3 w-3" />
      </div>
      <span>{label}</span>
      {isDeleted && <span className="text-[8px] text-slate-300 ml-1">{t('audit.entities.deletedSuffix')}</span>}
    </div>
  );

  if (!path) return <div className="py-1">{content}</div>;

  return (
    <Link to={path} className="group py-1 inline-block">
      {content}
    </Link>
  );
};


