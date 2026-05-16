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
  DragEndEvent,
  DragOverlay,
  defaultDropAnimationSideEffects
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import { restrictToFirstScrollableAncestor } from '@dnd-kit/modifiers';
import { Image as ImageIcon, Loader2 } from 'lucide-react';
import { Banner } from '@/types/admin';
import { BannerCard } from './BannerCard';

interface BannersGridProps {
  banners: Banner[];
  isLoading: boolean;
  isReadOnly?: boolean;
  onEdit: (banner: Banner) => void;
  onDelete: (banner: Banner) => void;
  onStatusToggle: (id: string, active: boolean) => void;
  onReorder: (newOrder: string[]) => void;
}

export function BannersGrid({ 
  banners, 
  isLoading, 
  isReadOnly, 
  onEdit, 
  onDelete, 
  onStatusToggle,
  onReorder 
}: BannersGridProps) {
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
      const oldIndex = banners.findIndex((b) => b.id === active.id);
      const newIndex = banners.findIndex((b) => b.id === over.id);
      const newArray = arrayMove(banners, oldIndex, newIndex);
      onReorder(newArray.map(b => b.id));
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map(i => (
          <div key={i} className="aspect-video bg-slate-50 rounded-[2.5rem] animate-pulse border border-slate-100 shadow-sm" />
        ))}
      </div>
    );
  }

  if (banners.length === 0) {
    return (
      <div className="bg-white rounded-[3rem] border border-slate-100 p-20 flex flex-col items-center justify-center text-center">
        <div className="w-24 h-24 bg-slate-50 rounded-[2.5rem] flex items-center justify-center text-slate-300 mb-8 border-2 border-slate-50">
          <ImageIcon className="h-10 w-10" />
        </div>
        <h3 className="text-2xl font-bold text-slate-900 uppercase mb-2">
          {t('banners.empty.title')}
        </h3>
        <p className="text-base font-medium text-slate-400 max-w-sm leading-relaxed">
          {t('banners.empty.description')}
        </p>
      </div>
    );
  }

  return (
    <DndContext 
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
      modifiers={[restrictToFirstScrollableAncestor]}
    >
      <SortableContext 
        items={banners.map(b => b.id)}
        strategy={rectSortingStrategy}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {banners.map((banner) => (
            <BannerCard 
              key={banner.id} 
              banner={banner}
              onEdit={onEdit}
              onDelete={onDelete}
              onStatusToggle={onStatusToggle}
              isReadOnly={isReadOnly}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}

