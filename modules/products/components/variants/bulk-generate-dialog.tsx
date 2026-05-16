'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Zap, X, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';

interface BulkGenerateDialogProps {
  attributes: string[];
  onGenerate: (data: Record<string, string[]>, mode: 'replace' | 'append') => void;
  onClose: () => void;
  existingCount: number;
}

export const BulkGenerateDialog: React.FC<BulkGenerateDialogProps> = ({ attributes, onGenerate, onClose, existingCount }) => {
  const { t } = useTranslation();
  const [values, setValues] = React.useState<Record<string, string[]>>({});
  const [inputs, setInputs] = React.useState<Record<string, string>>({});

  const handleAddValue = (attr: string) => {
    const val = inputs[attr]?.trim();
    if (!val) return;
    
    setValues(prev => ({
      ...prev,
      [attr]: [...(prev[attr] || []), val]
    }));
    setInputs(prev => ({ ...prev, [attr]: '' }));
  };

  const removeValue = (attr: string, index: number) => {
    setValues(prev => ({
      ...prev,
      [attr]: prev[attr].filter((_, i) => i !== index)
    }));
  };

  const totalPossible = attributes.reduce((acc, attr) => acc * (values[attr]?.length || 0), 1);
  const formula = attributes.map(attr => `${values[attr]?.length || 0} ${attr.toLowerCase()}s`).join(' × ');

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="relative w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl border-4 border-slate-50 overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/20">
          <div>
            <h3 className="text-xl font-bold text-slate-800 tracking-tight uppercase">{t('products.form.variants.generate.title')}</h3>
            <p className="text-xs font-semibold text-slate-500 mt-1">{t('products.form.variants.generate.description')}</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-300 hover:text-slate-600 transition-colors">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-8 space-y-8 overflow-y-auto">
          {attributes.map(attr => (
            <div key={attr} className="space-y-3">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide px-1">{attr}</label>
              <div className="flex flex-wrap gap-2 p-4 bg-slate-50 rounded-2xl min-h-[56px] border border-transparent focus-within:border-indigo-600 transition-all">
                {values[attr]?.map((val, i) => (
                  <div key={i} className="flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-lg border border-slate-200 text-xs font-bold text-slate-800 uppercase tracking-tight shadow-sm">
                    {val}
                    <button onClick={() => removeValue(attr, i)} className="text-slate-400 hover:text-red-600">
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                <input 
                  type="text"
                  value={inputs[attr] || ''}
                  onChange={e => setInputs(prev => ({ ...prev, [attr]: e.target.value }))}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ',') {
                      e.preventDefault();
                      handleAddValue(attr);
                    }
                  }}
                  onBlur={() => handleAddValue(attr)}
                  className="bg-transparent border-0 outline-none text-xs font-semibold text-slate-900 uppercase tracking-wide flex-1 min-w-[100px]"
                  placeholder="Type and press Enter..."
                />
              </div>
            </div>
          ))}
        </div>

        <div className="p-8 bg-slate-50/50 space-y-6">
          <div className="flex items-center gap-4 p-4 bg-white rounded-xl border border-slate-200">
            <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
              <Zap className="h-5 w-5 text-indigo-600" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide leading-none mb-1">Preview</p>
              <p className="text-sm font-bold text-slate-900 uppercase tracking-tight">
                {t('products.form.variants.generate.preview', { n: totalPossible, formula })}
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            {existingCount > 0 ? (
              <>
                <button 
                  onClick={() => onGenerate(values, 'replace')}
                  disabled={totalPossible === 0}
                  className="flex-1 h-12 bg-red-600 text-white rounded-xl text-xs font-bold uppercase tracking-wide shadow-lg shadow-red-100 hover:bg-red-700 transition-all active:scale-95 disabled:opacity-50 disabled:grayscale"
                >
                  {t('products.form.variants.generate.replace')}
                </button>
                <button 
                  onClick={() => onGenerate(values, 'append')}
                  disabled={totalPossible === 0}
                  className="flex-1 h-12 bg-indigo-600 text-white rounded-xl text-xs font-bold uppercase tracking-wide shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95 disabled:opacity-50 disabled:grayscale"
                >
                  {t('products.form.variants.generate.append')}
                </button>
              </>
            ) : (
              <button 
                onClick={() => onGenerate(values, 'replace')}
                disabled={totalPossible === 0}
                className="w-full h-12 bg-indigo-600 text-white rounded-xl text-xs font-bold uppercase tracking-wide shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95 disabled:opacity-50 disabled:grayscale"
              >
                {t('products.form.variants.generate.generate')}
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

