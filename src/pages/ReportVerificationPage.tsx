import { useRef, useState } from 'react';
import { ASSETS } from '../lib/assets';
import { loadProfile, readImageFile } from '../lib/storage';
import type { ReportVerificationResult, UploadedImage } from '../lib/types';
import {
  MaterialIcon,
  ModuleBanner,
  PageShell,
  ProfileContextNote,
  SafeImage,
  SafetyNotice,
} from '../components/Layout';

const SAMPLE_REPORT_RESULT: ReportVerificationResult = {
  diseaseSeveritySummary:
    'Mildly elevated TSH (6.8 mIU/L) and borderline-elevated HbA1c (6.1%) compared with the printed reference ranges; Serum Creatinine (0.9 mg/dL) is within range. Confirm clinical severity with your doctor.',
  alignmentStatus: 'Needs Review',
  alignmentSummary:
    'Levothyroxine aligns with the elevated TSH finding, though the borderline HbA1c result does not have a clearly visible follow-up note on this prescription.',
  labValues: [
    { test: 'TSH', value: '6.8', unit: 'mIU/L', referenceRange: '0.4 – 4.2', flag: 'Above range' },
    { test: 'HbA1c', value: '6.1', unit: '%', referenceRange: '4.0 – 5.6', flag: 'Above range' },
    {
      test: 'Serum Creatinine',
      value: '0.9',
      unit: 'mg/dL',
      referenceRange: '0.7 – 1.3',
      flag: 'Within range',
    },
  ],
  medicinesRead: ['Levothyroxine 25 mcg (once daily)', 'Vitamin D3 1000 IU'],
  possibleRelationships:
    'Levothyroxine is commonly prescribed when TSH is above the printed reference range.',
  possibleInconsistencies:
    'HbA1c (6.1%) is noted on the lab sheet, but no glucose-related note or follow-up instruction is clearly visible on the prescription.',
  unreadableItems:
    'Line 3 on the prescription ("... 500 ... [smudged]") could not be read reliably.',
};

