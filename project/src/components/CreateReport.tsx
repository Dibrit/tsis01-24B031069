import { useRef, useState } from 'react';
import { Loader2, Camera, MapPin, User, Send, Building2, Navigation, Phone, Mail } from 'lucide-react';
import { createReport, uploadPhoto, fetchNearestShelter, type Shelter } from '@/lib/supabase';
import { getT, type Lang, type TranslationKey } from '@/lib/i18n';

type Step = 'ask' | 'form' | 'success';

interface CreateReportProps {
  lang: Lang;
  onCreated: () => void;
}

export default function CreateReport({ lang, onCreated }: CreateReportProps) {
  const t = getT(lang);
  const [step, setStep] = useState<Step>('ask');
  const [type, setType] = useState<'lost' | 'found'>('lost');
  const [description, setDescription] = useState('');
  const [contact, setContact] = useState('');
  const [location, setLocation] = useState('');
  const [reporterAddress, setReporterAddress] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<TranslationKey | null>(null);

  const [shelter, setShelter] = useState<Shelter | null>(null);
  const [shelterDistance, setShelterDistance] = useState<number | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const isFound = type === 'found';

  function chooseType(val: 'lost' | 'found') {
    setType(val);
    setStep('form');
  }

  function onPhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    setPhotoFile(file);
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoPreview(file ? URL.createObjectURL(file) : null);
  }

  function detectShelter() {
    if (!navigator.geolocation) {
      setLocationError(true);
      return;
    }
    setLocating(true);
    setLocationError(false);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const s = await fetchNearestShelter(pos.coords.latitude, pos.coords.longitude);
          setShelter(s);
          const dist = s
            ? Math.hypot(
                (s.lat - pos.coords.latitude) * 111,
                (s.lng - pos.coords.longitude) * 111 * Math.cos((pos.coords.latitude * Math.PI) / 180)
              )
            : null;
          setShelterDistance(dist);
        } catch {
          setLocationError(true);
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
        setLocationError(true);
      },
      { timeout: 10000 }
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (description.trim().length < 5 || description.length > 5000) {
      setError('errorDescriptionLength');
      return;
    }
    if (contact.trim().length < 3 || contact.length > 200) {
      setError('errorContactLength');
      return;
    }
    if (!photoFile) {
      setError('photoRequired');
      return;
    }
    if (location.trim().length > 300 || reporterAddress.trim().length > 300) {
      setError('errorGeneric');
      return;
    }
    setSubmitting(true);
    try {
      const photoUrl = await uploadPhoto(photoFile);
      await createReport({
        type,
        description: description.trim(),
        photo_url: photoUrl,
        contact: contact.trim(),
        location: location.trim() || null,
        reporter_address: reporterAddress.trim() || null,
      });
      setStep('success');
    } catch (err) {
      console.error(err);
      setError('errorGeneric');
    } finally {
      setSubmitting(false);
    }
  }

  if (step === 'ask') {
    return (
      <div className="max-w-xl mx-auto px-4 py-12">
        <h1 className="text-2xl font-bold text-stone-900 text-center mb-8">{t('whatHappened')}</h1>
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => chooseType('lost')}
            aria-label={t('lostQuestion')}
            className="w-full bg-white border-2 border-red-300 hover:border-red-500 hover:bg-red-50 rounded-2xl p-8 text-center transition-colors"
          >
            <span className="block text-4xl mb-3" aria-hidden="true">🔍</span>
            <span className="block text-lg font-semibold text-stone-900">{t('lostQuestion')}</span>
          </button>
          <button
            type="button"
            onClick={() => chooseType('found')}
            aria-label={t('foundQuestion')}
            className="w-full bg-white border-2 border-emerald-300 hover:border-emerald-500 hover:bg-emerald-50 rounded-2xl p-8 text-center transition-colors"
          >
            <span className="block text-4xl mb-3" aria-hidden="true">🐾</span>
            <span className="block text-lg font-semibold text-stone-900">{t('foundQuestion')}</span>
          </button>
        </div>
      </div>
    );
  }

  if (step === 'success') {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-10">
          <span className="block text-5xl mb-4">✅</span>
          <h1 className="text-xl font-bold text-emerald-900">{t('reportCreated')}</h1>
          <p className="text-sm text-emerald-700 mt-2">{t('reportCreatedHint')}</p>
          <button
            onClick={onCreated}
            className="mt-6 bg-emerald-700 hover:bg-emerald-800 text-white px-6 py-3 rounded-xl font-medium transition-colors"
          >
            {t('reports')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <button
        onClick={() => setStep('ask')}
        className="text-emerald-700 hover:text-emerald-900 text-sm font-medium mb-6"
      >
        ← {t('whatHappened')}
      </button>
      <h1 className="text-2xl font-bold text-stone-900 mb-6">
        {t(isFound ? 'foundQuestion' : 'lostQuestion')}
      </h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-stone-200 p-6 space-y-5">
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">
            {t('description')} *
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t('descriptionPlaceholder')}
            rows={5}
            maxLength={5000}
            className="w-full px-4 py-3 rounded-xl border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-sm resize-y"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">
            {t('photo')} *
          </label>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif"
            onChange={onPhotoChange}
            className="hidden"
          />
          {photoPreview ? (
            <div className="space-y-2">
              <img src={photoPreview} alt={t('photo')} className="w-full max-h-64 object-cover rounded-xl" />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-sm text-emerald-700 hover:text-emerald-900 font-medium"
              >
                {t('changePhoto')}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full border-2 border-dashed border-stone-300 hover:border-emerald-500 hover:bg-emerald-50/50 rounded-xl py-8 flex flex-col items-center gap-2 text-stone-500 transition-colors"
            >
              <Camera size={28} aria-hidden="true" />
              <span className="text-sm font-medium">{t('choosePhoto')}</span>
              <span className="text-xs">{t('photoOptionalHint')}</span>
            </button>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">
            {t(isFound ? 'contactFound' : 'contact')} *
          </label>
          <div className="relative">
            {contact.includes('@') ? (
              <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            ) : (
              <Phone size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            )}
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder={t(isFound ? 'contactFoundPlaceholder' : 'contactPlaceholder')}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">
            {t(isFound ? 'locationWhereFound' : 'locationWhereLost')}
          </label>
          <div className="relative">
            <MapPin size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder={t('locationPlaceholder')}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">
            {t('reporterAddress')}
          </label>
          <div className="relative">
            <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={reporterAddress}
              onChange={(e) => setReporterAddress(e.target.value)}
              placeholder={t('reporterAddressPlaceholder')}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-stone-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-sm"
            />
          </div>
        </div>

        {isFound && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Building2 size={18} className="text-amber-700" />
              <h3 className="font-semibold text-sm text-stone-900">{t('nearestShelter')}</h3>
            </div>
            {shelter ? (
              <div className="text-sm text-stone-700 space-y-1">
                <p className="font-medium">{shelter.name}</p>
                <p className="flex items-center gap-1.5"><MapPin size={13} /> {shelter.address}</p>
                {shelter.phone && (
                  <p className="flex items-center gap-1.5"><Phone size={13} /> {shelter.phone}</p>
                )}
                {shelterDistance != null && (
                  <p className="text-xs text-stone-500 flex items-center gap-1">
                    <Navigation size={11} /> {shelterDistance.toFixed(1)} {t('kmAway')}
                  </p>
                )}
              </div>
            ) : (
              <div>
                <button
                  type="button"
                  onClick={detectShelter}
                  disabled={locating}
                  className="inline-flex items-center gap-2 text-sm font-medium text-amber-800 hover:text-amber-900 disabled:opacity-60"
                >
                  {locating ? <Loader2 size={14} className="animate-spin" /> : <Navigation size={14} />}
                  {locating ? t('gettingLocation') : t('useMyLocation')}
                </button>
                {locationError && (
                  <p className="text-xs text-red-600 mt-2">{t('locationError')}</p>
                )}
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="bg-red-50 text-red-700 border border-red-200 rounded-xl p-3 text-sm">
            {t(error)}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white py-3.5 rounded-xl font-medium transition-colors inline-flex items-center justify-center gap-2"
        >
          {submitting ? (
            <>
              <Loader2 size={18} className="animate-spin" /> {t('submitting')}
            </>
          ) : (
            <>
              <Send size={18} /> {t('submit')}
            </>
          )}
        </button>
      </form>
    </div>
  );
}
