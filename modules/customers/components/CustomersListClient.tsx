'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from '@/lib/router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { PageHeader } from '@/components/common';
import { CustomersToolbar } from './CustomersToolbar';
import { CustomersTable } from './CustomersTable';
import { BlockCustomerDialog } from './BlockCustomerDialog';
import { useAuthStore } from '@/lib/store';
import { toast } from 'sonner';
import { Customer } from '@/types/admin';

export function CustomersListClient() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const canBlock = user?.role === 'owner' || user?.role === 'manager';

  // URL State
  const page = parseInt(searchParams.get('page') || '1');
  const pageSize = parseInt(searchParams.get('pageSize') || '20');
  const q = searchParams.get('q') || '';
  const status = searchParams.get('status') || 'all';
  const auth = searchParams.get('auth') || 'all';
  const sortBy = searchParams.get('sortBy') || 'lastOrderAt';
  const sortDir = (searchParams.get('sortDir') || 'desc') as 'asc' | 'desc';

  const [customerToBlock, setCustomerToBlock] = React.useState<Customer | null>(null);

  // Queries
  const { data, isLoading } = useQuery({
    queryKey: ['customers', { page, pageSize, q, status, auth, sortBy, sortDir }],
    queryFn: () => api.listCustomers({
      page,
      pageSize,
      search: q,
      isBlocked: status === 'all' ? undefined : status === 'blocked',
      authProvider: auth === 'all' ? undefined : auth as any,
      sortBy: sortBy as any,
      sortDir
    })
  });

  // Mutations
  const blockMutation = useMutation({
    mutationFn: ({ id, blocked }: { id: string; blocked: boolean }) => 
      api.setCustomerBlocked(id, blocked),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['customer', data.id] });
      toast.success(data.isBlocked ? t('customers.block.blockedToast') : t('customers.block.unblockedToast'));
      setCustomerToBlock(null);
    },
    onError: () => {
      toast.error('Something went wrong');
    }
  });

  // Handlers
  const handleSearch = (val: string) => {
    setSearchParams(prev => {
      if (val) prev.set('q', val);
      else prev.delete('q');
      prev.set('page', '1');
      return prev;
    });
  };

  const handleStatusChange = (val: string) => {
    setSearchParams(prev => {
      if (val !== 'all') prev.set('status', val);
      else prev.delete('status');
      prev.set('page', '1');
      return prev;
    });
  };

  const handleAuthChange = (val: string) => {
    setSearchParams(prev => {
      if (val !== 'all') prev.set('auth', val);
      else prev.delete('auth');
      prev.set('page', '1');
      return prev;
    });
  };

  const handleSort = (field: string) => {
    setSearchParams(prev => {
      const currentSort = prev.get('sortBy');
      const currentDir = prev.get('sortDir');
      
      if (currentSort === field) {
        prev.set('sortDir', currentDir === 'asc' ? 'desc' : 'asc');
      } else {
        prev.set('sortBy', field);
        prev.set('sortDir', 'desc');
      }
      return prev;
    });
  };

  const clearFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  return (
    <div className="space-y-6 pb-20">
      <PageHeader 
        title={t('customers.title')}
        description={t('customers.description')}
      />

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
        <CustomersToolbar 
          search={q}
          onSearchChange={handleSearch}
          statusFilter={status}
          onStatusChange={handleStatusChange}
          authFilter={auth}
          onAuthChange={handleAuthChange}
          onClearFilters={clearFilters}
        />

        <CustomersTable 
          customers={data?.data || []}
          isLoading={isLoading}
          onBlock={setCustomerToBlock}
          canBlock={canBlock}
          sortBy={sortBy}
          sortDir={sortDir}
          onSort={handleSort}
        />

        {data && data.total > pageSize && (
          <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              Showing {(page - 1) * pageSize + 1}-{Math.min(page * pageSize, data.total)} of {data.total} customers
            </p>
            <div className="flex gap-2">
              <button 
                disabled={page === 1}
                onClick={() => setSearchParams(prev => { prev.set('page', (page - 1).toString()); return prev; })}
                className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 disabled:opacity-50 transition-all"
              >
                Prev
              </button>
              <button 
                disabled={page * pageSize >= data.total}
                onClick={() => setSearchParams(prev => { prev.set('page', (page + 1).toString()); return prev; })}
                className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 disabled:opacity-50 transition-all"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      <BlockCustomerDialog 
        customer={customerToBlock}
        isOpen={!!customerToBlock}
        isLoading={blockMutation.isPending}
        onClose={() => setCustomerToBlock(null)}
        onConfirm={() => {
          if (customerToBlock) {
            blockMutation.mutate({ id: customerToBlock.id, blocked: !customerToBlock.isBlocked });
          }
        }}
      />
    </div>
  );
}


