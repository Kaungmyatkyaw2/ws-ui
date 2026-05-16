'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { PaymentMethod } from '@/types/admin';

interface ProviderLogoProps {
  method: PaymentMethod;
  className?: string;
}

export function ProviderLogo({ method, className }: ProviderLogoProps) {
  const logoUrls = {
    kpay: '/kpay.webp',
    kbz_pay: '/kbz_bank.webp',
    wave_pay: '/wave-money.webp'
  };

  const url = logoUrls[method];

  return (
    <div className={cn(
      "w-12 h-12 rounded-xl overflow-hidden flex items-center justify-center shrink-0 select-none bg-slate-50 border border-slate-100",
      className
    )}>
      <img 
        src={url} 
        alt={method} 
        className="w-full h-full object-cover" 
        referrerPolicy="no-referrer"
      />
    </div>
  );
}

