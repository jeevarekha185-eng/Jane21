import { useRef, useState, type FormEvent } from 'react';
import { ASSETS } from '../lib/assets';
import {
  loadLabTrends,
  loadProfile,
  readImageFile,
  summarizeLatestTrends,
} from '../lib/storage';
import type { NutritionResult, UploadedImage } from '../lib/types';
import {
  MaterialIcon,
  ModuleBanner,
  PageShell,
  ProfileContextNote,
  SafeImage,
  SafetyNotice,
} from '../components/Layout';

const SAMPLE_NUTRITION: NutritionResult = {
  overview:
    'A balanced, flexible eating pattern built around steady energy, gentle fiber, and familiar whole foods supports general metabolic and thyroid comfort—without strict calorie rules or elimination lists.',
  suitableFoods: [
    { name: 'Leafy greens & colorful vegetables', reason: 'Provide fiber, folate, and steady fullness.' },
    { name: 'Whole grains (oats, brown rice, millet)', reason: 'Support more gradual blood-sugar release.' },
    { name: 'Lentils, beans, eggs & yogurt', reason: 'Reliable everyday protein to pair with meals.' },
    { name: 'Berries, citrus & seasonal fruit', reason: 'Natural sweetness alongside hydration and micronutrients.' },
  ],
  foodsToLimit: [
    { name: 'Sweetened drinks & packaged juices', reason: 'Can cause quick energy spikes and dips.' },
    { name: 'Deep-fried & heavily refined snacks', reason: 'Lower in fiber and often higher in added sodium.' },
    { name: 'Very late heavy meals', reason: 'May affect overnight comfort and morning readings.' },
  ],
  practicalHabits: [
    'Build most plates with half vegetables, a quarter protein, and a quarter whole grains.',
    'Keep a glass of water nearby between meals rather than relying only on sweet beverages.',
    'If taking thyroid medication, ask your pharmacist how to space it from coffee, milk, or iron supplements.',
  ],
  safetyNote:
    'This is general educational food guidance, not a prescribed medical diet. Speak with a registered dietitian or doctor for personalized targets.',
};

