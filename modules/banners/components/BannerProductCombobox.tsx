'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { Search, Loader2, Check, Package, Image as ImageIcon } from 'lucide-react';
import { api } from '@/lib/api';
import { Product } from '@/types/admin';
import { cn } from '@/lib/utils';

interface ComboboxProps {
  value: string;
  onChange: (id: string) => void;
  error?: string;
}

export function BannerProductCombobox({ value, onChange, error }: ComboboxProps) {
  const { t } = useTranslation();
  const [search, setSearch] = React.useState('');
  const [isOpen, setIsOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const { data: result, isLoading } = useQuery({
    queryKey: ['products', { search, pageSize: 20 }],
    queryFn: () => api.listProducts({ search, pageSize: 20 }),
    enabled: isOpen
  });

  const selectedProduct = result?.data.find(p => p.id === value);

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={containerRef}>
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-full h-14 bg-slate-50 border-2 border-slate-50 rounded-2xl px-5 flex items-center justify-between cursor-pointer transition-all",
          isOpen && "border-indigo-600 bg-white shadow-lg shadow-indigo-50",
          error && "border-red-500 bg-red-50"
        )}
      >
        {selectedProduct ? (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg overflow-hidden bg-white border border-slate-100">
              <img src={selectedProduct.images[0]} className="w-full h-full object-cover" />
            </div>
            <span className="text-sm font-black text-slate-900 uppercase tracking-tight truncate max-w-[200px]">
              {selectedProduct.nameEn}
            </span>
          </div>
        ) : (
          <span className="text-slate-400 text-sm font-bold">{t('banners.fields.selectProduct')}</span>
        )}
        <Search className="h-4 w-4 text-slate-400" />
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-100 rounded-[1.5rem] shadow-2xl z-[110] overflow-hidden animate-in fade-in zoom-in-95 duration-200 origin-top">
          <div className="p-3 border-b border-slate-50">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
              <input 
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('banners.fields.selectProduct')}
                className="w-full h-10 bg-slate-50 rounded-xl pl-9 pr-4 text-xs font-bold focus:outline-none focus:bg-slate-100 transition-all"
              />
            </div>
          </div>
          <div className="max-h-[300px] overflow-y-auto p-2 space-y-1">
            {isLoading ? (
              <div className="p-8 flex justify-center"><Loader2 className="h-5 w-5 animate-spin text-slate-300" /></div>
            ) : result?.data.length === 0 ? (
              <div className="p-8 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">No products found</div>
            ) : (
              result?.data.map((product) => (
                <button
                  key={product.id}
                  onClick={() => { onChange(product.id); setIsOpen(false); }}
                  className={cn(
                    "w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-all text-left",
                    value === product.id && "bg-indigo-50 text-indigo-600"
                  )}
                >
                  <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                    {product.images[0] ? (
                      <img src={product.images[0]} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-300"><ImageIcon size={16} /></div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-black uppercase tracking-tight truncate">{product.nameEn}</p>
                    <p className="text-[8px] font-bold text-slate-400 uppercase">{product.price.toLocaleString()} MMK</p>
                  </div>
                  {value === product.id && <Check className="h-4 w-4 shrink-0" />}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

