import { useRef, useState } from 'react';
import { ASSETS } from '../lib/assets';
import { loadProfile, readImageFile } from '../lib/storage';
import type { MedicineVerificationResult, UploadedImage } from '../lib/types';
import {
  MaterialIcon,
  ModuleBanner,
  PageShell,
  PreviewStateBar,
  ProfileContextNote,
  SafeImage,
  SafetyNotice,
} from '../components/Layout';

type MedState = 'match' | 'mismatch' | 'unable' | 'empty' | 'loading' | 'error';

const SAMPLE_MATCH: MedicineVerificationResult = {
  status: 'match',
  reason:
    'The medicine name, strength (500 mg), and tablet formulation on the sample package match the readable prescription line.',
  rows: [
    { field: 'Name', prescription: 'Metformin', medicinePackage: 'Metformin Hydrochloride' },
    { field: 'Strength', prescription: '500 mg', medicinePackage: '500 mg' },
    { field: 'Formulation', prescription: 'Tablet', medicinePackage: 'Film-coated tablet' },
  ],
  prescriptionReadPrefix: 'Tab Metformin 500 mg — 1 tab ',
  unclearSnippet: 'BD after [unclear]',
  prescriptionReadSuffix: '',
  allergyCheck: 'No allergy conflict noted against your saved profile. Always confirm with your pharmacist.',
};

const SAMPLE_MISMATCH: MedicineVerificationResult = {
  ...SAMPLE_MATCH,
  status: 'mismatch',
  reason:
    'The prescription reads 500 mg, while the package label shows 850 mg. Do not take without pharmacist confirmation.',
  rows: [
    { field: 'Name', prescription: 'Metformin', medicinePackage: 'Metformin Hydrochloride' },
    { field: 'Strength', prescription: '500 mg', medicinePackage: '850 mg' },
    { field: 'Formulation', prescription: 'Tablet', medicinePackage: 'Film-coated tablet' },
  ],
  allergyCheck: 'No allergy conflict noted, but do not take until the strength difference is checked by a pharmacist.',
};

const SAMPLE_UNABLE: MedicineVerificationResult = {
  ...SAMPLE_MATCH,
  status: 'unable',
  reason:
    'Handwriting on the strength line is too faint to read reliably. Please retake in better light or ask a pharmacist.',
  allergyCheck: 'Unable to complete allergy cross-check because the prescription handwriting is unclear.',
};

