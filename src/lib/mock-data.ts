import type {
  ClaimDraftState,
  ClaimRecord,
  ClarificationQuestion,
  DraftClaimFormData,
  ExtractedField,
  Policy,
  PolicyholderProfile,
} from "./types";

export const POLICYHOLDER: PolicyholderProfile = {
  fullName: "Karl Max",
  firstName: "Karl",
  email: "karl.max@example.com",
  phone: "+91 98470 54218",
  address: "14 Marine Drive Enclave, Ernakulam",
  city: "Kochi, Kerala 682031",
  licenseNumber: "KL-07-2019-0048291",
  customerSince: "March 2022",
};

export const MOCK_POLICIES: Policy[] = [
  {
    id: "pol-001",
    policyNumber: "CV-MTR-2026-44812",
    registrationNumber: "KL 07 CX 4821",
    vehicleMake: "Hyundai",
    vehicleModel: "Creta SX (O)",
    vehicleYear: 2024,
    fuelType: "Petrol",
    color: "Atlas White",
    planName: "Comprehensive Plus + Zero Depreciation",
    coverageSummary:
      "Own Damage, Third-Party Liability, Zero Dep, Roadside Assistance & Engine Protection",
    validUntil: "18 Aug 2027",
    insuredDeclaredValue: "₹14,80,000",
    status: "Active",
    deductible: "₹1,000",
    addOns: ["Zero Depreciation", "Roadside Assistance", "Return to Invoice"],
  },
  {
    id: "pol-002",
    policyNumber: "CV-MTR-2026-31905",
    registrationNumber: "KL 07 BT 1904",
    vehicleMake: "Honda",
    vehicleModel: "City ZX CVT",
    vehicleYear: 2022,
    fuelType: "Petrol",
    color: "Modern Steel Metallic",
    planName: "Standard Comprehensive Motor Cover",
    coverageSummary:
      "Own Damage, Third-Party Liability & 24×7 Cashless Garage Network",
    validUntil: "09 Jan 2027",
    insuredDeclaredValue: "₹10,40,000",
    status: "Expiring Soon",
    deductible: "₹1,500",
    addOns: ["Roadside Assistance", "Consumables Cover"],
  },
];

export const MOCK_TRANSCRIPT =
  "Yesterday evening around 7 PM, I was driving near MG Road in Kochi. Another car hit the rear side of my vehicle when I was slowing down at a traffic signal. The rear bumper and boot are damaged. I think the repair might cost around ₹25,000.";

export const MOCK_EXTRACTED_FIELDS: ExtractedField[] = [
  {
    key: "incidentDate",
    label: "Incident Date",
    value: "23 December 2026",
    confidence: 96,
    level: "high",
    note: "Resolved from “Yesterday evening” relative to today",
  },
  {
    key: "incidentTime",
    label: "Incident Time",
    value: "7:00 PM",
    confidence: 94,
    level: "high",
    note: "Directly stated in recording",
  },
  {
    key: "location",
    label: "Location",
    value: "MG Road, Kochi",
    confidence: 92,
    level: "high",
    note: "Landmark detected near traffic signal",
  },
  {
    key: "claimType",
    label: "Incident Type",
    value: "Vehicle Collision",
    confidence: 97,
    level: "high",
    note: "Rear-end impact described",
  },
  {
    key: "damagedParts",
    label: "Damage",
    value: "Rear bumper and boot",
    confidence: 91,
    level: "high",
    note: "Two exterior panels identified",
  },
  {
    key: "estimatedLoss",
    label: "Estimated Loss",
    value: "₹25,000",
    confidence: 68,
    level: "medium",
    note: "Marked as approximate — confirm with repair estimate",
  },
];

