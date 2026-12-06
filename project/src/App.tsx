import { useCallback, useEffect, useState } from 'react';
import { HeartHandshake, Globe } from 'lucide-react';
import Home from '@/components/Home';
import CreateReport from '@/components/CreateReport';
import ReportsList from '@/components/ReportsList';
import ReportDetail from '@/components/ReportDetail';
import { fetchReports, type Report } from '@/lib/supabase';
import { getT, type Lang } from '@/lib/i18n';

type Screen =
  | { name: 'home' }
  | { name: 'create' }
  | { name: 'list' }
  | { name: 'detail'; report: Report };

const LANGS: Lang[] = ['ru', 'kk', 'en'];

function getInitialLang(): Lang {
  const saved = localStorage.getItem('lang');
  if (saved === 'ru' || saved === 'kk' || saved === 'en') return saved;
  const nav = navigator.language.slice(0, 2);
  if (nav === 'ru' || nav === 'kk') return nav;
  return 'en';
}

export default function App() {
  const [lang, setLang] = useState<Lang>(getInitialLang);
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'lost' | 'found'>('all');

  const t = getT(lang);

  const cycleLanguage = useCallback(() => {
    setLang((prev) => {
      const next = LANGS[(LANGS.indexOf(prev) + 1) % LANGS.length];
      localStorage.setItem('lang', next);
      return next;
    });
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = `${t('siteName')} — ${t('tagline')}`;
  }, [lang, t]);

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchReports(search, typeFilter === 'all' ? undefined : typeFilter);
      setReports(data);
    } catch (err) {
      console.error(err);
      setError(getT(lang)('errorGeneric'));
    } finally {
      setLoading(false);
    }
  }, [search, typeFilter, lang]);

  useEffect(() => {
    if (screen.name !== 'list' && screen.name !== 'detail') return;
    const handle = setTimeout(loadReports, search ? 300 : 0);
    return () => clearTimeout(handle);
  }, [screen.name, loadReports, search]);

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col">
      <header className="bg-white border-b border-stone-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setScreen({ name: 'home' })}
            className="flex items-center gap-2 text-emerald-800 font-bold text-lg"
          >
            <HeartHandshake size={24} aria-hidden="true" />
            <span>{t('siteName')}</span>
          </button>
          <button
            type="button"
            onClick={cycleLanguage}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-700 hover:text-emerald-700 bg-stone-100 hover:bg-emerald-50 px-3 py-2 rounded-lg transition-colors"
            aria-label={t('language')}
          >
            <Globe size={16} aria-hidden="true" />
            <span className="uppercase">{lang}</span>
          </button>
        </div>
      </header>

      <main className="flex-1">
        {screen.name === 'home' && (
          <Home
            lang={lang}
            onCreateReport={() => setScreen({ name: 'create' })}
            onViewReports={() => setScreen({ name: 'list' })}
            onToggleLanguage={cycleLanguage}
          />
        )}
        {screen.name === 'create' && (
          <CreateReport lang={lang} onCreated={() => setScreen({ name: 'list' })} />
        )}
        {screen.name === 'list' && (
          <ReportsList
            reports={reports}
            loading={loading}
            error={error}
            search={search}
            onSearchChange={setSearch}
            typeFilter={typeFilter}
            onTypeFilterChange={setTypeFilter}
            onSelectReport={(r) => setScreen({ name: 'detail', report: r })}
            onCreateReport={() => setScreen({ name: 'create' })}
            lang={lang}
          />
        )}
        {screen.name === 'detail' && (
          <ReportDetail
            report={screen.report}
            lang={lang}
            onBack={() => setScreen({ name: 'list' })}
          />
        )}
      </main>

      <footer className="bg-white border-t border-stone-200 py-4 text-center text-xs text-stone-400">
        {t('daysLeft90')}
      </footer>
    </div>
  );
}
