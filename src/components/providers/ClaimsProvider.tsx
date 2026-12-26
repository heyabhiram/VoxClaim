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
  hydrated: boolean;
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

function normalizeChoice(
  value: string,
  allowed: string[],
  fallback: string
): string {
  const lower = value.toLowerCase();
  for (const opt of allowed) {
    if (lower === opt.toLowerCase() || lower.startsWith(opt.toLowerCase())) {
      return opt;
    }
  }
  return fallback;
}

export function ClaimsProvider({ children }: { children: ReactNode }) {
  const [claims, setClaims] = useState<ClaimRecord[]>(INITIAL_CLAIMS);
  const [draft, setDraft] = useState<ClaimDraftState>(() =>
    createInitialDraft()
  );
  const [hydrated, setHydrated] = useState(false);

  // Hydrate persisted state from localStorage safely after mount
  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const savedClaims = window.localStorage.getItem(CLAIMS_STORAGE_KEY);
        if (savedClaims) {
          const parsed = JSON.parse(savedClaims) as ClaimRecord[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setClaims(parsed);
          }
        }
        const savedDraft = window.localStorage.getItem(DRAFT_STORAGE_KEY);
        if (savedDraft) {
          const parsed = JSON.parse(savedDraft) as ClaimDraftState;
          if (parsed && parsed.formData) {
            // Blob objectUrls do not survive full page reloads
            setDraft({
              ...parsed,
              recording: {
                ...parsed.recording,
                objectUrl: null,
                audioBlob: null,
              },
            });
          }
        }
      } catch {
        // Ignore storage read errors in restricted browsers
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  // Persist claims list
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CLAIMS_STORAGE_KEY, JSON.stringify(claims));
    } catch {
      // Ignore storage quota errors
    }
  }, [claims, hydrated]);

  // Persist draft state (excluding ephemeral blob URL)
  useEffect(() => {
    if (!hydrated) return;
    try {
      const serializable: ClaimDraftState = {
        ...draft,
        recording: {
          ...draft.recording,
          objectUrl: null,
          audioBlob: null,
        },
      };
      window.localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify(serializable)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [draft, hydrated]);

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
        if (fieldKey === "injuriesReported" || fieldKey === "isDrivable" || fieldKey === "anotherVehicleInvolved") {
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
        formData: {
          ...prev.formData,
          [key]: value,
        },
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
    setDraft((prev) => ({
      ...prev,
      declarationAccepted: accepted,
    }));
  }, []);

  const saveDraftAsClaim = useCallback((): ClaimRecord => {
    const refId = draft.draftId ?? generateClaimReference();
    const today = formatTodayDisplay();
    const completeness = calculateCompleteness(
      draft.formData,
      draft.declarationAccepted
    );
    const vehicleName =
      `${draft.formData.vehicleMake} ${draft.formData.vehicleModel}`.trim() ||
      `${selectedPolicy.vehicleMake} ${selectedPolicy.vehicleModel}`;

    const record: ClaimRecord = {
      id: refId,
      policyNumber: draft.formData.policyNumber || selectedPolicy.policyNumber,
      vehicle: vehicleName,
      registrationNumber:
        draft.formData.registrationNumber || selectedPolicy.registrationNumber,
      incidentDate: draft.formData.incidentDate || today,
      incidentTime: draft.formData.incidentTime || "Not specified",
      location: draft.formData.location || "Not specified",
      claimType: draft.formData.claimType || "Vehicle Collision",
      status: "Draft",
      submittedDate: null,
      lastUpdated: today,
      estimatedLoss: draft.formData.estimatedLoss || "Pending",
      description: draft.formData.incidentDescription || "",
      damagedParts: draft.formData.damagedParts || "",
      drivable: (draft.formData.isDrivable as ClaimRecord["drivable"]) || "Unsure",
      thirdPartyInvolved:
        (draft.formData.anotherVehicleInvolved as ClaimRecord["thirdPartyInvolved"]) ||
        "Unsure",
      thirdPartyDetails: draft.formData.thirdPartyDetails || "",
      injuries: (draft.formData.injuriesReported as ClaimRecord["injuries"]) || "No",
      policeReportFiled:
        (draft.formData.policeReportFiled as ClaimRecord["policeReportFiled"]) ||
        "No",
      firNumber: draft.formData.firNumber || "",
      documents: draft.documents,
      source: "Voice Assisted",
      completeness,
    };

    setClaims((prev) => {
      const idx = prev.findIndex((c) => c.id === refId);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = record;
        return next;
      }
      return [record, ...prev];
    });

    setDraft((prev) => ({
      ...prev,
      draftId: refId,
      lastSavedAt: new Date().toISOString(),
    }));

    return record;
  }, [draft, selectedPolicy]);

  const submitDraftClaim = useCallback((): ClaimRecord => {
    const refId =
      draft.draftId && !draft.submittedClaimId
        ? draft.draftId
        : generateClaimReference();
    const today = formatTodayDisplay();
    const vehicleName =
      `${draft.formData.vehicleMake} ${draft.formData.vehicleModel}`.trim() ||
      `${selectedPolicy.vehicleMake} ${selectedPolicy.vehicleModel}`;

    const record: ClaimRecord = {
      id: refId,
      policyNumber: draft.formData.policyNumber || selectedPolicy.policyNumber,
      vehicle: vehicleName,
      registrationNumber:
        draft.formData.registrationNumber || selectedPolicy.registrationNumber,
      incidentDate: draft.formData.incidentDate || today,
      incidentTime: draft.formData.incidentTime || "7:00 PM",
      location: draft.formData.location || "MG Road, Kochi",
      claimType: draft.formData.claimType || "Vehicle Collision",
      status: "Submitted",
      submittedDate: today,
      lastUpdated: today,
      estimatedLoss: draft.formData.estimatedLoss || "₹25,000",
      description: draft.formData.incidentDescription,
      damagedParts: draft.formData.damagedParts,
      drivable: (draft.formData.isDrivable as ClaimRecord["drivable"]) || "Yes",
      thirdPartyInvolved:
        (draft.formData.anotherVehicleInvolved as ClaimRecord["thirdPartyInvolved"]) ||
        "Yes",
      thirdPartyDetails: draft.formData.thirdPartyDetails,
      injuries: (draft.formData.injuriesReported as ClaimRecord["injuries"]) || "No",
      policeReportFiled:
        (draft.formData.policeReportFiled as ClaimRecord["policeReportFiled"]) ||
        "No",
      firNumber: draft.formData.firNumber,
      documents: draft.documents,
      source: "Voice Assisted",
      completeness: 100,
    };

    setClaims((prev) => {
      const idx = prev.findIndex((c) => c.id === refId);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = record;
        return next;
      }
      return [record, ...prev];
    });

    setDraft((prev) => ({
      ...prev,
      draftId: refId,
      submittedClaimId: refId,
      lastSavedAt: new Date().toISOString(),
    }));

    return record;
  }, [draft, selectedPolicy]);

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
      hydrated,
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
      hydrated,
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

  return (
    <ClaimsContext.Provider value={value}>{children}</ClaimsContext.Provider>
  );
}

export function useClaims() {
  const ctx = useContext(ClaimsContext);
  if (!ctx) {
    throw new Error("useClaims must be used within a ClaimsProvider");
  }
  return ctx;
}
