import { z } from "zod";

export const DEPARTMENT_NEEDS_OPTIONS = [
  "Data access",
  "Field access",
  "Integration with existing systems",
  "Staff time",
  "Nothing beyond the budget",
] as const;

export type DepartmentNeed = (typeof DEPARTMENT_NEEDS_OPTIONS)[number];

export const Stage1ApplicationSchema = z.object({
  eligibilityConfirmations: z.boolean().refine((val) => val === true, {
    message: "You must confirm DPIIT recognition and sector alignment.",
  }),
  proposedApproach: z
    .string()
    .min(200, "Proposed approach must be at least 200 characters.")
    .max(1500, "Proposed approach cannot exceed 1500 characters."),
  relevantExperience: z
    .string()
    .min(100, "Team and delivery capability must be at least 100 characters.")
    .max(1000, "Team and delivery capability cannot exceed 1000 characters."),
  startWithinDays: z
    .number()
    .int("Must be a whole number of days.")
    .min(7, "Must be at least 7 days.")
    .max(120, "Must be at most 120 days."),
  needsFromDepartment: z
    .array(z.string())
    .min(1, "Please select at least one department requirement option."),
  readinessNote: z
    .string()
    .max(400, "Readiness note cannot exceed 400 characters.")
    .optional()
    .default(""),
  dpiitCertificatePath: z
    .string()
    .min(1, "A valid DPIIT certificate document is required."),
  attachmentPaths: z
    .array(z.string())
    .max(4, "Up to 4 additional attachments permitted.")
    .default([]),
  declarations: z.boolean().refine((val) => val === true, {
    message: "You must confirm statutory declarations.",
  }),
});

export type Stage1ApplicationInput = z.infer<typeof Stage1ApplicationSchema>;
