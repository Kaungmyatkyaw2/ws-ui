'use client';

import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { ImageUp, Trash2, Star, GripVertical, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface ProductImageUploaderProps {
  value: string[];
  onChange: (value: string[]) => void;
}

export const ProductImageUploader: React.FC<ProductImageUploaderProps> = ({ value, onChange }) => {
  const { t } = useTranslation();
  const [isProcessing, setIsProcessing] = React.useState(false);

  const onDrop = useCallback(async (e: React.DragEvent | React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    let files: File[] = [];
    
    if ('dataTransfer' in e) {
      files = Array.from(e.dataTransfer.files);
    } else {
      files = Array.from(e.target.files || []);
    }

    if (files.length === 0) return;
    if (value.length + files.length > 10) {
      toast.error(t('products.form.images.maxReached'));
      return;
    }

    setIsProcessing(true);
    const validFiles = files.filter(file => {
      if (file.size > 10 * 1024 * 1024) {
        toast.error(t('products.form.images.rejectedTooLarge', { name: file.name }));
        return false;
      }
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        toast.error(t('products.form.images.rejectedFormat', { name: file.name }));
        return false;
      }
      return true;
    });

    try {
      const promises = validFiles.map(file => {
        return new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        });
      });

      const newDataUrls = await Promise.all(promises);
      onChange([...value, ...newDataUrls]);
    } catch (error) {
      toast.error("Failed to process images");
    } finally {
      setIsProcessing(false);
    }
  }, [value, onChange, t]);

  const removeImage = (index: number) => {
    const newValue = [...value];
    const removed = newValue.splice(index, 1);
    onChange(newValue);
    toast(t('products.form.images.removed'), {
      action: {
        label: t('products.form.images.undo'),
        onClick: () => onChange(value)
      }
    });
  };

  const setPrimary = (index: number) => {
    const newValue = [...value];
    const [item] = newValue.splice(index, 1);
    newValue.unshift(item);
    onChange(newValue);
    toast.success(t('products.form.images.primaryUpdated'));
  };

  return (
    <div className="space-y-6">
      <div 
        onDragOver={e => e.preventDefault()}
        onDrop={onDrop}
        className={cn(
          "relative border border-dashed border-slate-300 rounded-3xl p-12 transition-all flex flex-col items-center justify-center text-center group",
          value.length === 0 ? "bg-slate-50/50 py-20" : "bg-white py-12"
        )}
      >
        <input 
          type="file" 
          multiple 
          accept="image/*" 
          onChange={onDrop}
          className="absolute inset-0 opacity-0 cursor-pointer" 
        />
        <div className="w-20 h-20 bg-white rounded-3xl shadow-lg shadow-slate-100 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform border border-slate-50">
          {isProcessing ? <Loader2 className="h-10 w-10 text-indigo-600 animate-spin" /> : <ImageUp className="h-10 w-10 text-indigo-600" />}
        </div>
        <h3 className="text-xl font-bold text-slate-800 tracking-tight uppercase">{t('products.form.images.emptyTitle')}</h3>
        <p className="text-xs font-semibold text-slate-500 mt-2 uppercase tracking-wide">{t('products.form.images.emptyDesc')}</p>
      </div>

      {value.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          <AnimatePresence>
            {value.map((img, index) => (
              <motion.div 
                key={img.substring(0, 50) + index}
                layout
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="group relative aspect-square bg-slate-50 rounded-3xl overflow-hidden border-2 border-transparent hover:border-indigo-600 transition-all"
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
                
                {/* Primary Badge */}
                {index === 0 && (
                  <div className="absolute top-3 left-3 bg-indigo-600 text-white text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-lg flex items-center gap-1 shadow-lg">
                    <Star className="h-2 w-2 fill-current" />
                    {t('products.form.images.primary')}
                  </div>
                )}

                {/* Hover Actions */}
                <div className="absolute inset-0 bg-indigo-900/40 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-2">
                  {index !== 0 && (
                    <button 
                      onClick={() => setPrimary(index)}
                      className="p-2 bg-white rounded-xl text-indigo-600 hover:scale-110 transition-transform shadow-lg"
                      title={t('products.form.images.setPrimary')}
                    >
                      <Star className="h-4 w-4" />
                    </button>
                  )}
                  <button 
                    onClick={() => removeImage(index)}
                    className="p-2 bg-white rounded-xl text-red-600 hover:scale-110 transition-transform shadow-lg"
                    title={t('products.form.images.remove')}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="absolute top-3 right-3 p-1.5 bg-white/20 backdrop-blur-md rounded-lg text-white opacity-0 group-hover:opacity-100 drag-handle">
                  <GripVertical className="h-3 w-3" />
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

