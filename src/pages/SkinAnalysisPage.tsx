import { useRef, useState, type DragEvent } from 'react';
import { ASSETS } from '../lib/assets';
import { formatBytes, loadProfile, readImageFile } from '../lib/storage';
import type { SkinAnalysisResult, UploadedImage } from '../lib/types';
import {
  MaterialIcon,
  ModuleBanner,
  PageShell,
  PreviewStateBar,
  ProfileContextNote,
  SafeImage,
  SafetyNotice,
} from '../components/Layout';

type SkinState = 'success' | 'empty' | 'dragover' | 'loading' | 'uncertain' | 'invalid' | 'error';

const SAMPLE_RESULT: SkinAnalysisResult = {
  status: 'success',
  combinedObservations:
    'Single sample forearm view showing a well-defined pink patch with dry surface texture. Add additional angles or close-up photos for a combined multi-photo review.',
  visible:
    'A localized pink-to-red patch on the outer forearm with mildly raised edges, dry surface texture, and no visible open blisters or pus.',
  possibleExplanations: [
    {
      title: 'Contact irritation or allergic contact reaction:',
      description: 'Often follows contact with plants, soaps, or outdoor materials.',
    },
    {
      title: 'Mild localized eczema / dermatitis:',
      description: 'Can cause dry, itchy, pink patches that flare intermittently.',
    },
    {
      title: 'Superficial fungal patch:',
      description: 'Sometimes presents with a clearer border and mild scaling.',
    },
  ],
  generalCare:
    'Keep the area clean with lukewarm water, avoid scratching or harsh fragrances, and use a plain, fragrance-free moisturizer if the skin feels dry.',
  treatmentGuidance:
    'Clinicians typically confirm the cause before recommending targeted creams (such as mild soothing ointments, antifungals, or prescription anti-inflammatories). Avoid unprescribed steroid creams until a doctor or dermatologist checks the area.',
  warningSigns:
    'Rapidly spreading redness, warmth, pus, fever, severe pain, or facial/lip swelling—seek prompt medical care.',
  whenToSeeProfessional:
    'Consult a doctor or dermatologist if the patch does not improve within 5–7 days, worsens, or recurs.',
  uncertaintyNote:
    'Photos cannot show deeper skin layers or confirm an infection vs. irritation. Treat this as educational context only and confirm with a dermatologist or doctor.',
};

