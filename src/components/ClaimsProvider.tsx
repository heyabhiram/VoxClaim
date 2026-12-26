"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  INITIAL_CLAIMS,
  MOCK_POLICIES,
  calculateCompleteness,
  createInitialDraft,
  formatTodayDisplay,
  generateClaimReference,
} from "@/lib/mock-data";
import type {
  ClaimDraftState,
  ClaimRecord,
  ClarificationAnswer,
  DocumentUploadItem,
  DraftClaimFormData,
  FieldProvenance,
  Policy,
  RecordingMetadata,
} from "@/lib/types";

const CLAIMS_STORAGE_KEY = "claimvoice.claims.v1";
const DRAFT_STORAGE_KEY = "claimvoice.draft.v1";

interface ClaimsContextValue {
  claims: ClaimRecord[];
  draft: ClaimDraftState;
  selectedPolicy: Policy;
  setSelectedPolicyId: (policyId: string) => void;
  setRecording: (recording: RecordingMetadata) => void;
  clearRecording: () => void;
  saveClarificationAnswer: (
    answer: ClarificationAnswer,
    fieldKey: keyof DraftClaimFormData,
    mappedValue: string
  ) => void;
  updateFormField: <K extends keyof DraftClaimFormData>(
    key: K,
    value: DraftClaimFormData[K],
    provenance?: FieldProvenance
  ) => void;
  addDocument: (doc: DocumentUploadItem) => void;
  removeDocument: (docId: string) => void;
  setDeclarationAccepted: (accepted: boolean) => void;
  saveDraftAsClaim: () => ClaimRecord;
  submitDraftClaim: () => ClaimRecord;
  resetDraftForNewClaim: (policyId?: string) => void;
  resumeDraftClaim: (claim: ClaimRecord) => void;
  getClaimById: (claimId: string) => ClaimRecord | undefined;
  lastSubmittedClaim: ClaimRecord | null;
}

const ClaimsContext = createContext<ClaimsContextValue | null>(null);

function normalizeChoice(value: string, allowed: string[], fallback: string) {
  const lower = value.toLowerCase();
  const match = allowed.find(
    (opt) => lower === opt.toLowerCase() || lower.startsWith(opt.toLowerCase())
  );
  return match ?? fallback;
}

/** Strips ephemeral Blob / objectUrl fields before saving draft JSON to localStorage. */
function stripBinaryAudio(draft: ClaimDraftState): ClaimDraftState {
  return {
    ...draft,
    recording: {
      ...draft.recording,
      objectUrl: null,
      audioBlob: null,
    },
  };
}