export const INITIAL_CLAIMS: ClaimRecord[] = [
  {
    id: "CLM-2026-7319",
    policyNumber: "CV-MTR-2026-44812",
    vehicle: "Hyundai Creta SX (O)",
    registrationNumber: "KL 07 CX 4821",
    incidentDate: "14 Nov 2026",
    incidentTime: "10:15 AM",
    location: "Edappally Bypass, Kochi",
    claimType: "Windshield Damage",
    status: "Under Review",
    submittedDate: "15 Nov 2026",
    lastUpdated: "22 Dec 2026",
    estimatedLoss: "₹18,500",
    description:
      "A loose stone flung up by a moving truck ahead chipped and cracked the front windshield while travelling along the Edappally bypass.",
    damagedParts: "Front windshield glass",
    drivable: "Yes",
    thirdPartyInvolved: "No",
    thirdPartyDetails: "N/A",
    injuries: "No",
    policeReportFiled: "No",
    firNumber: "",
    documents: [
      {
        id: "doc-101",
        category: "accident_photos",
        fileName: "windshield_crack_front.jpg",
        fileSize: "1.8 MB",
        uploadedAt: "15 Nov 2026",
      },
      {
        id: "doc-102",
        category: "repair_estimate",
        fileName: "hyundai_service_estimate.pdf",
        fileSize: "412 KB",
        uploadedAt: "15 Nov 2026",
      },
    ],
    source: "Voice Assisted",
  },
  {
    id: "CLM-2026-6842",
    policyNumber: "CV-MTR-2026-31905",
    vehicle: "Honda City ZX CVT",
    registrationNumber: "KL 07 BT 1904",
    incidentDate: "02 Oct 2026",
    incidentTime: "6:40 PM",
    location: "Vyttila Junction, Kochi",
    claimType: "Vehicle Collision",
    status: "Additional Information Required",
    submittedDate: "03 Oct 2026",
    lastUpdated: "19 Dec 2026",
    estimatedLoss: "₹32,000",
    description:
      "Side-swipe impact to the left passenger door and wing mirror while merging into the left lane near Vyttila Junction.",
    damagedParts: "Front left door, side mirror assembly",
    drivable: "Yes",
    thirdPartyInvolved: "Yes",
    thirdPartyDetails: "Delivery van, partial registration noted: KL 07 CM 88xx",
    injuries: "No",
    policeReportFiled: "Pending",
    firNumber: "",
    documents: [
      {
        id: "doc-201",
        category: "accident_photos",
        fileName: "left_door_scratch.jpg",
        fileSize: "2.3 MB",
        uploadedAt: "03 Oct 2026",
      },
    ],
    source: "Voice Assisted",
  },
  {
    id: "CLM-2026-6104",
    policyNumber: "CV-MTR-2026-44812",
    vehicle: "Hyundai Creta SX (O)",
    registrationNumber: "KL 07 CX 4821",
    incidentDate: "19 Jul 2026",
    incidentTime: "8:20 PM",
    location: "Infopark Expressway, Kakkanad",
    claimType: "Flood / Water Logging",
    status: "Completed",
    submittedDate: "20 Jul 2026",
    lastUpdated: "04 Aug 2026",
    estimatedLoss: "₹41,200",
    description:
      "Vehicle stalled after heavy monsoon waterlogging on the service road near Infopark Phase 2. Towed to authorized workshop for inspection and drying.",
    damagedParts: "Lower electrical harness, alternator, cabin carpet",
    drivable: "No",
    thirdPartyInvolved: "No",
    thirdPartyDetails: "N/A",
    injuries: "No",
    policeReportFiled: "No",
    firNumber: "",
    documents: [
      {
        id: "doc-301",
        category: "accident_photos",
        fileName: "infopark_waterlogging_scene.jpg",
        fileSize: "2.9 MB",
        uploadedAt: "20 Jul 2026",
      },
      {
        id: "doc-302",
        category: "repair_estimate",
        fileName: "final_invoice_settled.pdf",
        fileSize: "640 KB",
        uploadedAt: "01 Aug 2026",
      },
    ],
    source: "Voice Assisted",
  },
  {
    id: "CLM-2026-5920",
    policyNumber: "CV-MTR-2026-31905",
    vehicle: "Honda City ZX CVT",
    registrationNumber: "KL 07 BT 1904",
    incidentDate: "11 May 2026",
    incidentTime: "3:05 PM",
    location: "Panampilly Nagar, Kochi",
    claimType: "Parking Scrape",
    status: "Completed",
    submittedDate: "12 May 2026",
    lastUpdated: "27 May 2026",
    estimatedLoss: "₹14,800",
    description:
      "Front bumper corner scraped against a concrete pillar while reversing out of a basement parking bay.",
    damagedParts: "Front right bumper corner and fog lamp trim",
    drivable: "Yes",
    thirdPartyInvolved: "No",
    thirdPartyDetails: "N/A",
    injuries: "No",
    policeReportFiled: "No",
    firNumber: "",
    documents: [
      {
        id: "doc-401",
        category: "registration_cert",
        fileName: "rc_honda_city.pdf",
        fileSize: "520 KB",
        uploadedAt: "12 May 2026",
      },
    ],
    source: "Standard Form",
  },
  {
    id: "CLM-2026-7904",
    policyNumber: "CV-MTR-2026-44812",
    vehicle: "Hyundai Creta SX (O)",
    registrationNumber: "KL 07 CX 4821",
    incidentDate: "18 Dec 2026",
    incidentTime: "4:30 PM",
    location: "Palarivattom, Kochi",
    claimType: "Minor Dent",
    status: "Draft",
    submittedDate: null,
    lastUpdated: "20 Dec 2026",
    estimatedLoss: "₹9,500",
    description:
      "Small dent spotted on the rear right quarter panel after street parking near Palarivattom.",
    damagedParts: "Rear right quarter panel",
    drivable: "Yes",
    thirdPartyInvolved: "Unsure",
    thirdPartyDetails: "",
    injuries: "No",
    policeReportFiled: "No",
    firNumber: "",
    documents: [],
    source: "Voice Assisted",
    completeness: 55,
  },
];

