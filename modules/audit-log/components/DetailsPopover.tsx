'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Info, Copy, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface DetailsPopoverProps {
  metadata: Record<string, any>;
}

export const DetailsPopover: React.FC<DetailsPopoverProps> = ({ metadata }) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const popoverRef = React.useRef<HTMLDivElement>(null);

  const entries = Object.entries(metadata).filter(([key]) => key !== 'entitySnapshot');
  const isLarge = entries.length > 5 || entries.some(([_, v]) => typeof v === 'object');

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node) && !triggerRef.current?.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(metadata, null, 2));
    setCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative">
      <button 
        ref={triggerRef}
        onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
        className={cn(
          "p-2 rounded-xl transition-all",
          isOpen ? "bg-indigo-600 text-white shadow-lg shadow-indigo-100" : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"
        )}
      >
        <Info className="h-4 w-4" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            ref={popoverRef}
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="absolute right-0 top-full mt-2 z-[60] w-80 bg-white rounded-3xl shadow-2xl border-2 border-slate-50 p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Metadata</h4>
              <button 
                onClick={handleCopy}
                className="p-1.5 text-slate-300 hover:text-indigo-600 transition-colors"
              >
                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              </button>
            </div>

            {isLarge ? (
              <div className="bg-slate-50 rounded-2xl p-4 overflow-x-auto">
                <pre className="text-[10px] font-mono text-slate-600">
                  {JSON.stringify(metadata, (k,v) => k === 'entitySnapshot' ? undefined : v, 2)}
                </pre>
              </div>
            ) : (
              <div className="space-y-3">
                {entries.map(([key, value]) => (
                  <div key={key} className="flex justify-between items-start gap-4">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-tight shrink-0">
                      {t(`audit.details.fields.${key}`, { defaultValue: key })}
                    </span>
                    <span className="text-[10px] font-bold text-slate-900 text-right break-all">
                      {String(value)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

