import { z } from "zod";
import { DEPARTMENT_CONFIG } from "./departmentConfig";

export const MEASURE_UNITS = [
  "hours",
  "minutes",
  "days",
  "percent",
  "rupees",
  "count",
  "tonnes",
  "other",
] as const;

export const GUARDRAIL_DIRECTIONS = ["AT_LEAST", "AT_MOST"] as const;
export const RELAXATION_DECISIONS = ["APPLY", "DO_NOT_APPLY"] as const;
export const EVALUATION_METHODS = [
  "Weighted quality + cost (QCBS)",
  "Other",
] as const;
export const DATA_SENSITIVITIES = [
  "PUBLIC",
  "RESTRICTED",
  "CONFIDENTIAL",
] as const;
export const IP_OPTIONS = ["OPTION_A", "OPTION_B", "CUSTOM"] as const;

export const REQUIRED_ACKNOWLEDGEMENT_TEXT =
  "A successful pilot does not guarantee a contract. Any scale-up follows the department's open procurement process.";

export const DEFAULT_SCORING_GUIDES = {
  technical:
    "Evaluate technical architecture, modularity, algorithmic feasibility, and alignment with municipal field requirements.",
  team:
    "Evaluate key personnel experience, track record in civic technology delivery, and realistic timeline commitments.",
  security:
    "Evaluate data encryption at rest and in transit, access control protocols, and vulnerability remediation posture.",
  cost: "Cost score = lowest valid bid / your bid x 100",
};

export const GuardrailSchema = z.object({
  id: z.string().optional(),
  name: z
    .string()
    .trim()
    .min(3, "Guardrail name must be at least 3 characters")
    .max(60, "Guardrail name must be at most 60 characters"),
  direction: z.enum(GUARDRAIL_DIRECTIONS, {
    message: "Select direction: AT_LEAST or AT_MOST",
  }),
  value: z.coerce.number({ message: "Enter a valid decimal value" }),
  unit: z
    .string()
    .trim()
    .min(1, "Unit is required")
    .max(20, "Unit must be at most 20 characters"),
});

export const MilestoneSchema = z.object({
  id: z.string().optional(),
  name: z
    .string()
    .trim()
    .min(3, "Milestone name must be at least 3 characters")
    .max(60, "Milestone name must be at most 60 characters"),
  deliverable: z
    .string()
    .trim()
    .min(20, "Deliverable must be at least 20 characters")
    .max(300, "Deliverable must be at most 300 characters"),
  acceptanceTest: z
    .string()
    .trim()
    .min(20, "Acceptance test must be at least 20 characters")
    .max(300, "Acceptance test must be at most 300 characters"),
  paymentPercent: z.coerce
    .number({ message: "Enter an integer percentage" })
    .int("Percentage must be an integer")
    .min(1, "Must be at least 1%"),
  dueDayOffset: z.coerce
    .number({ message: "Enter a day offset" })
    .int("Offset must be an integer")
    .min(1, "Offset must be greater than 0"),
});