export const CLARIFICATION_QUESTIONS: ClarificationQuestion[] = [
  {
    id: "q-reg",
    fieldKey: "registrationNumber",
    assistantIntro:
      "We extracted the date, location, incident type, and damage from your recording. Just a few quick details remain.",
    prompt: "What is your vehicle registration number?",
    helperText:
      "Verify the registration number linked to your active policy or enter a different one.",
    inputType: "text",
    placeholder: "e.g., KL 07 CX 4821",
    suggestedValue: "KL 07 CX 4821",
    simulatedVoiceAnswer: "KL 07 CX 4821",
    required: true,
  },
  {
    id: "q-injuries",
    fieldKey: "injuriesReported",
    assistantIntro:
      "Thanks — safety first. Our claims team must record whether anyone needed medical attention.",
    prompt: "Was anyone injured in the accident?",
    helperText: "Select an option or respond naturally by voice.",
    inputType: "choice",
    options: ["No", "Yes", "Unsure"],
    simulatedVoiceAnswer: "No, fortunately nobody was injured.",
    required: true,
  },
  {
    id: "q-third-party",
    fieldKey: "anotherVehicleInvolved",
    assistantIntro:
      "You mentioned “another car hit the rear side” in your recording. Please confirm third-party involvement.",
    prompt: "Was another vehicle involved?",
    helperText:
      "Confirming this helps determine whether third-party details are required during review.",
    inputType: "choice",
    options: ["Yes", "No", "Unsure"],
    simulatedVoiceAnswer:
      "Yes, a silver sedan hit my rear bumper at the signal.",
    required: true,
  },
  {
    id: "q-police",
    fieldKey: "policeReportFiled",
    assistantIntro:
      "For collisions involving another vehicle, we record whether a police intimation or FIR was filed.",
    prompt: "Did you file a police report?",
    helperText:
      "If you have not filed one yet, you can still continue and add it later if required.",
    inputType: "choice",
    options: ["No", "Yes", "Pending"],
    simulatedVoiceAnswer:
      "No, we didn't file a police report since it was a minor rear-end impact.",
    required: true,
  },
  {
    id: "q-drivable",
    fieldKey: "isDrivable",
    assistantIntro:
      "Finally, this helps us understand whether you need towing or roadside assistance.",
    prompt: "Is your vehicle currently drivable?",
    helperText: "Let us know if the vehicle can be driven safely to a workshop.",
    inputType: "choice",
    options: ["Yes", "No", "Unsure"],
    simulatedVoiceAnswer: "Yes, the car is drivable — only the bumper and boot are dented.",
    required: true,
  },
];

