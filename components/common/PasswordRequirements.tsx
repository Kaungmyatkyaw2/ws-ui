'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

interface PasswordRequirementsProps {
  password: string;
  excludeDifferent?: boolean;
  currentPassword?: string;
  className?: string;
}

export const PasswordRequirements: React.FC<PasswordRequirementsProps> = ({ 
  password, 
  excludeDifferent = false,
  currentPassword = '',
  className 
}) => {
  const { t } = useTranslation();

  const requirements = [
    { ok: password.length >= 8, label: t('settings.password.requirements.length') },
    { ok: /[a-zA-Z]/.test(password), label: t('settings.password.requirements.letter') },
    { ok: /[0-9]/.test(password), label: t('settings.password.requirements.number') },
  ];

  if (!excludeDifferent) {
    requirements.push({ 
      ok: password !== currentPassword && password.length > 0, 
      label: t('settings.password.requirements.different') 
    });
  }

  return (
    <div className={cn("bg-slate-50/50 rounded-2xl p-4 space-y-2", className)}>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
        {t('settings.password.requirements.title')}
      </p>
      <div className="grid grid-cols-1 gap-1.5">
        {requirements.map((req, i) => (
          <div key={i} className="flex items-center gap-2 text-[10px] font-bold">
            <div className={cn(
              "h-1.5 w-1.5 rounded-full transition-all duration-300", 
              req.ok ? "bg-emerald-500" : "bg-slate-200"
            )} />
            <span className={cn(
               "transition-colors duration-300",
               req.ok ? "text-slate-600" : "text-slate-400"
            )}>
              {req.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

