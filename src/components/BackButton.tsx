'use client';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/lib/useLanguage';
import { useTranslation } from '@/lib/translations';

export default function BackButton({ label }: { label?: string }) {
  const router = useRouter();
  const { currentLanguage } = useLanguage();
  const { t } = useTranslation(currentLanguage.code);
  const buttonLabel = label || t('common.back');
  
  return (
    <button
      onClick={() => {
        if (typeof window !== 'undefined' && window.history.length > 1) router.back();
        else router.push('/');
      }}
      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border theme-border text-sm font-medium bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
      aria-label="Go back"
    >
      <span>⬅️</span>
      <span>{buttonLabel}</span>
    </button>
  );
}