export function ClaimsProvider({ children }: { children: ReactNode }) {
  const [claims, setClaims] = useState<ClaimRecord[]>(INITIAL_CLAIMS);
  const [draft, setDraft] = useState<ClaimDraftState>(() => createInitialDraft());
  const [hydrated, setHydrated] = useState(false);

  // Load saved state after mount (prevents SSR hydration mismatch)
  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const savedClaims = window.localStorage.getItem(CLAIMS_STORAGE_KEY);
        if (savedClaims) {
          const parsed = JSON.parse(savedClaims) as ClaimRecord[];
          if (Array.isArray(parsed) && parsed.length > 0) setClaims(parsed);
        }
        const savedDraft = window.localStorage.getItem(DRAFT_STORAGE_KEY);
        if (savedDraft) {
          const parsed = JSON.parse(savedDraft) as ClaimDraftState;
          if (parsed?.formData) setDraft(stripBinaryAudio(parsed));
        }
      } catch {
        // Ignore storage errors in restricted browsers
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  // Save claims & draft metadata whenever they change
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CLAIMS_STORAGE_KEY, JSON.stringify(claims));
      window.localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify(stripBinaryAudio(draft))
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [claims, draft, hydrated]);

  const selectedPolicy = useMemo(
    () =>
      MOCK_POLICIES.find((p) => p.id === draft.selectedPolicyId) ??
      MOCK_POLICIES[0],
    [draft.selectedPolicyId]
  );

  const setSelectedPolicyId = useCallback((policyId: string) => {
    const policy =
      MOCK_POLICIES.find((p) => p.id === policyId) ?? MOCK_POLICIES[0];
    setDraft((prev) => ({
      ...prev,
      selectedPolicyId: policy.id,
      formData: {
        ...prev.formData,
        policyNumber: policy.policyNumber,
        vehicleMake: policy.vehicleMake,
        vehicleModel: policy.vehicleModel,
      },
      fieldProvenance: {
        ...prev.fieldProvenance,
        policyNumber: "customer_provided",
        vehicleMake: "customer_provided",
        vehicleModel: "customer_provided",
      },
    }));
  }, []);

  const setRecording = useCallback((recording: RecordingMetadata) => {
    setDraft((prev) => ({
      ...prev,
      recording,
      lastSavedAt: new Date().toISOString(),
    }));
  }, []);

  const clearRecording = useCallback(() => {
    setDraft((prev) => {
      if (prev.recording.objectUrl) {
        try {
          URL.revokeObjectURL(prev.recording.objectUrl);
        } catch {
          // ignore
        }
      }
      return {
        ...prev,
        recording: {
          hasRecording: false,
          durationSeconds: 0,
          isDemoRecording: false,
          recordedAt: null,
          mimeType: null,
          objectUrl: null,
          audioBlob: null,
        },
      };
    });
  }, []);

  const saveClarificationAnswer = useCallback(
    (
      answer: ClarificationAnswer,
      fieldKey: keyof DraftClaimFormData,
      mappedValue: string
    ) => {
      setDraft((prev) => {
        let finalValue = mappedValue;
        if (
          fieldKey === "injuriesReported" ||
          fieldKey === "isDrivable" ||
          fieldKey === "anotherVehicleInvolved"
        ) {
          finalValue = normalizeChoice(mappedValue, ["Yes", "No", "Unsure"], mappedValue);
        } else if (fieldKey === "policeReportFiled") {
          finalValue = normalizeChoice(mappedValue, ["Yes", "No", "Pending"], mappedValue);
        } else if (fieldKey === "registrationNumber") {
          finalValue = mappedValue.toUpperCase().trim();
        }

        return {
          ...prev,
          clarificationAnswers: {
            ...prev.clarificationAnswers,
            [answer.questionId]: answer,
          },
          formData: {
            ...prev.formData,
            [fieldKey]: finalValue,
          },
          fieldProvenance: {
            ...prev.fieldProvenance,
            [fieldKey]: "customer_provided",
          },
          lastSavedAt: new Date().toISOString(),
        };
      });
    },
    []
  );

  const updateFormField = useCallback(
    <K extends keyof DraftClaimFormData>(
      key: K,
      value: DraftClaimFormData[K],
      provenance?: FieldProvenance
    ) => {
      setDraft((prev) => ({
        ...prev,
        formData: { ...prev.formData, [key]: value },
        fieldProvenance: {
          ...prev.fieldProvenance,
          [key]:
            provenance ??
            (prev.fieldProvenance[key] === "ai_extracted" ||
            prev.fieldProvenance[key] === "needs_confirmation"
              ? "customer_provided"
              : prev.fieldProvenance[key] ?? "manual"),
        },
        lastSavedAt: new Date().toISOString(),
      }));
    },
    []
  );

  const addDocument = useCallback((doc: DocumentUploadItem) => {
    setDraft((prev) => ({
      ...prev,
      documents: [...prev.documents, doc],
      lastSavedAt: new Date().toISOString(),
    }));
  }, []);

  const removeDocument = useCallback((docId: string) => {
    setDraft((prev) => ({
      ...prev,
      documents: prev.documents.filter((d) => d.id !== docId),
      lastSavedAt: new Date().toISOString(),
    }));
  }, []);

  const setDeclarationAccepted = useCallback((accepted: boolean) => {
    setDraft((prev) => ({ ...prev, declarationAccepted: accepted }));
  }, []);

  // Helper to build a ClaimRecord for both Save Draft and Submit
  const buildClaimRecord = useCallback(
    (id: string, status: "Draft" | "Submitted"): ClaimRecord => {
      const today = formatTodayDisplay();
      const isSubmitted = status === "Submitted";
      const vehicleName =
        `${draft.formData.vehicleMake} ${draft.formData.vehicleModel}`.trim() ||
        `${selectedPolicy.vehicleMake} ${selectedPolicy.vehicleModel}`;

      return {
        id,
        policyNumber: draft.formData.policyNumber || selectedPolicy.policyNumber,
        vehicle: vehicleName,
        registrationNumber:
          draft.formData.registrationNumber || selectedPolicy.registrationNumber,
        incidentDate: draft.formData.incidentDate || today,
        incidentTime:
          draft.formData.incidentTime || (isSubmitted ? "7:00 PM" : "Not specified"),
        location:
          draft.formData.location || (isSubmitted ? "MG Road, Kochi" : "Not specified"),
        claimType: draft.formData.claimType || "Vehicle Collision",
        status,
        submittedDate: isSubmitted ? today : null,
        lastUpdated: today,
        estimatedLoss:
          draft.formData.estimatedLoss || (isSubmitted ? "₹25,000" : "Pending"),
        description: draft.formData.incidentDescription || "",
        damagedParts: draft.formData.damagedParts || "",
        drivable:
          (draft.formData.isDrivable as ClaimRecord["drivable"]) ||
          (isSubmitted ? "Yes" : "Unsure"),
        thirdPartyInvolved:
          (draft.formData.anotherVehicleInvolved as ClaimRecord["thirdPartyInvolved"]) ||
          (isSubmitted ? "Yes" : "Unsure"),
        thirdPartyDetails: draft.formData.thirdPartyDetails || "",
        injuries: (draft.formData.injuriesReported as ClaimRecord["injuries"]) || "No",
        policeReportFiled:
          (draft.formData.policeReportFiled as ClaimRecord["policeReportFiled"]) ||
          "No",
        firNumber: draft.formData.firNumber || "",
        documents: draft.documents,
        source: "Voice Assisted",
        completeness: isSubmitted
          ? 100
          : calculateCompleteness(draft.formData, draft.declarationAccepted),
      };
    },
    [draft, selectedPolicy]
  );

  const upsertClaim = useCallback((record: ClaimRecord) => {
    setClaims((prev) => {
      const idx = prev.findIndex((c) => c.id === record.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = record;
        return next;
      }
      return [record, ...prev];
    });
  }, []);

  const saveDraftAsClaim = useCallback((): ClaimRecord => {
    const refId = draft.draftId ?? generateClaimReference();
    const record = buildClaimRecord(refId, "Draft");
    upsertClaim(record);
    setDraft((prev) => ({
      ...prev,
      draftId: refId,
      lastSavedAt: new Date().toISOString(),
    }));
    return record;
  }, [buildClaimRecord, draft.draftId, upsertClaim]);

  const submitDraftClaim = useCallback((): ClaimRecord => {
    const refId =
      draft.draftId && !draft.submittedClaimId
        ? draft.draftId
        : generateClaimReference();
    const record = buildClaimRecord(refId, "Submitted");
    upsertClaim(record);
    setDraft((prev) => ({
      ...prev,
      draftId: refId,
      submittedClaimId: refId,
      lastSavedAt: new Date().toISOString(),
    }));
    return record;
  }, [buildClaimRecord, draft.draftId, draft.submittedClaimId, upsertClaim]);

  const resetDraftForNewClaim = useCallback((policyId?: string) => {
    setDraft(createInitialDraft(policyId));
  }, []);

  const resumeDraftClaim = useCallback((claim: ClaimRecord) => {
    const matchingPolicy =
      MOCK_POLICIES.find((p) => p.policyNumber === claim.policyNumber) ??
      MOCK_POLICIES[0];
    const base = createInitialDraft(matchingPolicy.id);
    setDraft({
      ...base,
      draftId: claim.id,
      formData: {
        ...base.formData,
        policyNumber: claim.policyNumber,
        incidentDate: claim.incidentDate,
        incidentTime: claim.incidentTime,
        location: claim.location,
        claimType: claim.claimType,
        incidentDescription: claim.description,
        registrationNumber: claim.registrationNumber,
        damagedParts: claim.damagedParts,
        damageDescription: claim.description,
        estimatedLoss: claim.estimatedLoss,
        isDrivable: claim.drivable,
        anotherVehicleInvolved: claim.thirdPartyInvolved,
        thirdPartyDetails: claim.thirdPartyDetails,
        injuriesReported: claim.injuries,
        policeReportFiled: claim.policeReportFiled,
        firNumber: claim.firNumber,
      },
      fieldProvenance: {
        fullName: "customer_provided",
        policyNumber: "customer_provided",
        contactNumber: "customer_provided",
        email: "customer_provided",
        incidentDate: "ai_extracted",
        incidentTime: "ai_extracted",
        location: "ai_extracted",
        claimType: "ai_extracted",
        incidentDescription: "ai_extracted",
        registrationNumber: "customer_provided",
        vehicleMake: "customer_provided",
        vehicleModel: "customer_provided",
        damagedParts: "ai_extracted",
        estimatedLoss: "needs_confirmation",
        isDrivable: "customer_provided",
        anotherVehicleInvolved: "needs_confirmation",
        injuriesReported: "customer_provided",
        policeReportFiled: "customer_provided",
      },
      documents: claim.documents,
      submittedClaimId: null,
      lastSavedAt: new Date().toISOString(),
    });
  }, []);

  const getClaimById = useCallback(
    (claimId: string) => claims.find((c) => c.id === claimId),
    [claims]
  );

  const lastSubmittedClaim = useMemo(() => {
    if (draft.submittedClaimId) {
      return claims.find((c) => c.id === draft.submittedClaimId) ?? null;
    }
    return claims.find((c) => c.status === "Submitted") ?? null;
  }, [claims, draft.submittedClaimId]);

  const value = useMemo<ClaimsContextValue>(
    () => ({
      claims,
      draft,
      selectedPolicy,
      setSelectedPolicyId,
      setRecording,
      clearRecording,
      saveClarificationAnswer,
      updateFormField,
      addDocument,
      removeDocument,
      setDeclarationAccepted,
      saveDraftAsClaim,
      submitDraftClaim,
      resetDraftForNewClaim,
      resumeDraftClaim,
      getClaimById,
      lastSubmittedClaim,
    }),
    [
      claims,
      draft,
      selectedPolicy,
      setSelectedPolicyId,
      setRecording,
      clearRecording,
      saveClarificationAnswer,
      updateFormField,
      addDocument,
      removeDocument,
      setDeclarationAccepted,
      saveDraftAsClaim,
      submitDraftClaim,
      resetDraftForNewClaim,
      resumeDraftClaim,
      getClaimById,
      lastSubmittedClaim,
    ]
  );

  return <ClaimsContext.Provider value={value}>{children}</ClaimsContext.Provider>;
}

export function useClaims() {
  const ctx = useContext(ClaimsContext);
  if (!ctx) throw new Error("useClaims must be used within a ClaimsProvider");
  return ctx;
}
