import { useMemo, useRef, useState, type FormEvent } from 'react';
import { ASSETS } from '../lib/assets';
import { Link } from '../lib/router';
import {
  getReadingStatus,
  loadLabTrends,
  loadProfile,
  readImageFile,
  SAMPLE_LAB_TRENDS,
  saveLabTrends,
} from '../lib/storage';
import type { LabTrendReading, NutritionResult, UploadedImage } from '../lib/types';
import {
  MaterialIcon,
  ModuleBanner,
  PageShell,
  ProfileContextNote,
  SafetyNotice,
} from '../components/Layout';

function TrendChart({ readings }: { readings: LabTrendReading[] }) {
  const sorted = useMemo(
    () => [...readings].sort((a, b) => a.date.localeCompare(b.date)),
    [readings]
  );

  if (sorted.length === 0) {
    return (
      <div className="p-gutter-xl text-center text-secondary-text text-body-sm">
        No readings recorded for this marker yet.
      </div>
    );
  }

  const W = 640;
  const H = 220;
  const PAD_L = 48;
  const PAD_R = 24;
  const PAD_T = 20;
  const PAD_B = 34;

  const refMin = sorted[0].refMin;
  const refMax = sorted[0].refMax;
  const values = sorted.map((r) => r.value);
  const rawMin = Math.min(...values, refMin);
  const rawMax = Math.max(...values, refMax);
  const spread = Math.max(0.4, rawMax - rawMin);
  const yMin = Math.max(0, rawMin - spread * 0.2);
  const yMax = rawMax + spread * 0.2;

  const xAt = (i: number) =>
    sorted.length === 1
      ? PAD_L + (W - PAD_L - PAD_R) / 2
      : PAD_L + (i / (sorted.length - 1)) * (W - PAD_L - PAD_R);

  const yAt = (val: number) =>
    PAD_T + (1 - (val - yMin) / (yMax - yMin || 1)) * (H - PAD_T - PAD_B);

  const refTop = yAt(refMax);
  const refBottom = yAt(refMin);
  const pathD = sorted
    .map((r, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(r.value).toFixed(1)}`)
    .join(' ');

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full min-w-[420px] h-auto"
        role="img"
        aria-label={`Trend chart for ${sorted[0].metric}`}
      >
        {/* Reference range shaded band */}
        <rect
          x={PAD_L}
          y={refTop}
          width={W - PAD_L - PAD_R}
          height={Math.max(4, refBottom - refTop)}
          fill="#EAF4EE"
          stroke="#D6E5DC"
          strokeDasharray="4 4"
        />
        <text x={W - PAD_R - 4} y={refTop + 12} textAnchor="end" fontSize="10" fill="#1D6B4A">
          Ref range ({refMin}–{refMax} {sorted[0].unit})
        </text>

        {/* Horizontal gridlines */}
        {[yMin, (yMin + yMax) / 2, yMax].map((tick, idx) => (
          <g key={idx}>
            <line
              x1={PAD_L}
              y1={yAt(tick)}
              x2={W - PAD_R}
              y2={yAt(tick)}
              stroke="#E3ECE6"
              strokeWidth="1"
            />
            <text
              x={PAD_L - 8}
              y={yAt(tick) + 4}
              textAnchor="end"
              fontSize="11"
              fill="#4D665B"
              className="tabular-nums"
            >
              {tick.toFixed(1)}
            </text>
          </g>
        ))}

        {/* Trend line */}
        {sorted.length > 1 && (
          <path
            d={pathD}
            fill="none"
            stroke="#1D6B4A"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="anim-chart-draw"
          />
        )}

        {/* Data points */}
        {sorted.map((r, i) => {
          const outOfRange = r.value > r.refMax || r.value < r.refMin;
          const cx = xAt(i);
          const cy = yAt(r.value);
          return (
            <g key={r.id}>
              <circle
                cx={cx}
                cy={cy}
                r="5.5"
                fill={outOfRange ? '#FFF4DB' : '#E8F5EE'}
                stroke={outOfRange ? '#8A5A00' : '#1E7A4C'}
                strokeWidth="2.2"
              />
              <text
                x={cx}
                y={cy - 10}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill={outOfRange ? '#8A5A00' : '#0E3D2A'}
              >
                {r.value}
              </text>
              <text x={cx} y={H - 10} textAnchor="middle" fontSize="11" fill="#4D665B">
                {r.date.slice(0, 7)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function HealthMonitoringPage() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [readings, setReadings] = useState<LabTrendReading[]>(() => loadLabTrends());

  const metrics = useMemo(() => {
    const names = Array.from(new Set(readings.map((r) => r.metric)));
    return names.length > 0 ? names : ['TSH'];
  }, [readings]);

  const [selectedMetric, setSelectedMetric] = useState<string>('TSH');
  const activeMetric = metrics.includes(selectedMetric) ? selectedMetric : metrics[0];
  const metricReadings = useMemo(
    () =>
      readings
        .filter((r) => r.metric === activeMetric)
        .sort((a, b) => a.date.localeCompare(b.date)),
    [readings, activeMetric]
  );

  // Manual entry form
  const [formMetric, setFormMetric] = useState('TSH');
  const [formValue, setFormValue] = useState('');
  const [formDate, setFormDate] = useState('2026-12-15');
  const [formSource, setFormSource] = useState('Lab Checkup');
  const [formError, setFormError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  // Optional report upload extraction
  const profile = loadProfile();
  const [reportImg, setReportImg] = useState<UploadedImage | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [extractedNotes, setExtractedNotes] = useState('');
  const [extractedNutrition, setExtractedNutrition] = useState<NutritionResult | null>(null);

  const persist = (next: LabTrendReading[]) => {
    setReadings(next);
    saveLabTrends(next);
  };

  const handleAddReading = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setStatusMsg('');
    const num = Number(formValue);
    if (!Number.isFinite(num) || num <= 0) {
      setFormError('Please enter a valid positive number.');
      return;
    }
    const existing = readings.find((r) => r.metric === formMetric);
    const defaults: Record<string, { unit: string; refMin: number; refMax: number }> = {
      TSH: { unit: 'mIU/L', refMin: 0.4, refMax: 4.2 },
      HbA1c: { unit: '%', refMin: 4.0, refMax: 5.6 },
      'Serum Creatinine': { unit: 'mg/dL', refMin: 0.7, refMax: 1.3 },
      'Total Cholesterol': { unit: 'mg/dL', refMin: 125, refMax: 200 },
      'LDL Cholesterol': { unit: 'mg/dL', refMin: 0, refMax: 100 },
      'HDL Cholesterol': { unit: 'mg/dL', refMin: 40, refMax: 90 },
      Triglycerides: { unit: 'mg/dL', refMin: 0, refMax: 150 },
      'Fasting Glucose': { unit: 'mg/dL', refMin: 70, refMax: 99 },
    };
    const meta = existing
      ? { unit: existing.unit, refMin: existing.refMin, refMax: existing.refMax }
      : defaults[formMetric] || { unit: 'units', refMin: 0, refMax: 100 };

    const entry: LabTrendReading = {
      id: `manual-${Date.now()}`,
      metric: formMetric,
      value: num,
      unit: meta.unit,
      refMin: meta.refMin,
      refMax: meta.refMax,
      date: formDate || new Date().toISOString().slice(0, 10),
      source: formSource.trim() || 'Manual entry',
      status: getReadingStatus({ value: num, refMin: meta.refMin, refMax: meta.refMax }),
      isSample: false,
    };
    persist([...readings, entry]);
    setSelectedMetric(formMetric);
    setFormValue('');
    setStatusMsg(`Added ${formMetric} reading (${num} ${meta.unit}).`);
  };

  const handleExtractReport = async (file: File | undefined) => {
    if (!file) return;
    setFormError('');
    setStatusMsg('');
    try {
      const img = await readImageFile(file);
      setReportImg(img);
      setExtracting(true);
      const res = await fetch('/api/extract-lab-trends', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportImage: { data: img.base64, mimeType: img.mimeType },
          reportDate: formDate,
          sourceLabel: formSource || file.name,
          profile,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not extract values from report.');
      const extracted = Array.isArray(data.readings) ? data.readings : [];
      if (data.notes) setExtractedNotes(String(data.notes));
      if (data.nutrition && Array.isArray(data.nutrition.suitableFoods)) {
        setExtractedNutrition(data.nutrition as NutritionResult);
      }
      if (extracted.length === 0) {
        setFormError('No clear numeric lab readings could be extracted from that image.');
        return;
      }
      const newItems: LabTrendReading[] = extracted.map(
        (
          r: {
            metric: string;
            value: number;
            unit: string;
            refMin: number;
            refMax: number;
            status?: 'Normal' | 'High' | 'Low';
          },
          idx: number
        ) => {
          const val = Number(r.value);
          const min = Number(r.refMin);
          const max = Number(r.refMax);
          return {
            id: `ai-${Date.now()}-${idx}`,
            metric: r.metric,
            value: val,
            unit: r.unit,
            refMin: min,
            refMax: max,
            date: formDate || new Date().toISOString().slice(0, 10),
            source: formSource.trim() || file.name,
            status: r.status || getReadingStatus({ value: val, refMin: min, refMax: max }),
            isSample: false,
          };
        }
      );
      persist([...readings, ...newItems]);
      setSelectedMetric(newItems[0].metric);
      setStatusMsg(
        `Extracted ${newItems.length} reading(s) and updated your chart${
          data.nutrition ? ' with personalized Foods to Eat & Avoid below.' : '.'
        }`
      );
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to extract report values.');
    } finally {
      setExtracting(false);
    }
  };

  const latest = metricReadings[metricReadings.length - 1];
  const prev = metricReadings.length > 1 ? metricReadings[metricReadings.length - 2] : null;
  const delta = latest && prev ? latest.value - prev.value : null;

  return (
    <PageShell>
      <div className="py-gutter-lg md:py-gutter-xl">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-gutter-lg">
          <ModuleBanner
            title="AI Health Monitoring"
            description="Track thyroid, kidney, diabetes, and lipid test values over time with clean comparison charts and personalized food guidance."
            image={ASSETS.healthMonitoring}
            imageAlt="Rising and falling chart lines with calendar markers"
            breadcrumbLabel="AI Health Monitoring"
          />

          <ProfileContextNote profileName={profile.name} allergies={profile.allergies} />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            {/* Left: Add Reading / Upload Report */}
            <section className="lg:col-span-4 bg-surface border border-border rounded-card p-gutter-md md:p-gutter-lg jane-shadow flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-gutter-sm">
                <h2 className="font-headline text-headline-md text-navy">Add periodic report</h2>
                <button
                  type="button"
                  onClick={() => {
                    persist(SAMPLE_LAB_TRENDS);
                    setReportImg(null);
                    setStatusMsg('Restored sample lab history.');
                  }}
                  className="text-label-sm text-accent hover:underline"
                >
                  Reset sample
                </button>
              </div>

              <form onSubmit={handleAddReading} className="flex flex-col gap-gutter-sm">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-md text-navy">Marker</span>
                  <select
                    value={formMetric}
                    onChange={(e) => setFormMetric(e.target.value)}
                    className="min-h-[44px] px-gutter-md bg-surface border border-border rounded-control text-body-md focus:border-accent focus:outline-none"
                  >
                    <option value="TSH">TSH (Thyroid)</option>
                    <option value="HbA1c">HbA1c (Diabetes)</option>
                    <option value="Serum Creatinine">Serum Creatinine (Kidney)</option>
                    <option value="Total Cholesterol">Total Cholesterol (Lipid)</option>
                    <option value="LDL Cholesterol">LDL Cholesterol (Lipid)</option>
                    <option value="HDL Cholesterol">HDL Cholesterol (Lipid)</option>
                    <option value="Triglycerides">Triglycerides (Lipid)</option>
                    <option value="Fasting Glucose">Fasting Glucose</option>
                  </select>
                </label>

                <div className="grid grid-cols-2 gap-gutter-sm">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="text-label-md text-navy">Value</span>
                    <input
                      type="number"
                      step="any"
                      value={formValue}
                      onChange={(e) => setFormValue(e.target.value)}
                      placeholder="e.g. 3.4"
                      className="min-h-[44px] px-gutter-md bg-surface border border-border rounded-control text-body-md tabular-nums focus:border-accent focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="text-label-md text-navy">Report date</span>
                    <input
                      type="date"
                      value={formDate}
                      onChange={(e) => setFormDate(e.target.value)}
                      className="min-h-[44px] px-gutter-sm bg-surface border border-border rounded-control text-body-sm tabular-nums focus:border-accent focus:outline-none"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-md text-navy">Source label</span>
                  <input
                    type="text"
                    value={formSource}
                    onChange={(e) => setFormSource(e.target.value)}
                    placeholder="Clinic or lab name"
                    className="min-h-[44px] px-gutter-md bg-surface border border-border rounded-control text-body-md focus:border-accent focus:outline-none"
                  />
                </label>

                <button
                  type="submit"
                  className="w-full min-h-[44px] px-gutter-lg bg-primary text-on-primary rounded-control text-label-md hover:bg-primary-hover inline-flex items-center justify-center gap-gutter-xs transition-colors"
                >
                  <MaterialIcon name="add" className="text-body-md" />
                  <span>Add reading</span>
                </button>
              </form>

              <div className="border-t border-border pt-gutter-md flex flex-col gap-gutter-sm">
                <span className="text-label-md text-navy">Or extract from a lab report photo</span>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={(e) => {
                    void handleExtractReport(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  disabled={extracting}
                  onClick={() => fileRef.current?.click()}
                  className="w-full min-h-[44px] px-gutter-md border-2 border-dashed border-border rounded-control text-label-sm text-primary hover:bg-primary-soft inline-flex items-center justify-center gap-gutter-xs"
                >
                  <MaterialIcon name={extracting ? 'hourglass_top' : 'upload_file'} className="text-body-md" />
                  <span>{extracting ? 'Extracting values…' : reportImg ? `Uploaded: ${reportImg.name}` : 'Upload lab report image'}</span>
                </button>
              </div>

              {formError && (
                <div role="alert" className="p-gutter-sm rounded-control bg-error-bg text-error text-body-sm">
                  {formError}
                </div>
              )}
              {statusMsg && (
                <div role="status" className="p-gutter-sm rounded-control bg-success-bg text-success text-body-sm">
                  {statusMsg}
                </div>
              )}
            </section>

            {/* Right: Charts & Table */}
            <section className="lg:col-span-8 flex flex-col gap-gutter-md">
              <div className="bg-surface border border-border rounded-card p-gutter-md md:p-gutter-lg jane-shadow flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div className="flex flex-wrap items-center gap-gutter-xs">
                    {metrics.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setSelectedMetric(m)}
                        className={`min-h-[36px] px-gutter-md rounded-control text-label-sm transition-colors ${
                          activeMetric === m
                            ? 'bg-primary text-on-primary'
                            : 'bg-surface-subtle text-navy hover:bg-primary-soft'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                  {latest && (
                    <div className="flex items-center gap-gutter-sm text-body-sm">
                      <span className="text-secondary-text">Latest:</span>
                      <span className="font-bold text-navy tabular-nums">
                        {latest.value} {latest.unit}
                      </span>
                      {delta !== null && (
                        <span
                          className={`text-label-sm tabular-nums ${
                            delta < 0 ? 'text-success' : delta > 0 ? 'text-warning' : 'text-secondary-text'
                          }`}
                        >
                          ({delta > 0 ? '+' : ''}
                          {delta.toFixed(2)})
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <TrendChart readings={metricReadings} />

                <div className="overflow-x-auto border border-border rounded-control">
                  <table className="w-full text-left border-collapse min-w-[480px]">
                    <thead className="bg-surface-subtle text-navy text-label-md">
                      <tr>
                        <th className="p-gutter-sm px-gutter-md border-b border-border">Date</th>
                        <th className="p-gutter-sm px-gutter-md border-b border-border">Value</th>
                        <th className="p-gutter-sm px-gutter-md border-b border-border">Ref range</th>
                        <th className="p-gutter-sm px-gutter-md border-b border-border">Source</th>
                        <th className="p-gutter-sm px-gutter-md border-b border-border">Status</th>
                      </tr>
                    </thead>
                    <tbody className="text-body-sm text-on-surface divide-y divide-border">
                      {[...metricReadings].reverse().map((row) => {
                        const statusLabel = row.status || getReadingStatus(row);
                        const isHigh = statusLabel === 'High';
                        const isLow = statusLabel === 'Low';
                        const out = isHigh || isLow;
                        return (
                          <tr key={row.id}>
                            <td className="p-gutter-sm px-gutter-md tabular-nums">{row.date}</td>
                            <td className="p-gutter-sm px-gutter-md font-bold text-navy tabular-nums">
                              {row.value} {row.unit}
                            </td>
                            <td className="p-gutter-sm px-gutter-md tabular-nums text-secondary-text">
                              {row.refMin} – {row.refMax}
                            </td>
                            <td className="p-gutter-sm px-gutter-md text-secondary-text">
                              {row.source}
                            </td>
                            <td className="p-gutter-sm px-gutter-md">
                              <span
                                className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-0.5 rounded-full text-label-sm ${
                                  out ? 'bg-warning-bg text-warning' : 'bg-success-bg text-success'
                                }`}
                              >
                                <MaterialIcon
                                  name={isHigh ? 'arrow_upward' : isLow ? 'arrow_downward' : 'check_circle'}
                                  className="text-body-sm"
                                />
                                {statusLabel}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {extractedNotes && (
                  <p className="text-body-sm text-secondary-text bg-surface-subtle rounded-control p-gutter-sm px-gutter-md">
                    <strong className="text-navy">Report extraction note:</strong> {extractedNotes}
                  </p>
                )}
              </div>

              {extractedNutrition && (
                <div className="bg-surface border border-border rounded-card p-gutter-md md:p-gutter-lg jane-shadow flex flex-col gap-gutter-md anim-fade-up">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <h2 className="font-headline text-headline-md text-navy flex items-center gap-gutter-xs">
                      <MaterialIcon name="restaurant" className="text-primary" />
                      <span>Personalized Food Guidance</span>
                    </h2>
                    <Link to="/nutrition-advisor" className="text-label-sm text-accent hover:underline">
                      Open full Nutrition Advisor
                    </Link>
                  </div>
                  <p className="text-body-sm text-on-surface">{extractedNutrition.overview}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                    <div className="bg-success-bg/50 border border-success/20 rounded-control p-gutter-md flex flex-col gap-gutter-xs">
                      <h3 className="font-headline text-headline-md text-success flex items-center gap-gutter-xs">
                        <MaterialIcon name="check_circle" className="text-body-md" />
                        <span>Foods to Eat</span>
                      </h3>
                      <ul className="flex flex-col gap-1.5 text-body-sm text-on-surface">
                        {extractedNutrition.suitableFoods.map((f, i) => (
                          <li key={i}>
                            <strong className="text-navy">{f.name}:</strong> {f.reason}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="bg-warning-bg/55 border border-warning/20 rounded-control p-gutter-md flex flex-col gap-gutter-xs">
                      <h3 className="font-headline text-headline-md text-warning flex items-center gap-gutter-xs">
                        <MaterialIcon name="remove_circle_outline" className="text-body-md" />
                        <span>Foods to Avoid</span>
                      </h3>
                      <ul className="flex flex-col gap-1.5 text-body-sm text-on-surface">
                        {extractedNutrition.foodsToLimit.map((f, i) => (
                          <li key={i}>
                            <strong className="text-navy">{f.name}:</strong> {f.reason}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  {extractedNutrition.safetyNote && (
                    <p className="text-body-sm text-secondary-text">{extractedNutrition.safetyNote}</p>
                  )}
                </div>
              )}

              <SafetyNotice text="All lab readings entered here stay in your browser's local storage for this demo. Always interpret trends alongside your prescribing doctor." />
            </section>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