export function SkinAnalysisPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);
  const replaceIndexRef = useRef<number | null>(null);
  const profile = loadProfile();

  const [viewState, setViewState] = useState<SkinState>('success');
  const [photos, setPhotos] = useState<UploadedImage[]>([]);
  const [isSampleImage, setIsSampleImage] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState('');
  const [apiError, setApiError] = useState('');
  const [result, setResult] = useState<SkinAnalysisResult>(SAMPLE_RESULT);
  const [isSampleResult, setIsSampleResult] = useState(true);

  const [duration, setDuration] = useState('4 days');
  const [itching, setItching] = useState('Mild');
  const [redness, setRedness] = useState('Moderate');
  const [pain, setPain] = useState('None');
  const [notes, setNotes] = useState('Appeared after gardening outdoors; no fever.');

  const handleAddFiles = async (fileList: FileList | null | undefined) => {
    if (!fileList || fileList.length === 0) return;
    setFileError('');
    setApiError('');

    const availableSlots = Math.max(0, 6 - photos.length);
    if (availableSlots === 0) {
      setFileError('You can attach up to 6 skin photos per analysis.');
      setViewState('invalid');
      return;
    }

    const incoming = Array.from(fileList).slice(0, availableSlots);
    const loaded: UploadedImage[] = [];
    for (const file of incoming) {
      try {
        loaded.push(await readImageFile(file));
      } catch (err) {
        setFileError(err instanceof Error ? err.message : 'Invalid file selected.');
        setViewState('invalid');
        return;
      }
    }

    setPhotos((prev) => [...prev, ...loaded]);
    setIsSampleImage(false);
    if (viewState === 'empty' || viewState === 'invalid' || viewState === 'dragover') {
      setViewState('empty');
    }
  };

  const handleReplaceFile = async (file: File | undefined) => {
    const idx = replaceIndexRef.current;
    replaceIndexRef.current = null;
    if (!file || idx === null) return;
    setFileError('');
    try {
      const img = await readImageFile(file);
      setPhotos((prev) => prev.map((p, i) => (i === idx ? img : p)));
      setIsSampleImage(false);
    } catch (err) {
      setFileError(err instanceof Error ? err.message : 'Invalid file selected.');
      setViewState('invalid');
    }
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos((prev) => {
      const next = prev.filter((_, i) => i !== index);
      if (next.length === 0) {
        setIsSampleImage(false);
        setViewState('empty');
      }
      return next;
    });
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    void handleAddFiles(e.dataTransfer.files);
  };

  const handlePreviewSelect = (state: SkinState) => {
    setViewState(state);
    setApiError('');
    setFileError('');
    if (state === 'invalid') {
      setFileError(
        'Please upload JPG, PNG, or WEBP photos under 8 MB (up to 6 photos) and fill in the duration field.'
      );
    }
    if (state === 'error') {
      setApiError(
        'Could not reach the analysis service (check internet connection or AI API key configuration). No data was lost.'
      );
    }
    if (state === 'success') {
      if (photos.length === 0) setIsSampleImage(true);
      setResult(SAMPLE_RESULT);
      setIsSampleResult(true);
    }
  };

  const handleAnalyse = async () => {
    if (!duration.trim()) {
      setFileError('Please fill in the duration field before analysing.');
      setViewState('invalid');
      return;
    }
    if (photos.length === 0 && !isSampleImage) {
      setFileError('Please upload at least one clear skin photo first.');
      setViewState('invalid');
      return;
    }

    setFileError('');
    setApiError('');
    setViewState('loading');

    if (photos.length === 0) {
      setTimeout(() => {
        setResult(SAMPLE_RESULT);
        setIsSampleResult(true);
        setViewState('success');
      }, 850);
      return;
    }

    try {
      const response = await fetch('/api/analyze-skin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          images: photos.map((p) => ({ data: p.base64, mimeType: p.mimeType })),
          duration,
          itching,
          redness,
          pain,
          notes,
          profile,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not reach the AI analysis service.');
      }
      const parsed = data as SkinAnalysisResult;
      setResult(parsed);
      setIsSampleResult(false);
      setViewState(parsed.status === 'uncertain' ? 'uncertain' : 'success');
    } catch (err) {
      setApiError(
        err instanceof Error
          ? err.message
          : 'Could not reach the analysis service. Please try again.'
      );
      setViewState('error');
    }
  };

  const hasPhotos =
    photos.length > 0 ||
    (isSampleImage && viewState !== 'empty' && viewState !== 'invalid' && viewState !== 'dragover');
  const showDragzone = viewState === 'dragover' || isDragging;

  return (
    <PageShell>
      <div className="py-gutter-lg md:py-gutter-xl">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-gutter-lg">
          <ModuleBanner
            title="AI Skin Disease Analysis"
            description="Upload one or more clear skin photos and symptom notes so JANE 21 can combine observations across angles and share possible explanations, care, and warning signs."
            image={ASSETS.skinScan}
            imageAlt="Phone camera scanning a healthy forearm"
            breadcrumbLabel="AI Skin Disease Analysis"
          />

          <ProfileContextNote profileName={profile.name} allergies={profile.allergies} />

          <PreviewStateBar<SkinState>
            active={viewState}
            onSelect={handlePreviewSelect}
            options={[
              { id: 'success', label: 'Success (Sample)' },
              { id: 'empty', label: 'Empty' },
              { id: 'dragover', label: 'Drag-over' },
              { id: 'loading', label: 'Loading' },
              { id: 'uncertain', label: 'Uncertain / Blurry' },
              { id: 'invalid', label: 'File >8MB / Invalid' },
              { id: 'error', label: 'Service Error' },
            ]}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            {/* Left Column: Multi-Photo Upload & Symptoms */}
            <section className="lg:col-span-5 bg-surface border border-border rounded-card p-gutter-md md:p-gutter-lg jane-shadow flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-gutter-sm">
                <h2 className="font-headline text-headline-md text-navy">1. Photos &amp; symptoms</h2>
                <span className="px-gutter-sm py-gutter-xs rounded-full bg-primary-soft text-primary text-label-sm">
                  {photos.length > 0 ? `${photos.length} uploaded` : 'Sample'}
                </span>
              </div>

              <div className="bg-surface-subtle rounded-control p-gutter-md flex flex-wrap gap-gutter-md text-body-sm text-secondary-text">
                <span className="inline-flex items-center gap-gutter-xs">
                  <MaterialIcon name="wb_sunny" className="text-primary text-body-md" />
                  Good light
                </span>
                <span className="inline-flex items-center gap-gutter-xs">
                  <MaterialIcon name="center_focus_strong" className="text-primary text-body-md" />
                  In focus
                </span>
                <span className="inline-flex items-center gap-gutter-xs">
                  <MaterialIcon name="collections" className="text-primary text-body-md" />
                  Up to 6 photos
                </span>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) => {
                  void handleAddFiles(e.target.files);
                  e.target.value = '';
                }}
              />
              <input
                ref={replaceInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) => {
                  void handleReplaceFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className="flex flex-col gap-gutter-sm"
              >
                {showDragzone && (
                  <div className="border-2 border-dashed rounded-control p-gutter-xl text-center flex flex-col items-center gap-gutter-sm anim-drag-pulse">
                    <MaterialIcon name="cloud_upload" className="text-accent text-headline-xl" />
                    <p className="text-label-md text-navy">Drop skin photo(s) to attach</p>
                    <p className="text-body-sm text-secondary-text">Release to preview</p>
                  </div>
                )}

                {!hasPhotos && !showDragzone && (
                  <div className="border-2 border-dashed border-border rounded-control p-gutter-xl text-center flex flex-col items-center gap-gutter-sm bg-background">
                    <MaterialIcon name="add_a_photo" className="text-primary text-headline-xl" />
                    <p className="text-label-md text-navy">Drag and drop one or more skin photos</p>
                    <p className="text-body-sm text-secondary-text">JPG, PNG or WEBP up to 8 MB each</p>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="min-h-[44px] px-gutter-md bg-surface border border-border rounded-control text-label-md text-primary hover:bg-primary-soft transition-colors"
                    >
                      Choose photo(s)
                    </button>
                  </div>
                )}

                {photos.length > 0 && !showDragzone && (
                  <div className="flex flex-col gap-gutter-sm">
                    <div className="grid grid-cols-2 gap-gutter-sm">
                      {photos.map((photo, idx) => (
                        <div
                          key={photo.id}
                          className="border border-border rounded-control p-gutter-xs bg-background flex flex-col gap-gutter-xs"
                        >
                          <div className="relative rounded-sm overflow-hidden bg-surface-subtle h-28">
                            <SafeImage
                              src={photo.dataUrl}
                              alt={`Skin photo ${idx + 1}: ${photo.name}`}
                              className="w-full h-full object-cover"
                            />
                            {viewState === 'loading' && (
                              <div className="absolute left-0 right-0 h-1 bg-accent anim-scan-beam" />
                            )}
                          </div>
                          <span className="text-label-sm text-secondary-text truncate px-1">
                            #{idx + 1} · {formatBytes(photo.sizeBytes)}
                          </span>
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                replaceIndexRef.current = idx;
                                replaceInputRef.current?.click();
                              }}
                              className="flex-1 min-h-[36px] rounded-sm border border-border bg-surface text-label-sm text-primary hover:bg-primary-soft"
                            >
                              Replace
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemovePhoto(idx)}
                              className="flex-1 min-h-[36px] rounded-sm border border-border bg-surface text-label-sm text-error hover:bg-error-bg"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                    {photos.length < 6 && (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full min-h-[40px] px-gutter-md rounded-control border border-dashed border-primary/50 text-label-sm text-primary hover:bg-primary-soft inline-flex items-center justify-center gap-gutter-xs"
                      >
                        <MaterialIcon name="add_photo_alternate" className="text-body-md" />
                        <span>Add another photo ({photos.length}/6)</span>
                      </button>
                    )}
                  </div>
                )}

                {photos.length === 0 && isSampleImage && hasPhotos && !showDragzone && (
                  <div className="flex flex-col gap-gutter-sm">
                    <div className="relative rounded-control overflow-hidden border border-border bg-surface-subtle">
                      <SafeImage
                        src={ASSETS.skinScan}
                        alt="Sample skin area preview on forearm"
                        className="w-full h-48 object-cover"
                      />
                      {viewState === 'loading' && (
                        <div className="absolute left-0 right-0 h-1 bg-accent shadow-md anim-scan-beam" />
                      )}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                      <span className="text-body-sm text-secondary-text">
                        sample_forearm_area.jpg (1.4 MB)
                      </span>
                      <div className="flex items-center gap-gutter-xs">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="min-h-[44px] px-gutter-md rounded-control border border-border text-label-sm text-primary hover:bg-primary-soft"
                        >
                          Upload photo(s)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsSampleImage(false);
                            setViewState('empty');
                          }}
                          className="min-h-[44px] px-gutter-md rounded-control border border-border text-label-sm text-error hover:bg-error-bg"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {(viewState === 'invalid' || fileError) && (
                <div
                  role="alert"
                  className="p-gutter-md rounded-control bg-error-bg border border-error/25 text-error flex items-start gap-gutter-sm"
                >
                  <MaterialIcon name="error" className="shrink-0" />
                  <div className="text-body-sm">
                    <p className="font-bold">File exceeds 8 MB or unsupported format</p>
                    <p>
                      {fileError ||
                        'Please upload JPG, PNG, or WEBP photos under 8 MB and fill in the duration field.'}
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-md text-navy">Duration</span>
                  <input
                    type="text"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="min-h-[44px] px-gutter-md bg-surface border border-border rounded-control text-body-md focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-md text-navy">Itching</span>
                  <select
                    value={itching}
                    onChange={(e) => setItching(e.target.value)}
                    className="min-h-[44px] px-gutter-md bg-surface border border-border rounded-control text-body-md focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none"
                  >
                    <option>Mild</option>
                    <option>None</option>
                    <option>Moderate</option>
                    <option>Severe</option>
                  </select>
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-md text-navy">Redness</span>
                  <select
                    value={redness}
                    onChange={(e) => setRedness(e.target.value)}
                    className="min-h-[44px] px-gutter-md bg-surface border border-border rounded-control text-body-md focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none"
                  >
                    <option>Moderate</option>
                    <option>None</option>
                    <option>Mild</option>
                    <option>Marked</option>
                  </select>
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-md text-navy">Pain or warmth</span>
                  <select
                    value={pain}
                    onChange={(e) => setPain(e.target.value)}
                    className="min-h-[44px] px-gutter-md bg-surface border border-border rounded-control text-body-md focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none"
                  >
                    <option>None</option>
                    <option>Mild tenderness</option>
                    <option>Painful</option>
                  </select>
                </label>
              </div>

              <label className="flex flex-col gap-gutter-xs">
                <span className="text-label-md text-navy">Other observations</span>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="p-gutter-md bg-surface border border-border rounded-control text-body-md focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none"
                />
              </label>

              <button
                type="button"
                disabled={viewState === 'loading' || (!isSampleImage && photos.length === 0)}
                onClick={() => void handleAnalyse()}
                className={`w-full min-h-[44px] px-gutter-lg bg-primary text-on-primary rounded-control text-label-lg hover:bg-primary-hover inline-flex items-center justify-center gap-gutter-sm transition-colors ${
                  viewState === 'loading'
                    ? 'opacity-75 cursor-wait'
                    : !isSampleImage && photos.length === 0
                    ? 'opacity-50 cursor-not-allowed'
                    : ''
                }`}
              >
                <MaterialIcon name={viewState === 'loading' ? 'hourglass_top' : 'biotech'} />
                <span>
                  {viewState === 'loading'
                    ? `Analysing ${photos.length || 1} photo${photos.length > 1 ? 's' : ''}…`
                    : photos.length > 1
                    ? `Analyse ${photos.length} photos together`
                    : 'Analyse'}
                </span>
              </button>
            </section>

            {/* Right Column: Results */}
            <section className="lg:col-span-7 flex flex-col gap-gutter-md">
              {(viewState === 'empty' || viewState === 'dragover' || viewState === 'invalid') && (
                <div className="bg-surface border border-border rounded-card p-gutter-xl jane-shadow text-center flex flex-col items-center gap-gutter-md">
                  <SafeImage
                    src={photos[0]?.dataUrl || ASSETS.skinScan}
                    alt="Skin scan illustration"
                    className="w-40 h-28 object-cover rounded-control border border-border"
                  />
                  <h2 className="font-headline text-headline-md text-navy">
                    {photos.length > 0
                      ? `${photos.length} photo${photos.length > 1 ? 's' : ''} ready to analyse`
                      : 'Ready to review a skin concern'}
                  </h2>
                  <p className="text-body-md text-secondary-text max-w-md">
                    {photos.length > 0
                      ? 'Confirm your symptom notes on the left and select Analyse to combine observations across all uploaded photos.'
                      : 'Upload one or more clear, well-lit photos and add your symptom details on the left, then select Analyse.'}
                  </p>
                </div>
              )}

              {viewState === 'loading' && (
                <div className="bg-surface border border-border rounded-card p-gutter-lg jane-shadow flex flex-col gap-gutter-md">
                  <div className="flex items-center gap-gutter-sm text-primary">
                    <MaterialIcon name="hourglass_top" />
                    <h2 className="font-headline text-headline-md text-navy">
                      Analysing your skin photo{photos.length > 1 ? 's' : ''}… this can take a moment
                    </h2>
                  </div>
                  <div className="flex flex-col gap-gutter-sm animate-pulse">
                    <div className="h-5 bg-surface-subtle rounded-sm w-1/3" />
                    <div className="h-4 bg-surface-subtle rounded-sm w-full" />
                    <div className="h-4 bg-surface-subtle rounded-sm w-5/6" />
                    <div className="h-24 bg-surface-subtle rounded-control w-full mt-gutter-sm" />
                  </div>
                </div>
              )}

              {viewState === 'uncertain' && (
                <div className="bg-surface border border-border rounded-card p-gutter-lg jane-shadow flex flex-col gap-gutter-md">
                  <div className="p-gutter-md rounded-control bg-warning-bg border border-warning/25 text-warning flex items-start gap-gutter-sm">
                    <MaterialIcon name="warning" className="shrink-0" />
                    <div>
                      <h2 className="font-headline text-headline-md text-warning">
                        Blurry or low-light photo — please take a clearer photo
                      </h2>
                      <p className="text-body-sm text-warning mt-1">
                        {!isSampleResult && result.visible
                          ? result.visible
                          : 'Surface texture and border details are not sharp enough for a reliable visual summary. Retake in bright, even natural light.'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="self-start min-h-[44px] px-gutter-lg bg-primary text-on-primary rounded-control text-label-md hover:bg-primary-hover"
                  >
                    Upload clearer photo(s)
                  </button>
                </div>
              )}

              {viewState === 'error' && (
                <div className="bg-surface border border-border rounded-card p-gutter-lg jane-shadow flex flex-col gap-gutter-md">
                  <div className="p-gutter-md rounded-control bg-error-bg border border-error/25 text-error flex items-start gap-gutter-sm">
                    <MaterialIcon name="cloud_off" className="shrink-0" />
                    <div>
                      <h2 className="font-headline text-headline-md text-error">
                        AI service unavailable
                      </h2>
                      <p className="text-body-sm text-error mt-1">
                        {apiError ||
                          'Could not reach the analysis service (check internet connection or AI API key configuration). No data was lost.'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleAnalyse()}
                    className="self-start min-h-[44px] px-gutter-lg bg-primary text-on-primary rounded-control text-label-md inline-flex items-center gap-gutter-xs hover:bg-primary-hover"
                  >
                    <MaterialIcon name="refresh" className="text-body-md" />
                    <span>Try again</span>
                  </button>
                </div>
              )}

              {viewState === 'success' && (
                <div className="flex flex-col gap-gutter-md anim-fade-up">
                  <div className="bg-surface border border-border rounded-card p-gutter-md md:p-gutter-lg jane-shadow flex flex-col gap-gutter-md">
                    <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                      <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-success-bg text-success text-label-sm anim-badge-pop">
                        <MaterialIcon name="check_circle" className="text-body-sm" />
                        <span>
                          Preliminary summary ready •{' '}
                          {isSampleResult
                            ? 'Sample'
                            : `Combined from ${photos.length} photo${photos.length > 1 ? 's' : ''}`}
                        </span>
                      </span>
                      <span className="text-body-sm text-secondary-text">
                        Educational only — not a diagnosis
                      </span>
                    </div>

                    {result.combinedObservations && (
                      <div className="bg-primary-soft/60 border border-border rounded-control p-gutter-md">
                        <h2 className="font-headline text-headline-md text-navy mb-gutter-xs">
                          Combined photo observations
                        </h2>
                        <p className="text-body-sm text-on-surface">{result.combinedObservations}</p>
                      </div>
                    )}

                    <div>
                      <h2 className="font-headline text-headline-md text-navy mb-gutter-xs">
                        What is visible
                      </h2>
                      <p className="text-body-md text-on-surface">{result.visible}</p>
                    </div>

                    <div className="border-t border-border pt-gutter-md">
                      <h3 className="font-headline text-headline-md text-navy mb-gutter-xs">
                        Possible explanations (not ranked as a diagnosis)
                      </h3>
                      <ul className="list-disc pl-gutter-lg text-body-md text-secondary-text flex flex-col gap-gutter-xs">
                        {result.possibleExplanations.map((item, idx) => (
                          <li key={idx}>
                            <strong>{item.title}</strong> {item.description}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="border-t border-border pt-gutter-md grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                      <div className="bg-surface-subtle rounded-control p-gutter-md">
                        <h3 className="font-headline text-headline-md text-navy mb-gutter-xs">
                          General care
                        </h3>
                        <p className="text-body-sm text-secondary-text">{result.generalCare}</p>
                      </div>
                      <div className="bg-accent-soft/70 border border-accent/20 rounded-control p-gutter-md">
                        <h3 className="font-headline text-headline-md text-navy mb-gutter-xs">
                          Treatment guidance to discuss
                        </h3>
                        <p className="text-body-sm text-secondary-text">{result.treatmentGuidance}</p>
                      </div>
                    </div>

                    <div className="bg-error-bg/60 rounded-control p-gutter-md">
                      <h3 className="font-headline text-headline-md text-error mb-gutter-xs">
                        Warning signs
                      </h3>
                      <p className="text-body-sm text-error">{result.warningSigns}</p>
                    </div>

                    <div className="border-t border-border pt-gutter-md">
                      <h3 className="font-headline text-headline-md text-navy mb-gutter-xs">
                        When to see a dermatologist or doctor
                      </h3>
                      <p className="text-body-sm text-secondary-text">
                        {result.whenToSeeProfessional}
                      </p>
                    </div>

                    <div className="p-gutter-md rounded-control bg-warning-bg border border-warning/25 text-warning flex items-start gap-gutter-sm">
                      <MaterialIcon name="warning" className="shrink-0 mt-0.5" />
                      <p className="text-body-sm">
                        <strong>Uncertainty note:</strong> {result.uncertaintyNote}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <SafetyNotice text="JANE 21 does not provide a medical diagnosis or prescribe treatments. Confirm any skin concern with a qualified dermatologist or doctor." />
            </section>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
