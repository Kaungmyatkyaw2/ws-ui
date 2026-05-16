'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, MoreHorizontal, Edit2, Trash2, Tag, Package, Minus, EyeOff } from 'lucide-react';
import { Banner } from '@/types/admin';
import { cn } from '@/lib/utils';

interface BannerCardProps {
  key?: React.Key;
  banner: Banner;
  onEdit: (banner: Banner) => void;
  onDelete: (banner: Banner) => void;
  onStatusToggle: (id: string, active: boolean) => void;
  isReadOnly?: boolean;
}

export function BannerCard({ banner, onEdit, onDelete, onStatusToggle, isReadOnly }: BannerCardProps) {
  const { t } = useTranslation();
  const [showMenu, setShowMenu] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: banner.id, disabled: isReadOnly });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 50 : 1,
  };

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const LinkIcon = {
    category: Tag,
    product: Package,
    none: Minus
  }[banner.linkType || 'none'];

  return (
    <div 
      ref={setNodeRef}
      style={style}
      className={cn(
        "group relative flex flex-col bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden transition-all",
        !isReadOnly && "hover:shadow-2xl hover:shadow-indigo-500/10",
        isDragging && "shadow-2xl shadow-indigo-500/20 scale-[1.02] rotate-1"
      )}
    >
      {/* Visual Overlay for Inactive */}
      {!banner.isActive && (
        <div className="absolute inset-0 bg-slate-900/40 backdrop-grayscale-[0.5] z-10 pointer-events-none" />
      )}

      {/* Top Badges */}
      <div className="absolute top-4 left-4 z-20 flex gap-2">
        {!banner.isActive && (
          <span className="px-3 py-1 bg-red-500 text-white text-[10px] font-bold uppercase rounded-full shadow-lg">
            {t('banners.card.inactive')}
          </span>
        )}
      </div>

      <div className="absolute top-4 right-4 z-20 flex gap-2">
        {!isReadOnly && (
          <label className="relative inline-flex items-center cursor-pointer p-2 bg-white/80 backdrop-blur-md rounded-2xl shadow-lg hover:bg-white transition-all">
            <input 
              type="checkbox" 
              checked={banner.isActive} 
              onChange={(e) => onStatusToggle(banner.id, e.target.checked)}
              className="sr-only peer" 
            />
            <div className="w-8 h-4 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[10px] after:left-[10px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-emerald-500"></div>
          </label>
        )}
      </div>

      {/* Drag Handle */}
      {!isReadOnly && (
        <div 
          {...attributes} 
          {...listeners}
          className="absolute top-1/2 left-4 -translate-y-1/2 z-20 p-3 bg-white/80 backdrop-blur-md rounded-2xl shadow-lg opacity-0 group-hover:opacity-100 cursor-grab active:cursor-grabbing hover:bg-white transition-all"
        >
          <GripVertical className="h-5 w-5 text-slate-600" />
        </div>
      )}

      {/* Image */}
      <div className="relative aspect-video overflow-hidden bg-slate-100">
        {banner.imageUrl ? (
          <img src={banner.imageUrl} alt={banner.titleEn} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-300">
            <Tag size={48} className="opacity-20" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="flex justify-between items-start gap-4">
          <div className="min-w-0 flex-1">
            <h4 className="text-base font-bold text-slate-900 leading-tight truncate uppercase">
              {banner.titleEn || t('banners.untitled')}
            </h4>
            <p className="text-sm font-medium text-slate-400 mt-1 font-pyidaungsu opacity-80 truncate uppercase">
              {banner.titleMy || '—'}
            </p>
          </div>

          {!isReadOnly && (
            <div className="relative shrink-0" ref={menuRef}>
              <button 
                onClick={() => setShowMenu(!showMenu)}
                className={cn(
                  "p-2 text-slate-400 hover:text-slate-900 rounded-xl transition-all",
                  showMenu && "bg-slate-100 text-slate-900"
                )}
              >
                <MoreHorizontal className="h-5 w-5" />
              </button>

              {showMenu && (
                <div className="absolute right-0 bottom-full mb-2 w-40 bg-white rounded-[1.5rem] shadow-2xl border border-slate-100 py-2 z-[60] animate-in fade-in slide-in-from-bottom-2 duration-200 origin-bottom-right">
                  <button 
                    onClick={() => { onEdit(banner); setShowMenu(false); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition-all uppercase text-left"
                  >
                    <Edit2 className="h-4 w-4" /> Edit
                  </button>
                  <div className="h-px bg-slate-50 my-1" />
                  <button 
                    onClick={() => { onDelete(banner); setShowMenu(false); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-red-500 hover:bg-red-50 transition-all uppercase text-left"
                  >
                    <Trash2 className="h-4 w-4" /> Delete
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Link Info */}
        <div className="mt-6 flex items-center gap-3 px-4 py-3 bg-slate-50 rounded-2xl border border-slate-100 border-dashed">
          <LinkIcon className="h-4 w-4 text-slate-400 shrink-0" />
          <div className="min-w-0">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">
              {t(`banners.card.${banner.linkType || 'none'}`)}
            </p>
            <p className="text-xs font-bold text-slate-900 uppercase">
              {banner.linkType === 'none' ? t('banners.card.noLink') : (banner.linkTargetId || 'Not set')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

