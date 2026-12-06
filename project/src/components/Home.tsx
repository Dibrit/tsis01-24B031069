import { FilePlus2, List, Languages } from 'lucide-react';
import { getT, type Lang } from '@/lib/i18n';

interface HomeProps {
  lang: Lang;
  onCreateReport: () => void;
  onViewReports: () => void;
  onToggleLanguage: () => void;
}

export default function Home({ lang, onCreateReport, onViewReports, onToggleLanguage }: HomeProps) {
  const t = getT(lang);
  const langLabel = lang === 'ru' ? 'Русский' : lang === 'kk' ? 'Қазақша' : 'English';

  return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <div className="text-center mb-12">
        <span className="text-6xl mb-6 block">🐾</span>
        <h1 className="text-4xl font-bold text-stone-900 mb-3">{t('siteName')}</h1>
        <p className="text-lg text-stone-600">{t('tagline')}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <button
          onClick={onToggleLanguage}
          className="bg-white border border-stone-200 hover:border-emerald-500 hover:shadow-md rounded-2xl p-6 flex flex-col items-center gap-3 transition-all duration-200"
        >
          <Languages size={32} className="text-emerald-700" />
          <span className="font-semibold text-stone-900">{t('language')}</span>
          <span className="text-sm text-stone-500">{langLabel}</span>
        </button>

        <button
          onClick={onCreateReport}
          className="bg-emerald-700 hover:bg-emerald-800 text-white rounded-2xl p-6 flex flex-col items-center gap-3 transition-all duration-200 shadow-sm hover:shadow-md"
        >
          <FilePlus2 size={32} />
          <span className="font-semibold">{t('newReport')}</span>
          <span className="text-sm text-emerald-100">{t('whatHappened')}</span>
        </button>

        <button
          onClick={onViewReports}
          className="bg-white border border-stone-200 hover:border-emerald-500 hover:shadow-md rounded-2xl p-6 flex flex-col items-center gap-3 transition-all duration-200"
        >
          <List size={32} className="text-emerald-700" />
          <span className="font-semibold text-stone-900">{t('lostFound')}</span>
          <span className="text-sm text-stone-500">{t('allReports')}</span>
        </button>
      </div>
    </div>
  );
}
