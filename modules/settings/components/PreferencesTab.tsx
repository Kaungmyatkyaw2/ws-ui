'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Bell, Globe } from 'lucide-react';
import { toast } from 'sonner';

import { cn } from '@/lib/utils';

export const PreferencesTab: React.FC = () => {
  const { t } = useTranslation();
  const [notifications, setNotifications] = React.useState({
    newOrder: true,
    sound: true,
    stockAlerts: true,
    dailyReport: false
  });

  const toggleNotification = (key: keyof typeof notifications) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
    toast.success(t('settings.preferences.notifications.updatedToast'));
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        
        {/* Notifications Section */}
        <div className="p-8 sm:p-12 space-y-12">
          <div className="flex items-center gap-6">
            <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm shadow-indigo-100">
              <Bell className="h-7 w-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-2xl font-bold text-slate-800 tracking-tight">{t('settings.preferences.notifications.title')}</h3>
              <p className="text-sm text-slate-500 leading-relaxed max-w-lg">{t('settings.preferences.notifications.description')}</p>
            </div>
          </div>

          <div className="grid gap-6">
             {[
               { id: 'newOrder', label: t('settings.preferences.notifications.newOrder'), icon: Bell },
               { id: 'sound', label: t('settings.preferences.notifications.sound'), icon: Globe },
             ].map((opt) => (
                <div 
                  key={opt.id} 
                  className={cn(
                    "flex items-center justify-between p-6 rounded-2xl border transition-all duration-300",
                    notifications[opt.id as keyof typeof notifications]
                      ? "bg-white border-indigo-100 shadow-sm"
                      : "bg-slate-50/50 border-transparent"
                  )}
                >
                   <div className="flex items-center gap-4">
                     <span className="text-sm font-bold text-slate-700 uppercase tracking-wide">{opt.label}</span>
                   </div>
                   <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={notifications[opt.id as keyof typeof notifications]}
                        onChange={() => toggleNotification(opt.id as keyof typeof notifications)}
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                   </label>
                </div>
             ))}

             {/* Additional notification options to make it feel focused */}
             <div className={cn(
                "flex items-center justify-between p-6 rounded-2xl border transition-all duration-300",
                notifications.stockAlerts ? "bg-white border-indigo-100 shadow-sm" : "bg-slate-50/50 border-transparent"
              )}>
                <span className="text-sm font-bold text-slate-700 uppercase tracking-wide">Stock Alerts</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    className="sr-only peer" 
                    checked={notifications.stockAlerts}
                    onChange={() => toggleNotification('stockAlerts')}
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                </label>
             </div>

             <div className={cn(
                "flex items-center justify-between p-6 rounded-2xl border transition-all duration-300",
                notifications.dailyReport ? "bg-white border-indigo-100 shadow-sm" : "bg-slate-50/50 border-transparent"
              )}>
                <span className="text-sm font-bold text-slate-700 uppercase tracking-wide">Daily Email Report</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    className="sr-only peer" 
                    checked={notifications.dailyReport}
                    onChange={() => toggleNotification('dailyReport')}
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                </label>
             </div>
          </div>
        </div>

        {/* Action Bar */}
        <div className="p-8 bg-slate-50 flex justify-end">
          <button 
            className="h-12 px-8 bg-indigo-600 text-white rounded-xl text-sm font-bold uppercase tracking-wide shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95"
            onClick={() => toast.success("Settings saved successfully")}
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};

