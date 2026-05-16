'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams, Navigate, Link } from '@/lib/router';
import { useQuery } from '@tanstack/react-query';
import { format, formatDistanceToNow, subDays } from 'date-fns';
import { 
  History, 
  SearchX, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  ArrowRight,
  Filter,
  RefreshCcw,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { PageHeader } from '@/components/common';
import { ActionLabel } from './ActionLabel';
import { EntityRef } from './EntityRef';
import { DetailsPopover } from './DetailsPopover';
import { DateRangePicker } from './DateRangePicker';
import { ExportButton } from './ExportButton';

export default function AuditLogPage() {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const page = parseInt(searchParams.get('page') || '1');
  const pageSize = parseInt(searchParams.get('pageSize') || '20');
  const staffId = searchParams.get('staff')?.split(',').filter(Boolean);
  const entityType = searchParams.get('entity')?.split(',').filter(Boolean);
  const action = searchParams.get('action')?.split(',').filter(Boolean);
  const from = searchParams.get('from') || subDays(new Date(), 7).toISOString();
  const to = searchParams.get('to') || new Date().toISOString();

  // const isOwner = user?.role === 'owner';

  const { data, isLoading, isPlaceholderData } = useQuery({
    queryKey: ['auditLog', page, pageSize, staffId, entityType, action, from, to],
    queryFn: () => api.listAuditLog({ page, pageSize, staffId, entityType, action, dateFrom: from, dateTo: to }),
    placeholderData: (prev) => prev
  });

  const { data: staffList = [] } = useQuery({
    queryKey: ['staff'],
    queryFn: () => api.listStaff()
  });

  // if (!isOwner) return <Navigate to="/overview" replace />;

  const handleResetFilters = () => {
    setSearchParams({ 
      from: subDays(new Date(), 7).toISOString(),
      to: new Date().toISOString()
    });
  };

  const hasActiveFilters = staffId || entityType || action || searchParams.has('from');

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-32 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <PageHeader 
        title={t('audit.title')}
        description={t('audit.description')}
        actions={<ExportButton filters={{ staffId, entityType, action, from, to: to }} />}
      />

      <div className="space-y-6">
        {/* Toolbar */}
        <div className="bg-white rounded-[2rem] border-2 border-slate-50 shadow-xl shadow-slate-100 p-4">
          <div className="flex flex-wrap items-center gap-4">
             <DateRangePicker 
               from={from} 
               to={to} 
               onChange={(f, t) => setSearchParams(prev => {
                 prev.set('from', f);
                 prev.set('to', t);
                 prev.set('page', '1');
                 return prev;
               })} 
             />

             <div className="h-10 w-[1px] bg-slate-100 hidden sm:block" />

             {/* Simple select filters for faceted multi-select mock */}
             <select 
               className="h-14 bg-slate-50 border-0 rounded-2xl px-5 text-xs font-black uppercase tracking-widest focus:ring-2 focus:ring-indigo-600 transition-all outline-none"
               value={staffId?.[0] || ''}
               onChange={e => setSearchParams(prev => {
                  if (e.target.value) prev.set('staff', e.target.value);
                  else prev.delete('staff');
                  prev.set('page', '1');
                  return prev;
               })}
             >
                <option value="">All Staff</option>
                {staffList.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
             </select>

             <select 
               className="h-14 bg-slate-50 border-0 rounded-2xl px-5 text-xs font-black uppercase tracking-widest focus:ring-2 focus:ring-indigo-600 transition-all outline-none"
               value={entityType?.[0] || ''}
               onChange={e => setSearchParams(prev => {
                  if (e.target.value) prev.set('entity', e.target.value);
                  else prev.delete('entity');
                  prev.set('page', '1');
                  return prev;
               })}
             >
                <option value="">All Entities</option>
                {['order', 'product', 'category', 'customer', 'banner', 'payment', 'staff'].map(e => (
                  <option key={e} value={e}>{t(`audit.entities.${e}`)}</option>
                ))}
             </select>

             {hasActiveFilters && (
               <button 
                 onClick={handleResetFilters}
                 className="h-14 px-5 text-slate-400 hover:text-indigo-600 text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-colors ml-auto"
               >
                 <RefreshCcw className="h-3 w-3" />
                 {t('audit.filters.clearAll')}
               </button>
             )}
          </div>
        </div>

        {/* Table Card */}
        <div className="bg-white rounded-[2.5rem] border-2 border-slate-50 shadow-2xl shadow-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-50 bg-slate-50/20">
                  <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('audit.columns.when')}</th>
                  <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('audit.columns.staff')}</th>
                  <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('audit.columns.action')}</th>
                  <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('audit.columns.entity')}</th>
                  <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">{t('audit.columns.details')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={5} className="px-8 py-8"><div className="h-10 bg-slate-100 rounded-2xl w-full" /></td>
                    </tr>
                  ))
                ) : (!data || data.data.length === 0) ? (
                  <tr>
                    <td colSpan={5} className="px-8 py-24 text-center">
                      <div className="max-w-xs mx-auto space-y-4">
                        <div className="w-20 h-20 bg-slate-50 rounded-[2.5rem] flex items-center justify-center mx-auto">
                          <History className="h-10 w-10 text-slate-200" />
                        </div>
                        <h3 className="text-xl font-black text-slate-900 tracking-tighter uppercase">{t('audit.noResults.title')}</h3>
                        <p className="text-[10px] font-bold text-slate-400 leading-relaxed uppercase tracking-widest">{t('audit.noResults.description')}</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  data.data.map((item) => (
                    <motion.tr 
                      key={item.id} 
                      layout
                      className="group hover:bg-slate-50/50 transition-all"
                    >
                      <td className="px-8 py-5">
                        <div className="space-y-0.5">
                          <div className="text-[10px] font-black text-slate-900 uppercase tracking-tight">
                            {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                          </div>
                          <div className="text-[9px] font-bold text-slate-400 uppercase tracking-tight">
                            {format(new Date(item.createdAt), 'MMM d, h:mm a')}
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <Link to={item.staffId ? `/staff?staffId=${item.staffId}` : '#'} className="flex items-center gap-3 group/staff">
                          <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-[10px] font-black text-slate-600 border border-white shadow-sm ring-1 ring-slate-100 overflow-hidden shrink-0">
                            <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${item.staffName}`} alt="" />
                          </div>
                          <span className="text-[10px] font-black text-slate-900 uppercase tracking-tight border-b border-transparent group-hover/staff:border-indigo-600 transition-all">
                            {item.staffName}
                          </span>
                        </Link>
                      </td>
                      <td className="px-8 py-5">
                        <ActionLabel action={item.action} />
                      </td>
                      <td className="px-8 py-5">
                        <EntityRef entry={item} />
                      </td>
                      <td className="px-8 py-5 text-right">
                        {item.metadata && <DetailsPopover metadata={item.metadata} />}
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-8 py-6 bg-slate-50/30 border-t border-slate-50 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
               Showing {((page - 1) * pageSize) + 1} - {Math.min(page * pageSize, data?.total || 0)} of {data?.total || 0}
            </div>
            
            <div className="flex gap-2">
              <button 
                onClick={() => setSearchParams(prev => { prev.set('page', (page - 1).toString()); return prev; })}
                disabled={page === 1 || isLoading}
                className="w-12 h-12 rounded-2xl bg-white border-2 border-slate-100 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:border-indigo-600 transition-all disabled:opacity-30 disabled:pointer-events-none"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button 
                onClick={() => setSearchParams(prev => { prev.set('page', (page + 1).toString()); return prev; })}
                disabled={!data || (page * pageSize >= data.total) || isLoading}
                className="w-12 h-12 rounded-2xl bg-white border-2 border-slate-100 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:border-indigo-600 transition-all disabled:opacity-30 disabled:pointer-events-none"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


