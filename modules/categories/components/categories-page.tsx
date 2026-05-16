'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Tag, AlertCircle, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { PageHeader } from '@/components/common';
import { CategoriesTable } from './CategoriesTable';
import { CategoryFormSheet } from './CategoryFormSheet';
import { CategoryDeleteDialog } from './CategoryDeleteDialog';
import { Category } from '@/types/admin';

export default function CategoriesPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [editingCategory, setEditingCategory] = React.useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = React.useState<Category | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const isReadOnly = false; // Full access for main admin

  const { data: categories = [], isLoading, error, refetch } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.listCategories(),
  });

  const reorderMutation = useMutation({
    mutationFn: (orderedIds: string[]) => api.reorderCategories(orderedIds),
    onMutate: async (orderedIds) => {
      await queryClient.cancelQueries({ queryKey: ['categories'] });
      const previousCategories = queryClient.getQueryData(['categories']);
      
      const newItems = [...categories].sort((a, b) => {
        const aIdx = orderedIds.indexOf(a.id);
        const bIdx = orderedIds.indexOf(b.id);
        return aIdx - bIdx;
      });
      
      queryClient.setQueryData(['categories'], newItems);
      return { previousCategories };
    },
    onError: (err, orderedIds, context) => {
      queryClient.setQueryData(['categories'], context?.previousCategories);
      toast.error(t('categories.toast.reorderFailed'));
    },
    onSuccess: () => {
      toast.success(t('categories.toast.reordered'));
    }
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string, isActive: boolean }) => 
      api.updateCategory(id, { isActive }),
    onMutate: async ({ id, isActive }) => {
      await queryClient.cancelQueries({ queryKey: ['categories'] });
      const prev = queryClient.getQueryData(['categories']);
      const updated = categories.map(c => c.id === id ? { ...c, isActive } : c);
      queryClient.setQueryData(['categories'], updated);
      return { prev };
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData(['categories'], context?.prev);
      toast.error('Failed to update status');
    }
  });

  const handleDelete = async () => {
    if (!deletingCategory) return;
    setIsDeleting(true);
    try {
      await api.deleteCategory(deletingCategory.id);
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      toast.success(t('categories.toast.deleted'));
      setDeletingCategory(null);
    } catch (error) {
      toast.error('Failed to delete category');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setIsFormOpen(true);
  };

  const handleCreate = () => {
    setEditingCategory(null);
    setIsFormOpen(true);
  };

  if (error) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="text-center space-y-4 max-w-sm">
          <div className="w-16 h-16 bg-red-50 text-red-600 rounded-3xl flex items-center justify-center mx-auto border-2 border-red-100">
            <AlertCircle className="h-8 w-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 uppercase">Connection Error</h2>
          <p className="text-sm font-bold text-slate-400">We couldn't load categories. Please check your connection.</p>
          <button 
            onClick={() => refetch()}
            className="px-6 py-3 bg-red-600 text-white rounded-2xl text-sm font-bold uppercase flex items-center gap-2 mx-auto active:scale-95 transition-all"
          >
            <RefreshCw className="h-4 w-4" /> Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <PageHeader 
        title={t('categories.title')}
        description={t('categories.description')}
        actions={!isReadOnly && (
          <button 
            onClick={handleCreate}
            className="h-12 px-6 bg-indigo-600 text-white rounded-2xl text-sm font-bold uppercase flex items-center gap-2 shadow-xl shadow-indigo-100 hover:bg-indigo-500 hover:-translate-y-1 transition-all active:translate-y-0"
          >
            <Plus className="h-4 w-4" /> {t('categories.newCategory')}
          </button>
        )}
      />

      <CategoriesTable 
        categories={categories}
        isLoading={isLoading}
        isReadOnly={isReadOnly}
        onEdit={handleEdit}
        onDelete={setDeletingCategory}
        onStatusToggle={(id, isActive) => toggleStatusMutation.mutate({ id, isActive })}
        onReorder={(orderedIds) => reorderMutation.mutate(orderedIds)}
      />

      <CategoryFormSheet 
        category={editingCategory}
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ['categories'] })}
        existingSlugs={categories.map(c => c.slug)}
      />

      <CategoryDeleteDialog 
        category={deletingCategory}
        isOpen={!!deletingCategory}
        onClose={() => setDeletingCategory(null)}
        onConfirm={handleDelete}
        isDeleting={isDeleting}
      />
    </div>
  );
}

