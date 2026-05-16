'use client';

import React from 'react';
import { useNavigate } from '@/lib/router';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/lib/store';
import { toast } from 'sonner';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, login } = useAuthStore();
  const [showPassword, setShowPassword] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    }
  });

  React.useEffect(() => {
    if (user) {
      navigate('/overview');
    }
  }, [user, navigate]);

  const onSubmit = async (data: LoginFormValues) => {
    setIsSubmitting(true);
    try {
      await login(data.email, data.password);
      toast.success('Successfully logged in');
      navigate('/overview');
    } catch (error) {
      toast.error(t('auth.invalidCredentials'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-3">
          <img 
            src="/logo.jpg" 
            alt="Dahlia Logo" 
            className="h-16 w-auto mx-auto mb-2"
            referrerPolicy="no-referrer"
          />
          <h1 className="text-3xl font-black text-slate-900 tracking-tighter">DAHLIA</h1>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">{t('auth.loginSubtitle')}</p>
        </div>

        <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-2xl shadow-slate-200/50 space-y-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none block ml-1" htmlFor="email">
                {t('auth.email')}
              </label>
              <input
                {...register('email')}
                id="email"
                className="flex h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium transition-all focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="owner@dahlia.mm"
              />
              {errors.email && <p className="text-[10px] font-bold text-destructive mt-1 ml-1">{errors.email.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none block ml-1" htmlFor="password">
                {t('auth.password')}
              </label>
              <div className="relative">
                <input
                  {...register('password')}
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  className="flex h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium transition-all focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 disabled:cursor-not-allowed disabled:opacity-50 pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {errors.password && <p className="text-[10px] font-bold text-destructive mt-1 ml-1">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 mt-4 rounded-2xl bg-indigo-600 text-white px-4 py-2 text-sm font-bold shadow-xl shadow-indigo-100 hover:bg-indigo-500 hover:-translate-y-0.5 transition-all active:translate-y-0 disabled:opacity-50 disabled:translate-y-0"
            >
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : t('auth.login')}
            </button>
          </form>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Demo Access</p>
            <div className="text-[11px] space-y-2 text-slate-600">
               <div className="flex justify-between items-center">
                 <span className="font-bold">Owner</span>
                 <code className="bg-white px-2 py-0.5 rounded border border-slate-200">owner@dahlia.mm</code>
               </div>
               <div className="flex justify-between items-center">
                 <span className="font-bold">Manager</span>
                 <code className="bg-white px-2 py-0.5 rounded border border-slate-200">manager@dahlia.mm</code>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}



