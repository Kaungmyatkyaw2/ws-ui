'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from '@/lib/router';
import { Plus, ImageIcon, AlertCircle, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { PageHeader } from '@/components/common';
import { BannersGrid } from './BannersGrid';
import { BannerFormSheet } from './BannerFormSheet';
import { BannerDeleteDialog } from './BannerDeleteDialog';
import { Banner } from '@/types/admin';

export default function BannersPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const isReadOnly = false; // Disable read-only for main admin
  
  const [editingBanner, setEditingBanner] = React.useState<Banner | null>(null);
  const [deletingBanner, setDeletingBanner] = React.useState<Banner | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  // Sheet opening logic from URL
  const isFormOpen = searchParams.get('new') === '1' || !!searchParams.get('edit');

  const { data: banners = [], isLoading, error, refetch } = useQuery({
    queryKey: ['banners'],
    queryFn: () => api.listBanners(),
  });

  React.useEffect(() => {
    const editId = searchParams.get('edit');
    if (editId) {
      const banner = banners.find(b => b.id === editId);
      if (banner) setEditingBanner(banner);
    } else {
      setEditingBanner(null);
    }
  }, [searchParams, banners]);

  const openNew = () => setSearchParams({ new: '1' });
  const openEdit = (banner: Banner) => setSearchParams({ edit: banner.id });
  const closeSheet = () => setSearchParams({});

  const reorderMutation = useMutation({
    mutationFn: (orderedIds: string[]) => api.reorderBanners(orderedIds),
    onMutate: async (orderedIds) => {
      await queryClient.cancelQueries({ queryKey: ['banners'] });
      const previous = queryClient.getQueryData(['banners']);
      
      const newItems = [...banners].sort((a, b) => {
        const aIdx = orderedIds.indexOf(a.id);
        const bIdx = orderedIds.indexOf(b.id);
        return aIdx - bIdx;
      });
      
      queryClient.setQueryData(['banners'], newItems);
      return { previous };
    },
    onError: (err, orderedIds, context) => {
      queryClient.setQueryData(['banners'], context?.previous);
      toast.error(t('banners.toast.reorderFailed'));
    },
    onSuccess: () => {
      toast.success(t('banners.toast.reordered'));
    }
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string, isActive: boolean }) => 
      api.updateBanner(id, { isActive }),
    onMutate: async ({ id, isActive }) => {
      await queryClient.cancelQueries({ queryKey: ['banners'] });
      const prev = queryClient.getQueryData(['banners']);
      const updated = banners.map(b => b.id === id ? { ...b, isActive } : b);
      
      const activeCount = updated.filter(b => b.isActive).length;
      if (isActive && activeCount > 5) {
        toast.info(t('banners.toast.tooManyActive', { count: activeCount }));
      }
      
      queryClient.setQueryData(['banners'], updated);
      return { prev };
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData(['banners'], context?.prev);
      toast.error('Failed to update status');
    }
  });

  const handleDelete = async () => {
    if (!deletingBanner) return;
    setIsDeleting(true);
    try {
      await api.deleteBanner(deletingBanner.id);
      queryClient.invalidateQueries({ queryKey: ['banners'] });
      toast.success(t('banners.toast.deleted'));
      setDeletingBanner(null);
    } catch (error) {
      toast.error('Failed to delete banner');
    } finally {
      setIsDeleting(false);
    }
  };

  if (error) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="text-center space-y-4 max-w-sm">
          <div className="w-20 h-20 bg-red-50 text-red-600 rounded-[2.5rem] flex items-center justify-center mx-auto border-2 border-red-100 shadow-xl shadow-red-50">
            <AlertCircle className="h-10 w-10" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 uppercase">Connection Error</h2>
          <p className="text-base font-medium text-slate-400 leading-relaxed px-8">We couldn't load the banner data. This might be a temporary network issue.</p>
          <button 
            onClick={() => refetch()}
            className="px-8 py-4 bg-red-600 text-white rounded-[1.5rem] text-sm font-bold uppercase flex items-center gap-2 mx-auto active:scale-95 shadow-xl shadow-red-100 transition-all"
          >
            <RefreshCw className="h-4 w-4" /> Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="max-w-7xl mx-auto space-y-12 pb-24 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <PageHeader 
          title={t('banners.title')}
          description={t('banners.description')}
          actions={!isReadOnly && (
            <button 
              onClick={openNew}
              className="h-14 px-8 bg-indigo-600 text-white rounded-2xl text-sm font-bold uppercase flex items-center gap-3 shadow-2xl shadow-indigo-200 hover:bg-indigo-500 hover:-translate-y-1 transition-all active:translate-y-0"
            >
              <Plus className="h-5 w-5" /> {t('banners.newBanner')}
            </button>
          )}
        />

        <BannersGrid 
          banners={banners}
          isLoading={isLoading}
          isReadOnly={isReadOnly}
          onEdit={openEdit}
          onDelete={setDeletingBanner}
          onStatusToggle={(id, isActive) => toggleStatusMutation.mutate({ id, isActive })}
          onReorder={(orderedIds) => reorderMutation.mutate(orderedIds)}
        />
      </div>

      <BannerFormSheet 
        banner={editingBanner}
        isOpen={isFormOpen}
        onClose={closeSheet}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ['banners'] })}
      />

      <BannerDeleteDialog 
        banner={deletingBanner}
        isOpen={!!deletingBanner}
        onClose={() => setDeletingBanner(null)}
        onConfirm={handleDelete}
        isDeleting={isDeleting}
      />
    </>
  );
}


