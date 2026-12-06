import { Search, Plus, Globe } from 'lucide-react';
import type { Report } from '@/lib/supabase';
import { getT, formatDate, type Lang } from '@/lib/i18n';

interface ReportsListProps {
  reports: Report[];
  loading: boolean;
  error: string | null;
  search: string;
  onSearchChange: (v: string) => void;
  typeFilter: 'all' | 'lost' | 'found';
  onTypeFilterChange: (v: 'all' | 'lost' | 'found') => void;
  onSelectReport: (r: Report) => void;
  onCreateReport: () => void;
  lang: Lang;
}

export default function ReportsList({
  reports,
  loading,
  error,
  search,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  onSelectReport,
  onCreateReport,
  lang,
}: ReportsListProps) {
  const t = getT(lang);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-stone-900">{t('reports')}</h1>
        <button
          onClick={onCreateReport}
          className="inline-flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2.5 rounded-xl font-medium transition-colors"
        >
          <Plus size={18} /> {t('createReport')}
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t('searchPlaceholder')}
            aria-label={t('searchPlaceholder')}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-sm"
          />
        </div>
        <div className="flex gap-2" role="group" aria-label={t('lostFound')}>
          {(['all', 'lost', 'found'] as const).map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => onTypeFilterChange(val)}
              aria-pressed={typeFilter === val}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                typeFilter === val
                  ? 'bg-emerald-700 text-white'
                  : 'bg-white text-stone-700 border border-stone-300 hover:bg-stone-50'
              }`}
            >
              {t(val === 'all' ? 'allReports' : val === 'lost' ? 'lostFilter' : 'foundFilter')}
            </button>
          ))}
        </div>
      </div>

      {loading && <p className="text-stone-500 text-center py-12">{t('loading')}</p>}

      {error && (
        <div role="alert" className="bg-red-50 text-red-700 border border-red-200 rounded-xl p-4 text-sm">
          {error}
        </div>
      )}

      {!loading && !error && reports.length === 0 && (
        <div className="text-center py-16">
          <p className="text-lg font-medium text-stone-700">{t('noReports')}</p>
          <p className="text-sm text-stone-500 mt-1">{t('noReportsHint')}</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {reports.map((report) => (
          <button
            key={report.id}
            onClick={() => onSelectReport(report)}
            className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden text-left hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <div className="relative">
              <img
                src={report.photo_url}
                alt={report.description.slice(0, 120)}
                className="w-full h-44 object-cover"
                loading="lazy"
              />
              <span
                className={`absolute top-3 left-3 text-xs font-semibold px-2.5 py-1 rounded-full ${
                  report.type === 'lost'
                    ? 'bg-red-600 text-white'
                    : 'bg-emerald-600 text-white'
                }`}
              >
                {t(report.type === 'lost' ? 'lost' : 'found')}
              </span>
            </div>
            <div className="p-4">
              <p className="text-sm text-stone-800 line-clamp-3 leading-relaxed">
                {report.description}
              </p>
              <p className="text-xs text-stone-400 mt-3">
                {formatDate(report.created_at, lang)}
              </p>
            </div>
          </button>
        ))}
      </div>

      <p className="text-xs text-stone-400 text-center mt-8 flex items-center justify-center gap-1">
        <Globe size={12} /> {t('daysLeft90')}
      </p>
    </div>
  );
}
