export type ClaimStatus =
  | "Draft"
  | "Submitted"
  | "Under Review"
  | "Additional Information Required"
  | "Completed";

export type FieldProvenance =
  | "ai_extracted"
  | "customer_provided"
  | "needs_confirmation"
  | "manual";

export type ConfidenceLevel = "high" | "medium" | "low";

export interface Policy {
  id: string;
  policyNumber: string;
  registrationNumber: string;
  vehicleMake: string;
  vehicleModel: string;
  vehicleYear: number;
  fuelType: string;
  color: string;
  planName: string;
  coverageSummary: string;
  validUntil: string;
  insuredDeclaredValue: string;
  status: "Active" | "Expiring Soon";
  deductible: string;
  addOns: string[];
}

export interface PolicyholderProfile {
  fullName: string;
  firstName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  licenseNumber: string;
  customerSince: string;
}

export interface DocumentUploadItem {
  id: string;
  category:
    | "accident_photos"
    | "driving_licence"
    | "registration_cert"
    | "police_report"
    | "repair_estimate";
  fileName: string;
  fileSize: string;
  uploadedAt: string;
}

export interface ClaimRecord {
  id: string;
  policyNumber: string;
  vehicle: string;
  registrationNumber: string;
  incidentDate: string;
  incidentTime: string;
  location: string;
  claimType: string;
  status: ClaimStatus;
  submittedDate: string | null;
  lastUpdated: string;
  estimatedLoss: string;
  description: string;
  damagedParts: string;
  drivable: "Yes" | "No" | "Unsure";
  thirdPartyInvolved: "Yes" | "No" | "Unsure";
  thirdPartyDetails: string;
  injuries: "Yes" | "No" | "Unsure";
  policeReportFiled: "Yes" | "No" | "Pending";
  firNumber: string;
  documents: DocumentUploadItem[];
  source: "Voice Assisted" | "Standard Form";
  completeness?: number;
}

export interface ExtractedField {
  key:
    | "incidentDate"
    | "incidentTime"
    | "location"
    | "claimType"
    | "damagedParts"
    | "estimatedLoss";
  label: string;
  value: string;
  confidence: number;
  level: ConfidenceLevel;
  note?: string;
}

export interface ClarificationAnswer {
  questionId: string;
  value: string;
  inputMode: "voice" | "text" | "quick";
  transcript?: string;
  confirmed: boolean;
  audioDuration?: number;
}

export interface ClarificationQuestion {
  id: string;
  fieldKey: keyof DraftClaimFormData;
  prompt: string;
  assistantIntro: string;
  helperText: string;
  inputType: "text" | "choice" | "textarea";
  options?: string[];
  placeholder?: string;
  suggestedValue?: string;
  simulatedVoiceAnswer: string;
  required: boolean;
  dependsOn?: {
    questionId: string;
    valueEquals: string;
  };
  skipIfExtractedKey?: ExtractedField["key"];
}

export interface DraftClaimFormData {
  // Section A: Policyholder
  fullName: string;
  policyNumber: string;
  contactNumber: string;
  email: string;

  // Section B: Incident
  incidentDate: string;
  incidentTime: string;
  location: string;
  claimType: string;
  incidentDescription: string;

  // Section C: Vehicle
  registrationNumber: string;
  vehicleMake: string;
  vehicleModel: string;

  // Section D: Damage
  damagedParts: string;
  damageDescription: string;
  estimatedLoss: string;
  isDrivable: string;

  // Section E: Third-Party
  anotherVehicleInvolved: string;
  thirdPartyDetails: string;
  injuriesReported: string;
  policeReportFiled: string;
  firNumber: string;
}

export interface RecordingMetadata {
  hasRecording: boolean;
  durationSeconds: number;
  isDemoRecording: boolean;
  recordedAt: string | null;
  mimeType: string | null;
  objectUrl: string | null;
  /** In-memory audio Blob ready for backend upload (e.g., Whisper). Not persisted to localStorage. */
  audioBlob?: Blob | null;
}

export interface ClaimDraftState {
  draftId: string | null;
  selectedPolicyId: string;
  recording: RecordingMetadata;
  transcript: string;
  extractedKeys: ExtractedField["key"][];
  clarificationAnswers: Record<string, ClarificationAnswer>;
  formData: DraftClaimFormData;
  fieldProvenance: Partial<Record<keyof DraftClaimFormData, FieldProvenance>>;
  documents: DocumentUploadItem[];
  declarationAccepted: boolean;
  lastSavedAt: string | null;
  submittedClaimId: string | null;
}
