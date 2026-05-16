'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useFormContext, useFieldArray } from 'react-hook-form';
import { ChevronDown, Plus, Zap, Trash2, GripVertical, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import { BulkGenerateDialog } from '../variants/bulk-generate-dialog';
import { generateVariantSku } from '../sku-utils';

export const VariantsSection: React.FC = () => {
  const { t } = useTranslation();
  const { register, watch, setValue, control, formState: { errors } } = useFormContext();
  const [isExpanded, setIsExpanded] = React.useState(false);
  const [showBulkDialog, setShowBulkDialog] = React.useState(false);
  
  const hasVariants = watch('hasVariants');
  const variantAttributes = watch('variantAttributes') || [];
  const images = watch('images') || [];
  const productSku = watch('sku') || '';

  const { fields, append, remove, move } = useFieldArray({
    control,
    name: 'variants'
  });

  const handleToggleVariants = (checked: boolean) => {
    setValue('hasVariants', checked);
    if (checked) {
      if (variantAttributes.length === 0) {
        setValue('variantAttributes', ['Size']);
      }
      if (fields.length === 0) {
        append({
          id: Math.random().toString(36).substring(7),
          attributes: { Size: '' },
          sku: productSku,
          stock: 0,
          isActive: true
        });
      }
      setIsExpanded(true);
    }
  };

  const handleBulkGenerate = (data: Record<string, string[]>, mode: 'replace' | 'append') => {
    if (mode === 'replace') remove();
    
    // Simple cartesian product for up to 3 attributes
    const attrs = Object.keys(data);
    const combinations: Record<string, string>[] = [];
    
    const generate = (index: number, current: Record<string, string>) => {
      if (index === attrs.length) {
        combinations.push({ ...current });
        return;
      }
      const attr = attrs[index];
      data[attr].forEach(val => {
        generate(index + 1, { ...current, [attr]: val });
      });
    };
    
    generate(0, {});
    
    combinations.forEach(combo => {
      append({
        id: Math.random().toString(36).substring(7),
        attributes: combo,
        sku: generateVariantSku(productSku, combo),
        stock: 0,
        isActive: true
      });
    });
    
    setShowBulkDialog(false);
  };

  return (
    <div className={cn(
      "bg-white rounded-3xl border border-slate-200 shadow-sm p-0 overflow-hidden transition-all",
      isExpanded ? "ring-2 ring-indigo-600/10" : ""
    )}>
      {/* Header */}
      <div 
        onClick={() => setIsExpanded(!isExpanded)}
        className="p-8 cursor-pointer flex items-center justify-between group"
      >
        <div className="flex items-center gap-4">
          <div className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center transition-all",
            hasVariants ? "bg-indigo-600 text-white" : "bg-slate-50 text-slate-400"
          )}>
            <ChevronDown className={cn("h-5 w-5 transition-transform duration-500", !isExpanded && "-rotate-90")} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-800 uppercase tracking-tight">{t('products.form.sections.variants')}</h3>
            <p className="text-sm text-slate-500 mt-1">
              {hasVariants ? t('products.form.variants.count', { count: fields.length }) : t('products.form.sections.variantsHelper')}
            </p>
          </div>
        </div>

        <div onClick={e => e.stopPropagation()} className="flex items-center gap-4">
           <div className="flex items-center gap-4 px-1">
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={hasVariants} 
                onChange={e => handleToggleVariants(e.target.checked)} 
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
            </label>
            <span className="text-xs font-bold text-slate-900 uppercase tracking-tight">{t('products.form.variants.hasVariants')}</span>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-slate-100"
          >
            <div className="p-8 space-y-8">
               {/* Attributes Section */}
               <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{t('products.form.variants.attributes')}</h4>
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">{t('products.form.variants.attributesHelper')}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {variantAttributes.map((attr: string, index: number) => (
                      <div key={attr} className="px-4 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-bold uppercase tracking-wide flex items-center gap-2 border border-indigo-100 transition-all">
                        {attr}
                        <button 
                          type="button"
                          onClick={() => {
                            const newAttrs = [...variantAttributes];
                            newAttrs.splice(index, 1);
                            setValue('variantAttributes', newAttrs);
                          }}
                          className="text-indigo-300 hover:text-indigo-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                    <button 
                      type="button" 
                      onClick={() => setValue('variantAttributes', [...variantAttributes, 'Color' + (variantAttributes.length + 1)])}
                      className="px-4 py-1.5 border border-dashed border-slate-300 rounded-lg text-xs font-bold text-slate-400 uppercase tracking-wide flex items-center gap-2 hover:border-indigo-400 hover:text-indigo-600 transition-all"
                    >
                      <Plus className="h-3 w-3" />
                      {t('products.form.variants.addAttribute')}
                    </button>
                  </div>
               </div>

               {/* Variants Table */}
               <div className="space-y-4 pt-4">
                  <div className="overflow-x-auto -mx-8 px-8">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 bg-slate-50/50">
                          <th className="px-4 py-4 shrink-0 w-10"></th>
                          {variantAttributes.map((attr: string) => (
                            <th key={attr} className="px-4 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide min-w-[100px]">{attr}</th>
                          ))}
                          <th className="px-4 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide w-[140px]">{t('products.form.variants.columns.sku')}</th>
                          <th className="px-4 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide w-[120px]">{t('products.form.variants.columns.price')}</th>
                          <th className="px-4 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide w-[90px]">{t('products.form.variants.columns.stock')}</th>
                          <th className="px-4 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide w-[70px]">{t('products.form.variants.columns.active')}</th>
                          <th className="px-4 py-4" />
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {fields.map((field, index) => (
                          <tr key={field.id} className="group hover:bg-slate-50/50 transition-all">
                            <td className="px-4 py-4">
                              <div className="text-slate-300 group-hover:text-slate-500 transition-colors">
                                <GripVertical className="h-4 w-4" />
                              </div>
                            </td>
                            {variantAttributes.map((attr: string) => (
                              <td key={attr} className="px-2 py-3">
                                <input 
                                  {...register(`variants.${index}.attributes.${attr}`)}
                                  className="w-full h-10 bg-white border border-slate-200 rounded-lg px-4 text-xs font-semibold text-slate-900 focus:border-indigo-600 transition-all outline-none"
                                />
                              </td>
                            ))}
                            <td className="px-2 py-3">
                              <input 
                                {...register(`variants.${index}.sku`)}
                                className="w-full h-10 bg-white border border-slate-200 rounded-lg px-4 text-xs font-mono font-semibold text-slate-900 focus:border-indigo-600 transition-all outline-none"
                              />
                            </td>
                            <td className="px-2 py-3">
                              <div className="relative">
                                <input 
                                  type="number"
                                  {...register(`variants.${index}.price`, { valueAsNumber: true })}
                                  className="w-full h-10 bg-white border border-slate-200 rounded-lg pl-4 pr-8 text-xs font-semibold text-slate-900 focus:border-indigo-600 transition-all outline-none"
                                />
                                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 uppercase">Ks</span>
                              </div>
                            </td>
                            <td className="px-2 py-3">
                              <input 
                                type="number"
                                {...register(`variants.${index}.stock`, { valueAsNumber: true })}
                                className="w-full h-10 bg-white border border-slate-200 rounded-lg px-4 text-xs font-semibold text-slate-900 focus:border-indigo-600 transition-all outline-none"
                              />
                            </td>
                            <td className="px-2 py-3">
                              <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" {...register(`variants.${index}.isActive`)} className="sr-only peer" />
                                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
                              </label>
                            </td>
                            <td className="px-2 py-3 text-right">
                              <button 
                                type="button"
                                onClick={() => remove(index)}
                                className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-4">
                    <button 
                      type="button"
                      onClick={() => append({ 
                        id: Math.random().toString(36).substring(7),
                        attributes: variantAttributes.reduce((a, b) => ({ ...a, [b]: '' }), {}),
                        sku: productSku,
                        stock: 0,
                        isActive: true
                      })}
                      className="h-10 px-6 border border-slate-200 rounded-lg flex items-center gap-2 text-xs font-bold text-slate-900 uppercase tracking-wide hover:border-indigo-600 hover:text-indigo-600 transition-all"
                    >
                      <Plus className="h-4 w-4" />
                      {t('products.form.variants.addVariant')}
                    </button>
                    <button 
                      type="button"
                      onClick={() => setShowBulkDialog(true)}
                      className="h-10 px-6 bg-indigo-50 border border-indigo-100 rounded-lg flex items-center gap-2 text-xs font-bold text-indigo-600 uppercase tracking-wide hover:bg-white hover:border-indigo-600 transition-all"
                    >
                      <Zap className="h-4 w-4" />
                      {t('products.form.variants.generateFromAttributes')}
                    </button>
                  </div>
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showBulkDialog && (
          <BulkGenerateDialog 
            attributes={variantAttributes}
            onGenerate={handleBulkGenerate}
            onClose={() => setShowBulkDialog(false)}
            existingCount={fields.length}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

const X = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

