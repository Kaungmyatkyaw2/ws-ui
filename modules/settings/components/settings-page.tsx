'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';

import { PageHeader } from '@/components/common';
import { PreferencesTab } from './PreferencesTab';

export default function SettingsPage() {
  const { t } = useTranslation();

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-32 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <PageHeader 
        title={t('settings.title')}
        description={t('settings.description')}
      />

      <div className="max-w-4xl">
        <PreferencesTab />
      </div>
    </div>
  );
}

