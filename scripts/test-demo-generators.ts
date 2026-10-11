/**
 * Verification test script for all 11 Demo Generators across all 3 variants.
 * Run with: npx tsx scripts/test-demo-generators.ts
 */

import {
  getChallengeWizardDemoVariant,
  getTaskAssignmentDemoVariant,
  getStage1ApplicationDemoVariant,
  getEligibilityReviewDemoVariant,
  getEvaluationDemoVariant,
  getMilestoneEvidenceDemoVariant,
  getMilestoneReviewDemoVariant,
  getValidationDemoVariant,
  getProcurementOutcomeDemoVariant,
  getRegistrationDemoVariant,
  getReturnWithRemarksDemoVariant,
} from "../src/lib/demo/demoFill";
import { ChallengeFormSchema } from "../src/lib/challengeValidation";
import { Stage1ApplicationSchema } from "../src/lib/validations/application";
import assert from "assert";

let totalTests = 0;
let passedTests = 0;

function runTest(name: string, fn: () => void) {
  totalTests++;
  try {
    fn();
    passedTests++;
    console.log(`  ✓ ${name}`);
  } catch (error: any) {
    console.error(`  ✗ ${name}`);
    console.error(`    Error: ${error.message}`);
    throw error;
  }
}

console.log("====================================================");
console.log("DEMO GENERATOR DETERMINISTIC VARIANT VALIDATION SUITE");
console.log("====================================================\n");

// 1. Challenge Wizard
console.log("1. Challenge Wizard Variants (3 variants)");
for (let i = 0; i < 3; i++) {
  runTest(`Challenge Wizard Variant ${i + 1}`, () => {
    const data = getChallengeWizardDemoVariant(i);
    const parsed = ChallengeFormSchema.safeParse(data);
    if (!parsed.success) {
      console.error(JSON.stringify(parsed.error.format(), null, 2));
    }
    assert.strictEqual(parsed.success, true, "Challenge Wizard schema validation failed");
  });
}

// 2. Task Assignment
console.log("\n2. Task Assignment Variants (3 variants)");
for (let i = 0; i < 3; i++) {
  runTest(`Task Assignment Variant ${i + 1}`, () => {
    const data = getTaskAssignmentDemoVariant(i);
    assert.ok(data.topic && data.topic.length >= 5, "Topic must be >= 5 chars");
    assert.ok(data.description && data.description.length >= 20, "Description must be >= 20 chars");
    assert.ok(data.attachmentName && data.attachmentName.endsWith(".pdf"), "Attachment must be PDF");
  });
}

// 3. Stage 1 Application
console.log("\n3. Stage 1 Application Variants (3 variants)");
for (let i = 0; i < 3; i++) {
  runTest(`Stage 1 Application Variant ${i + 1}`, () => {
    const data = getStage1ApplicationDemoVariant(i);
    const parsed = Stage1ApplicationSchema.safeParse(data);
    if (!parsed.success) {
      console.error(JSON.stringify(parsed.error.format(), null, 2));
    }
    assert.strictEqual(parsed.success, true, "Stage 1 Application schema validation failed");
  });
}

// 4. Eligibility Review
console.log("\n4. Eligibility Review Variants (3 variants)");
for (let i = 0; i < 3; i++) {
  runTest(`Eligibility Review Variant ${i + 1}`, () => {
    const data = getEligibilityReviewDemoVariant(i);
    assert.ok(["ELIGIBLE", "NEEDS_CORRECTION", "NOT_ELIGIBLE"].includes(data.decision));
    if (data.decision === "ELIGIBLE") {
      assert.ok(data.approachFitRating !== null && data.approachFitRating >= 1 && data.approachFitRating <= 5);
    }
    assert.ok(data.eligibilityRemark && data.eligibilityRemark.length >= 20);
    assert.ok(Array.isArray(data.reasonCodes));
  });
}