export const ChallengeBaseSchema = z.object({
  // SECTION 1
  title: z
    .string()
    .trim()
    .min(10, "Title must be at least 10 characters")
    .max(120, "Title must be at most 120 characters"),
  areaTags: z
    .array(z.string())
    .min(1, "Select at least 1 area tag")
    .max(3, "Select at most 3 area tags"),
  problemDescription: z
    .string()
    .trim()
    .min(200, "Problem description must be at least 200 characters")
    .max(1500, "Problem description must be at most 1500 characters"),

  // SECTION 2
  measureName: z
    .string()
    .trim()
    .min(5, "Measure name must be at least 5 characters")
    .max(80, "Measure name must be at most 80 characters"),
  measureUnit: z.enum(MEASURE_UNITS, {
    message: "Select a valid measure unit",
  }),
  measureUnitOther: z.string().trim().optional(),
  baselineValue: z.coerce.number({
    message: "Enter a valid decimal baseline",
  }),
  baselineDate: z.string().refine((val) => {
    if (!val) return false;
    const d = new Date(val);
    const today = new Date();
    // Compare date parts only (start of next day UTC)
    return !isNaN(d.getTime()) && d.getTime() <= today.getTime() + 86400000;
  }, "Baseline date cannot be in the future"),
  baselineSource: z
    .string()
    .trim()
    .min(5, "Baseline source must be at least 5 characters")
    .max(150, "Baseline source must be at most 150 characters"),
  targetValue: z.coerce.number({
    message: "Enter a valid decimal target",
  }),
  measurementMethod: z
    .string()
    .trim()
    .min(50, "Measurement method must be at least 50 characters")
    .max(400, "Measurement method must be at most 400 characters"),
  guardrails: z
    .array(GuardrailSchema)
    .min(1, "Define at least 1 guardrail")
    .max(3, "Define at most 3 guardrails"),

  // SECTION 3
  eligibilityLabel: z.string().default("DPIIT-recognised startups"),
  relaxationDecision: z.enum(RELAXATION_DECISIONS, {
    message: "Select relaxation decision",
  }),
  ruleBasis: z.string().trim().optional(),
  relaxationReason: z
    .string()
    .trim()
    .min(20, "Relaxation reason must be at least 20 characters")
    .max(300, "Relaxation reason must be at most 300 characters"),
  applicationsOpenAt: z.string().refine((val) => !isNaN(new Date(val).getTime()), "Provide a valid opening date/time"),
  applicationsCloseAt: z.string().refine((val) => !isNaN(new Date(val).getTime()), "Provide a valid closing date/time"),
  closeShortReason: z.string().trim().optional(),
  shortlistAnnounceBy: z.string().refine((val) => !isNaN(new Date(val).getTime()), "Provide a valid shortlist announcement date"),
  contactEmail: z.string().trim().email("Enter a valid contact email address"),
  evaluationMethod: z.enum(EVALUATION_METHODS),
  evaluationMethodOther: z.string().trim().optional(),
  weightTechnical: z.coerce
    .number()
    .int()
    .min(5, "Technical weight must be at least 5%"),
  weightTeam: z.coerce
    .number()
    .int()
    .min(5, "Team weight must be at least 5%"),
  weightSecurity: z.coerce
    .number()
    .int()
    .min(5, "Security weight must be at least 5%"),
  weightCost: z.coerce
    .number()
    .int()
    .min(DEPARTMENT_CONFIG.minCostWeight, `Cost weight must be at least ${DEPARTMENT_CONFIG.minCostWeight}%`),
  scoringGuideTechnical: z
    .string()
    .trim()
    .min(50, "Technical scoring guide must be at least 50 characters")
    .max(400, "Technical scoring guide must be at most 400 characters")
    .default(DEFAULT_SCORING_GUIDES.technical),
  scoringGuideTeam: z
    .string()
    .trim()
    .min(50, "Team scoring guide must be at least 50 characters")
    .max(400, "Team scoring guide must be at most 400 characters")
    .default(DEFAULT_SCORING_GUIDES.team),
  scoringGuideSecurity: z
    .string()
    .trim()
    .min(50, "Security scoring guide must be at least 50 characters")
    .max(400, "Security scoring guide must be at most 400 characters")
    .default(DEFAULT_SCORING_GUIDES.security),
  scoringGuideCost: z.string().default(DEFAULT_SCORING_GUIDES.cost),
  pilotsToSelect: z.coerce
    .number()
    .int()
    .min(1, "Select at least 1 pilot")
    .max(5, "Select at most 5 pilots"),
  proposalsToEvaluate: z.coerce
    .number()
    .int()
    .min(1, "Proposals to evaluate must be at least 1")
    .max(20, "Proposals to evaluate cannot exceed 20"),

  // SECTION 4
  budgetCeiling: z.coerce
    .number()
    .int("Budget ceiling must be integer rupees")
    .positive("Budget ceiling must be greater than 0"),
  maxPerPilot: z.coerce
    .number()
    .int("Max per pilot must be integer rupees")
    .positive("Max per pilot must be greater than 0"),
  durationDays: z.coerce
    .number()
    .int()
    .min(DEPARTMENT_CONFIG.durationMin, `Duration must be at least ${DEPARTMENT_CONFIG.durationMin} days`)
    .max(DEPARTMENT_CONFIG.durationMax, `Duration must be at most ${DEPARTMENT_CONFIG.durationMax} days`)
    .default(90),
  pilotScope: z
    .string()
    .trim()
    .min(100, "Pilot scope must be at least 100 characters")
    .max(600, "Pilot scope must be at most 600 characters"),
  areaMatchingNote: z.string().trim().optional(),
  dataSensitivity: z.enum(DATA_SENSITIVITIES),
  dataSharedDescription: z.string().trim().max(300, "Description cannot exceed 300 characters").optional(),
  milestones: z
    .array(MilestoneSchema)
    .min(2, "Define at least 2 milestones")
    .max(5, "Define at most 5 milestones"),
  ipOption: z.enum(IP_OPTIONS),
  ipCustomNote: z.string().trim().optional(),
  acknowledgement: z.literal(true, {
    message: "You must acknowledge this statement to proceed",
  }),
});

