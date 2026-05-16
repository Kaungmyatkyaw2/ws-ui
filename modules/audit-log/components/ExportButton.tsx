'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Download, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';

interface ExportButtonProps {
  filters: any;
}

export const ExportButton: React.FC<ExportButtonProps> = ({ filters }) => {
  const { t } = useTranslation();
  const [isExporting, setIsExporting] = React.useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const { data: items } = await api.listAuditLog({ ...filters, pageSize: 5000 });
      
      if (items.length === 0) {
        toast.error(t('audit.export.noResults'));
        return;
      }

      if (items.length >= 5000) {
        toast.warning(t('audit.export.tooMany'));
      }

      const headers = ['Timestamp (UTC)', 'Staff Name', 'Action', 'Entity Type', 'Entity ID', 'Metadata'];
      const csvContent = [
        headers.join(','),
        ...items.map(item => [
          item.createdAt,
          `"${item.staffName}"`,
          item.action,
          item.entityType,
          item.entityId,
          `"${JSON.stringify(item.metadata || {}).replace(/"/g, '""')}"`
        ].join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `audit-log-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success(t('audit.export.downloaded'));
    } catch (error) {
      toast.error("Export failed");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <button 
      onClick={handleExport}
      disabled={isExporting}
      className={cn(
        "h-14 px-8 border-2 border-slate-100 rounded-2xl flex items-center gap-3 text-xs font-black uppercase tracking-widest transition-all active:scale-95",
        isExporting ? "bg-slate-50 text-slate-400" : "bg-white text-slate-900 hover:border-indigo-600 hover:text-indigo-600"
      )}
    >
      {isExporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
      {t('audit.exportCsv')}
    </button>
  );
};

function cn(...classes: any[]) { return classes.filter(Boolean).join(' '); }

