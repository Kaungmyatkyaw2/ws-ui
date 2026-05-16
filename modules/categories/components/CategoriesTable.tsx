'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { 
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { restrictToFirstScrollableAncestor, restrictToVerticalAxis } from '@dnd-kit/modifiers';
import { Tag, Loader2, AlertCircle } from 'lucide-react';
import { Category } from '@/types/admin';
import { CategoryRow } from './CategoryRow';

interface CategoriesTableProps {
  categories: Category[];
  isLoading: boolean;
  isReadOnly?: boolean;
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
  onStatusToggle: (id: string, active: boolean) => void;
  onReorder: (newOrder: string[]) => void;
}

export function CategoriesTable({ 
  categories, 
  isLoading, 
  isReadOnly, 
  onEdit, 
  onDelete, 
  onStatusToggle,
  onReorder 
}: CategoriesTableProps) {
  const { t } = useTranslation();
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = categories.findIndex((c) => c.id === active.id);
      const newIndex = categories.findIndex((c) => c.id === over.id);
      const newArray = arrayMove(categories, oldIndex, newIndex);
      onReorder(newArray.map(c => c.id));
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-[2.5rem] border border-slate-100 p-12 flex flex-col items-center justify-center gap-4">
        <Loader2 className="h-10 w-10 text-indigo-600 animate-spin" />
        <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Loading categories...</p>
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <div className="bg-white rounded-[2.5rem] border border-slate-100 p-20 flex flex-col items-center justify-center text-center">
        <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center text-slate-300 mb-6">
          <Tag className="h-10 w-10" />
        </div>
        <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter mb-2">
          {t('categories.empty.title')}
        </h3>
        <p className="text-sm font-bold text-slate-400 max-w-xs leading-relaxed">
          {t('categories.empty.description')}
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center bg-slate-50/80 px-4 py-4 border-b border-slate-100">
        {!isReadOnly && <div className="w-9" />}
        <div className="w-16 ml-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('categories.image')}</div>
        <div className="flex-1 ml-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('categories.name')}</div>
        <div className="hidden md:block w-40 px-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('categories.slug')}</div>
        <div className="w-24 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('categories.products')}</div>
        <div className="w-24 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('categories.status')}</div>
        {!isReadOnly && <div className="w-12" />}
      </div>

      <DndContext 
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
        modifiers={[restrictToVerticalAxis, restrictToFirstScrollableAncestor]}
      >
        <SortableContext 
          items={categories.map(c => c.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="divide-y divide-slate-50">
            {categories.map((category) => (
              <CategoryRow 
                key={category.id}
                category={category}
                onEdit={onEdit}
                onDelete={onDelete}
                onStatusToggle={onStatusToggle}
                isReadOnly={isReadOnly}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}