export function NutritionAdvisorPage() {
  const fileRef = useRef<HTMLInputElement>(null);
  const profile = loadProfile();
  const trendSummary = summarizeLatestTrends(loadLabTrends());
  const [summary, setSummary] = useState(
    'Sample: Mildly elevated HbA1c (6.1%) and TSH (6.8 mIU/L). Looking for everyday meal ideas without strict calorie counting.'
  );
  const [dietaryPref, setDietaryPref] = useState('No strict preference');
  const [includeTrends, setIncludeTrends] = useState(true);
  const [reportImg, setReportImg] = useState<UploadedImage | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState<NutritionResult>(SAMPLE_NUTRITION);
  const [isSample, setIsSample] = useState(true);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setErrorMsg('');
    try {
      const img = await readImageFile(file);
      setReportImg(img);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Invalid file.');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!summary.trim() && !reportImg) {
      setErrorMsg('Please share a brief health summary or attach a report photo.');
      return;
    }
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await fetch('/api/nutrition-advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          summary,
          dietaryPref,
          profile,
          trendSummary: includeTrends ? trendSummary : '',
          reportImage: reportImg
            ? { data: reportImg.base64, mimeType: reportImg.mimeType }
            : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not reach the nutrition guidance service.');
      setResult(data as NutritionResult);
      setIsSample(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not reach the nutrition service.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell>
      <div className="py-gutter-lg md:py-gutter-xl">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-gutter-lg">
          <ModuleBanner
            title="AI Food & Nutrition Advisor"
            description="Get calm, general food guidance tailored to your health notes—without strict calorie rules or crash diets."
            image={ASSETS.nutrition}
            imageAlt="Colourful balanced plate with fresh vegetables, fruit and grains"
            breadcrumbLabel="AI Food & Nutrition Advisor"
          />

          <ProfileContextNote profileName={profile.name} allergies={profile.allergies} />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            {/* Left Form */}
            <section className="lg:col-span-5 bg-surface border border-border rounded-card p-gutter-md md:p-gutter-lg jane-shadow flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-md text-navy">Share your context</h2>

              <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-md text-navy">Health information summary</span>
                  <textarea
                    rows={4}
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="e.g. Borderline blood sugar, iron sensitivity, looking for simple weekday lunch ideas..."
                    className="p-gutter-md bg-surface border border-border rounded-control text-body-md focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-md text-navy">Dietary preference</span>
                  <select
                    value={dietaryPref}
                    onChange={(e) => setDietaryPref(e.target.value)}
                    className="min-h-[44px] px-gutter-md bg-surface border border-border rounded-control text-body-md focus:border-accent focus:outline-none"
                  >
                    <option>No strict preference</option>
                    <option>Vegetarian</option>
                    <option>Plant-based / Vegan</option>
                    <option>Pescatarian</option>
                    <option>Gluten-conscious</option>
                    <option>Dairy-light</option>
                  </select>
                </label>

                <div className="flex flex-col gap-gutter-xs">
                  <span className="text-label-md text-navy">Optional report photo</span>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={(e) => {
                      void handleFile(e.target.files?.[0]);
                      e.target.value = '';
                    }}
                  />
                  {reportImg ? (
                    <div className="flex items-center gap-gutter-sm border border-border rounded-control p-gutter-sm bg-background">
                      <SafeImage
                        src={reportImg.dataUrl}
                        alt="Attached report"
                        className="w-12 h-12 rounded-sm object-cover shrink-0"
                      />
                      <span className="text-body-sm text-navy truncate flex-1">{reportImg.name}</span>
                      <button
                        type="button"
                        onClick={() => setReportImg(null)}
                        className="text-label-sm text-error px-gutter-sm min-h-[36px]"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="min-h-[44px] px-gutter-md border-2 border-dashed border-border rounded-control text-label-sm text-primary hover:bg-primary-soft inline-flex items-center justify-center gap-gutter-xs"
                    >
                      <MaterialIcon name="add_photo_alternate" className="text-body-md" />
                      <span>Attach report photo (optional)</span>
                    </button>
                  )}
                </div>

                {trendSummary && (
                  <label className="flex items-start gap-gutter-sm p-gutter-sm rounded-control bg-background border border-border cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeTrends}
                      onChange={(e) => setIncludeTrends(e.target.checked)}
                      className="mt-1 accent-primary"
                    />
                    <span className="text-body-sm text-secondary-text">
                      <strong className="text-navy block">Include latest tracked lab values</strong>
                      {trendSummary}
                    </span>
                  </label>
                )}

                {errorMsg && (
                  <div role="alert" className="p-gutter-sm rounded-control bg-error-bg text-error text-body-sm">
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full min-h-[44px] px-gutter-lg bg-primary text-on-primary rounded-control text-label-lg hover:bg-primary-hover inline-flex items-center justify-center gap-gutter-sm transition-colors ${
                    loading ? 'opacity-70 cursor-wait' : ''
                  }`}
                >
                  <MaterialIcon name="restaurant" />
                  <span>{loading ? 'Preparing guidance…' : 'Get nutrition guidance'}</span>
                </button>
              </form>
            </section>

            {/* Right Results */}
            <section className="lg:col-span-7 flex flex-col gap-gutter-md">
              {loading ? (
                <div className="bg-surface border border-border rounded-card p-gutter-lg jane-shadow flex flex-col gap-gutter-md">
                  <h2 className="font-headline text-headline-md text-navy">
                    Tailoring balanced food guidance…
                  </h2>
                  <div className="animate-pulse flex flex-col gap-gutter-sm">
                    <div className="h-4 bg-surface-subtle rounded-sm w-3/4" />
                    <div className="h-24 bg-surface-subtle rounded-control w-full" />
                  </div>
                </div>
              ) : (
                <div className="bg-surface border border-border rounded-card p-gutter-md md:p-gutter-lg jane-shadow flex flex-col gap-gutter-md anim-fade-up">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-success-bg text-success text-label-sm">
                      <MaterialIcon name="eco" className="text-body-sm" />
                      <span>{isSample ? 'Balanced guidance • Sample' : 'Personalized guidance • AI review'}</span>
                    </span>
                    <span className="text-body-sm text-secondary-text">No strict calorie rules</span>
                  </div>

                  <p className="text-body-md text-on-surface">{result.overview}</p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                    <div className="bg-success-bg/50 border border-success/20 rounded-control p-gutter-md flex flex-col gap-gutter-sm">
                      <h3 className="font-headline text-headline-md text-success flex items-center gap-gutter-xs">
                        <MaterialIcon name="check_circle" className="text-body-md" />
                        <span>Foods to Eat</span>
                      </h3>
                      <ul className="flex flex-col gap-gutter-sm text-body-sm text-on-surface">
                        {result.suitableFoods.map((f, i) => (
                          <li key={i}>
                            <strong className="text-navy">{f.name}:</strong> {f.reason}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-warning-bg/55 border border-warning/20 rounded-control p-gutter-md flex flex-col gap-gutter-sm">
                      <h3 className="font-headline text-headline-md text-warning flex items-center gap-gutter-xs">
                        <MaterialIcon name="remove_circle_outline" className="text-body-md" />
                        <span>Foods to Avoid</span>
                      </h3>
                      <ul className="flex flex-col gap-gutter-sm text-body-sm text-on-surface">
                        {result.foodsToLimit.map((f, i) => (
                          <li key={i}>
                            <strong className="text-navy">{f.name}:</strong> {f.reason}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="bg-surface-subtle rounded-control p-gutter-md flex flex-col gap-gutter-xs">
                    <h3 className="font-headline text-headline-md text-navy">Practical habits</h3>
                    <ul className="list-disc pl-gutter-lg text-body-sm text-secondary-text flex flex-col gap-1">
                      {result.practicalHabits.map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              <SafetyNotice text={result.safetyNote} />
            </section>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
