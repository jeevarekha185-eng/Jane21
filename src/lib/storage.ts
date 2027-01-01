import type { LabTrendReading, UploadedImage, UserProfile } from './types';

const PROFILE_KEY = 'jane21_demo_profile_v1';
const TRENDS_KEY = 'jane21_lab_trends_v1';

export const DEFAULT_PROFILE: UserProfile = {
  name: 'Sample Visitor',
  age: '32',
  gender: 'Female',
  phone: '+1 (555) 014-2100',
  bloodGroup: 'O+',
  allergies: 'None reported (Sample)',
  notes: 'Seasonal pollen sensitivity (Sample)',
};

export const SAMPLE_LAB_TRENDS: LabTrendReading[] = [
  { id: 'tsh-1', metric: 'TSH', value: 7.4, unit: 'mIU/L', refMin: 0.4, refMax: 4.2, date: '2026-01-14', source: 'Sample Clinic A', isSample: true },
  { id: 'tsh-2', metric: 'TSH', value: 6.8, unit: 'mIU/L', refMin: 0.4, refMax: 4.2, date: '2026-04-22', source: 'Sample Clinic A', isSample: true },
  { id: 'tsh-3', metric: 'TSH', value: 4.9, unit: 'mIU/L', refMin: 0.4, refMax: 4.2, date: '2026-08-10', source: 'Sample Clinic B', isSample: true },
  { id: 'tsh-4', metric: 'TSH', value: 3.6, unit: 'mIU/L', refMin: 0.4, refMax: 4.2, date: '2026-11-18', source: 'Sample Clinic B', isSample: true },

  { id: 'hba1c-1', metric: 'HbA1c', value: 6.4, unit: '%', refMin: 4.0, refMax: 5.6, date: '2026-01-14', source: 'Sample Clinic A', isSample: true },
  { id: 'hba1c-2', metric: 'HbA1c', value: 6.1, unit: '%', refMin: 4.0, refMax: 5.6, date: '2026-04-22', source: 'Sample Clinic A', isSample: true },
  { id: 'hba1c-3', metric: 'HbA1c', value: 5.9, unit: '%', refMin: 4.0, refMax: 5.6, date: '2026-08-10', source: 'Sample Clinic B', isSample: true },
  { id: 'hba1c-4', metric: 'HbA1c', value: 5.7, unit: '%', refMin: 4.0, refMax: 5.6, date: '2026-11-18', source: 'Sample Clinic B', isSample: true },

  { id: 'cr-1', metric: 'Serum Creatinine', value: 0.85, unit: 'mg/dL', refMin: 0.7, refMax: 1.3, date: '2026-01-14', source: 'Sample Clinic A', isSample: true },
  { id: 'cr-2', metric: 'Serum Creatinine', value: 0.9, unit: 'mg/dL', refMin: 0.7, refMax: 1.3, date: '2026-04-22', source: 'Sample Clinic A', isSample: true },
  { id: 'cr-3', metric: 'Serum Creatinine', value: 0.92, unit: 'mg/dL', refMin: 0.7, refMax: 1.3, date: '2026-08-10', source: 'Sample Clinic B', isSample: true },
  { id: 'cr-4', metric: 'Serum Creatinine', value: 0.88, unit: 'mg/dL', refMin: 0.7, refMax: 1.3, date: '2026-11-18', source: 'Sample Clinic B', isSample: true },
];

export function loadProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    return { ...DEFAULT_PROFILE, ...parsed };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLabTrends(): LabTrendReading[] {
  try {
    const raw = localStorage.getItem(TRENDS_KEY);
    if (!raw) return SAMPLE_LAB_TRENDS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SAMPLE_LAB_TRENDS;
  } catch {
    return SAMPLE_LAB_TRENDS;
  }
}

export function saveLabTrends(readings: LabTrendReading[]): void {
  try {
    localStorage.setItem(TRENDS_KEY, JSON.stringify(readings));
  } catch {
    // Ignore storage quota errors
  }
}

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

export function readImageFile(file: File): Promise<UploadedImage> {
  return new Promise((resolve, reject) => {
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type.toLowerCase())) {
      reject(new Error('Unsupported format. Please upload a JPG, PNG, or WEBP image.'));
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      reject(new Error('File exceeds 8 MB. Please choose a smaller photo under 8 MB.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const commaIdx = dataUrl.indexOf(',');
      const base64 = commaIdx !== -1 ? dataUrl.slice(commaIdx + 1) : '';
      resolve({
        id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        dataUrl,
        base64,
        mimeType: file.type.toLowerCase() === 'image/jpg' ? 'image/jpeg' : file.type.toLowerCase(),
        name: file.name,
        sizeBytes: file.size,
      });
    };
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.readAsDataURL(file);
  });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function getReadingStatus(r: { value: number; refMin: number; refMax: number }): 'Normal' | 'High' | 'Low' {
  if (r.value > r.refMax) return 'High';
  if (r.value < r.refMin) return 'Low';
  return 'Normal';
}

export function summarizeLatestTrends(readings: LabTrendReading[]): string {
  const latestByMetric = new Map<string, LabTrendReading>();
  const sorted = [...readings].sort((a, b) => a.date.localeCompare(b.date));
  for (const r of sorted) {
    latestByMetric.set(r.metric, r);
  }
  return Array.from(latestByMetric.values())
    .map((r) => `${r.metric}: ${r.value} ${r.unit} (${getReadingStatus(r)}, ref ${r.refMin}–${r.refMax})`)
    .join('; ');
}
