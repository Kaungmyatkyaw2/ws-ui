'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Image as ImageIcon, Upload, X, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ImageUploaderProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function CategoryImageUploader({ value, onChange, className }: ImageUploaderProps) {
  const { t } = useTranslation();
  const [isDragging, setIsDragging] = React.useState(false);
  const [isProcessing, setIsProcessing] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('image/')) return;
    
    setIsProcessing(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      onChange(e.target?.result as string);
      setIsProcessing(false);
    };
    reader.readAsDataURL(file);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  return (
    <div className={cn("space-y-4", className)}>
      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
        {t('categories.image')}
      </label>
      
      {value ? (
        <div className="relative aspect-video rounded-3xl overflow-hidden border-2 border-slate-100 group shadow-lg shadow-slate-100">
          <img src={value} alt="Preview" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
            <button 
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-3 bg-white rounded-2xl text-slate-900 hover:scale-110 transition-transform active:scale-95"
            >
              <Upload className="h-5 w-5" />
            </button>
            <button 
              type="button"
              onClick={() => onChange('')}
              className="p-3 bg-red-500 rounded-2xl text-white hover:scale-110 transition-transform active:scale-95"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            "aspect-video rounded-[2.5rem] border-2 border-dashed flex flex-col items-center justify-center gap-4 transition-all cursor-pointer",
            isDragging 
              ? "border-indigo-500 bg-indigo-50 scale-[0.98]" 
              : "border-slate-200 bg-slate-50 hover:border-indigo-300 hover:bg-slate-100"
          )}
        >
          {isProcessing ? (
            <Loader2 className="h-10 w-10 text-indigo-500 animate-spin" />
          ) : (
            <>
              <div className="w-16 h-16 bg-white rounded-3xl shadow-sm flex items-center justify-center text-slate-400">
                <ImageIcon className="h-8 w-8" />
              </div>
              <div className="text-center">
                <p className="text-xs font-black text-slate-900 uppercase tracking-widest">
                  {t('categories.validation.imageRequired')}
                </p>
                <p className="text-[10px] font-bold text-slate-400 mt-1">
                  Drag & drop or click to upload
                </p>
              </div>
            </>
          )}
        </div>
      )}

      <input 
        type="file" 
        ref={fileInputRef}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
        accept="image/*"
        className="hidden" 
      />
    </div>
  );
}