export function ReportVerificationPage() {
  const labInputRef = useRef<HTMLInputElement>(null);
  const rxInputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLElement>(null);

  const [labImage, setLabImage] = useState<UploadedImage | null>(null);
  const [rxImage, setRxImage] = useState<UploadedImage | null>(null);
  const [hasLabSample, setHasLabSample] = useState(true);
  const [hasRxSample, setHasRxSample] = useState(true);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ReportVerificationResult>(SAMPLE_REPORT_RESULT);
  const [isCustom, setIsCustom] = useState(false);
  const [mobileResultsOpen, setMobileResultsOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const profile = loadProfile();
  const hasLab = Boolean(labImage) || hasLabSample;
  const hasRx = Boolean(rxImage) || hasRxSample;
  const bothReady = hasLab && hasRx;

  const handleFile = async (slot: 'lab' | 'rx', file: File | undefined) => {
    if (!file) return;
    setErrorMsg('');
    try {
      const img = await readImageFile(file);
      if (slot === 'lab') {
        setLabImage(img);
        setHasLabSample(false);
      } else {
        setRxImage(img);
        setHasRxSample(false);
      }
      setIsCustom(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Invalid file.');
    }
  };

  const handleCompare = async () => {
    if (!bothReady) return;
    setErrorMsg('');
    setLoading(true);
    setMobileResultsOpen(true);

    requestAnimationFrame(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    if (!labImage || !rxImage) {
      setTimeout(() => {
        setResult(SAMPLE_REPORT_RESULT);
        setLoading(false);
      }, 750);
      return;
    }

    try {
      const res = await fetch('/api/verify-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          labReport: { data: labImage.base64, mimeType: labImage.mimeType },
          prescription: { data: rxImage.base64, mimeType: rxImage.mimeType },
          profile,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not reach the report review service.');
      setResult(data as ReportVerificationResult);
      setIsCustom(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not reach the report review service.');
    } finally {
      setLoading(false);
    }
  };

  const flaggedCount = result.labValues.filter((r) => r.flag === 'Unclear').length;

  return (
    <PageShell>
      <div className="py-gutter-md md:py-gutter-xl">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-gutter-md md:gap-gutter-lg">
          <ModuleBanner
            title="AI Medical Report Verification"
            description="Review extracted lab report values alongside a follow-up prescription to spot relationships and unreadable items."
            mobileDescription="Review lab values alongside a follow-up prescription."
            image={ASSETS.reportVerify}
            imageAlt="Laboratory report under a magnifying glass beside a prescription"
            breadcrumbLabel="AI Medical Report Verification"
            hideImageOnMobile
            hideBreadcrumbOnMobile
          />

          <div className="hidden lg:block">
            <ProfileContextNote profileName={profile.name} allergies={profile.allergies} />
          </div>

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
            {/* Left: Two Upload Boxes */}
            <section className="lg:col-span-4 bg-surface border border-border rounded-card p-gutter-md md:p-gutter-lg jane-shadow flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-headline-md text-navy">Upload two photos</h2>
                <span className="px-gutter-sm py-gutter-xs rounded-full bg-primary-soft text-primary text-label-sm">
                  {labImage || rxImage ? 'Uploaded' : 'Sample'}
                </span>
              </div>

              <input
                ref={labInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) => {
                  void handleFile('lab', e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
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

              {/* Lab Report Slot */}
              <div className="border border-border rounded-control p-gutter-md bg-background flex flex-col gap-gutter-sm">
                <span className="text-label-md text-navy">1. Laboratory report</span>
                {hasLab ? (
                  <div className="flex flex-col gap-gutter-xs">
                    <div className="relative rounded-sm overflow-hidden border border-border bg-surface h-36 lg:h-28 flex items-center justify-center">
                      <SafeImage
                        src={labImage ? labImage.dataUrl : ASSETS.reportVerify}
                        alt="Laboratory report preview"
                        className="w-full h-full object-cover"
                      />
                      {loading && <div className="absolute left-0 right-0 h-1 bg-accent anim-scan-beam" />}
                    </div>
                    <div className="flex gap-gutter-xs">
                      <button
                        type="button"
                        onClick={() => labInputRef.current?.click()}
                        className="flex-1 min-h-[44px] lg:min-h-[36px] border border-border rounded-sm text-label-sm text-primary bg-surface hover:bg-surface-subtle transition-colors"
                      >
                        Replace
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLabImage(null);
                          setHasLabSample(false);
                        }}
                        className="flex-1 min-h-[44px] lg:min-h-[36px] border border-border rounded-sm text-label-sm text-error bg-surface hover:bg-error-bg/40 transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => labInputRef.current?.click()}
                    className="min-h-[120px] lg:min-h-[104px] border-2 border-dashed border-border rounded-sm p-gutter-md text-center flex flex-col items-center justify-center gap-gutter-xs hover:bg-surface-subtle transition-colors"
                  >
                    <MaterialIcon name="description" className="text-primary" />
                    <span className="text-label-sm text-navy">Upload laboratory report</span>
                    <span className="text-body-sm text-secondary-text">Click to choose photo</span>
                  </button>
                )}
              </div>

              {/* Follow-up Prescription Slot */}
              <div className="border border-border rounded-control p-gutter-md bg-background flex flex-col gap-gutter-sm">
                <span className="text-label-md text-navy lg:hidden">2. Post-report prescription</span>
                <span className="hidden lg:inline text-label-md text-navy">
                  2. Prescription written after the report
                </span>
                {hasRx ? (
                  <div className="flex flex-col gap-gutter-xs">
                    <div className="relative rounded-sm overflow-hidden border border-border bg-surface h-36 lg:h-28 flex items-center justify-center">
                      <SafeImage
                        src={rxImage ? rxImage.dataUrl : ASSETS.medicineVerify}
                        alt="Follow-up prescription preview"
                        className="w-full h-full object-cover"
                      />
                      {loading && <div className="absolute left-0 right-0 h-1 bg-accent anim-scan-beam" />}
                    </div>
                    <div className="flex gap-gutter-xs">
                      <button
                        type="button"
                        onClick={() => rxInputRef.current?.click()}
                        className="flex-1 min-h-[44px] lg:min-h-[36px] border border-border rounded-sm text-label-sm text-primary bg-surface hover:bg-surface-subtle transition-colors"
                      >
                        Replace
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRxImage(null);
                          setHasRxSample(false);
                        }}
                        className="flex-1 min-h-[44px] lg:min-h-[36px] border border-border rounded-sm text-label-sm text-error bg-surface hover:bg-error-bg/40 transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => rxInputRef.current?.click()}
                    className="min-h-[120px] lg:min-h-[104px] border-2 border-dashed border-border rounded-sm p-gutter-md text-center flex flex-col items-center justify-center gap-gutter-xs hover:bg-surface-subtle transition-colors"
                  >
                    <MaterialIcon name="medication" className="text-primary" />
                    <span className="text-label-sm text-navy">Upload prescription</span>
                    <span className="text-body-sm text-secondary-text">Click to choose photo</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                disabled={!bothReady || loading}
                onClick={() => void handleCompare()}
                className={`w-full min-h-[48px] lg:min-h-[44px] px-gutter-lg bg-primary text-on-primary rounded-control text-label-lg hover:bg-primary-hover inline-flex items-center justify-center gap-gutter-sm transition-colors ${
                  !bothReady || loading ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                <MaterialIcon name="compare" />
                <span>{loading ? 'Reviewing…' : 'Compare & check both photos'}</span>
              </button>
              <p className="text-body-sm text-secondary-text">
                Active only when both photos are uploaded. Unreadable items are flagged clearly.
              </p>
            </section>

            {/* Right: Structured Results (always visible on desktop; revealed when Compare is tapped on mobile) */}
            <section
              ref={resultsRef}
              className={`lg:col-span-8 flex-col gap-gutter-md ${
                mobileResultsOpen || loading ? 'flex' : 'hidden lg:flex'
              }`}
            >
              {!bothReady && (
                <div className="bg-surface border border-border rounded-card p-gutter-xl jane-shadow text-center flex flex-col items-center gap-gutter-md">
                  <SafeImage
                    src={ASSETS.reportVerify}
                    alt="Report and prescription comparison illustration"
                    className="w-40 h-28 object-cover rounded-control border border-border"
                  />
                  <h2 className="font-headline text-headline-md text-navy">
                    Upload both photos to compare &amp; check
                  </h2>
                  <p className="text-body-md text-secondary-text max-w-md">
                    Add both the laboratory report and the post-report prescription on the left.
                  </p>
                </div>
              )}

              {bothReady && loading && (
                <div className="bg-surface border border-border rounded-card p-gutter-lg jane-shadow flex flex-col gap-gutter-md">
                  <h2 className="font-headline text-headline-md text-navy">
                    Reading your report and prescription…
                  </h2>
                  <div className="animate-pulse flex flex-col gap-gutter-sm">
                    <div className="h-6 bg-surface-subtle rounded-sm w-1/3" />
                    <div className="h-28 bg-surface-subtle rounded-control w-full" />
                  </div>
                </div>
              )}

              {bothReady && !loading && (
                <div className="bg-surface border border-border rounded-card p-gutter-md md:p-gutter-lg jane-shadow flex flex-col gap-gutter-md anim-fade-up">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                    <div className="bg-surface-subtle border border-border rounded-control p-gutter-md flex flex-col gap-gutter-xs">
                      <h3 className="font-headline text-headline-md text-navy flex items-center gap-gutter-xs">
                        <MaterialIcon name="monitoring" className="text-primary text-body-md" />
                        <span>Disease level / severity</span>
                      </h3>
                      <p className="text-body-sm text-on-surface">{result.diseaseSeveritySummary}</p>
                    </div>
                    <div
                      className={`border rounded-control p-gutter-md flex flex-col gap-gutter-xs ${
                        result.alignmentStatus === 'Aligned'
                          ? 'bg-success-bg/60 border-success/25'
                          : 'bg-warning-bg/60 border-warning/25'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
                        <h3 className="font-headline text-headline-md text-navy">
                          Prescription alignment
                        </h3>
                        <span
                          className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-0.5 rounded-full text-label-sm ${
                            result.alignmentStatus === 'Aligned'
                              ? 'bg-success-bg text-success'
                              : 'bg-warning-bg text-warning'
                          }`}
                        >
                          <MaterialIcon
                            name={result.alignmentStatus === 'Aligned' ? 'check_circle' : 'warning'}
                            className="text-body-sm"
                          />
                          {result.alignmentStatus}
                        </span>
                      </div>
                      <p className="text-body-sm text-on-surface">{result.alignmentSummary}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <h2 className="font-headline text-headline-md text-navy">
                      Extracted lab values ({isCustom ? 'Uploaded' : 'Sample'})
                    </h2>
                    <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-warning-bg text-warning text-label-sm">
                      <MaterialIcon name="warning" className="text-body-sm" />
                      <span>
                        {result.unreadableItems
                          ? `${Math.max(1, flaggedCount)} unreadable item${flaggedCount > 1 ? 's' : ''}`
                          : 'Check with clinician'}
                      </span>
                    </span>
                  </div>

                  <div className="overflow-x-auto border border-border rounded-control">
                    <table className="w-full text-left border-collapse min-w-[540px]">
                      <thead className="bg-surface-subtle text-navy text-label-md">
                        <tr>
                          <th className="p-gutter-md border-b border-border">Test</th>
                          <th className="p-gutter-md border-b border-border">Value</th>
                          <th className="p-gutter-md border-b border-border">Unit</th>
                          <th className="p-gutter-md border-b border-border">Reference range</th>
                          <th className="p-gutter-md border-b border-border">Flag</th>
                        </tr>
                      </thead>
                      <tbody className="text-body-sm text-on-surface divide-y divide-border">
                        {result.labValues.map((row) => {
                          const isNormal = row.flag === 'Within range';
                          const icon =
                            row.flag === 'Above range'
                              ? 'arrow_upward'
                              : row.flag === 'Below range'
                              ? 'arrow_downward'
                              : row.flag === 'Within range'
                              ? 'check_circle'
                              : 'warning';
                          return (
                            <tr key={`${row.test}-${row.value}`}>
                              <td className="p-gutter-md font-bold text-navy">{row.test}</td>
                              <td className="p-gutter-md tabular-nums">{row.value}</td>
                              <td className="p-gutter-md">{row.unit}</td>
                              <td className="p-gutter-md tabular-nums">{row.referenceRange}</td>
                              <td className="p-gutter-md">
                                <span
                                  className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full text-label-sm whitespace-nowrap ${
                                    isNormal
                                      ? 'bg-success-bg text-success'
                                      : 'bg-warning-bg text-warning'
                                  }`}
                                >
                                  <MaterialIcon name={icon} className="text-body-sm" />
                                  {row.flag}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                    <div className="bg-surface-subtle rounded-control p-gutter-md">
                      <h3 className="font-headline text-headline-md text-navy mb-gutter-xs">
                        Medicines read
                      </h3>
                      <ul className="text-body-sm text-secondary-text list-disc pl-gutter-md flex flex-col gap-1">
                        {result.medicinesRead.map((m, i) => (
                          <li key={i}>{m}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="bg-surface-subtle rounded-control p-gutter-md">
                      <h3 className="font-headline text-headline-md text-navy mb-gutter-xs">
                        Possible relationships
                      </h3>
                      <p className="text-body-sm text-secondary-text">
                        {result.possibleRelationships}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                    <div className="bg-warning-bg/60 rounded-control p-gutter-md text-warning">
                      <h3 className="font-headline text-headline-md text-warning mb-gutter-xs">
                        Possible inconsistencies
                      </h3>
                      <p className="text-body-sm">{result.possibleInconsistencies}</p>
                    </div>
                    <div className="bg-warning-bg/60 rounded-control p-gutter-md text-warning">
                      <h3 className="font-headline text-headline-md text-warning mb-gutter-xs">
                        Unreadable items
                      </h3>
                      <p className="text-body-sm">{result.unreadableItems}</p>
                    </div>
                  </div>
                </div>
              )}

              <SafetyNotice text="Important notice: JANE 21 cannot decide whether a prescription is medically correct. Discuss these findings with your prescribing doctor or pharmacist." />
            </section>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