// 5. Evaluation Form
console.log("\n5. Evaluation Form Variants (3 variants)");
const sampleCriteria = [
  { id: "crit-1", name: "Technical Feasibility", weight: 50 },
  { id: "crit-2", name: "Team Capability", weight: 20 },
  { id: "crit-3", name: "Security & Privacy", weight: 10 },
  { id: "crit-4", name: "Cost Value", weight: 20 },
];
for (let i = 0; i < 3; i++) {
  runTest(`Evaluation Variant ${i + 1}`, () => {
    const data = getEvaluationDemoVariant(i, sampleCriteria);
    // Cost criterion should be skipped (calculated automatically)
    assert.strictEqual(data["crit-4"], undefined, "Cost should not be in manual evaluation scores");
    ["crit-1", "crit-2", "crit-3"].forEach((critId) => {
      assert.ok(data[critId], `Criterion ${critId} must be present`);
      assert.ok(Number.isInteger(data[critId].score), "Score must be an integer");
      assert.ok(data[critId].score >= 0 && data[critId].score <= 100, "Score must be between 0 and 100");
      assert.ok(data[critId].notes.length >= 20, "Notes must be >= 20 chars");
    });
  });
}

// 6. Milestone Evidence
console.log("\n6. Milestone Evidence Submission Variants (3 variants)");
for (let i = 0; i < 3; i++) {
  runTest(`Milestone Evidence Variant ${i + 1}`, () => {
    const data = getMilestoneEvidenceDemoVariant(i);
    assert.ok(data.evidenceText && data.evidenceText.length >= 50, "Evidence text must be >= 50 chars");
    assert.ok(data.metricsAchieved && data.metricsAchieved.length >= 10, "Metrics achieved must be >= 10 chars");
  });
}

// 7. Milestone Review
console.log("\n7. Milestone Review Variants (3 variants)");
for (let i = 0; i < 3; i++) {
  runTest(`Milestone Review Variant ${i + 1}`, () => {
    const data = getMilestoneReviewDemoVariant(i);
    assert.strictEqual(typeof data.approved, "boolean");
    assert.ok(data.remarks && data.remarks.length >= 20, "Review remarks must be >= 20 chars");
    assert.ok(data.curePeriodDays >= 0, "Cure period days must be non-negative");
  });
}

// 8. Independent Validation
console.log("\n8. Independent Validation Variants (3 variants)");
for (let i = 0; i < 3; i++) {
  runTest(`Independent Validation Variant ${i + 1}`, () => {
    const data = getValidationDemoVariant(i);
    assert.ok(["VALIDATED", "NOT_VALIDATED"].includes(data.verdict));
    assert.ok(data.actualMetric && data.actualMetric.length >= 5, "Actual metric must be >= 5 chars");
    assert.ok(data.notes && data.notes.length >= 30, "Notes must be >= 30 chars");
  });
}

// 9. Procurement Outcome
console.log("\n9. Procurement Outcome Variants (3 variants)");
for (let i = 0; i < 3; i++) {
  runTest(`Procurement Outcome Variant ${i + 1}`, () => {
    const data = getProcurementOutcomeDemoVariant(i);
    assert.ok(["SCALE", "EXTEND", "PROCUREMENT_INITIATED", "CLOSED"].includes(data.decision));
    assert.ok(data.route && data.route.length >= 10, "Route must be >= 10 chars");
    assert.ok(data.notes && data.notes.length >= 30, "Notes must be >= 30 chars");
  });
}

// 10. Startup Registration
console.log("\n10. Startup Registration Variants (3 variants)");
for (let i = 0; i < 3; i++) {
  runTest(`Startup Registration Variant ${i + 1}`, () => {
    const data = getRegistrationDemoVariant(i);
    assert.ok(data.name && data.name.length >= 2, "Name must be >= 2 chars");
    assert.ok(data.email && data.email.includes("@"), "Email must be valid");
    assert.ok(data.startupName && data.startupName.length >= 3, "Startup name must be >= 3 chars");
    assert.ok(data.password && data.password.length >= 6, "Password must be >= 6 chars");
  });
}

// 11. Return Challenge Remarks
console.log("\n11. Return Challenge with Remarks Variants (3 variants)");
for (let i = 0; i < 3; i++) {
  runTest(`Return with Remarks Variant ${i + 1}`, () => {
    const data = getReturnWithRemarksDemoVariant(i);
    assert.strictEqual(data.confirmRelaxation, true);
    assert.strictEqual(data.confirmMethod, true);
    assert.strictEqual(data.confirmBudget, true);
    assert.ok(data.remarks && data.remarks.length >= 20, "Remarks must be >= 20 chars");
  });
}

console.log("\n====================================================");
console.log(`RESULTS: All ${passedTests} / ${totalTests} demo generator variants passed!`);
console.log("====================================================");
