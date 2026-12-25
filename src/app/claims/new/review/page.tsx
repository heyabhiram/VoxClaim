"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Car,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Paperclip,
  Save,
  ShieldAlert,
  User,
  Wrench,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useClaims } from "@/components/providers/ClaimsProvider";
import { ClaimFormSection } from "@/components/claims/ClaimFormSection";
import { FileUpload } from "@/components/claims/FileUpload";
import { CompletionIndicator } from "@/components/ui/CompletionIndicator";
import { ProvenanceBadge } from "@/components/ui/ProvenanceBadge";
import { StepProgress } from "@/components/ui/StepProgress";
import {
  DOCUMENT_CATEGORIES,
  MANDATORY_REVIEW_FIELDS,
  calculateCompleteness,
} from "@/lib/mock-data";
import type { DraftClaimFormData, FieldProvenance } from "@/lib/types";

const INCIDENT_CATEGORIES = [
  "Vehicle Collision",
  "Windshield Damage",
  "Flood / Water Logging",
  "Parking Scrape",
  "Minor Dent",
  "Theft / Vandalism",
  "Third-Party Damage",
  "Other",
];

function FieldWrapper({
  id,
  label,
  required,
  provenance,
  error,
  children,
  fullWidth = false,
}: {
  id: string;
  label: string;
  required?: boolean;
  provenance?: FieldProvenance;
  error?: string;
  children: React.ReactNode;
  fullWidth?: boolean;
}) {
  return (
    <div className={fullWidth ? "sm:col-span-2" : undefined}>
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="text-xs font-semibold text-navy"
        >
          {label}
          {required && <span className="ml-0.5 text-red-600">*</span>}
        </label>
        <ProvenanceBadge provenance={provenance} />
      </div>
      {children}
      {error && (
        <p className="mt-1 flex items-center gap-1 text-xs font-medium text-red-600">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

export default function ClaimReviewPage() {
  const router = useRouter();
  const {
    draft,
    updateFormField,
    addDocument,
    removeDocument,
    setDeclarationAccepted,
    saveDraftAsClaim,
    submitDraftClaim,
  } = useClaims();

  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const [draftToast, setDraftToast] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = draft.formData;
  const prov = draft.fieldProvenance;

  const completeness = useMemo(
    () => calculateCompleteness(form, draft.declarationAccepted),
    [form, draft.declarationAccepted]
  );

  const missingMap = useMemo(() => {
    const map: Partial<Record<keyof DraftClaimFormData, string>> = {};
    for (const f of MANDATORY_REVIEW_FIELDS) {
      if (form[f.key].trim().length === 0) {
        map[f.key] = `${f.label} is required`;
      }
    }
    return map;
  }, [form]);

  const missingCountFor = (keys: Array<keyof DraftClaimFormData>) =>
    keys.filter((k) => Boolean(missingMap[k])).length;

  const sectionAMissing = missingCountFor([
    "fullName",
    "policyNumber",
    "contactNumber",
    "email",
  ]);
  const sectionBMissing = missingCountFor([
    "incidentDate",
    "incidentTime",
    "location",
    "claimType",
    "incidentDescription",
  ]);
  const sectionCMissing = missingCountFor([
    "registrationNumber",
    "vehicleMake",
    "vehicleModel",
  ]);
  const sectionDMissing = missingCountFor([
    "damagedParts",
    "estimatedLoss",
    "isDrivable",
  ]);
  const sectionEMissing = missingCountFor([
    "anotherVehicleInvolved",
    "injuriesReported",
    "policeReportFiled",
  ]);

  const totalMissingFields = Object.keys(missingMap).length;

  const inputClass = (fieldKey: keyof DraftClaimFormData) => {
    const hasError = attemptedSubmit && Boolean(missingMap[fieldKey]);
    const isEmptyMandatory =
      !attemptedSubmit &&
      MANDATORY_REVIEW_FIELDS.some((m) => m.key === fieldKey) &&
      form[fieldKey].trim().length === 0;
    return `w-full rounded-xl border px-3.5 py-2.5 text-sm text-navy transition placeholder:text-ink-muted focus:outline-none focus:ring-2 ${
      hasError
        ? "border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-200"
        : isEmptyMandatory
        ? "border-amber-300 bg-amber-50/35 focus:border-primary focus:ring-primary/15"
        : "border-line bg-card focus:border-primary focus:ring-primary/15"
    }`;
  };

  const handleSaveDraft = () => {
    const saved = saveDraftAsClaim();
    setDraftToast(`Draft saved (${saved.id}). You can resume anytime from My Claims.`);
    window.setTimeout(() => setDraftToast(null), 4500);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAttemptedSubmit(true);

    if (totalMissingFields > 0 || !draft.declarationAccepted) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setIsSubmitting(true);
    const submitted = submitDraftClaim();
    window.setTimeout(() => {
      router.push(`/claims/success?ref=${encodeURIComponent(submitted.id)}`);
    }, 650);
  };

  return (
    <AppShell
      headerTitle="Review Your Claim"
      headerSubtitle="Verify details before final submission"
      backHref="/claims/new/clarification"
      backLabel="Clarification"
      headerRightSlot={<StepProgress currentStep={3} compact />}
      maxWidthClass="max-w-5xl"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* Heading */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-primary">
            Step 3 of 3 · Final Review & Documents
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-navy sm:text-3xl">
            Review your claim
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-ink-secondary">
            Review the information collected from your voice recording and
            responses before submitting. Every field can be edited directly.
          </p>
        </div>

        {/* Completeness & Provenance Legend Bar */}
        <div className="rounded-2xl border border-line bg-card p-5 shadow-card">
          <CompletionIndicator
            percentage={completeness}
            label="Claim Form Completeness"
            subtitle={
              totalMissingFields === 0
                ? draft.declarationAccepted
                  ? "All required details are complete and ready to submit."
                  : "All required fields filled — accept the declaration below to submit."
                : `${totalMissingFields} mandatory ${
                    totalMissingFields === 1 ? "field still needs" : "fields still need"
                  } your attention.`
            }
          />
          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-line pt-3.5 text-xs text-ink-muted">
            <span className="font-medium text-ink-secondary">Field labels:</span>
            <ProvenanceBadge provenance="ai_extracted" />
            <ProvenanceBadge provenance="customer_provided" />
            <ProvenanceBadge provenance="needs_confirmation" />
          </div>
        </div>

        {/* Validation summary alert */}
        {attemptedSubmit &&
          (totalMissingFields > 0 || !draft.declarationAccepted) && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
              <div>
                <p className="font-semibold">
                  Please complete all required items before submitting
                </p>
                <p className="mt-0.5 text-xs text-red-800">
                  {totalMissingFields > 0
                    ? `${totalMissingFields} mandatory ${
                        totalMissingFields === 1 ? "field is" : "fields are"
                      } missing (highlighted in red below). `
                    : ""}
                  {!draft.declarationAccepted
                    ? "Please confirm the declaration checkbox at the bottom of the form."
                    : ""}
                </p>
              </div>
            </div>
          )}

        {/* Saved draft toast */}
        {draftToast && (
          <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{draftToast}</span>
          </div>
        )}

        {/* Section A: Policyholder Details */}
        <ClaimFormSection
          letter="A"
          title="Policyholder Details"
          description="Contact details linked to your motor insurance policy"
          icon={User}
          missingCount={sectionAMissing}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldWrapper
              id="fullName"
              label="Full Name"
              required
              provenance={prov.fullName}
              error={attemptedSubmit ? missingMap.fullName : undefined}
            >
              <input
                id="fullName"
                type="text"
                value={form.fullName}
                onChange={(e) => updateFormField("fullName", e.target.value)}
                className={inputClass("fullName")}
              />
            </FieldWrapper>

            <FieldWrapper
              id="policyNumber"
              label="Policy Number"
              required
              provenance={prov.policyNumber}
              error={attemptedSubmit ? missingMap.policyNumber : undefined}
            >
              <input
                id="policyNumber"
                type="text"
                value={form.policyNumber}
                onChange={(e) => updateFormField("policyNumber", e.target.value)}
                className={`${inputClass("policyNumber")} font-mono`}
              />
            </FieldWrapper>

            <FieldWrapper
              id="contactNumber"
              label="Contact Number"
              required
              provenance={prov.contactNumber}
              error={attemptedSubmit ? missingMap.contactNumber : undefined}
            >
              <input
                id="contactNumber"
                type="tel"
                value={form.contactNumber}
                onChange={(e) =>
                  updateFormField("contactNumber", e.target.value)
                }
                className={inputClass("contactNumber")}
              />
            </FieldWrapper>

            <FieldWrapper
              id="email"
              label="Email Address"
              required
              provenance={prov.email}
              error={attemptedSubmit ? missingMap.email : undefined}
            >
              <input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => updateFormField("email", e.target.value)}
                className={inputClass("email")}
              />
            </FieldWrapper>
          </div>
        </ClaimFormSection>

        {/* Section B: Incident Details */}
        <ClaimFormSection
          letter="B"
          title="Incident Details"
          description="When, where, and how the incident occurred"
          icon={FileText}
          missingCount={sectionBMissing}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldWrapper
              id="incidentDate"
              label="Incident Date"
              required
              provenance={prov.incidentDate}
              error={attemptedSubmit ? missingMap.incidentDate : undefined}
            >
              <input
                id="incidentDate"
                type="text"
                value={form.incidentDate}
                onChange={(e) =>
                  updateFormField("incidentDate", e.target.value)
                }
                className={inputClass("incidentDate")}
              />
            </FieldWrapper>

            <FieldWrapper
              id="incidentTime"
              label="Incident Time"
              required
              provenance={prov.incidentTime}
              error={attemptedSubmit ? missingMap.incidentTime : undefined}
            >
              <input
                id="incidentTime"
                type="text"
                value={form.incidentTime}
                onChange={(e) =>
                  updateFormField("incidentTime", e.target.value)
                }
                className={inputClass("incidentTime")}
              />
            </FieldWrapper>

            <FieldWrapper
              id="location"
              label="Incident Location"
              required
              provenance={prov.location}
              error={attemptedSubmit ? missingMap.location : undefined}
            >
              <input
                id="location"
                type="text"
                value={form.location}
                onChange={(e) => updateFormField("location", e.target.value)}
                className={inputClass("location")}
              />
            </FieldWrapper>

            <FieldWrapper
              id="claimType"
              label="Incident Category"
              required
              provenance={prov.claimType}
              error={attemptedSubmit ? missingMap.claimType : undefined}
            >
              <select
                id="claimType"
                value={form.claimType}
                onChange={(e) => updateFormField("claimType", e.target.value)}
                className={inputClass("claimType")}
              >
                <option value="">Select category…</option>
                {INCIDENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </FieldWrapper>

            <FieldWrapper
              id="incidentDescription"
              label="Detailed Incident Description"
              required
              provenance={prov.incidentDescription}
              error={
                attemptedSubmit ? missingMap.incidentDescription : undefined
              }
              fullWidth
            >
              <textarea
                id="incidentDescription"
                rows={4}
                value={form.incidentDescription}
                onChange={(e) =>
                  updateFormField("incidentDescription", e.target.value)
                }
                className={inputClass("incidentDescription")}
              />
            </FieldWrapper>
          </div>
        </ClaimFormSection>

        {/* Section C: Vehicle Details */}
        <ClaimFormSection
          letter="C"
          title="Vehicle Details"
          description="Insured vehicle identification"
          icon={Car}
          missingCount={sectionCMissing}
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <FieldWrapper
              id="registrationNumber"
              label="Registration Number"
              required
              provenance={prov.registrationNumber}
              error={
                attemptedSubmit ? missingMap.registrationNumber : undefined
              }
            >
              <input
                id="registrationNumber"
                type="text"
                placeholder="KL 07 CX 4821"
                value={form.registrationNumber}
                onChange={(e) =>
                  updateFormField(
                    "registrationNumber",
                    e.target.value.toUpperCase()
                  )
                }
                className={`${inputClass("registrationNumber")} font-mono`}
              />
            </FieldWrapper>

            <FieldWrapper
              id="vehicleMake"
              label="Vehicle Make"
              required
              provenance={prov.vehicleMake}
              error={attemptedSubmit ? missingMap.vehicleMake : undefined}
            >
              <input
                id="vehicleMake"
                type="text"
                value={form.vehicleMake}
                onChange={(e) => updateFormField("vehicleMake", e.target.value)}
                className={inputClass("vehicleMake")}
              />
            </FieldWrapper>

            <FieldWrapper
              id="vehicleModel"
              label="Vehicle Model"
              required
              provenance={prov.vehicleModel}
              error={attemptedSubmit ? missingMap.vehicleModel : undefined}
            >
              <input
                id="vehicleModel"
                type="text"
                value={form.vehicleModel}
                onChange={(e) =>
                  updateFormField("vehicleModel", e.target.value)
                }
                className={inputClass("vehicleModel")}
              />
            </FieldWrapper>
          </div>
        </ClaimFormSection>

        {/* Section D: Damage Details */}
        <ClaimFormSection
          letter="D"
          title="Damage Details"
          description="Reported damage, approximate repair estimate, and drivability"
          icon={Wrench}
          missingCount={sectionDMissing}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldWrapper
              id="damagedParts"
              label="Damaged Parts"
              required
              provenance={prov.damagedParts}
              error={attemptedSubmit ? missingMap.damagedParts : undefined}
            >
              <input
                id="damagedParts"
                type="text"
                value={form.damagedParts}
                onChange={(e) =>
                  updateFormField("damagedParts", e.target.value)
                }
                className={inputClass("damagedParts")}
              />
            </FieldWrapper>

            <FieldWrapper
              id="estimatedLoss"
              label="Estimated Repair Cost"
              required
              provenance={prov.estimatedLoss}
              error={attemptedSubmit ? missingMap.estimatedLoss : undefined}
            >
              <input
                id="estimatedLoss"
                type="text"
                value={form.estimatedLoss}
                onChange={(e) =>
                  updateFormField("estimatedLoss", e.target.value)
                }
                className={inputClass("estimatedLoss")}
              />
            </FieldWrapper>

            <FieldWrapper
              id="damageDescription"
              label="Damage Description"
              provenance={prov.damageDescription}
              fullWidth
            >
              <textarea
                id="damageDescription"
                rows={3}
                value={form.damageDescription}
                onChange={(e) =>
                  updateFormField("damageDescription", e.target.value)
                }
                className={inputClass("damageDescription")}
              />
            </FieldWrapper>

            <FieldWrapper
              id="isDrivable"
              label="Is the Vehicle Drivable?"
              required
              provenance={prov.isDrivable}
              error={attemptedSubmit ? missingMap.isDrivable : undefined}
            >
              <select
                id="isDrivable"
                value={form.isDrivable}
                onChange={(e) => updateFormField("isDrivable", e.target.value)}
                className={inputClass("isDrivable")}
              >
                <option value="">Select an option…</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
                <option value="Unsure">Unsure</option>
              </select>
            </FieldWrapper>
          </div>
        </ClaimFormSection>

        {/* Section E: Third-Party Information */}
        <ClaimFormSection
          letter="E"
          title="Third-Party Information"
          description="Other vehicles, injury disclosures, and police intimation"
          icon={ShieldAlert}
          missingCount={sectionEMissing}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldWrapper
              id="anotherVehicleInvolved"
              label="Was Another Vehicle Involved?"
              required
              provenance={prov.anotherVehicleInvolved}
              error={
                attemptedSubmit ? missingMap.anotherVehicleInvolved : undefined
              }
            >
              <select
                id="anotherVehicleInvolved"
                value={form.anotherVehicleInvolved}
                onChange={(e) =>
                  updateFormField("anotherVehicleInvolved", e.target.value)
                }
                className={inputClass("anotherVehicleInvolved")}
              >
                <option value="">Select an option…</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
                <option value="Unsure">Unsure</option>
              </select>
            </FieldWrapper>

            <FieldWrapper
              id="injuriesReported"
              label="Were There Any Injuries?"
              required
              provenance={prov.injuriesReported}
              error={
                attemptedSubmit ? missingMap.injuriesReported : undefined
              }
            >
              <select
                id="injuriesReported"
                value={form.injuriesReported}
                onChange={(e) =>
                  updateFormField("injuriesReported", e.target.value)
                }
                className={inputClass("injuriesReported")}
              >
                <option value="">Select an option…</option>
                <option value="No">No</option>
                <option value="Yes">Yes</option>
                <option value="Unsure">Unsure</option>
              </select>
            </FieldWrapper>

            <FieldWrapper
              id="thirdPartyDetails"
              label="Third-Party Details (optional)"
              provenance={prov.thirdPartyDetails}
              fullWidth
            >
              <input
                id="thirdPartyDetails"
                type="text"
                placeholder="Vehicle registration, make/colour, or driver contact if available"
                value={form.thirdPartyDetails}
                onChange={(e) =>
                  updateFormField("thirdPartyDetails", e.target.value)
                }
                className={inputClass("thirdPartyDetails")}
              />
            </FieldWrapper>

            <FieldWrapper
              id="policeReportFiled"
              label="Was a Police Report Filed?"
              required
              provenance={prov.policeReportFiled}
              error={
                attemptedSubmit ? missingMap.policeReportFiled : undefined
              }
            >
              <select
                id="policeReportFiled"
                value={form.policeReportFiled}
                onChange={(e) =>
                  updateFormField("policeReportFiled", e.target.value)
                }
                className={inputClass("policeReportFiled")}
              >
                <option value="">Select an option…</option>
                <option value="No">No</option>
                <option value="Yes">Yes</option>
                <option value="Pending">Pending</option>
              </select>
            </FieldWrapper>

            <FieldWrapper
              id="firNumber"
              label="FIR / Report Number (if applicable)"
              provenance={prov.firNumber}
            >
              <input
                id="firNumber"
                type="text"
                placeholder="e.g., GD-2026-0412"
                value={form.firNumber}
                onChange={(e) => updateFormField("firNumber", e.target.value)}
                className={`${inputClass("firNumber")} font-mono`}
              />
            </FieldWrapper>
          </div>
        </ClaimFormSection>

        {/* Section F: Supporting Documents */}
        <ClaimFormSection
          letter="F"
          title="Supporting Documents"
          description="Attach available photos or documents (stored locally in preview only)"
          icon={Paperclip}
          missingCount={0}
        >
          <div className="space-y-3">
            {DOCUMENT_CATEGORIES.map((cat) => (
              <FileUpload
                key={cat.key}
                category={cat.key}
                label={cat.label}
                description={cat.description}
                required={cat.required}
                accept={cat.accept}
                files={draft.documents.filter((d) => d.category === cat.key)}
                onAddFile={addDocument}
                onRemoveFile={removeDocument}
              />
            ))}
          </div>
        </ClaimFormSection>

        {/* Declaration & Submit Bar */}
        <div className="rounded-2xl border border-line bg-card p-6 shadow-card">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={draft.declarationAccepted}
              onChange={(e) => setDeclarationAccepted(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-line-strong text-primary focus:ring-primary"
            />
            <span className="text-xs leading-relaxed text-ink-secondary sm:text-sm">
              I confirm that the details provided above are accurate to the best
              of my knowledge. I understand that submitting this form registers
              my motor insurance claim for assessment and does not guarantee
              claim approval.
            </span>
          </label>
          {attemptedSubmit && !draft.declarationAccepted && (
            <p className="mt-2 ml-7 flex items-center gap-1 text-xs font-medium text-red-600">
              <AlertCircle className="h-3.5 w-3.5" />
              Please accept the declaration to submit your claim.
            </p>
          )}

          <div className="mt-6 flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={handleSaveDraft}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-card px-5 py-3 text-sm font-semibold text-navy transition hover:bg-subtle"
            >
              <Save className="h-4 w-4" />
              Save as Draft
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover disabled:cursor-wait disabled:opacity-80"
            >
              {isSubmitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Submitting claim…
                </>
              ) : (
                <>
                  <ClipboardCheck className="h-4 w-4" />
                  Confirm &amp; Submit Claim
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </AppShell>
  );
}