export function MedicineVerificationPage() {
  const rxInputRef = useRef<HTMLInputElement>(null);
  const pkgInputRef = useRef<HTMLInputElement>(null);

  const [viewState, setViewState] = useState<MedState>('match');
  const [rxImage, setRxImage] = useState<UploadedImage | null>(null);
  const [pkgImage, setPkgImage] = useState<UploadedImage | null>(null);
  const [hasRxSample, setHasRxSample] = useState(true);
  const [hasPkgSample, setHasPkgSample] = useState(true);
  const [result, setResult] = useState<MedicineVerificationResult>(SAMPLE_MATCH);
  const [isSampleResult, setIsSampleResult] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const profile = loadProfile();
  const hasRx = Boolean(rxImage) || hasRxSample;
  const hasPkg = Boolean(pkgImage) || hasPkgSample;
  const bothReady = hasRx && hasPkg;

  const handleFile = async (slot: 'rx' | 'pkg', file: File | undefined) => {
    if (!file) return;
    setErrorMsg('');
    try {
      const img = await readImageFile(file);
      if (slot === 'rx') {
        setRxImage(img);
        setHasRxSample(false);
      } else {
        setPkgImage(img);
        setHasPkgSample(false);
      }
      if (viewState === 'empty') setViewState('match');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Invalid image file.');
    }
  };

  const applyPreview = (s: MedState) => {
    setErrorMsg('');
    setViewState(s);
    if (s === 'empty') {
      setRxImage(null);
      setPkgImage(null);
      setHasRxSample(false);
      setHasPkgSample(false);
    } else {
      if (!rxImage) setHasRxSample(true);
      if (!pkgImage) setHasPkgSample(true);
      setIsSampleResult(true);
      if (s === 'mismatch') setResult(SAMPLE_MISMATCH);
      else if (s === 'unable') setResult(SAMPLE_UNABLE);
      else if (s === 'match') setResult(SAMPLE_MATCH);
    }
  };

  const handleCompare = async () => {
    if (!bothReady) return;
    setErrorMsg('');
    setViewState('loading');

    if (!rxImage || !pkgImage) {
      setTimeout(() => {
        setResult(SAMPLE_MATCH);
        setIsSampleResult(true);
        setViewState('match');
      }, 800);
      return;
    }

    try {
      const res = await fetch('/api/verify-medicine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prescription: { data: rxImage.base64, mimeType: rxImage.mimeType },
          medicinePackage: { data: pkgImage.base64, mimeType: pkgImage.mimeType },
          profile,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Medicine verification service unavailable.');
      const parsed = data as MedicineVerificationResult;
      setResult(parsed);
      setIsSampleResult(false);
      setViewState(parsed.status);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not reach the verification service.');
      setViewState('error');
    }
  };

  const badgeStyles =
    result.status === 'mismatch'
      ? { cls: 'bg-error-bg text-error', icon: 'error', label: 'Possible mismatch' }
      : result.status === 'unable'
      ? { cls: 'bg-warning-bg text-warning', icon: 'warning', label: 'Unable to verify' }
      : { cls: 'bg-success-bg text-success', icon: 'check_circle', label: 'Match' };

  return (
    <PageShell>
      <div className="py-gutter-lg md:py-gutter-xl">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-gutter-lg">
          <ModuleBanner
            title="AI Medicine Verification"
            description="Compare a doctor's handwritten prescription against a medicine strip, box, or label—no manual typing required."
            image={ASSETS.medicineVerify}
            imageAlt="Prescription sheet and medicine strip comparison"
            breadcrumbLabel="AI Medicine Verification"
          />

          <ProfileContextNote profileName={profile.name} allergies={profile.allergies} />

          <PreviewStateBar<MedState>
            active={viewState === 'error' ? 'unable' : viewState}
            onSelect={applyPreview}
            options={[
              { id: 'match', label: 'Match (Sample)' },
              { id: 'mismatch', label: 'Possible mismatch' },
              { id: 'unable', label: 'Unable to verify' },
              { id: 'empty', label: 'Empty (Button disabled)' },
              { id: 'loading', label: 'Loading' },
            ]}
          />

          {errorMsg && (
            <div
              role="alert"
              className="p-gutter-md rounded-control bg-error-bg border border-error/25 text-error flex flex-wrap items-center justify-between gap-gutter-sm text-body-sm"
            >
              <span className="inline-flex items-start gap-gutter-sm">
                <MaterialIcon name="error" className="shrink-0" />
                <span>{errorMsg}</span>
              </span>
              {bothReady && (
                <button
                  type="button"
                  onClick={() => void handleCompare()}
                  className="min-h-[36px] px-gutter-md rounded-control bg-surface border border-error/30 text-error text-label-sm hover:bg-error-bg/50"
                >
                  Try again
                </button>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            {/* Inputs Left */}
            <section className="lg:col-span-5 bg-surface border border-border rounded-card p-gutter-md md:p-gutter-lg jane-shadow flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-gutter-sm">
                <h2 className="font-headline text-headline-md text-navy">Upload two photos</h2>
                <span className="px-gutter-sm py-gutter-xs rounded-full bg-primary-soft text-primary text-label-sm">
                  {rxImage || pkgImage ? 'Uploaded' : 'Sample'}
                </span>
              </div>

              <input
                ref={rxInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) => {
                  void handleFile('rx', e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
              <input
                ref={pkgInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) => {
                  void handleFile('pkg', e.target.files?.[0]);
                  e.target.value = '';
                }}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                {/* Slot 1: Prescription */}
                <div className="border border-border rounded-control p-gutter-md bg-background flex flex-col justify-between gap-gutter-sm">
                  <span className="text-label-md text-navy">1. Doctor&apos;s handwritten prescription</span>
                  {hasRx ? (
                    <div className="flex flex-col gap-gutter-xs">
                      <div className="relative rounded-sm overflow-hidden border border-border bg-surface h-28 flex items-center justify-center">
                        <SafeImage
                          src={rxImage ? rxImage.dataUrl : ASSETS.medicineVerify}
                          alt="Handwritten prescription"
                          className="w-full h-full object-cover"
                        />
                        {viewState === 'loading' && (
                          <div className="absolute left-0 right-0 h-1 bg-accent anim-scan-beam" />
                        )}
                      </div>
                      <div className="flex gap-gutter-xs">
                        <button
                          type="button"
                          onClick={() => rxInputRef.current?.click()}
                          className="flex-1 min-h-[36px] px-gutter-xs border border-border rounded-sm text-label-sm text-primary bg-surface hover:bg-primary-soft"
                        >
                          Replace
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRxImage(null);
                            setHasRxSample(false);
                          }}
                          className="flex-1 min-h-[36px] px-gutter-xs border border-border rounded-sm text-label-sm text-error bg-surface hover:bg-error-bg/40"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => rxInputRef.current?.click()}
                      className="min-h-[120px] border-2 border-dashed border-border rounded-sm p-gutter-md text-center flex flex-col items-center justify-center gap-gutter-xs hover:bg-surface-subtle transition-colors"
                    >
                      <MaterialIcon name="description" className="text-primary" />
                      <span className="text-body-sm text-secondary-text">Upload prescription</span>
                    </button>
                  )}
                </div>

                {/* Slot 2: Medicine Package */}
                <div className="border border-border rounded-control p-gutter-md bg-background flex flex-col justify-between gap-gutter-sm">
                  <span className="text-label-md text-navy">2. Medicine strip, box or label</span>
                  {hasPkg ? (
                    <div className="flex flex-col gap-gutter-xs">
                      <div className="relative rounded-sm overflow-hidden border border-border bg-surface h-28 flex items-center justify-center">
                        <SafeImage
                          src={pkgImage ? pkgImage.dataUrl : ASSETS.medicineVerify}
                          alt="Medicine strip or package"
                          className="w-full h-full object-cover"
                        />
                        {viewState === 'loading' && (
                          <div className="absolute left-0 right-0 h-1 bg-accent anim-scan-beam" />
                        )}
                      </div>
                      <div className="flex gap-gutter-xs">
                        <button
                          type="button"
                          onClick={() => pkgInputRef.current?.click()}
                          className="flex-1 min-h-[36px] px-gutter-xs border border-border rounded-sm text-label-sm text-primary bg-surface hover:bg-primary-soft"
                        >
                          Replace
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPkgImage(null);
                            setHasPkgSample(false);
                          }}
                          className="flex-1 min-h-[36px] px-gutter-xs border border-border rounded-sm text-label-sm text-error bg-surface hover:bg-error-bg/40"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => pkgInputRef.current?.click()}
                      className="min-h-[120px] border-2 border-dashed border-border rounded-sm p-gutter-md text-center flex flex-col items-center justify-center gap-gutter-xs hover:bg-surface-subtle transition-colors"
                    >
                      <MaterialIcon name="medication" className="text-primary" />
                      <span className="text-body-sm text-secondary-text">Upload package</span>
                    </button>
                  )}
                </div>
              </div>

              <button
                type="button"
                disabled={!bothReady || viewState === 'loading'}
                onClick={() => void handleCompare()}
                className={`w-full min-h-[44px] px-gutter-lg bg-primary text-on-primary rounded-control text-label-lg hover:bg-primary-hover inline-flex items-center justify-center gap-gutter-sm transition-colors ${
                  !bothReady || viewState === 'loading' ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                <MaterialIcon name={viewState === 'loading' ? 'hourglass_top' : 'compare'} />
                <span>{viewState === 'loading' ? 'Comparing photos…' : 'Compare prescription & medicine'}</span>
              </button>
              <p className="text-body-sm text-secondary-text">
                Active only when both images are uploaded. Never guesses unreadable handwriting.
              </p>
            </section>

            {/* Results Right */}
            <section className="lg:col-span-7 flex flex-col gap-gutter-md">
              {(!bothReady || viewState === 'empty') && (
                <div className="bg-surface border border-border rounded-card p-gutter-xl jane-shadow text-center flex flex-col items-center gap-gutter-md">
                  <SafeImage
                    src={ASSETS.medicineVerify}
                    alt="Medicine comparison illustration"
                    className="w-40 h-28 object-cover rounded-control border border-border"
                  />
                  <h2 className="font-headline text-headline-md text-navy">
                    Upload both photos to compare
                  </h2>
                  <p className="text-body-md text-secondary-text max-w-md">
                    Add both the handwritten prescription and the medicine strip, box, or label on
                    the left.
                  </p>
                </div>
              )}

              {bothReady && viewState === 'loading' && (
                <div className="bg-surface border border-border rounded-card p-gutter-lg jane-shadow flex flex-col gap-gutter-md">
                  <h2 className="font-headline text-headline-md text-navy">
                    Reading your image… this can take a little while
                  </h2>
                  <div className="animate-pulse flex flex-col gap-gutter-sm">
                    <div className="h-6 bg-surface-subtle rounded-sm w-1/3" />
                    <div className="h-28 bg-surface-subtle rounded-control w-full" />
                  </div>
                </div>
              )}

              {bothReady && viewState === 'error' && (
                <div className="bg-surface border border-error/30 rounded-card p-gutter-xl jane-shadow text-center flex flex-col items-center gap-gutter-md">
                  <MaterialIcon name="error" className="text-4xl text-error" />
                  <h2 className="font-headline text-headline-md text-navy">
                    Verification could not be completed
                  </h2>
                  <p className="text-body-md text-secondary-text max-w-md">
                    {errorMsg || 'Please check your connection and try comparing both photos again.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => void handleCompare()}
                    className="min-h-[44px] px-gutter-lg bg-primary text-on-primary rounded-control text-label-md hover:bg-primary-hover inline-flex items-center gap-gutter-xs"
                  >
                    <MaterialIcon name="refresh" className="text-body-md" />
                    <span>Try again</span>
                  </button>
                </div>
              )}

              {bothReady && viewState !== 'loading' && viewState !== 'empty' && viewState !== 'error' && (
                <div className="bg-surface border border-border rounded-card p-gutter-md md:p-gutter-lg jane-shadow flex flex-col gap-gutter-md anim-fade-up">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <span
                      className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full text-label-lg anim-badge-pop ${badgeStyles.cls}`}
                    >
                      <MaterialIcon name={badgeStyles.icon} />
                      <span>
                        {badgeStyles.label} • {isSampleResult ? 'Sample' : 'AI review'}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => rxInputRef.current?.click()}
                      className="min-h-[44px] px-gutter-md rounded-control border border-border text-label-md text-accent hover:bg-accent-soft inline-flex items-center gap-gutter-xs"
                    >
                      <MaterialIcon name="photo_camera" className="text-body-md" />
                      <span>Retake photo</span>
                    </button>
                  </div>

                  <p className="text-body-md text-on-surface">{result.reason}</p>

                  <div className="overflow-x-auto border border-border rounded-control">
                    <table className="w-full text-left border-collapse min-w-[440px]">
                      <thead className="bg-surface-subtle text-navy text-label-md">
                        <tr>
                          <th className="p-gutter-md border-b border-border">Field</th>
                          <th className="p-gutter-md border-b border-border">
                            Prescription {isSampleResult ? '(Sample)' : ''}
                          </th>
                          <th className="p-gutter-md border-b border-border">
                            Medicine package {isSampleResult ? '(Sample)' : ''}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="text-body-sm text-on-surface divide-y divide-border">
                        {result.rows.map((row) => (
                          <tr key={row.field}>
                            <td className="p-gutter-md font-bold text-navy">{row.field}</td>
                            <td className="p-gutter-md tabular-nums">{row.prescription}</td>
                            <td className="p-gutter-md tabular-nums">{row.medicinePackage}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="bg-surface-subtle rounded-control p-gutter-md flex flex-col gap-gutter-xs">
                    <h3 className="font-headline text-headline-md text-navy">What we read</h3>
                    <p className="text-body-sm text-secondary-text">
                      Prescription line:{' '}
                      <span className="text-on-surface font-medium">
                        &quot;{result.prescriptionReadPrefix}
                        {result.unclearSnippet && (
                          <mark className="bg-warning-bg text-warning px-gutter-xs rounded-sm">
                            {result.unclearSnippet}
                          </mark>
                        )}
                        {result.prescriptionReadSuffix}&quot;
                      </span>{' '}
                      {result.unclearSnippet ? '(unclear word highlighted in amber).' : ''}
                    </p>
                  </div>

                  {result.allergyCheck && (
                    <div className="bg-primary-soft/60 border border-primary/20 rounded-control p-gutter-md flex items-start gap-gutter-sm">
                      <MaterialIcon name="medical_information" className="text-primary shrink-0 mt-0.5" />
                      <div className="flex flex-col gap-0.5">
                        <h3 className="text-label-md text-navy">Allergy &amp; profile check</h3>
                        <p className="text-body-sm text-on-surface">{result.allergyCheck}</p>
                      </div>
                    </div>
                  )}

                  <SafetyNotice
                    icon="local_pharmacy"
                    text="Pharmacist confirmation notice: Always confirm medicine name, strength, and dosing schedule with a licensed pharmacist or doctor before taking any medication."
                  />
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
