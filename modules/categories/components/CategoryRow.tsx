'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, MoreHorizontal, Edit2, Trash2, ExternalLink, Image as ImageIcon } from 'lucide-react';
import { Category } from '@/types/admin';
import { cn } from '@/lib/utils';
import { Link } from '@/lib/router';

interface CategoryRowProps {
  key?: React.Key;
  category: Category;
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
  onStatusToggle: (id: string, active: boolean) => void;
  isReadOnly?: boolean;
}

export function CategoryRow({ category, onEdit, onDelete, onStatusToggle, isReadOnly }: CategoryRowProps) {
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
  } = useSortable({ id: category.id, disabled: isReadOnly });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : 1,
  };

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div 
      ref={setNodeRef} 
      style={style}
      className={cn(
        "group flex items-center bg-white border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-all py-4 px-4",
        isDragging && "shadow-2xl shadow-indigo-500/10 scale-[1.02] rounded-2xl bg-white border-0"
      )}
    >
      {/* Drag Handle */}
      {!isReadOnly && (
        <div 
          {...attributes} 
          {...listeners}
          className="p-2 text-slate-300 hover:text-slate-500 cursor-grab active:cursor-grabbing transition-colors"
        >
          <GripVertical className="h-5 w-5" />
        </div>
      )}

      {/* Image */}
      <div className="w-16 h-16 ml-2 rounded-2xl overflow-hidden bg-slate-50 border border-slate-100 shrink-0">
        {category.imageUrl ? (
          <img src={category.imageUrl} alt={category.nameEn} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-300">
            <ImageIcon className="h-6 w-6" />
          </div>
        )}
      </div>

      {/* Name */}
      <div className="flex-1 ml-6 min-w-0" onClick={() => !isReadOnly && onEdit(category)}>
        <h4 className="text-sm font-black text-slate-900 leading-tight truncate uppercase tracking-tight">
          {category.nameEn}
        </h4>
        <p className="text-[10px] font-bold text-slate-400 mt-1 font-pyidaungsu opacity-80">
          {category.nameMy}
        </p>
      </div>

      {/* Slug */}
      <div className="hidden md:block w-40 px-4">
        <code className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded-lg border border-slate-100">
          {category.slug}
        </code>
      </div>

      {/* Products */}
      <div className="w-24 text-center">
        <Link 
          to={`/products?categoryId=${category.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-black text-slate-500 hover:text-indigo-600 transition-colors bg-white border border-slate-100 px-3 py-1.5 rounded-xl shadow-sm"
        >
          {category.productCount}
          <ExternalLink className="h-3 w-3 opacity-40 group-hover:opacity-100" />
        </Link>
      </div>

      {/* Status */}
      <div className="w-24 flex justify-center">
        <label className={cn(
          "relative inline-flex items-center",
          isReadOnly ? "cursor-default pointer-events-none" : "cursor-pointer"
        )}>
          <input 
            type="checkbox" 
            checked={category.isActive} 
            onChange={(e) => onStatusToggle(category.id, e.target.checked)}
            className="sr-only peer" 
          />
          <div className="w-10 h-5 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500"></div>
        </label>
      </div>

      {/* Actions */}
      {!isReadOnly && (
        <div className="relative w-12 flex justify-end" ref={menuRef}>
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
            <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-[1.5rem] shadow-2xl shadow-slate-900/10 border border-slate-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-200 origin-top-right">
              <button 
                onClick={() => { onEdit(category); setShowMenu(false); }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-black text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition-all uppercase tracking-widest text-left"
              >
                <Edit2 className="h-4 w-4" /> Edit
              </button>
              <div className="h-px bg-slate-50 my-1" />
              <button 
                onClick={() => { onDelete(category); setShowMenu(false); }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-black text-red-500 hover:bg-red-50 transition-all uppercase tracking-widest text-left"
              >
                <Trash2 className="h-4 w-4" /> Delete
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}