export function createInitialDraft(policyId?: string): ClaimDraftState {
  const policy =
    MOCK_POLICIES.find((p) => p.id === policyId) ?? MOCK_POLICIES[0];

  return {
    draftId: null,
    selectedPolicyId: policy.id,
    recording: {
      hasRecording: false,
      durationSeconds: 0,
      isDemoRecording: false,
      recordedAt: null,
      mimeType: null,
      objectUrl: null,
    },
    transcript: MOCK_TRANSCRIPT,
    extractedKeys: MOCK_EXTRACTED_FIELDS.map((f) => f.key),
    clarificationAnswers: {},
    formData: {
      fullName: POLICYHOLDER.fullName,
      policyNumber: policy.policyNumber,
      contactNumber: POLICYHOLDER.phone,
      email: POLICYHOLDER.email,

      incidentDate: "23 December 2026",
      incidentTime: "7:00 PM",
      location: "MG Road, Kochi",
      claimType: "Vehicle Collision",
      incidentDescription: MOCK_TRANSCRIPT,

      registrationNumber: "",
      vehicleMake: policy.vehicleMake,
      vehicleModel: policy.vehicleModel,

      damagedParts: "Rear bumper and boot",
      damageDescription:
        "Visible denting and paint scuffs on the rear bumper and lower boot lid from rear-end impact.",
      estimatedLoss: "₹25,000",
      isDrivable: "",

      anotherVehicleInvolved: "Yes",
      thirdPartyDetails: "",
      injuriesReported: "",
      policeReportFiled: "",
      firNumber: "",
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
      vehicleMake: "customer_provided",
      vehicleModel: "customer_provided",
      damagedParts: "ai_extracted",
      damageDescription: "ai_extracted",
      estimatedLoss: "needs_confirmation",
      anotherVehicleInvolved: "needs_confirmation",
    },
    documents: [],
    declarationAccepted: false,
    lastSavedAt: null,
    submittedClaimId: null,
  };
}

export const DOCUMENT_CATEGORIES = [
  {
    key: "accident_photos" as const,
    label: "Accident Photographs",
    description: "Clear angles of damaged areas and the incident spot.",
    required: true,
    accept: "image/*,.pdf",
  },
  {
    key: "driving_licence" as const,
    label: "Driving Licence",
    description: "Front and back of the driver's valid licence.",
    required: true,
    accept: "image/*,.pdf",
  },
  {
    key: "registration_cert" as const,
    label: "Vehicle Registration Certificate (RC)",
    description: "Copy of the vehicle RC matching the policy.",
    required: true,
    accept: "image/*,.pdf",
  },
  {
    key: "police_report" as const,
    label: "Police Report / FIR",
    description: "Upload if a police report or GD entry was filed.",
    required: false,
    accept: "image/*,.pdf",
  },
  {
    key: "repair_estimate" as const,
    label: "Repair Estimate",
    description: "Preliminary quote from a garage or service centre.",
    required: false,
    accept: "image/*,.pdf",
  },
];

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function formatTodayDisplay(): string {
  return new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function generateClaimReference(): string {
  const num = Math.floor(8000 + Math.random() * 1900);
  return `CLM-2026-${num}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const MANDATORY_REVIEW_FIELDS: Array<{
  key: keyof DraftClaimFormData;
  label: string;
}> = [
  { key: "fullName", label: "Full Name" },
  { key: "policyNumber", label: "Policy Number" },
  { key: "contactNumber", label: "Contact Number" },
  { key: "email", label: "Email Address" },
  { key: "incidentDate", label: "Incident Date" },
  { key: "incidentTime", label: "Incident Time" },
  { key: "location", label: "Incident Location" },
  { key: "claimType", label: "Incident Category" },
  { key: "incidentDescription", label: "Detailed Incident Description" },
  { key: "registrationNumber", label: "Registration Number" },
  { key: "vehicleMake", label: "Vehicle Make" },
  { key: "vehicleModel", label: "Vehicle Model" },
  { key: "damagedParts", label: "Damaged Parts" },
  { key: "estimatedLoss", label: "Estimated Repair Cost" },
  { key: "isDrivable", label: "Is the Vehicle Drivable?" },
  { key: "anotherVehicleInvolved", label: "Was Another Vehicle Involved?" },
  { key: "injuriesReported", label: "Were There Any Injuries?" },
  { key: "policeReportFiled", label: "Was a Police Report Filed?" },
];

export function calculateCompleteness(
  formData: DraftClaimFormData,
  declarationAccepted: boolean
): number {
  const total = MANDATORY_REVIEW_FIELDS.length + 1;
  let filled = 0;
  for (const field of MANDATORY_REVIEW_FIELDS) {
    if (formData[field.key].trim().length > 0) {
      filled += 1;
    }
  }
  if (declarationAccepted) filled += 1;
  return Math.round((filled / total) * 100);
}