export const ChallengeFormSchema = ChallengeBaseSchema.superRefine((data, ctx) => {
  // 1. measureUnit === 'other' requires measureUnitOther
  if (data.measureUnit === "other") {
    if (!data.measureUnitOther || data.measureUnitOther.trim().length < 2 || data.measureUnitOther.trim().length > 30) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["measureUnitOther"],
        message: "Specify custom unit between 2 and 30 characters",
      });
    }
  }

  // 2. targetValue must differ from baselineValue
  if (data.targetValue === data.baselineValue) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["targetValue"],
      message: "Target value must differ from baseline value",
    });
  }

  // 3. relaxationDecision === 'APPLY' requires ruleBasis
  if (data.relaxationDecision === "APPLY") {
    if (!data.ruleBasis || !DEPARTMENT_CONFIG.ruleBasisOptions.includes(data.ruleBasis)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["ruleBasis"],
        message: "Select a rule basis from the approved list",
      });
    }
  }

  // 4. applicationsCloseAt must be after applicationsOpenAt
  const openTime = new Date(data.applicationsOpenAt).getTime();
  const closeTime = new Date(data.applicationsCloseAt).getTime();
  if (closeTime <= openTime) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["applicationsCloseAt"],
      message: "Close time must be strictly after open time",
    });
  } else {
    // If window is shorter than defaultWindowDays, require closeShortReason (20-200)
    const windowDays = (closeTime - openTime) / (1000 * 60 * 60 * 24);
    if (windowDays < DEPARTMENT_CONFIG.defaultWindowDays) {
      if (
        !data.closeShortReason ||
        data.closeShortReason.trim().length < 20 ||
        data.closeShortReason.trim().length > 200
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["closeShortReason"],
          message: `Application window is under ${DEPARTMENT_CONFIG.defaultWindowDays} days. Reason required (20-200 chars)`,
        });
      }
    }
  }

  // 5. shortlistAnnounceBy must be after applicationsCloseAt
  const announceTime = new Date(data.shortlistAnnounceBy).getTime();
  if (announceTime <= closeTime) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["shortlistAnnounceBy"],
      message: "Shortlist announcement must be strictly after application close date",
    });
  }

  // 6. evaluationMethod === 'Other' requires evaluationMethodOther (10-200)
  if (data.evaluationMethod === "Other") {
    if (
      !data.evaluationMethodOther ||
      data.evaluationMethodOther.trim().length < 10 ||
      data.evaluationMethodOther.trim().length > 200
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["evaluationMethodOther"],
        message: "Provide evaluation method details (10-200 chars)",
      });
    }
  }

  // 7. Weights total must equal 100
  const weightsSum =
    (data.weightTechnical || 0) +
    (data.weightTeam || 0) +
    (data.weightSecurity || 0) +
    (data.weightCost || 0);
  if (weightsSum !== 100) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["weightCost"],
      message: `Weights must total exactly 100% (currently ${weightsSum}%)`,
    });
  }

  // 8. proposalsToEvaluate >= pilotsToSelect
  if (data.proposalsToEvaluate < data.pilotsToSelect) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["proposalsToEvaluate"],
      message: `Proposals to evaluate must be at least the number of pilots to select (${data.pilotsToSelect})`,
    });
  }

  // 9. Budget check: pilotsToSelect * maxPerPilot <= budgetCeiling
  if (data.pilotsToSelect * data.maxPerPilot > data.budgetCeiling) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["maxPerPilot"],
      message: `pilotsToSelect (${data.pilotsToSelect}) × maxPerPilot (${formatINR(data.maxPerPilot)}) exceeds ceiling (${formatINR(data.budgetCeiling)})`,
    });
  }

  // 10. areaMatchingNote required if pilotsToSelect > 1
  if (data.pilotsToSelect > 1) {
    if (
      !data.areaMatchingNote ||
      data.areaMatchingNote.trim().length < 20 ||
      data.areaMatchingNote.trim().length > 300
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["areaMatchingNote"],
        message: "Area matching note required when selecting multiple pilots (20-300 chars)",
      });
    }
  }

  // 11. Milestones paymentPercent total must equal 100 and dueDayOffset strictly increasing, last <= durationDays
  if (data.milestones && data.milestones.length > 0) {
    const totalPayment = data.milestones.reduce((acc, m) => acc + (m.paymentPercent || 0), 0);
    if (totalPayment !== 100) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["milestones"],
        message: `Milestone payment percentages must total 100% (currently ${totalPayment}%)`,
      });
    }

    let previousOffset = 0;
    data.milestones.forEach((m, idx) => {
      if (m.dueDayOffset <= previousOffset) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["milestones", idx, "dueDayOffset"],
          message: `Due day offset must be strictly increasing (Milestone ${idx + 1}: ${m.dueDayOffset} <= ${previousOffset})`,
        });
      }
      previousOffset = m.dueDayOffset;
    });

    const lastMilestone = data.milestones[data.milestones.length - 1];
    if (lastMilestone && lastMilestone.dueDayOffset > data.durationDays) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["milestones", data.milestones.length - 1, "dueDayOffset"],
        message: `Last milestone day (${lastMilestone.dueDayOffset}) cannot exceed pilot duration (${data.durationDays} days)`,
      });
    }
  }

  // 12. ipOption === 'CUSTOM' requires ipCustomNote
  if (data.ipOption === "CUSTOM") {
    if (
      !data.ipCustomNote ||
      data.ipCustomNote.trim().length < 20 ||
      data.ipCustomNote.trim().length > 300
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["ipCustomNote"],
        message: "Custom IP note required between 20 and 300 characters",
      });
    }
  }
});

