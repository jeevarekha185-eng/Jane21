export type AppRoute =
  | '/'
  | '/modules'
  | '/about-safety'
  | '/skin-analysis'
  | '/medicine-verification'
  | '/report-verification'
  | '/health-monitoring'
  | '/nutrition-advisor'
  | '/medical-assistant'
  | '/login'
  | '/user-details';

export interface UserProfile {
  name: string;
  age: string;
  gender: string;
  phone: string;
  bloodGroup: string;
  allergies: string;
  notes: string;
}

export interface UploadedImage {
  id: string;
  dataUrl: string;
  base64: string;
  mimeType: string;
  name: string;
  sizeBytes: number;
}

export interface SkinAnalysisResult {
  status: 'success' | 'uncertain';
  combinedObservations: string;
  visible: string;
  possibleExplanations: { title: string; description: string }[];
  generalCare: string;
  treatmentGuidance: string;
  warningSigns: string;
  whenToSeeProfessional: string;
  uncertaintyNote: string;
}

export interface MedicineVerificationResult {
  status: 'match' | 'mismatch' | 'unable';
  reason: string;
  rows: { field: string; prescription: string; medicinePackage: string }[];
  prescriptionReadPrefix: string;
  unclearSnippet: string;
  prescriptionReadSuffix: string;
  allergyCheck: string;
}

export interface LabValueRow {
  test: string;
  value: string;
  unit: string;
  referenceRange: string;
  flag: 'Above range' | 'Below range' | 'Within range' | 'Unclear';
}

export interface ReportVerificationResult {
  diseaseSeveritySummary: string;
  alignmentStatus: 'Aligned' | 'Needs Review' | 'Unclear';
  alignmentSummary: string;
  labValues: LabValueRow[];
  medicinesRead: string[];
  possibleRelationships: string;
  possibleInconsistencies: string;
  unreadableItems: string;
}

export interface LabTrendReading {
  id: string;
  metric: string;
  value: number;
  unit: string;
  refMin: number;
  refMax: number;
  date: string;
  source: string;
  status?: 'Normal' | 'High' | 'Low';
  isSample?: boolean;
}

export interface NutritionItem {
  name: string;
  reason: string;
}

export interface NutritionResult {
  overview: string;
  suitableFoods: NutritionItem[];
  foodsToLimit: NutritionItem[];
  practicalHabits: string[];
  safetyNote: string;
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isUrgent?: boolean;
  urgentWarningSigns?: string;
  followUpSuggestions?: string[];
  timestamp: string;
}
