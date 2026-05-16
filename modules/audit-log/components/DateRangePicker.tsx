'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar, Check, ChevronDown, Clock } from 'lucide-react';
import { format, subDays, startOfMonth, subMonths, startOfToday, startOfYesterday } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';

interface DateRangePickerProps {
  from?: string;
  to?: string;
  onChange: (from: string, to: string) => void;
}

export const DateRangePicker: React.FC<DateRangePickerProps> = ({ from, to, onChange }) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const presets = [
    { id: 'today', label: t('audit.filters.presets.today'), get: () => ({ f: startOfToday(), t: new Date() }) },
    { id: 'yesterday', label: t('audit.filters.presets.yesterday'), get: () => ({ f: startOfYesterday(), t: startOfToday() }) },
    { id: 'last7', label: t('audit.filters.presets.last7'), get: () => ({ f: subDays(new Date(), 7), t: new Date() }) },
    { id: 'last30', label: t('audit.filters.presets.last30'), get: () => ({ f: subDays(new Date(), 30), t: new Date() }) },
    { id: 'thisMonth', label: t('audit.filters.presets.thisMonth'), get: () => ({ f: startOfMonth(new Date()), t: new Date() }) },
    { id: 'lastMonth', label: t('audit.filters.presets.lastMonth'), get: () => {
      const lm = subMonths(new Date(), 1);
      return { f: startOfMonth(lm), t: startOfMonth(new Date()) };
    }},
  ];

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setIsOpen(false);
    };
    if (isOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const displayDate = from && to 
    ? `${format(new Date(from), 'MMM d, yyyy')} - ${format(new Date(to), 'MMM d, yyyy')}`
    : t('audit.filters.dateRange');

  return (
    <div className="relative" ref={containerRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="h-14 px-6 bg-white border-2 border-slate-100 rounded-2xl flex items-center gap-3 text-sm font-bold text-slate-900 shadow-sm hover:border-slate-200 transition-all active:scale-95"
      >
        <Calendar className="h-4 w-4 text-slate-400" />
        <span className="truncate max-w-[180px]">{displayDate}</span>
        <ChevronDown className={cn("h-4 w-4 text-slate-400 transition-transform", isOpen && "rotate-180")} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute left-0 top-full mt-2 z-[70] w-64 bg-white rounded-3xl shadow-2xl border-2 border-slate-50 p-3"
          >
            <div className="space-y-1">
              {presets.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => {
                    const { f, t } = preset.get();
                    onChange(f.toISOString(), t.toISOString());
                    setIsOpen(false);
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <Clock className="h-4 w-4 text-slate-200 group-hover:text-indigo-200" />
                    {preset.label}
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

