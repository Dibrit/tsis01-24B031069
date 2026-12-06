import { MapPin, Phone, Mail, User, CalendarDays, Building2, Navigation } from 'lucide-react';
import type { Report, Shelter } from '@/lib/supabase';
import { getT, formatDate, type Lang } from '@/lib/i18n';

interface ReportDetailProps {
  report: Report;
  lang: Lang;
  shelter?: Shelter | null;
  shelterDistanceKm?: number | null;
  onBack: () => void;
}

export default function ReportDetail({
  report,
  lang,
  shelter,
  shelterDistanceKm,
  onBack,
}: ReportDetailProps) {
  const t = getT(lang);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <button
        onClick={onBack}
        className="text-emerald-700 hover:text-emerald-900 text-sm font-medium mb-6"
      >
        ← {t('backToList')}
      </button>
      <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
        <img
          src={report.photo_url}
          alt={report.description.slice(0, 80)}
          className="w-full max-h-[420px] object-cover"
        />
        <div className="p-6 space-y-4">
          <span
            className={`inline-block text-xs font-semibold px-3 py-1 rounded-full ${
              report.type === 'lost'
                ? 'bg-red-100 text-red-800'
                : 'bg-emerald-100 text-emerald-800'
            }`}
          >
            {report.type === 'lost' ? t('lost') : t('found')}
          </span>
          <h1 className="text-2xl font-bold text-stone-900 leading-snug">
            {t(report.type === 'lost' ? 'lostQuestion' : 'foundQuestion')}
          </h1>
          <div>
            <h2 className="text-sm font-semibold text-stone-500 mb-1">{t('descriptionShort')}</h2>
            <p className="text-stone-800 whitespace-pre-wrap leading-relaxed">{report.description}</p>
          </div>
          <div className="flex items-center gap-2 text-sm text-stone-700">
            {report.contact.includes('@') ? <Mail size={16} className="text-emerald-700" /> : <Phone size={16} className="text-emerald-700" />}
            <span className="font-medium">{t('contactInfo')}:</span>
            <span>{report.contact}</span>
          </div>
          {report.location && (
            <div className="flex items-center gap-2 text-sm text-stone-700">
              <MapPin size={16} className="text-emerald-700" />
              <span className="font-medium">{t('locationLabel')}:</span>
              <span>{report.location}</span>
            </div>
          )}
          {report.reporter_address && (
            <div className="flex items-center gap-2 text-sm text-stone-700">
              <User size={16} className="text-emerald-700" />
              <span className="font-medium">{t('reporterAddressLabel')}:</span>
              <span>{report.reporter_address}</span>
            </div>
          )}
          <div className="flex items-center gap-2 text-xs text-stone-400">
            <CalendarDays size={14} />
            <span>
              {t('publishedAt')}: {formatDate(report.created_at, lang)}
            </span>
          </div>
          {shelter && report.type === 'found' && (
            <div className="mt-6 pt-4 border-t border-stone-200">
              <div className="flex items-center gap-2 mb-2">
                <Building2 size={18} className="text-amber-700" />
                <h3 className="font-semibold text-stone-900">{t('nearestShelter')}</h3>
              </div>
              <p className="text-sm text-stone-800 font-medium">{shelter.name}</p>
              <p className="text-sm text-stone-600 flex items-center gap-2 mt-1">
                <MapPin size={14} /> {t('shelterAddress')}: {shelter.address}
              </p>
              {shelter.phone && (
                <p className="text-sm text-stone-600 flex items-center gap-2 mt-1">
                  <Phone size={14} /> {t('shelterPhone')}: {shelter.phone}
                </p>
              )}
              {shelterDistanceKm != null && (
                <p className="text-xs text-stone-500 flex items-center gap-1 mt-2">
                  <Navigation size={12} /> {shelterDistanceKm.toFixed(1)} {t('kmAway')}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