export type ChallengeFormData = z.infer<typeof ChallengeFormSchema>;

// Helper: Format Indian Rupee grouping
export function formatINR(amount: number | string | null | undefined): string {
  if (amount === null || amount === undefined || amount === "") return "Rs 0";
  const num = typeof amount === "string" ? parseInt(amount, 10) : amount;
  if (isNaN(num)) return "Rs 0";

  // Indian grouping format: 18,00,000
  const formatted = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(num);

  return `Rs ${formatted}`;
}

// Helper: Compute required change line
export function computeChangeRequired(
  baseline: number | null | undefined,
  target: number | null | undefined
): string {
  if (baseline === null || baseline === undefined || target === null || target === undefined) {
    return "n/a";
  }
  if (baseline === 0) {
    return "n/a";
  }
  const delta = ((target - baseline) / baseline) * 100;
  const sign = delta > 0 ? "+" : "";
  return `Change required: ${sign}${delta.toFixed(1)}%`;
}

// Helper: Format date/datetime in IST (Asia/Kolkata)
export function formatIST(
  dateInput: string | Date | null | undefined,
  options?: Intl.DateTimeFormatOptions
): string {
  if (!dateInput) return "N/A";
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return "N/A";

  const defaultOptions: Intl.DateTimeFormatOptions = {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(options || {}),
  };

  return new Intl.DateTimeFormat("en-IN", defaultOptions).format(date);
}

export function formatISTDateTime(dateInput: string | Date | null | undefined): string {
  return formatIST(dateInput, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

// Helper: Convert UTC date to input[type="datetime-local"] format in IST
export function toISTInputString(dateInput?: string | Date | null): string {
  const d = dateInput ? new Date(dateInput) : new Date();
  if (isNaN(d.getTime())) return "";
  // Offset by +5:30
  const istOffsetMs = 5.5 * 60 * 60 * 1000;
  const istDate = new Date(d.getTime() + istOffsetMs);
  return istDate.toISOString().slice(0, 16);
}

// Security & Compliance: Strip R (logged-in only) and A (approver/audit only) fields before serialization
export function sanitizeChallengeForViewer(challenge: any, user: any) {
  if (!challenge) return null;
  const isOwnerOrApprover = Boolean(
    user &&
      (user.id === challenge.ownerUserId ||
        user.roles?.some((r: any) =>
          ["DEPARTMENT_ADMIN", "CHALLENGE_OWNER", "PROCUREMENT_OFFICER"].includes(
            r.role?.name || r.name || r
          )
        ))
  );
  const isLoggedIn = Boolean(user);

  return {
    ...challenge,
    // R-visibility fields: hidden if not logged in
    baselineSource: isLoggedIn ? challenge.baselineSource : null,
    dataSharedDescription: isLoggedIn ? challenge.dataSharedDescription : null,
    // A-visibility fields: hidden if not owner or approver
    relaxationReason: isOwnerOrApprover ? challenge.relaxationReason : null,
  };
}

