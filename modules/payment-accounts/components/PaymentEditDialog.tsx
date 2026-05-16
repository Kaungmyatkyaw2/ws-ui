'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'motion/react';
import { X, ArrowRight, ArrowLeft, ShieldAlert, Loader2 } from 'lucide-react';
import { PaymentAccount } from '@/types/admin';
import { cn } from '@/lib/utils';
import { ProviderLogo } from './ProviderLogo';

interface EditDialogProps {
  account: PaymentAccount | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (id: string, data: Partial<PaymentAccount>) => Promise<any>;
}

export function PaymentEditDialog({ account, isOpen, onClose, onSave }: EditDialogProps) {
  const { t } = useTranslation();
  const [step, setStep] = React.useState<1 | 2>(1);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const schema = z.object({
    number: z.string().regex(/^09\d{9}$/, t('payment.validation.numberFormat')),
    accountName: z.string().min(2, t('payment.validation.accountNameRequired')).max(50),
    isActive: z.boolean(),
  });

  type FormData = z.infer<typeof schema>;

  const { register, handleSubmit, watch, setValue, formState: { errors }, reset } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  React.useEffect(() => {
    if (account && isOpen) {
      reset({
        number: account.number,
        accountName: account.accountName,
        isActive: account.isActive,
      });
      setStep(1);
    }
  }, [account, isOpen, reset]);

  if (!account || !isOpen) return null;

  const currentNumber = watch('number');
  const numberChanged = currentNumber !== account.number;

  const handleNext = (data: FormData) => {
    if (numberChanged) {
      setStep(2);
    } else {
      performSave(data);
    }
  };

  const performSave = async (data: FormData) => {
    setIsSubmitting(true);
    try {
      await onSave(account.id, data);
      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatNumber = (num: string) => {
    return num.replace(/(\d{4})(\d{3})(\d{4})/, '$1 $2 $3');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl shadow-indigo-500/10 overflow-hidden"
        >
          {/* Header */}
          <div className="bg-slate-50 px-8 py-6 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <ProviderLogo method={account.method} className="w-8 h-8 rounded-lg" />
              <div>
                <h3 className="text-lg font-black text-slate-900 leading-none">
                  {t('payment.dialog.title', { name: account.displayName })}
                </h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                  {t('payment.dialog.description')}
                </p>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-white rounded-xl transition-all"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit(handleNext)} className="p-8">
            {step === 1 ? (
              <div className="space-y-6">
                {/* Account Number */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                    {t('payment.fields.number')}
                  </label>
                  <div className="relative">
                    <input 
                      {...register('number')}
                      type="text"
                      inputMode="numeric"
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '').slice(0, 11);
                        setValue('number', val);
                      }}
                      className={cn(
                        "w-full h-14 bg-slate-50 border-2 rounded-2xl px-5 text-lg font-black tracking-widest font-mono transition-all focus:outline-none focus:bg-white",
                        errors.number ? "border-red-500 focus:ring-4 focus:ring-red-100" : "border-slate-100 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50"
                      )}
                    />
                  </div>
                  {errors.number ? (
                    <p className="text-[10px] font-bold text-red-500 ml-1 italic">{errors.number.message}</p>
                  ) : (
                    <p className="text-[10px] font-bold text-slate-400 ml-1 italic opacity-70">
                      {t('payment.fields.number')}: {formatNumber(currentNumber || '09XXXXXXXXX')}
                    </p>
                  )}
                </div>

                {/* Account Name */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                    {t('payment.fields.accountName')}
                  </label>
                  <input 
                    {...register('accountName')}
                    className={cn(
                      "w-full h-14 bg-slate-50 border-2 rounded-2xl px-5 text-sm font-bold transition-all focus:outline-none focus:bg-white",
                      errors.accountName ? "border-red-500 focus:ring-4 focus:ring-red-100" : "border-slate-100 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50"
                    )}
                  />
                  {errors.accountName && (
                    <p className="text-[10px] font-bold text-red-500 ml-1 italic">{errors.accountName.message}</p>
                  )}
                </div>

                {/* Active Switch */}
                <div className="flex items-center justify-between bg-slate-50 p-5 rounded-[2rem] border border-slate-100">
                  <div>
                    <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest">{t('payment.fields.active')}</h4>
                    <p className="text-[10px] text-slate-400 font-bold mt-0.5">{t('payment.fields.activeHelper')}</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" {...register('isActive')} className="sr-only peer" />
                    <div className="w-12 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                  </label>
                </div>

                <button 
                  type="submit"
                  className="w-full h-14 rounded-2xl bg-indigo-600 text-white font-black uppercase tracking-widest text-sm shadow-xl shadow-indigo-100 hover:bg-indigo-500 hover:-translate-y-1 transition-all active:translate-y-0 flex items-center justify-center gap-2"
                >
                  {numberChanged ? (
                    <>
                      {t('payment.dialog.continue')} <ArrowRight className="h-4 w-4" />
                    </>
                  ) : (
                    <>
                      {t('payment.dialog.save')}
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="space-y-8 py-4">
                <div className="text-center space-y-2">
                  <div className="w-16 h-16 bg-amber-50 rounded-3xl flex items-center justify-center text-amber-600 mx-auto border-2 border-amber-100">
                    <ShieldAlert className="h-8 w-8" />
                  </div>
                  <h3 className="text-xl font-black text-slate-900 tracking-tighter uppercase">{t('payment.dialog.confirmTitle')}</h3>
                  <p className="text-xs font-bold text-slate-400 px-8">
                    {t('payment.dialog.confirmDescription', { name: account.displayName })}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 relative">
                  <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">{t('payment.dialog.old')}</span>
                    <p className="text-sm font-black text-slate-500 font-mono tracking-widest">{formatNumber(account.number)}</p>
                  </div>
                  <div className="bg-indigo-50 p-6 rounded-[2rem] border border-indigo-100 ring-2 ring-indigo-500 ring-offset-2 scale-105 shadow-xl shadow-indigo-100">
                    <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest block mb-2">{t('payment.dialog.new')}</span>
                    <p className="text-sm font-black text-indigo-700 font-mono tracking-widest underline decoration-wavy underline-offset-4">{formatNumber(currentNumber)}</p>
                  </div>
                </div>

                <div className="flex gap-3 mt-8">
                  <button 
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex-1 h-14 rounded-2xl border-2 border-slate-100 text-slate-400 font-black uppercase tracking-widest text-[10px] hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> {t('payment.dialog.back')}
                  </button>
                  <button 
                    type="button"
                    onClick={() => performSave(watch())}
                    disabled={isSubmitting}
                    className="flex-[2] h-14 rounded-2xl bg-indigo-600 text-white font-black uppercase tracking-widest text-[10px] shadow-xl shadow-indigo-200 hover:bg-indigo-500 hover:-translate-y-1 transition-all active:translate-y-0 disabled:opacity-50 disabled:translate-y-0 flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <>
                        <ShieldAlert className="h-4 w-4" /> {t('payment.dialog.confirm')}
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

