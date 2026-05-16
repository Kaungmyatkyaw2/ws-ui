'use client';

import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { 
  Plus, 
  Search, 
  MoreHorizontal, 
  Shield, 
  UserCog, 
  UserMinus, 
  Key, 
  AlertTriangle,
  Ban,
  CheckCircle2,
  XCircle,
  Copy,
  RefreshCw,
  Mail,
  Phone,
  Calendar,
  Lock,
  Eye,
  EyeOff,
  X,
  Loader2
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';
import { useSearchParams, Link, Navigate } from '@/lib/router';

import { api } from '@/lib/api';
import { StaffUser, Role } from '@/types/admin';
import { useAuthStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { PageHeader } from '@/components/common';

// --- Safeguards Hook ---

function useStaffSafeguards(staffList: StaffUser[] = []) {
  const { user: currentUser } = useAuthStore();
  const { t } = useTranslation();

  const activeOwners = useMemo(() => 
    staffList.filter(s => s.role === 'owner' && s.status === 'active'),
  [staffList]);

  const owners = useMemo(() => 
    staffList.filter(s => s.role === 'owner'),
  [staffList]);

  const isSelf = (targetId: string) => currentUser?.id === targetId;

  const canDelete = (targetUser: StaffUser) => {
    if (isSelf(targetUser.id)) return { allowed: false, reason: t('staff.guards.selfDelete') };
    if (targetUser.role === 'owner' && owners.length <= 1) return { allowed: false, reason: t('staff.guards.lastOwnerDemote') };
    return { allowed: true };
  };

  const canDisable = (targetUser: StaffUser) => {
    if (isSelf(targetUser.id)) return { allowed: false, reason: t('staff.guards.selfDisable') };
    if (targetUser.role === 'owner' && targetUser.status === 'active' && activeOwners.length <= 1) {
      return { allowed: false, reason: t('staff.guards.lastOwnerDisable') };
    }
    return { allowed: true };
  };

  const canDemote = (targetUser: StaffUser, newRole: Role) => {
    if (targetUser.role === 'owner' && newRole !== 'owner' && owners.length <= 1) {
      return { allowed: false, reason: t('staff.guards.lastOwnerDemote') };
    }
    return { allowed: true };
  };

  return { isSelf, canDelete, canDisable, canDemote };
}

// --- Components ---

const RoleBadge = ({ role }: { role: Role }) => {
  const { t } = useTranslation();
  const variants: Record<Role, string> = {
    owner: 'bg-indigo-50 text-indigo-700 border-indigo-100',
    manager: 'bg-sky-50 text-sky-700 border-sky-100',
    staff: 'bg-slate-50 text-slate-600 border-slate-100'
  };

  return (
    <span className={cn("px-2.5 py-1 rounded-lg border text-xs font-bold uppercase", variants[role])}>
      {t(`staff.roles.${role}`)}
    </span>
  );
};

// --- Main Page ---

export default function StaffPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuthStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const isOwner = currentUser?.role === 'owner';

  // State
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  
  const [deletingStaff, setDeletingStaff] = useState<StaffUser | null>(null);
  const [resettingPasswordStaff, setResettingPasswordStaff] = useState<StaffUser | null>(null);

  // URL state for Sheet
  const isFormOpen = searchParams.get('new') === '1' || !!searchParams.get('edit');
  const editId = searchParams.get('edit');

  // Queries
  const { data: staff = [], isLoading } = useQuery({
    queryKey: ['staff'],
    queryFn: () => api.listStaff(),
  });

  const selectedStaff = useMemo(() => 
    editId ? staff.find(s => s.id === editId) || null : null
  , [editId, staff]);

  const safeguards = useStaffSafeguards(staff);

  // Mutations
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string, data: any }) => api.updateStaff(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      toast.success(t('staff.toast.updated'));
      setSearchParams({});
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.deleteStaff(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      toast.success(t('staff.toast.deleted'));
      setDeletingStaff(null);
    }
  });

  const resetPasswordMutation = useMutation({
    mutationFn: ({ id, password }: { id: string, password: string }) => api.resetStaffPassword(id, password),
    onSuccess: (_, variables) => {
      toast.success(t('staff.toast.passwordReset', { name: resettingPasswordStaff?.name }), {
        description: t('staff.resetPasswordDialog.successDescription', { password: variables.password }),
        duration: 10000,
      });
      setResettingPasswordStaff(null);
    }
  });

  // Filtering
  const filteredStaff = useMemo(() => {
    return staff.filter(s => {
      const matchesSearch = 
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.email.toLowerCase().includes(search.toLowerCase()) ||
        s.phone?.toLowerCase().includes(search.toLowerCase());
      
      const matchesRole = roleFilter === 'all' || s.role === roleFilter;
      const matchesStatus = statusFilter === 'all' || s.status === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [staff, search, roleFilter, statusFilter]);

  const handleToggleStatus = (staff: StaffUser) => {
    const disableGuard = safeguards.canDisable(staff);
    if (staff.status === 'active' && !disableGuard.allowed) {
      toast.error(disableGuard.reason);
      return;
    }
    updateMutation.mutate({ 
      id: staff.id, 
      data: { status: staff.status === 'active' ? 'disabled' : 'active' } 
    });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-24 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <PageHeader 
        title={t('staff.title')}
        description={t('staff.description')}
        actions={
          <button 
            onClick={() => setSearchParams({ new: '1' })}
            className="h-14 px-8 bg-indigo-600 text-white rounded-2xl text-sm font-bold uppercase flex items-center gap-3 shadow-2xl shadow-indigo-200 hover:bg-indigo-500 hover:-translate-y-1 transition-all active:translate-y-0"
          >
            <Plus className="h-5 w-5" /> {t('staff.addStaff')}
          </button>
        }
      />

      <div className="space-y-6">
        {/* Toolbar */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input 
              placeholder={t('staff.searchPlaceholder')}
              className="w-full h-14 bg-white border-2 border-slate-100 rounded-2xl pl-12 pr-5 text-sm font-bold focus:border-indigo-600 focus:outline-none transition-all shadow-sm shadow-slate-100"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-4">
            <select 
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="h-14 bg-white border-2 border-slate-100 rounded-2xl px-5 text-sm font-bold focus:border-indigo-600 focus:outline-none transition-all shadow-sm shadow-slate-100"
            >
              <option value="all">All Roles</option>
              <option value="owner">Owners</option>
              <option value="manager">Managers</option>
              <option value="staff">Staff</option>
            </select>
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-14 bg-white border-2 border-slate-100 rounded-2xl px-5 text-sm font-bold focus:border-indigo-600 focus:outline-none transition-all shadow-sm shadow-slate-100"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="disabled">Disabled</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-[2.5rem] border-2 border-slate-50 shadow-2xl shadow-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-50">
                  <th className="px-8 py-6 text-sm font-bold text-slate-400 uppercase">{t('staff.columns.staff')}</th>
                  <th className="px-8 py-6 text-sm font-bold text-slate-400 uppercase">{t('staff.columns.role')}</th>
                  <th className="px-8 py-6 text-sm font-bold text-slate-400 uppercase">{t('staff.columns.status')}</th>
                  <th className="px-8 py-6 text-sm font-bold text-slate-400 uppercase">{t('staff.columns.lastLogin')}</th>
                  <th className="px-8 py-6"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {isLoading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={5} className="px-8 py-10 h-20 bg-slate-50/10"></td>
                    </tr>
                  ))
                ) : filteredStaff.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-8 py-24 text-center">
                      <div className="max-w-xs mx-auto space-y-4">
                        <div className="w-20 h-20 bg-slate-50 rounded-[2.5rem] flex items-center justify-center mx-auto">
                          <Search className="h-10 w-10 text-slate-200" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 uppercase">{t('staff.noResults.title')}</h3>
                        <p className="text-sm font-bold text-slate-400 leading-relaxed uppercase">{t('staff.noResults.description')}</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredStaff.map((item) => (
                    <tr key={item.id} className="group hover:bg-slate-50/30 transition-all cursor-pointer" onClick={() => setSearchParams({ edit: item.id })}>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-900 font-bold overflow-hidden border-2 border-white shadow-sm ring-1 ring-slate-100">
                             <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${item.email}`} alt={item.name} />
                          </div>
                          <div>
                            <div className="text-base font-bold text-slate-900 flex items-center gap-2">
                              {item.name}
                              {safeguards.isSelf(item.id) && (
                                <span className="bg-emerald-50 text-emerald-600 text-xs px-2 py-0.5 rounded-lg font-bold uppercase">
                                  {t('staff.you')}
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-slate-400 font-bold uppercase mt-1 truncate max-w-[200px]">
                              {item.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <RoleBadge role={item.role} />
                      </td>
                      <td className="px-8 py-6">
                        <span className={cn(
                          "px-3 py-1.5 rounded-full text-xs font-bold uppercase border",
                          item.status === 'active' 
                            ? "bg-emerald-50 text-emerald-600 border-emerald-100" 
                            : "bg-slate-50 text-slate-400 border-slate-100"
                        )}>
                          {t(`staff.${item.status}`)}
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        <div className="text-xs font-bold text-slate-400 uppercase leading-relaxed">
                          {item.lastLoginAt ? format(new Date(item.lastLoginAt), 'MMM d, h:mm a') : t('staff.columns.never')}
                        </div>
                      </td>
                      <td className="px-8 py-6 text-right">
                         <div className="flex justify-end gap-2" onClick={e => e.stopPropagation()}>
                            <button 
                              onClick={() => setResettingPasswordStaff(item)}
                              title={t('staff.actions.resetPassword')}
                              className="p-3 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                            >
                              <Key className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => handleToggleStatus(item)}
                              title={item.status === 'active' ? t('staff.actions.disable') : t('staff.actions.enable')}
                              disabled={!safeguards.canDisable(item).allowed}
                              className={cn(
                                "p-3 transition-all rounded-xl",
                                item.status === 'active' 
                                  ? "text-slate-400 hover:text-amber-600 hover:bg-amber-50" 
                                  : "text-slate-400 hover:text-emerald-600 hover:bg-emerald-50",
                                !safeguards.canDisable(item).allowed && "opacity-20 cursor-not-allowed grayscale"
                              )}
                            >
                              {item.status === 'active' ? <Ban className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                            </button>
                            <button 
                              onClick={() => setDeletingStaff(item)}
                              title={t('staff.actions.delete')}
                              disabled={!safeguards.canDelete(item).allowed}
                              className={cn(
                                "p-3 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all",
                                !safeguards.canDelete(item).allowed && "opacity-20 cursor-not-allowed grayscale"
                              )}
                            >
                              <UserMinus className="h-4 w-4" />
                            </button>
                         </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Sheets & Dialogs */}
      <StaffFormSheet 
        isOpen={isFormOpen}
        onClose={() => setSearchParams({})}
        staff={selectedStaff}
        staffList={staff}
      />

      <ResetPasswordDialog 
        isOpen={!!resettingPasswordStaff}
        onClose={() => setResettingPasswordStaff(null)}
        staff={resettingPasswordStaff}
        onSuccess={(password: string) => {
          resetPasswordMutation.mutate({ id: resettingPasswordStaff!.id, password });
        }}
        isSubmitting={resetPasswordMutation.isPending}
      />

      <DeleteStaffDialog 
        isOpen={!!deletingStaff}
        onClose={() => setDeletingStaff(null)}
        staff={deletingStaff}
        onConfirm={() => {
          if (deletingStaff) deleteMutation.mutate(deletingStaff.id);
        }}
        isSubmitting={deleteMutation.isPending}
      />
    </div>
  );
}

// --- Form Sheet Component ---

function StaffFormSheet({ isOpen, onClose, staff, staffList }: any) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const safeguards = useStaffSafeguards(staffList);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const schema = z.object({
    name: z.string().min(2, "Name is required"),
    email: z.string().email("Invalid email"),
    phone: z.string().optional(),
    role: z.enum(['owner', 'manager', 'staff']),
    password: staff ? z.string().optional() : z.string().min(8, t('staff.validation.passwordTooShort')),
    confirmPassword: staff ? z.string().optional() : z.string().optional(),
  }).refine((data) => {
    if (!staff && data.password !== data.confirmPassword) return false;
    return true;
  }, {
    message: t('staff.validation.passwordsDoNotMatch'),
    path: ['confirmPassword']
  });

  const { register, handleSubmit, control, watch, setValue, formState: { errors }, reset } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      role: 'staff' as Role,
      password: '',
      confirmPassword: '',
    }
  });

  React.useEffect(() => {
    if (staff) {
      reset({
        name: staff.name,
        email: staff.email,
        phone: staff.phone || '',
        role: staff.role,
        password: '',
        confirmPassword: '',
      });
    } else {
      reset({
        name: '',
        email: '',
        phone: '',
        role: 'staff',
        password: '',
        confirmPassword: '',
      });
    }
  }, [staff, reset, isOpen]);

  const generatePassword = () => {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
    let pass = "";
    for (let i = 0; i < 12; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setValue('password', pass);
    setValue('confirmPassword', pass);
    toast.info("Password generated");
  };

  const onSubmit = async (data: any) => {
    setIsSubmitting(true);
    try {
      if (staff) {
        const demoteGuard = safeguards.canDemote(staff, data.role);
        if (!demoteGuard.allowed) {
          toast.error(demoteGuard.reason);
          return;
        }
        await api.updateStaff(staff.id, data);
        toast.success(t('staff.toast.updated'));
      } else {
        const emailTaken = staffList.some((s: StaffUser) => s.email.toLowerCase() === data.email.toLowerCase());
        if (emailTaken) {
          toast.error(t('staff.validation.emailTaken'));
          return;
        }
        await api.createStaff(data);
        toast.success(t('staff.toast.created'));
      }
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      onClose();
    } catch (error) {
      toast.error('Operation failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentRole = watch('role');

  if (typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[80]"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-lg bg-white z-[90] shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="p-8 border-b border-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
                  <UserCog className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 leading-none uppercase">
                    {staff ? t('staff.editStaff') : t('staff.addStaff')}
                  </h3>
                  <p className="text-xs text-slate-400 font-bold uppercase mt-1">
                    {t('staff.description')}
                  </p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-all"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Body */}
            <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto p-8 space-y-8">
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-400 uppercase ml-1">{t('staff.fields.name')}</label>
                  <input {...register('name')} className="w-full h-14 bg-slate-50 border-2 border-slate-50 rounded-2xl px-5 text-base font-bold focus:bg-white focus:border-indigo-600 focus:outline-none transition-all" placeholder="John Doe" />
                  {errors.name && <p className="text-xs text-red-500 font-bold uppercase mt-1 ml-1">{errors.name.message as string}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-400 uppercase ml-1">{t('staff.fields.email')}</label>
                  <input {...register('email')} disabled={!!staff} className="w-full h-14 bg-slate-50 border-2 border-slate-50 rounded-2xl px-5 text-base font-bold focus:bg-white focus:border-indigo-600 focus:outline-none transition-all disabled:opacity-50" placeholder="john@example.com" />
                  {staff && <p className="text-xs text-slate-400 font-bold uppercase mt-1 ml-1">{t('staff.fields.emailHelper')}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-400 uppercase ml-1">{t('staff.fields.phone')}</label>
                  <input {...register('phone')} className="w-full h-14 bg-slate-50 border-2 border-slate-50 rounded-2xl px-5 text-base font-bold focus:bg-white focus:border-indigo-600 focus:outline-none transition-all" placeholder="09xxxxxxxxx" />
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-sm font-bold text-slate-400 uppercase ml-1">{t('staff.role')}</label>
                <div className="grid grid-cols-1 gap-4">
                  {(['owner', 'manager', 'staff'] as Role[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setValue('role', r)}
                      className={cn(
                        "flex items-center gap-4 p-5 rounded-3xl border-2 text-left transition-all",
                        currentRole === r 
                          ? "border-indigo-600 bg-white shadow-xl shadow-indigo-50" 
                          : "border-slate-50 bg-slate-50 hover:border-slate-200"
                      )}
                    >
                      <div className={cn(
                        "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0",
                        currentRole === r ? "bg-indigo-600 text-white" : "bg-white text-slate-400 shadow-sm border border-slate-100"
                      )}>
                        {r === 'owner' ? <Shield className="h-6 w-6" /> : r === 'manager' ? <UserCog className="h-6 w-6" /> : <Plus className="h-6 w-6" />}
                      </div>
                      <div className="flex-1">
                        <div className={cn("text-sm font-bold uppercase", currentRole === r ? "text-indigo-600" : "text-slate-900")}>
                          {t(`staff.roles.${r}`)}
                        </div>
                        <div className="text-xs text-slate-400 font-bold tracking-tight mt-1 max-w-[240px]">
                          {t(`staff.roles.${r}Desc`)}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {!staff && (
                <div className="space-y-6 pt-8 border-t border-slate-50">
                   <div className="flex items-center justify-between">
                     <label className="text-sm font-bold text-slate-400 uppercase ml-1">{t('staff.fields.password')}</label>
                     <button type="button" onClick={generatePassword} className="text-xs font-bold text-indigo-600 uppercase hover:underline">
                       {t('staff.fields.generatePassword')}
                     </button>
                   </div>
                   <div className="space-y-4">
                      <input {...register('password')} className="w-full h-14 bg-slate-50 border-2 border-slate-50 rounded-2xl px-5 text-base font-bold focus:bg-white focus:border-indigo-600 focus:outline-none transition-all" placeholder="••••••••" />
                      {errors.password && <p className="text-xs text-red-500 font-bold uppercase mt-1 ml-1">{errors.password.message as string}</p>}
                      <input {...register('confirmPassword')} type="password" className="w-full h-14 bg-slate-50 border-2 border-slate-50 rounded-2xl px-5 text-base font-bold focus:bg-white focus:border-indigo-600 focus:outline-none transition-all" placeholder={t('staff.fields.confirmPassword')} />
                      {errors.confirmPassword && <p className="text-xs text-red-500 font-bold uppercase mt-1 ml-1">{errors.confirmPassword.message as string}</p>}
                   </div>
                </div>
              )}
            </form>

            {/* Footer */}
            <div className="p-8 border-t border-slate-50 flex gap-4">
              <button 
                type="button"
                onClick={onClose}
                className="flex-1 h-14 rounded-2xl text-slate-400 font-bold uppercase text-xs border-2 border-slate-50 hover:bg-slate-50 transition-all active:scale-95"
              >
                {t('common.cancel')}
              </button>
              <button 
                type="submit"
                onClick={handleSubmit(onSubmit)}
                disabled={isSubmitting}
                className="flex-[2] h-14 rounded-2xl bg-indigo-600 text-white font-bold uppercase text-sm shadow-xl shadow-indigo-100 hover:bg-indigo-500 hover:-translate-y-1 transition-all active:translate-y-0 disabled:opacity-50 disabled:translate-y-0 flex items-center justify-center gap-2"
              >
                {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : (staff ? t('common.save') : t('common.create'))}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
    ,
    document.body
  );
}

// --- Dialog Components ---

function ResetPasswordDialog({ isOpen, onClose, staff, onSuccess, isSubmitting }: any) {
  const { t } = useTranslation();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(true);

  const generatePassword = () => {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
    let pass = "";
    for (let i = 0; i < 12; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setPassword(pass);
  };

  React.useEffect(() => {
    if (isOpen) generatePassword();
  }, [isOpen]);

  const isValid = password.length >= 8 && /[a-zA-Z]/.test(password) && /[0-9]/.test(password);

  if (typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-[100] p-6 text-center">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative bg-white rounded-[2.5rem] shadow-2xl p-10 w-full max-w-md space-y-8 overflow-hidden border-2 border-slate-50">
             <div className="w-20 h-20 bg-indigo-50 rounded-[2.5rem] flex items-center justify-center mx-auto text-indigo-600 border-4 border-white shadow-xl shadow-indigo-50">
               <Key className="h-10 w-10" />
             </div>
             
             <div className="space-y-2">
               <h3 className="text-2xl font-bold text-slate-900 leading-none uppercase">
                 {t('staff.resetPasswordDialog.title', { name: staff?.name })}
               </h3>
               <p className="text-sm font-bold text-slate-400 uppercase">{t('staff.resetPasswordDialog.description')}</p>
             </div>

             <div className="space-y-4 text-left">
                <div className="relative">
                  <input 
                    type={showPassword ? "text" : "password"} 
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full h-14 bg-slate-50 border-2 border-slate-50 rounded-2xl px-5 pr-24 text-base font-bold focus:bg-white focus:border-indigo-600 focus:outline-none transition-all shadow-inner"
                  />
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
                    <button onClick={() => setShowPassword(!showPassword)} className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"><Eye className="h-4 w-4" /></button>
                    <button onClick={() => { navigator.clipboard.writeText(password); toast.success("Copied"); }} className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"><Copy className="h-4 w-4" /></button>
                  </div>
                </div>

                <div className="bg-slate-50/50 rounded-2xl p-5 space-y-3">
                  <p className="text-xs font-bold text-slate-400 uppercase">{t('staff.fields.passwordReqs.title')}</p>
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      { ok: password.length >= 8, label: t('staff.fields.passwordReqs.length') },
                      { ok: /[a-zA-Z]/.test(password), label: t('staff.fields.passwordReqs.letter') },
                      { ok: /[0-9]/.test(password), label: t('staff.fields.passwordReqs.number') }
                    ].map((req, i) => (
                      <div key={i} className="flex items-center gap-2.5 text-xs font-bold">
                        <div className={cn("h-1.5 w-1.5 rounded-full", req.ok ? "bg-emerald-500" : "bg-slate-200")} />
                        <span className={req.ok ? "text-slate-600" : "text-slate-400"}>{req.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
             </div>

             <div className="flex gap-4 pt-4">
               <button onClick={onClose} className="flex-1 h-14 rounded-2xl border-2 border-slate-50 text-sm font-bold uppercase text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-all">{t('common.cancel')}</button>
               <button 
                 onClick={() => onSuccess(password)} 
                 disabled={!isValid || isSubmitting}
                 className="flex-1 h-14 bg-indigo-600 text-white rounded-2xl text-sm font-bold uppercase shadow-xl shadow-indigo-100 hover:bg-indigo-500 hover:-translate-y-1 transition-all disabled:opacity-50 disabled:translate-y-0 disabled:shadow-none flex items-center justify-center gap-2"
               >
                 {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                 {t('staff.resetPasswordDialog.submit')}
               </button>
             </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
    ,
    document.body
  );
}

function DeleteStaffDialog({ isOpen, onClose, staff, onConfirm, isSubmitting }: any) {
  const { t } = useTranslation();
  const [confirmText, setConfirmText] = useState('');

  React.useEffect(() => {
    if (isOpen) setConfirmText('');
  }, [isOpen]);

  const isValid = confirmText === staff?.name;

  if (typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-[100] p-6 text-center">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative bg-white rounded-[2.5rem] shadow-2xl p-10 w-full max-w-md space-y-8 overflow-hidden border-2 border-slate-50">
             <div className="w-20 h-20 bg-red-50 rounded-[2.5rem] flex items-center justify-center mx-auto text-red-600 border-4 border-white shadow-xl shadow-red-50">
               <AlertTriangle className="h-10 w-10" />
             </div>
             
             <div className="space-y-2">
               <h3 className="text-2xl font-bold text-slate-900 leading-none uppercase">
                 {t('staff.delete.title', { name: staff?.name })}
               </h3>
               <p className="text-sm font-bold text-slate-400 uppercase leading-relaxed">{t('staff.delete.description')}</p>
             </div>

             <div className="space-y-4 text-left">
                <label className="text-sm font-bold text-slate-400 uppercase ml-1">{t('staff.delete.typeToConfirm', { name: staff?.name })}</label>
                <input 
                  value={confirmText}
                  onChange={e => setConfirmText(e.target.value)}
                  placeholder={staff?.name}
                  className="w-full h-14 bg-slate-50 border-2 border-red-50 rounded-2xl px-5 text-base font-bold focus:bg-white focus:border-red-600 focus:outline-none transition-all shadow-inner"
                />
             </div>

             <div className="flex gap-4 pt-4">
               <button onClick={onClose} className="flex-1 h-14 rounded-2xl border-2 border-slate-50 text-sm font-bold uppercase text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-all">{t('common.cancel')}</button>
               <button 
                 onClick={onConfirm} 
                 disabled={!isValid || isSubmitting}
                 className="flex-1 h-14 bg-red-600 text-white rounded-2xl text-sm font-bold uppercase shadow-xl shadow-red-100 hover:bg-red-500 hover:-translate-y-1 transition-all disabled:opacity-50 disabled:translate-y-0 disabled:shadow-none flex items-center justify-center gap-2"
               >
                 {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                 {t('staff.delete.button')}
               </button>
             </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
    ,
    document.body
  );
}


