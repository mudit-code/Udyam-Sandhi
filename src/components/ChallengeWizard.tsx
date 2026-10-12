/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect, useRef, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  saveChallengeDraftAction,
  submitChallengeAction,
  getChallengeByTitleAction,
} from "@/app/actions/challenge";
import {
  DEPARTMENT_CONFIG,
  DepartmentConfigType,
} from "@/lib/departmentConfig";
import {
  formatINR,
  computeChangeRequired,
  toISTInputString,
  DEFAULT_SCORING_GUIDES,
  REQUIRED_ACKNOWLEDGEMENT_TEXT,
  MEASURE_UNITS,
  GUARDRAIL_DIRECTIONS,
  RELAXATION_DECISIONS,
  EVALUATION_METHODS,
  DATA_SENSITIVITIES,
  IP_OPTIONS,
} from "@/lib/challengeValidation";
import { generateDemoDataForTitle } from "@/lib/demoChallengeData";
import { DemoFillButton } from "@/components/demo/DemoFillButton";
import {
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Clock,
  Check,
  ChevronRight,
  ArrowRight,
  ArrowLeft,
  Trash2,
  Plus,
  HelpCircle,
  ShieldCheck,
  DollarSign,
  FileCheck,
  Building,
  Save,
} from "lucide-react";

interface ChallengeWizardProps {
  userId: string;
  departmentId: string;
  departmentName?: string;
  initialData?: any;
}

export function ChallengeWizard({
  userId,
  departmentId,
  departmentName = "Municipal Corporation",
  initialData,
}: ChallengeWizardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const taskTitle = searchParams.get("title") || "";
  const contentRef = useRef<HTMLDivElement>(null);

  const sectionMeta = [
    { num: 1, title: "Problem", fullTitle: "1. What is the Problem?" },
    { num: 2, title: "Metrics", fullTitle: "2. How will we know it is Fixed?" },
    { num: 3, title: "Eligibility", fullTitle: "3. Who can Apply & How will we Choose?" },
    { num: 4, title: "Trial Design", fullTitle: "4. What will the Trial look Like?" },
    { num: 5, title: "Review", fullTitle: "Review & Submission Checklist" },
  ];

  // 1: Problem, 2: Metrics, 3: Eligibility & Selection, 4: Trial & Milestones, 5: Review
  const [currentSection, setCurrentSection] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [challengeId, setChallengeId] = useState<string | null>(initialData?.id || null);

  const getEmptyFormData = (title: string = "", deptName: string = "Municipal Corporation") => ({
    title: title || "",
    department: deptName,
    areaTags: [] as string[],
    problemDescription: "",
    measureName: "",
    measureUnit: "hours",
    measureUnitOther: "",
    baselineValue: "",
    baselineDate: new Date().toISOString().slice(0, 10),
    baselineSource: "",
    targetValue: "",
    measurementMethod: "",
    guardrails: [
      {
        name: "",
        direction: "AT_LEAST",
        value: "",
        unit: "",
      },
    ],
    eligibilityLabel: "DPIIT-recognised startups",
    relaxationDecision: "APPLY",
    ruleBasis: "GFR Rule 173(i) (central)",
    relaxationReason: "",
    applicationsOpenAt: toISTInputString(new Date()),
    applicationsCloseAt: toISTInputString(new Date(Date.now() + 21 * 24 * 60 * 60 * 1000)),
    closeShortReason: "",
    shortlistAnnounceBy: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    contactEmail: "procurement@bmc.gov.in",
    evaluationMethod: "Weighted quality + cost (QCBS)",
    evaluationMethodOther: "",
    weightTechnical: 50,
    weightTeam: 20,
    weightSecurity: 10,
    weightCost: 20,
    scoringGuideTechnical: DEFAULT_SCORING_GUIDES.technical,
    scoringGuideTeam: DEFAULT_SCORING_GUIDES.team,
    scoringGuideSecurity: DEFAULT_SCORING_GUIDES.security,
    scoringGuideCost: DEFAULT_SCORING_GUIDES.cost,
    pilotsToSelect: 2,
    proposalsToEvaluate: 8,
    budgetCeiling: "",
    maxPerPilot: "",
    durationDays: 90,
    pilotScope: "",
    areaMatchingNote: "",
    dataSensitivity: "PUBLIC",
    dataSharedDescription: "",
    milestones: [
      {
        name: "Milestone 1",
        deliverable: "",
        acceptanceTest: "",
        paymentPercent: 0,
        dueDayOffset: 30,
      },
      {
        name: "Milestone 2",
        deliverable: "",
        acceptanceTest: "",
        paymentPercent: 0,
        dueDayOffset: 60,
      },
    ],
    ipOption: "OPTION_A",
    ipCustomNote: "",
    acknowledgement: false,
  });

  // Form State
  const [formData, setFormData] = useState<any>(() => {
    if (initialData) {
      return {
        title: initialData.title || taskTitle,
        department: initialData.department?.name || departmentName,
        areaTags: initialData.areaTags && initialData.areaTags.length > 0 ? initialData.areaTags : [],
        problemDescription: initialData.problemDescription || initialData.problemBackground || "",
        measureName: initialData.measureName || initialData.baselineMetric || "",
        measureUnit: initialData.measureUnit || "hours",
        measureUnitOther: initialData.measureUnitOther || "",
        baselineValue: initialData.baselineValue !== null && initialData.baselineValue !== undefined ? String(initialData.baselineValue) : "",
        baselineDate: initialData.baselineDate ? new Date(initialData.baselineDate).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
        baselineSource: initialData.baselineSource || "",
        targetValue: initialData.targetValue !== null && initialData.targetValue !== undefined ? String(initialData.targetValue) : "",
        measurementMethod: initialData.measurementMethod || initialData.baselineMeasurementMethod || "",
        guardrails: initialData.guardrails && initialData.guardrails.length > 0
          ? initialData.guardrails.map((g: any) => ({
              name: g.name,
              direction: g.direction,
              value: String(g.value),
              unit: g.unit,
            }))
          : [
              {
                name: "",
                direction: "AT_LEAST",
                value: "",
                unit: "",
              },
            ],
        eligibilityLabel: initialData.eligibilityLabel || "DPIIT-recognised startups",
        relaxationDecision: initialData.relaxationDecision || "APPLY",
        ruleBasis: initialData.ruleBasis || "GFR Rule 173(i) (central)",
        relaxationReason: initialData.relaxationReason || "",
        applicationsOpenAt: initialData.applicationsOpenAt ? toISTInputString(initialData.applicationsOpenAt) : toISTInputString(new Date()),
        applicationsCloseAt: initialData.applicationsCloseAt ? toISTInputString(initialData.applicationsCloseAt) : toISTInputString(new Date(Date.now() + 21 * 24 * 60 * 60 * 1000)),
        closeShortReason: initialData.closeShortReason || "",
        shortlistAnnounceBy: initialData.shortlistAnnounceBy ? new Date(initialData.shortlistAnnounceBy).toISOString().slice(0, 10) : new Date(Date.now() + 28 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
        contactEmail: initialData.contactEmail || "procurement@bmc.gov.in",
        evaluationMethod: initialData.evaluationMethod || "Weighted quality + cost (QCBS)",
        evaluationMethodOther: initialData.evaluationMethodOther || "",
        weightTechnical: initialData.weightTechnical ?? 50,
        weightTeam: initialData.weightTeam ?? 20,
        weightSecurity: initialData.weightSecurity ?? 10,
        weightCost: initialData.weightCost ?? 20,
        scoringGuideTechnical: initialData.scoringGuideTechnical || DEFAULT_SCORING_GUIDES.technical,
        scoringGuideTeam: initialData.scoringGuideTeam || DEFAULT_SCORING_GUIDES.team,
        scoringGuideSecurity: initialData.scoringGuideSecurity || DEFAULT_SCORING_GUIDES.security,
        scoringGuideCost: initialData.scoringGuideCost || DEFAULT_SCORING_GUIDES.cost,
        pilotsToSelect: initialData.pilotsToSelect ?? 2,
        proposalsToEvaluate: initialData.proposalsToEvaluate ?? 8,
        budgetCeiling: initialData.budgetCeiling ? String(initialData.budgetCeiling) : "",
        maxPerPilot: initialData.maxPerPilot ? String(initialData.maxPerPilot) : "",
        durationDays: initialData.durationDays ?? 90,
        pilotScope: initialData.pilotScope || "",
        areaMatchingNote: initialData.areaMatchingNote || "",
        dataSensitivity: initialData.dataSensitivity || "PUBLIC",
        dataSharedDescription: initialData.dataSharedDescription || "",
        milestones: initialData.milestoneTemplates && initialData.milestoneTemplates.length > 0
          ? initialData.milestoneTemplates.map((m: any) => ({
              name: m.name || m.description?.split(":")[0] || "Milestone",
              deliverable: m.deliverable || m.description || "",
              acceptanceTest: m.acceptanceTest || m.expectedEvidence || "",
              paymentPercent: m.paymentPercent || m.paymentPct || 0,
              dueDayOffset: m.dueDayOffset || 30,
            }))
          : [
              {
                name: "Milestone 1",
                deliverable: "",
                acceptanceTest: "",
                paymentPercent: 0,
                dueDayOffset: 30,
              },
              {
                name: "Milestone 2",
                deliverable: "",
                acceptanceTest: "",
                paymentPercent: 0,
                dueDayOffset: 60,
              },
            ],
        ipOption: initialData.ipOption || "OPTION_A",
        ipCustomNote: initialData.ipCustomNote || "",
        acknowledgement: initialData.acknowledgement ?? false,
      };
    }

    return getEmptyFormData(taskTitle, departmentName);
  });

  // Load existing challenge if task title is present
  useEffect(() => {
    if (taskTitle) {
      getChallengeByTitleAction(taskTitle).then((ch: any) => {
        if (ch) {
          setChallengeId(ch.id);

          setFormData((prev: any) => ({
            ...prev,
            title: ch.title || prev.title,
            areaTags: ch.areaTags && ch.areaTags.length > 0 ? ch.areaTags : prev.areaTags,
            problemDescription: ch.problemDescription || prev.problemDescription || "",
            measureName: ch.measureName || prev.measureName || "",
            measureUnit: ch.measureUnit || prev.measureUnit || "hours",
            measureUnitOther: ch.measureUnitOther || prev.measureUnitOther || "",
            baselineValue: ch.baselineValue !== null ? String(ch.baselineValue) : prev.baselineValue,
            baselineDate: ch.baselineDate ? new Date(ch.baselineDate).toISOString().slice(0, 10) : prev.baselineDate,
            baselineSource: ch.baselineSource || prev.baselineSource,
            targetValue: ch.targetValue !== null ? String(ch.targetValue) : prev.targetValue,
            measurementMethod: ch.measurementMethod || prev.measurementMethod || "",
            guardrails: ch.guardrails && ch.guardrails.length > 0 ? ch.guardrails : prev.guardrails,
            eligibilityLabel: ch.eligibilityLabel || prev.eligibilityLabel,
            relaxationDecision: ch.relaxationDecision || prev.relaxationDecision,
            ruleBasis: ch.ruleBasis || prev.ruleBasis,
            relaxationReason: ch.relaxationReason || prev.relaxationReason,
            applicationsOpenAt: ch.applicationsOpenAt ? toISTInputString(ch.applicationsOpenAt) : prev.applicationsOpenAt,
            applicationsCloseAt: ch.applicationsCloseAt ? toISTInputString(ch.applicationsCloseAt) : prev.applicationsCloseAt,
            closeShortReason: ch.closeShortReason || "",
            shortlistAnnounceBy: ch.shortlistAnnounceBy ? new Date(ch.shortlistAnnounceBy).toISOString().slice(0, 10) : prev.shortlistAnnounceBy,
            contactEmail: ch.contactEmail || prev.contactEmail,
            evaluationMethod: ch.evaluationMethod || prev.evaluationMethod,
            evaluationMethodOther: ch.evaluationMethodOther || "",
            weightTechnical: ch.weightTechnical || prev.weightTechnical,
            weightTeam: ch.weightTeam || prev.weightTeam,
            weightSecurity: ch.weightSecurity || prev.weightSecurity,
            weightCost: ch.weightCost || prev.weightCost,
            scoringGuideTechnical: ch.scoringGuideTechnical || prev.scoringGuideTechnical,
            scoringGuideTeam: ch.scoringGuideTeam || prev.scoringGuideTeam,
            scoringGuideSecurity: ch.scoringGuideSecurity || prev.scoringGuideSecurity,
            scoringGuideCost: ch.scoringGuideCost || prev.scoringGuideCost,
            pilotsToSelect: ch.pilotsToSelect || prev.pilotsToSelect,
            proposalsToEvaluate: ch.proposalsToEvaluate || prev.proposalsToEvaluate,
            budgetCeiling: ch.budgetCeiling ? String(ch.budgetCeiling) : prev.budgetCeiling,
            maxPerPilot: ch.maxPerPilot ? String(ch.maxPerPilot) : prev.maxPerPilot,
            durationDays: ch.durationDays || prev.durationDays,
            pilotScope: ch.pilotScope || prev.pilotScope,
            areaMatchingNote: ch.areaMatchingNote || prev.areaMatchingNote,
            dataSensitivity: ch.dataSensitivity || prev.dataSensitivity,
            dataSharedDescription: ch.dataSharedDescription || prev.dataSharedDescription,
            ipOption: ch.ipOption || prev.ipOption,
            ipCustomNote: ch.ipCustomNote || "",
            acknowledgement: ch.acknowledgement || false,
            milestones: ch.milestoneTemplates && ch.milestoneTemplates.length > 0
              ? ch.milestoneTemplates.map((m: any) => ({
                  name: m.name || m.description?.split(":")[0] || "Milestone",
                  deliverable: m.deliverable || m.description || "",
                  acceptanceTest: m.acceptanceTest || m.expectedEvidence || "",
                  paymentPercent: m.paymentPercent || m.paymentPct || 0,
                  dueDayOffset: m.dueDayOffset || 30,
                }))
              : prev.milestones,
          }));
        }
      });
    }
  }, [taskTitle, departmentName]);

  // Autosave Draft implementation
  const autosaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const performSaveDraft = async (silent = false) => {
    setIsSaving(true);
    try {
      const res = await saveChallengeDraftAction({
        id: challengeId,
        ...formData,
      });
      if (res.challengeId && !challengeId) {
        setChallengeId(res.challengeId);
      }
      setLastSavedAt(
        new Intl.DateTimeFormat("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          timeZone: "Asia/Kolkata",
        }).format(new Date())
      );
      if (!silent) {
        setSuccessBanner("Draft saved successfully.");
        setTimeout(() => setSuccessBanner(null), 3000);
      }
    } catch (err: any) {
      if (!silent) {
        setErrorBanner(err.message || "Failed to save draft");
        setTimeout(() => setErrorBanner(null), 4000);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const triggerAutosave = () => {
    if (autosaveTimeoutRef.current) clearTimeout(autosaveTimeoutRef.current);
    autosaveTimeoutRef.current = setTimeout(() => {
      performSaveDraft(true);
    }, 2500);
  };

  // Field change handler
  const handleFieldChange = (name: string, value: any) => {
    setFormData((prev: any) => {
      const updated = { ...prev, [name]: value };

      // Section 3 Proposal recalculation default
      if (name === "pilotsToSelect") {
        const count = Number(value) || 1;
        updated.proposalsToEvaluate = Math.min(
          DEPARTMENT_CONFIG.maxLonglist,
          count * DEPARTMENT_CONFIG.longlistMultiplier
        );
      }

      return updated;
    });

    // Clear specific field error
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }

    triggerAutosave();
  };

  // Tag chip toggle
  const toggleAreaTag = (tag: string) => {
    const current = formData.areaTags || [];
    let updated;
    if (current.includes(tag)) {
      if (current.length === 1) return; // Keep at least 1
      updated = current.filter((t: string) => t !== tag);
    } else {
      if (current.length >= 3) return; // Max 3
      updated = [...current, tag];
    }
    handleFieldChange("areaTags", updated);
  };

  // Guardrail rows
  const handleGuardrailChange = (index: number, field: string, val: any) => {
    const list = [...formData.guardrails];
    list[index] = { ...list[index], [field]: val };
    handleFieldChange("guardrails", list);
  };

  const addGuardrail = () => {
    if (formData.guardrails.length >= 3) return;
    const list = [
      ...formData.guardrails,
      { name: "", direction: "AT_LEAST", value: "0", unit: "percent" },
    ];
    handleFieldChange("guardrails", list);
  };

  const removeGuardrail = (index: number) => {
    if (formData.guardrails.length <= 1) return;
    const list = formData.guardrails.filter((_: any, idx: number) => idx !== index);
    handleFieldChange("guardrails", list);
  };

  // Milestone rows
  const handleMilestoneChange = (index: number, field: string, val: any) => {
    const list = [...formData.milestones];
    list[index] = { ...list[index], [field]: val };
    handleFieldChange("milestones", list);
  };

  const addMilestone = () => {
    if (formData.milestones.length >= 5) return;
    const last = formData.milestones[formData.milestones.length - 1];
    const newOffset = last ? Math.min(formData.durationDays, Number(last.dueDayOffset) + 30) : 30;
    const list = [
      ...formData.milestones,
      {
        name: `Milestone ${formData.milestones.length + 1}`,
        deliverable: "",
        acceptanceTest: "",
        paymentPercent: 0,
        dueDayOffset: newOffset,
      },
    ];
    handleFieldChange("milestones", list);
  };

  const removeMilestone = (index: number) => {
    if (formData.milestones.length <= 2) return;
    const list = formData.milestones.filter((_: any, idx: number) => idx !== index);
    handleFieldChange("milestones", list);
  };

  // Topic-Aware, Section-Specific Demo Fill
  const handleDemoFill = (variantIndex: number) => {
    // 1. Identify active topic: respect user's currently entered title or task topic
    const fallbackTitles = [
      "Smart Traffic Flow Optimization",
      "Real-Time Municipal Water Quality & Distribution Leakage Detection",
      "Hospital Outpatient Department Wait Time Reduction",
    ];
    const userTitle = formData.title?.trim();
    const taskTitle = initialData?.title?.trim();
    const activeTopicTitle =
      userTitle && userTitle.length >= 3
        ? userTitle
        : taskTitle && taskTitle.length >= 3
        ? taskTitle
        : fallbackTitles[variantIndex % 3];

    // 2. Generate data tailored to this exact topic & department
    const topicData = generateDemoDataForTitle(
      activeTopicTitle,
      formData.department || "Municipal Corporation"
    );

    let patch: Partial<any> = {};

    // 3. Update ONLY the fields for the currently active section
    if (currentSection === 1) {
      patch = {
        ...(userTitle && userTitle.length >= 3 ? {} : { title: topicData.title }),
        areaTags: topicData.areaTags,
        problemDescription: topicData.problemDescription,
      };
    } else if (currentSection === 2) {
      patch = {
        measureName: topicData.measureName,
        measureUnit: topicData.measureUnit,
        measureUnitOther: topicData.measureUnitOther,
        baselineValue: String(topicData.baselineValue),
        baselineDate: topicData.baselineDate,
        baselineSource: topicData.baselineSource,
        targetValue: String(topicData.targetValue),
        measurementMethod: topicData.measurementMethod,
        guardrails: topicData.guardrails.map((g: any) => ({
          name: g.name,
          direction: g.direction,
          value: String(g.value),
          unit: g.unit,
        })),
      };
    } else if (currentSection === 3) {
      patch = {
        eligibilityLabel: topicData.eligibilityLabel,
        relaxationDecision: topicData.relaxationDecision,
        ruleBasis: topicData.ruleBasis,
        relaxationReason: topicData.relaxationReason,
        applicationsOpenAt: topicData.applicationsOpenAt,
        applicationsCloseAt: topicData.applicationsCloseAt,
        closeShortReason: topicData.closeShortReason,
        shortlistAnnounceBy: topicData.shortlistAnnounceBy,
        contactEmail: topicData.contactEmail,
        evaluationMethod: topicData.evaluationMethod,
        evaluationMethodOther: topicData.evaluationMethodOther || "",
        weightTechnical: topicData.weightTechnical,
        weightTeam: topicData.weightTeam,
        weightSecurity: topicData.weightSecurity,
        weightCost: topicData.weightCost,
        scoringGuideTechnical: topicData.scoringGuideTechnical,
        scoringGuideTeam: topicData.scoringGuideTeam,
        scoringGuideSecurity: topicData.scoringGuideSecurity,
        scoringGuideCost: topicData.scoringGuideCost,
        pilotsToSelect: topicData.pilotsToSelect,
        proposalsToEvaluate: topicData.proposalsToEvaluate,
      };
    } else if (currentSection === 4) {
      patch = {
        budgetCeiling: String(topicData.budgetCeiling),
        maxPerPilot: String(topicData.maxPerPilot),
        durationDays: topicData.durationDays,
        pilotScope: topicData.pilotScope,
        areaMatchingNote: topicData.areaMatchingNote,
        dataSensitivity: topicData.dataSensitivity,
        dataSharedDescription: topicData.dataSharedDescription,
        milestones: topicData.milestones.map((m: any) => ({
          name: m.name,
          deliverable: m.deliverable,
          acceptanceTest: m.acceptanceTest,
          paymentPercent: m.paymentPercent,
          dueDayOffset: m.dueDayOffset,
        })),
        ipOption: topicData.ipOption,
        ipCustomNote: topicData.ipCustomNote,
        acknowledgement: topicData.acknowledgement,
      };
    } else {
      // Section 5: Review
      patch = {
        ...(userTitle && userTitle.length >= 3 ? {} : { title: topicData.title }),
        areaTags: topicData.areaTags,
        problemDescription: topicData.problemDescription,
        measureName: topicData.measureName,
        measureUnit: topicData.measureUnit,
        measureUnitOther: topicData.measureUnitOther,
        baselineValue: String(topicData.baselineValue),
        baselineDate: topicData.baselineDate,
        baselineSource: topicData.baselineSource,
        targetValue: String(topicData.targetValue),
        measurementMethod: topicData.measurementMethod,
        guardrails: topicData.guardrails.map((g: any) => ({
          name: g.name,
          direction: g.direction,
          value: String(g.value),
          unit: g.unit,
        })),
        eligibilityLabel: topicData.eligibilityLabel,
        relaxationDecision: topicData.relaxationDecision,
        ruleBasis: topicData.ruleBasis,
        relaxationReason: topicData.relaxationReason,
        applicationsOpenAt: topicData.applicationsOpenAt,
        applicationsCloseAt: topicData.applicationsCloseAt,
        closeShortReason: topicData.closeShortReason,
        shortlistAnnounceBy: topicData.shortlistAnnounceBy,
        contactEmail: topicData.contactEmail,
        evaluationMethod: topicData.evaluationMethod,
        evaluationMethodOther: topicData.evaluationMethodOther || "",
        weightTechnical: topicData.weightTechnical,
        weightTeam: topicData.weightTeam,
        weightSecurity: topicData.weightSecurity,
        weightCost: topicData.weightCost,
        scoringGuideTechnical: topicData.scoringGuideTechnical,
        scoringGuideTeam: topicData.scoringGuideTeam,
        scoringGuideSecurity: topicData.scoringGuideSecurity,
        scoringGuideCost: topicData.scoringGuideCost,
        pilotsToSelect: topicData.pilotsToSelect,
        proposalsToEvaluate: topicData.proposalsToEvaluate,
        budgetCeiling: String(topicData.budgetCeiling),
        maxPerPilot: String(topicData.maxPerPilot),
        durationDays: topicData.durationDays,
        pilotScope: topicData.pilotScope,
        areaMatchingNote: topicData.areaMatchingNote,
        dataSensitivity: topicData.dataSensitivity,
        dataSharedDescription: topicData.dataSharedDescription,
        milestones: topicData.milestones.map((m: any) => ({
          name: m.name,
          deliverable: m.deliverable,
          acceptanceTest: m.acceptanceTest,
          paymentPercent: m.paymentPercent,
          dueDayOffset: m.dueDayOffset,
        })),
        ipOption: topicData.ipOption,
        ipCustomNote: topicData.ipCustomNote,
        acknowledgement: topicData.acknowledgement,
      };
    }

    setFormData((prev: any) => ({ ...prev, ...patch }));
    setFieldErrors((prev) => {
      const copy = { ...prev };
      Object.keys(patch).forEach((k) => delete copy[k]);
      return copy;
    });
    setSuccessBanner(`Filled demo data for Section ${currentSection} (${activeTopicTitle.slice(0, 32)}...)`);
    setTimeout(() => setSuccessBanner(null), 3000);
  };


  // Section 2 computed metric
  const baselineNum = parseFloat(formData.baselineValue);
  const targetNum = parseFloat(formData.targetValue);
  const changeRequiredText = computeChangeRequired(
    isNaN(baselineNum) ? null : baselineNum,
    isNaN(targetNum) ? null : targetNum
  );

  // Section 3 computed weights sum
  const weightsTotal =
    (Number(formData.weightTechnical) || 0) +
    (Number(formData.weightTeam) || 0) +
    (Number(formData.weightSecurity) || 0) +
    (Number(formData.weightCost) || 0);

  // Section 4 computed checks
  const budgetCeilingNum = parseInt(formData.budgetCeiling, 10) || 0;
  const maxPerPilotNum = parseInt(formData.maxPerPilot, 10) || 0;
  const totalCommitment = (Number(formData.pilotsToSelect) || 1) * maxPerPilotNum;
  const budgetCheckPass =
    budgetCeilingNum > 0 && maxPerPilotNum > 0 && totalCommitment <= budgetCeilingNum;

  const milestonesTotalPct = formData.milestones.reduce(
    (acc: number, m: any) => acc + (Number(m.paymentPercent) || 0),
    0
  );

  // Section Review Checklist verification
  const checklist = {
    section1: Boolean(
      formData.title?.length >= 10 &&
        formData.title?.length <= 120 &&
        formData.areaTags?.length >= 1 &&
        formData.problemDescription?.length >= 200 &&
        formData.problemDescription?.length <= 1500
    ),
    section2: Boolean(
      formData.measureName?.length >= 5 &&
        !isNaN(baselineNum) &&
        !isNaN(targetNum) &&
        baselineNum !== targetNum &&
        formData.measurementMethod?.length >= 50 &&
        formData.guardrails?.length >= 1 &&
        formData.guardrails?.every(
          (g: any) => g.name && g.direction && !isNaN(Number(g.value)) && g.unit
        )
    ),
    section3: Boolean(
      formData.relaxationReason?.length >= 20 &&
        formData.contactEmail &&
        weightsTotal === 100 &&
        Number(formData.weightCost) >= DEPARTMENT_CONFIG.minCostWeight &&
        formData.proposalsToEvaluate >= formData.pilotsToSelect
    ),
    section4: Boolean(
      budgetCheckPass &&
        milestonesTotalPct === 100 &&
        formData.pilotScope?.length >= 100 &&
        formData.acknowledgement === true &&
        (formData.pilotsToSelect <= 1 || (formData.areaMatchingNote?.length >= 20))
    ),
  };

  const allChecklistPass =
    checklist.section1 && checklist.section2 && checklist.section3 && checklist.section4;

  // Navigation handlers
  const validateCurrentSection = (): boolean => {
    const errs: Record<string, string> = {};

    if (currentSection === 1) {
      if (!formData.title || formData.title.length < 10) errs.title = "Title must be at least 10 characters";
      if (formData.title && formData.title.length > 120) errs.title = "Title must be at most 120 characters";
      if (!formData.areaTags || formData.areaTags.length === 0) errs.areaTags = "Select at least 1 area tag";
      if (!formData.problemDescription || formData.problemDescription.length < 200) {
        errs.problemDescription = `Description is too short (${formData.problemDescription?.length || 0}/200 min)`;
      }
      if (formData.problemDescription && formData.problemDescription.length > 1500) {
        errs.problemDescription = "Description must not exceed 1500 characters";
      }
    } else if (currentSection === 2) {
      if (!formData.measureName || formData.measureName.length < 5) errs.measureName = "Measure name must be at least 5 chars";
      if (formData.measureUnit === "other" && (!formData.measureUnitOther || formData.measureUnitOther.length < 2)) {
        errs.measureUnitOther = "Specify custom unit (2-30 chars)";
      }
      if (isNaN(baselineNum)) errs.baselineValue = "Enter a valid decimal baseline";
      if (isNaN(targetNum)) errs.targetValue = "Enter a valid decimal target";
      if (baselineNum === targetNum) errs.targetValue = "Target value must differ from baseline value";
      if (!formData.baselineSource || formData.baselineSource.length < 5) errs.baselineSource = "Baseline source required (min 5 chars)";
      if (!formData.measurementMethod || formData.measurementMethod.length < 50) {
        errs.measurementMethod = `Method must be at least 50 chars (${formData.measurementMethod?.length || 0}/50)`;
      }
      if (!formData.guardrails || formData.guardrails.length === 0) errs.guardrails = "At least 1 guardrail is required";
      formData.guardrails?.forEach((g: any, i: number) => {
        if (!g.name || g.name.length < 3) errs[`guardrail_${i}_name`] = "Guardrail name min 3 chars";
        if (isNaN(Number(g.value))) errs[`guardrail_${i}_value`] = "Enter decimal value";
        if (!g.unit) errs[`guardrail_${i}_unit`] = "Unit required";
      });
    } else if (currentSection === 3) {
      if (formData.relaxationDecision === "APPLY" && !formData.ruleBasis) errs.ruleBasis = "Select rule basis";
      if (!formData.relaxationReason || formData.relaxationReason.length < 20) {
        errs.relaxationReason = `Reason required for both choices (min 20 chars, current: ${formData.relaxationReason?.length || 0})`;
      }
      if (!formData.contactEmail || !formData.contactEmail.includes("@")) errs.contactEmail = "Valid contact email required";
      if (weightsTotal !== 100) errs.weightCost = `Weights must total 100% (currently ${weightsTotal}%)`;
      if (Number(formData.weightCost) < DEPARTMENT_CONFIG.minCostWeight) {
        errs.weightCost = `Cost weight must be at least ${DEPARTMENT_CONFIG.minCostWeight}%`;
      }
      if (Number(formData.proposalsToEvaluate) < Number(formData.pilotsToSelect)) {
        errs.proposalsToEvaluate = `Must be >= pilots to select (${formData.pilotsToSelect})`;
      }
    } else if (currentSection === 4) {
      if (!budgetCheckPass) errs.maxPerPilot = "pilotsToSelect × maxPerPilot cannot exceed Budget Ceiling";
      if (milestonesTotalPct !== 100) errs.milestones = `Milestones must total 100% (currently ${milestonesTotalPct}%)`;
      if (!formData.pilotScope || formData.pilotScope.length < 100) errs.pilotScope = "Pilot scope min 100 chars";
      if (formData.pilotsToSelect > 1 && (!formData.areaMatchingNote || formData.areaMatchingNote.length < 20)) {
        errs.areaMatchingNote = "Area matching note required when selecting multiple pilots (20-300 chars)";
      }
      if (formData.ipOption === "CUSTOM" && (!formData.ipCustomNote || formData.ipCustomNote.length < 20)) {
        errs.ipCustomNote = "Custom IP note required (20-300 chars)";
      }
      if (!formData.acknowledgement) errs.acknowledgement = "You must acknowledge this statement to proceed";
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const nextSection = () => {
    if (!validateCurrentSection()) {
      setErrorBanner("Please resolve field errors before continuing.");
      setTimeout(() => setErrorBanner(null), 3000);
      return;
    }
    setCurrentSection((s) => Math.min(5, s + 1));
    contentRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const prevSection = () => {
    setCurrentSection((s) => Math.max(1, s - 1));
    contentRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFinalSubmit = async () => {
    setIsSubmitting(true);
    setErrorBanner(null);
    try {
      const res = await submitChallengeAction({
        id: challengeId,
        ...formData,
      });
      router.push("/studio");
      router.refresh();
    } catch (err: any) {
      console.error(err);
      setErrorBanner(err.message || "Failed to submit challenge. Review checklist.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#FBF9F5] rounded-2xl sm:rounded-3xl shadow-sm border border-slate-200/90 overflow-hidden animate-in fade-in duration-300">
      
      {/* ========================================================= */}
      {/* 1. FIXED TOP HEADER */}
      {/* ========================================================= */}
      <div className="w-full shrink-0 bg-white border-b border-slate-200/90 p-3 sm:px-6 sm:py-3.5 space-y-2.5 z-10 shadow-2xs">
        
        {/* Returned draft alert banner (compact if present) */}
        {initialData?.returnRemarks && (
          <div className="bg-amber-50 border border-amber-300 rounded-xl p-2.5 text-amber-900 flex items-start gap-2.5 shadow-2xs">
            <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
            <div className="min-w-0">
              <span className="font-bold text-xs">Returned by Approver for Revision: </span>
              <span className="text-xs text-slate-800 font-medium">&ldquo;{initialData.returnRemarks}&rdquo;</span>
            </div>
          </div>
        )}

        {/* 5-Step Section Indicators (Tab Bar) */}
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5">
          {sectionMeta.map((s) => {
            const isActive = currentSection === s.num;
            const isPassed = currentSection > s.num;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => {
                  setCurrentSection(s.num);
                  contentRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className={`p-2 sm:p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#10334A] text-white border-[#10334A] shadow-sm ring-2 ring-orange-500/20"
                    : isPassed
                    ? "bg-emerald-50/80 text-emerald-900 border-emerald-200 hover:bg-emerald-100/70"
                    : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between mb-0.5">
                  <span className={`text-[10px] font-mono font-bold ${isActive ? "text-orange-300" : "text-slate-400"}`}>
                    0{s.num}
                  </span>
                  {isPassed && <Check size={11} className="text-emerald-600" />}
                </div>
                <div className="text-xs sm:text-sm font-bold truncate">{s.title}</div>
              </button>
            );
          })}
        </div>

        {/* Action Header Row: Title on Left, Demo Fill & Save on Right */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2 border-t border-slate-100">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-orange-600 bg-orange-50 px-2 py-0.5 rounded border border-orange-200">
                UDYAM SANDHI STUDIO
              </span>
              {lastSavedAt && (
                <span className="text-xs text-slate-400 font-mono flex items-center gap-1">
                  <Check size={12} className="text-emerald-500" /> Autosaved at {lastSavedAt}
                </span>
              )}
            </div>
            <h2 className="text-lg sm:text-xl md:text-2xl font-extrabold text-[#10334A] tracking-tight">
              {sectionMeta[currentSection - 1].fullTitle}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {currentSection < 5 && (
              <DemoFillButton
                onFill={(variantIndex) => handleDemoFill(variantIndex)}
              />
            )}

            <button
              type="button"
              onClick={() => performSaveDraft(false)}
              disabled={isSaving}
              className="flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm rounded-xl border border-slate-200 shadow-2xs transition-colors cursor-pointer"
            >
              <Save size={15} className={isSaving ? "animate-spin text-orange-600" : "text-slate-500"} />
              <span>{isSaving ? "Saving..." : "Save Draft"}</span>
            </button>
          </div>
        </div>

        {/* Error / Success Banners */}
        {errorBanner && (
          <div className="p-2.5 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 animate-in fade-in">
            <AlertCircle size={15} className="text-red-600 shrink-0" />
            <span>{errorBanner}</span>
          </div>
        )}
        {successBanner && (
          <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
            <span>{successBanner}</span>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* 2. SCROLLABLE MIDDLE CONTENT AREA */}
      {/* ========================================================= */}
      <div
        ref={contentRef}
        className="w-full flex-1 overflow-y-auto [scrollbar-gutter:stable] p-4 sm:p-8 space-y-8 bg-[#FBF9F5] overscroll-contain"
      >

      {/* ========================================================= */}
      {/* SECTION 1: WHAT IS THE PROBLEM? */}
      {/* ========================================================= */}
      {currentSection === 1 && (
        <section className="w-full space-y-6">
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-2xs space-y-6">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-[#10334A]">Section 1: Problem Definition</h3>
            </div>
            
            {/* Title */}
            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1">
                Challenge Title <span className="text-red-500">*</span>
              </label>
              <p className="text-xs text-slate-500 mb-2">Short descriptive summary of operational challenge (10–120 characters).</p>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => handleFieldChange("title", e.target.value)}
                maxLength={120}
                placeholder="e.g. Automated Municipal Solid Waste Route Optimization"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 bg-white"
              />
              <div className="flex justify-between items-center text-xs mt-1 text-slate-400">
                <span>{fieldErrors.title && <span className="text-red-600 font-medium">{fieldErrors.title}</span>}</span>
                <span>{formData.title?.length || 0}/120</span>
              </div>
            </div>

            {/* Department (Auto-filled, Read-only) */}
            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1">
                Department
              </label>
              <p className="text-xs text-slate-500 mb-2">Auto-filled based on your current government department assignment.</p>
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-100/80 text-slate-700 text-sm font-semibold">
                <Building size={16} className="text-slate-400" />
                <span>{formData.department}</span>
                <span className="ml-auto text-[11px] uppercase tracking-wider text-slate-400 font-mono font-bold">Read-Only</span>
              </div>
            </div>

            {/* Area Tags (1-3 Multi-Select Chips) */}
            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1">
                Area Tags <span className="text-red-500">*</span>
              </label>
              <p className="text-xs text-slate-500 mb-3">Select 1 to 3 domain sectors that apply to this operational problem.</p>
              <div className="flex flex-wrap gap-2">
                {DEPARTMENT_CONFIG.sectorList.map((tag) => {
                  const isSelected = formData.areaTags?.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleAreaTag(tag)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                        isSelected
                          ? "bg-orange-600 text-white border-orange-600 shadow-xs"
                          : "bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      {isSelected && <span className="mr-1">✓</span>}
                      {tag}
                    </button>
                  );
                })}
              </div>
              <div className="text-xs mt-2 text-slate-400">
                Selected: {formData.areaTags?.length || 0}/3 (Max 3)
                {fieldErrors.areaTags && <span className="text-red-600 font-medium ml-3">{fieldErrors.areaTags}</span>}
              </div>
            </div>

            {/* Problem Description with live char counter */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-sm font-bold text-slate-800">
                  Problem Description <span className="text-red-500">*</span>
                </label>
                <span className={`text-xs font-mono font-bold ${
                  formData.problemDescription?.length < 200 || formData.problemDescription?.length > 1500
                    ? "text-orange-600"
                    : "text-emerald-600"
                }`}>
                  {formData.problemDescription?.length || 0} / 1500 chars (min 200)
                </span>
              </div>
              <p className="text-xs text-slate-500 mb-2">
                Helper: What happens today, who is affected, what goes wrong?
              </p>
              <textarea
                value={formData.problemDescription}
                onChange={(e) => handleFieldChange("problemDescription", e.target.value)}
                maxLength={1500}
                rows={6}
                placeholder="Detail the daily operational friction, the affected citizens or field supervisors, and the exact failure point of current processes..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 bg-white resize-y"
              />
              {fieldErrors.problemDescription && (
                <p className="text-xs text-red-600 font-medium mt-1">{fieldErrors.problemDescription}</p>
              )}
            </div>

          </div>
        </section>
      )}

      {/* ========================================================= */}
      {/* SECTION 2: HOW WILL WE KNOW IT IS FIXED? */}
      {/* ========================================================= */}
      {currentSection === 2 && (
        <section className="w-full space-y-6">
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-2xs space-y-6">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-[#10334A]">Section 2: Metrics & Measurement</h3>
            </div>
            
            {/* Measure Name & Unit */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Primary Measure Name <span className="text-red-500">*</span>
                </label>
                <p className="text-xs text-slate-500 mb-2">Key operational metric to be improved (5–80 characters).</p>
                <input
                  type="text"
                  value={formData.measureName}
                  onChange={(e) => handleFieldChange("measureName", e.target.value)}
                  maxLength={80}
                  placeholder="e.g. Average route clearance time"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 bg-white"
                />
                {fieldErrors.measureName && (
                  <p className="text-xs text-red-600 font-medium mt-1">{fieldErrors.measureName}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Unit of Measurement <span className="text-red-500">*</span>
                </label>
                <p className="text-xs text-slate-500 mb-2">Standard metric unit.</p>
                <select
                  value={formData.measureUnit}
                  onChange={(e) => handleFieldChange("measureUnit", e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 bg-white"
                >
                  {MEASURE_UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u.charAt(0).toUpperCase() + u.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Custom Unit if other */}
            {formData.measureUnit === "other" && (
              <div className="p-4 bg-orange-50/50 rounded-xl border border-orange-200 animate-in fade-in">
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Specify Custom Unit <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.measureUnitOther}
                  onChange={(e) => handleFieldChange("measureUnitOther", e.target.value)}
                  maxLength={30}
                  placeholder="e.g. litres/sec, decibels, index"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                />
                {fieldErrors.measureUnitOther && (
                  <p className="text-xs text-red-600 font-medium mt-1">{fieldErrors.measureUnitOther}</p>
                )}
              </div>
            )}

            {/* Baseline Value, Date, and Target Value */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Baseline Value <span className="text-red-500">*</span>
                </label>
                <p className="text-xs text-slate-500 mb-2">Current audited value.</p>
                <input
                  type="number"
                  step="any"
                  inputMode="decimal"
                  value={formData.baselineValue}
                  onChange={(e) => handleFieldChange("baselineValue", e.target.value)}
                  placeholder="e.g. 4.0"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 bg-white font-mono"
                />
                {fieldErrors.baselineValue && (
                  <p className="text-xs text-red-600 font-medium mt-1">{fieldErrors.baselineValue}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Baseline Date <span className="text-red-500">*</span>
                </label>
                <p className="text-xs text-slate-500 mb-2">Cannot be in future.</p>
                <input
                  type="date"
                  max={new Date().toISOString().slice(0, 10)}
                  value={formData.baselineDate}
                  onChange={(e) => handleFieldChange("baselineDate", e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 bg-white"
                />
                {fieldErrors.baselineDate && (
                  <p className="text-xs text-red-600 font-medium mt-1">{fieldErrors.baselineDate}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Target Value <span className="text-red-500">*</span>
                </label>
                <p className="text-xs text-slate-500 mb-2">Must differ from baseline.</p>
                <input
                  type="number"
                  step="any"
                  inputMode="decimal"
                  value={formData.targetValue}
                  onChange={(e) => handleFieldChange("targetValue", e.target.value)}
                  placeholder="e.g. 2.5"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 bg-white font-mono"
                />
                {/* Live Computed Required Change Line */}
                <div className="mt-1.5 text-xs font-bold font-mono text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                  {changeRequiredText}
                </div>
                {fieldErrors.targetValue && (
                  <p className="text-xs text-red-600 font-medium mt-1">{fieldErrors.targetValue}</p>
                )}
              </div>
            </div>

            {/* Baseline Source (R - Logged-in visibility only) */}
            <div>
              <div className="flex items-center gap-2 mb-1">
                <label className="block text-sm font-bold text-slate-800">
                  Baseline Source / Evidence Reference <span className="text-red-500">*</span>
                </label>
                <span className="text-[10px] bg-slate-100 text-[#10334A] border border-slate-200 font-mono font-bold px-2 py-0.5 rounded">
                  R (Logged-in Only)
                </span>
              </div>
              <p className="text-xs text-slate-500 mb-2">Official report, dispatch log, or audit baseline source (5–150 chars).</p>
              <input
                type="text"
                value={formData.baselineSource}
                onChange={(e) => handleFieldChange("baselineSource", e.target.value)}
                maxLength={150}
                placeholder="e.g. Illustrative demo value, not an official statistic"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 bg-white"
              />
              {fieldErrors.baselineSource && (
                <p className="text-xs text-red-600 font-medium mt-1">{fieldErrors.baselineSource}</p>
              )}
            </div>

            {/* Measurement Method */}
            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1">
                Measurement Method <span className="text-red-500">*</span>
              </label>
              <p className="text-xs text-slate-500 mb-2">How will telemetry and field outcomes be calculated and audited (50–400 chars)?</p>
              <textarea
                value={formData.measurementMethod}
                onChange={(e) => handleFieldChange("measurementMethod", e.target.value)}
                maxLength={400}
                rows={3}
                placeholder="Describe how telemetry, API handshakes, and field audit inspections will independently verify the achievement..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 bg-white resize-y"
              />
              <div className="flex justify-between items-center text-xs mt-1 text-slate-400">
                <span>{fieldErrors.measurementMethod && <span className="text-red-600 font-medium">{fieldErrors.measurementMethod}</span>}</span>
                <span>{formData.measurementMethod?.length || 0}/400</span>
              </div>
            </div>

            {/* Guardrails (1-3 rows) */}
            <div className="pt-4 border-t border-slate-200">
              <div className="flex justify-between items-center mb-2">
                <div>
                  <h4 className="text-sm font-bold text-slate-800">Operational Guardrails <span className="text-red-500">*</span></h4>
                  <p className="text-xs text-slate-500">
                    Helper: Hitting the target by cutting corners does not count, e.g. street coverage at least 100%.
                  </p>
                </div>
                {formData.guardrails.length < 3 && (
                  <button
                    type="button"
                    onClick={addGuardrail}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 text-orange-700 hover:bg-orange-100 rounded-xl font-bold text-xs border border-orange-200 cursor-pointer"
                  >
                    <Plus size={14} /> Add Guardrail
                  </button>
                )}
              </div>

              <div className="space-y-3 mt-3">
                {formData.guardrails.map((g: any, i: number) => (
                  <div key={i} className="p-4 bg-slate-50 border border-slate-200 rounded-xl grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                    <div className="sm:col-span-5">
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Guardrail Name (3–60)</label>
                      <input
                        type="text"
                        value={g.name}
                        onChange={(e) => handleGuardrailChange(i, "name", e.target.value)}
                        placeholder="e.g. Street collection coverage"
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Direction</label>
                      <select
                        value={g.direction}
                        onChange={(e) => handleGuardrailChange(i, "direction", e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
                      >
                        <option value="AT_LEAST">At Least (≥)</option>
                        <option value="AT_MOST">At Most (≤)</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Value</label>
                      <input
                        type="number"
                        step="any"
                        value={g.value}
                        onChange={(e) => handleGuardrailChange(i, "value", e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white font-mono"
                      />
                    </div>
                    <div className="sm:col-span-2 flex items-center gap-2">
                      <div className="flex-1">
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Unit</label>
                        <input
                          type="text"
                          value={g.unit}
                          onChange={(e) => handleGuardrailChange(i, "unit", e.target.value)}
                          placeholder="percent"
                          className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
                        />
                      </div>
                      {formData.guardrails.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeGuardrail(i)}
                          className="mt-5 text-red-500 hover:text-red-700 p-1.5 cursor-pointer"
                          title="Remove guardrail"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </section>
      )}

      {/* ========================================================= */}
      {/* SECTION 3: WHO CAN APPLY AND HOW WILL WE CHOOSE? */}
      {/* ========================================================= */}
      {currentSection === 3 && (
        <section className="w-full space-y-6">
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-2xs space-y-6">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-[#10334A]">Section 3: Eligibility & Selection Criteria</h3>
            </div>
            
            {/* Eligibility Label & Relaxation Decision */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Target Eligibility
                </label>
                <p className="text-xs text-slate-500 mb-2">Standard statutory eligibility for sandbox pilots.</p>
                <div className="px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-slate-800 text-sm font-bold flex items-center justify-between">
                  <span>DPIIT-recognised startups</span>
                  <ShieldCheck size={18} className="text-emerald-600" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Startup Exemption (Turnover &amp; Experience) <span className="text-red-500">*</span>
                </label>
                <p className="text-xs text-slate-500 mb-2">Relax prior experience and turnover requirements?</p>
                <div className="flex gap-4 mt-2">
                  <label className="flex items-center gap-2 cursor-pointer font-bold text-sm text-slate-700">
                    <input
                      type="radio"
                      name="relaxationDecision"
                      value="APPLY"
                      checked={formData.relaxationDecision === "APPLY"}
                      onChange={() => handleFieldChange("relaxationDecision", "APPLY")}
                      className="w-4 h-4 text-orange-600"
                    />
                    Apply Exemption
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-bold text-sm text-slate-700">
                    <input
                      type="radio"
                      name="relaxationDecision"
                      value="DO_NOT_APPLY"
                      checked={formData.relaxationDecision === "DO_NOT_APPLY"}
                      onChange={() => handleFieldChange("relaxationDecision", "DO_NOT_APPLY")}
                      className="w-4 h-4 text-orange-600"
                    />
                    Do Not Apply
                  </label>
                </div>
              </div>
            </div>

            {/* Rule Basis (Required if APPLY) */}
            {formData.relaxationDecision === "APPLY" && (
              <div className="p-4 bg-blue-50/60 rounded-xl border border-blue-200 space-y-2 animate-in fade-in">
                <label className="block text-sm font-bold text-blue-900">
                  Statutory Rule Basis <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.ruleBasis}
                  onChange={(e) => handleFieldChange("ruleBasis", e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-blue-200 text-sm bg-white text-slate-800"
                >
                  {DEPARTMENT_CONFIG.ruleBasisOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                {fieldErrors.ruleBasis && (
                  <p className="text-xs text-red-600 font-medium">{fieldErrors.ruleBasis}</p>
                )}
              </div>
            )}

            {/* Relaxation Reason (A - Approver, owner, audit only) */}
            <div>
              <div className="flex items-center gap-2 mb-1">
                <label className="block text-sm font-bold text-slate-800">
                  Relaxation Reason <span className="text-red-500">*</span>
                </label>
                <span className="text-[10px] bg-red-100 text-red-800 font-mono font-bold px-2 py-0.5 rounded">
                  A (Owner, Approver &amp; Audit Only)
                </span>
              </div>
              <p className="text-xs text-slate-500 mb-2">
                Mandatory justification recorded for BOTH choices (20–300 characters).
              </p>
              <textarea
                value={formData.relaxationReason}
                onChange={(e) => handleFieldChange("relaxationReason", e.target.value)}
                maxLength={300}
                rows={2}
                placeholder="State the regulatory justification for applying or waiving traditional procurement exemptions..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 bg-white"
              />
              <div className="flex justify-between items-center text-xs mt-1 text-slate-400">
                <span>{fieldErrors.relaxationReason && <span className="text-red-600 font-medium">{fieldErrors.relaxationReason}</span>}</span>
                <span>{formData.relaxationReason?.length || 0}/300 (min 20)</span>
              </div>
            </div>

            {/* Dates: Applications Open, Close, Shortlist Announce */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Applications Open At <span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  value={formData.applicationsOpenAt}
                  onChange={(e) => handleFieldChange("applicationsOpenAt", e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Applications Close At <span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  value={formData.applicationsCloseAt}
                  onChange={(e) => handleFieldChange("applicationsCloseAt", e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Shortlist Announcement <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={formData.shortlistAnnounceBy}
                  onChange={(e) => handleFieldChange("shortlistAnnounceBy", e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                />
              </div>
            </div>

            {/* closeShortReason if window < 21 days */}
            {fieldErrors.closeShortReason || (
              (() => {
                const o = new Date(formData.applicationsOpenAt).getTime();
                const c = new Date(formData.applicationsCloseAt).getTime();
                const days = (c - o) / (1000 * 60 * 60 * 24);
                return days < DEPARTMENT_CONFIG.defaultWindowDays;
              })() && (
                <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 space-y-1 animate-in fade-in">
                  <label className="block text-sm font-bold text-amber-900">
                    Reason for Short Window (&lt; {DEPARTMENT_CONFIG.defaultWindowDays} Days) <span className="text-red-500">*</span>
                  </label>
                  <p className="text-xs text-amber-700 mb-2">Mandatory procurement justification for expedited application window (20–200 chars).</p>
                  <input
                    type="text"
                    value={formData.closeShortReason}
                    onChange={(e) => handleFieldChange("closeShortReason", e.target.value)}
                    maxLength={200}
                    placeholder="e.g. Urgent seasonal monsoon operational deployment required by civic authority."
                    className="w-full px-4 py-2 text-xs rounded-lg border border-amber-300 bg-white"
                  />
                  {fieldErrors.closeShortReason && (
                    <p className="text-xs text-red-600 font-medium">{fieldErrors.closeShortReason}</p>
                  )}
                </div>
              )
            )}

            {/* Contact Email & Evaluation Method */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Contact Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={formData.contactEmail}
                  onChange={(e) => handleFieldChange("contactEmail", e.target.value)}
                  placeholder="contact@dept.gov.in"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                />
                {fieldErrors.contactEmail && (
                  <p className="text-xs text-red-600 font-medium mt-1">{fieldErrors.contactEmail}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Evaluation Method <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.evaluationMethod}
                  onChange={(e) => handleFieldChange("evaluationMethod", e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {EVALUATION_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {formData.evaluationMethod === "Other" && (
              <div className="p-4 bg-orange-50/50 rounded-xl border border-orange-200">
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Describe Evaluation Method (10–200) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.evaluationMethodOther}
                  onChange={(e) => handleFieldChange("evaluationMethodOther", e.target.value)}
                  maxLength={200}
                  placeholder="Explain authorized alternate evaluation methodology..."
                  className="w-full px-4 py-2 text-xs rounded-lg border border-slate-200 bg-white"
                />
              </div>
            )}

            {/* Weights: Technical, Team, Security, Cost */}
            <div className="pt-4 border-t border-slate-200">
              <div className="flex justify-between items-center mb-3">
                <div>
                  <h4 className="text-sm font-bold text-slate-800">
                    Published Evaluation Weights (QCBS) <span className="text-red-500">*</span>
                  </h4>
                  <p className="text-xs text-slate-500">
                    Must total exactly 100%. Each ≥ 5%. Cost weight must be ≥ {DEPARTMENT_CONFIG.minCostWeight}%.
                  </p>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-mono font-bold border ${
                  weightsTotal === 100 ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-red-50 text-red-800 border-red-200"
                }`}>
                  Live Total: {weightsTotal}%
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Technical approach</label>
                  <input
                    type="number"
                    min={5}
                    max={85}
                    value={formData.weightTechnical}
                    onChange={(e) => handleFieldChange("weightTechnical", e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Team capability &amp; plan</label>
                  <input
                    type="number"
                    min={5}
                    max={85}
                    value={formData.weightTeam}
                    onChange={(e) => handleFieldChange("weightTeam", e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Security &amp; data handling</label>
                  <input
                    type="number"
                    min={5}
                    max={85}
                    value={formData.weightSecurity}
                    onChange={(e) => handleFieldChange("weightSecurity", e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Cost (Min {DEPARTMENT_CONFIG.minCostWeight}%)</label>
                  <input
                    type="number"
                    min={DEPARTMENT_CONFIG.minCostWeight}
                    max={95}
                    value={formData.weightCost}
                    onChange={(e) => handleFieldChange("weightCost", e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white font-mono font-bold"
                  />
                </div>
              </div>
              {fieldErrors.weightCost && (
                <p className="text-xs text-red-600 font-medium mt-1">{fieldErrors.weightCost}</p>
              )}
            </div>

            {/* Scoring Guides */}
            <div className="pt-4 border-t border-slate-200 space-y-4">
              <h4 className="text-sm font-bold text-slate-800">Scoring Guides (Prefilled &amp; Editable)</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Technical Rubric (50–400)</label>
                  <textarea
                    rows={3}
                    maxLength={400}
                    value={formData.scoringGuideTechnical}
                    onChange={(e) => handleFieldChange("scoringGuideTechnical", e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white resize-y"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Team Capability Rubric (50–400)</label>
                  <textarea
                    rows={3}
                    maxLength={400}
                    value={formData.scoringGuideTeam}
                    onChange={(e) => handleFieldChange("scoringGuideTeam", e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white resize-y"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Security Rubric (50–400)</label>
                  <textarea
                    rows={3}
                    maxLength={400}
                    value={formData.scoringGuideSecurity}
                    onChange={(e) => handleFieldChange("scoringGuideSecurity", e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white resize-y"
                  />
                </div>
              </div>

              <div className="p-3 bg-slate-100/80 rounded-xl border border-slate-200 text-xs flex items-center justify-between">
                <span className="font-bold text-slate-700">Cost Scoring Formula:</span>
                <span className="font-mono text-slate-600">{DEFAULT_SCORING_GUIDES.cost}</span>
                <span className="text-[10px] text-slate-400 font-mono">Fixed read-only</span>
              </div>
            </div>

            {/* Pilot selection counts & ranking tie note */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-200">
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Pilots to Select (1–5) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={formData.pilotsToSelect}
                  onChange={(e) => handleFieldChange("pilotsToSelect", e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white font-mono"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Proposals to Evaluate (Longlist Size) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min={formData.pilotsToSelect}
                  max={20}
                  value={formData.proposalsToEvaluate}
                  onChange={(e) => handleFieldChange("proposalsToEvaluate", e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white font-mono"
                />
              </div>
            </div>

            <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl text-xs text-blue-900 font-medium">
              ℹ️ Ranking note: Ranking is by weighted score. Ties go to the higher technical score, then the earlier submission.
            </div>

          </div>
        </section>
      )}

      {/* ========================================================= */}
      {/* SECTION 4: WHAT WILL THE TRIAL LOOK LIKE? */}
      {/* ========================================================= */}
      {currentSection === 4 && (
        <section className="w-full space-y-6">
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-2xs space-y-6">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-[#10334A]">Section 4: Sandbox Trial & Milestone Design</h3>
            </div>
            
            {/* Budget Ceiling & Max Per Pilot */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Budget Ceiling (INR) <span className="text-red-500">*</span>
                </label>
                <p className="text-xs text-slate-500 mb-1">Total allocated trial fund.</p>
                <input
                  type="number"
                  step="1"
                  inputMode="numeric"
                  value={formData.budgetCeiling}
                  onChange={(e) => handleFieldChange("budgetCeiling", e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white font-mono font-bold"
                />
                <div className="text-xs font-mono font-bold text-orange-700 mt-1">
                  = {formatINR(formData.budgetCeiling)}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Max Bid Per Pilot (INR) <span className="text-red-500">*</span>
                </label>
                <p className="text-xs text-slate-500 mb-1">Helper: Bids above this are invalid.</p>
                <input
                  type="number"
                  step="1"
                  inputMode="numeric"
                  value={formData.maxPerPilot}
                  onChange={(e) => handleFieldChange("maxPerPilot", e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white font-mono font-bold"
                />
                <div className="text-xs font-mono font-bold text-orange-700 mt-1">
                  = {formatINR(formData.maxPerPilot)}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Duration (Days) <span className="text-red-500">*</span>
                </label>
                <p className="text-xs text-slate-500 mb-1">15 to 180 days (default 90).</p>
                <input
                  type="number"
                  min={15}
                  max={180}
                  value={formData.durationDays}
                  onChange={(e) => handleFieldChange("durationDays", e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white font-mono"
                />
              </div>
            </div>

            {/* Live budget check notification */}
            <div className={`p-3 rounded-xl border text-xs font-medium flex items-center justify-between ${
              budgetCheckPass ? "bg-emerald-50 text-emerald-900 border-emerald-200" : "bg-red-50 text-red-900 border-red-200"
            }`}>
              <span>
                Calculation: {formData.pilotsToSelect} pilot(s) × {formatINR(formData.maxPerPilot)} = {formatINR(totalCommitment)}
              </span>
              <span className="font-bold">
                {budgetCheckPass ? "✓ Within Budget Ceiling" : `⚠️ Exceeds Budget Ceiling by ${formatINR(totalCommitment - budgetCeilingNum)}`}
              </span>
            </div>

            {/* Pilot Scope */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-sm font-bold text-slate-800">
                  Pilot Scope (100–600 chars) <span className="text-red-500">*</span>
                </label>
                <span className="text-xs font-mono text-slate-400">{formData.pilotScope?.length || 0}/600</span>
              </div>
              <textarea
                value={formData.pilotScope}
                onChange={(e) => handleFieldChange("pilotScope", e.target.value)}
                maxLength={600}
                rows={3}
                placeholder="Specify the testing location, vehicle count, hardware sample, or operational zone where the trial occurs..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white resize-y"
              />
              {fieldErrors.pilotScope && (
                <p className="text-xs text-red-600 font-medium mt-1">{fieldErrors.pilotScope}</p>
              )}
            </div>

            {/* Area Matching Note (shown & required only if pilotsToSelect > 1) */}
            {formData.pilotsToSelect > 1 && (
              <div className="p-4 bg-amber-50/60 rounded-xl border border-amber-200 space-y-1 animate-in fade-in">
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-bold text-amber-900">
                    Area Matching Note (20–300 chars) <span className="text-red-500">*</span>
                  </label>
                  <span className="text-xs font-mono text-amber-700">{formData.areaMatchingNote?.length || 0}/300</span>
                </div>
                <p className="text-xs text-amber-700 mb-1">
                  Since multiple pilots will be selected, explain how wards or testing zones are matched without overlapping.
                </p>
                <textarea
                  value={formData.areaMatchingNote}
                  onChange={(e) => handleFieldChange("areaMatchingNote", e.target.value)}
                  maxLength={300}
                  rows={2}
                  placeholder="e.g. Ward A and Ward B assigned sequentially based on highest technical ranking..."
                  className="w-full px-4 py-2 text-xs rounded-xl border border-amber-300 bg-white"
                />
                {fieldErrors.areaMatchingNote && (
                  <p className="text-xs text-red-600 font-medium">{fieldErrors.areaMatchingNote}</p>
                )}
              </div>
            )}

            {/* Data Sensitivity & Shared Description */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Data Sensitivity <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.dataSensitivity}
                  onChange={(e) => handleFieldChange("dataSensitivity", e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {DATA_SENSITIVITIES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <div className="flex items-center gap-2 mb-1">
                  <label className="block text-sm font-bold text-slate-800">
                    Data Shared Description (Optional, max 300)
                  </label>
                  <span className="text-[10px] bg-slate-100 text-[#10334A] border border-slate-200 font-mono font-bold px-2 py-0.5 rounded">
                    R (Logged-in Only)
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={300}
                  value={formData.dataSharedDescription}
                  onChange={(e) => handleFieldChange("dataSharedDescription", e.target.value)}
                  placeholder="No datasets are exposed by this form. Summarize sandboxed data access..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                />
              </div>
            </div>

            {/* Milestones (2-5 rows) */}
            <div className="pt-4 border-t border-slate-200">
              <div className="flex justify-between items-center mb-2">
                <div>
                  <h4 className="text-sm font-bold text-slate-800">
                    Pilot Milestones (2–5 stages) <span className="text-red-500">*</span>
                  </h4>
                  <p className="text-xs text-slate-500">
                    Helper: Percentages become payable only through the signed pilot agreement.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className={`px-3 py-1 rounded-full text-xs font-mono font-bold border ${
                    milestonesTotalPct === 100 ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-red-50 text-red-800 border-red-200"
                  }`}>
                    Payment Total: {milestonesTotalPct}%
                  </div>
                  {formData.milestones.length < 5 && (
                    <button
                      type="button"
                      onClick={addMilestone}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 text-orange-700 hover:bg-orange-100 rounded-xl font-bold text-xs border border-orange-200 cursor-pointer"
                    >
                      <Plus size={14} /> Add Milestone
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-4 mt-3">
                {formData.milestones.map((m: any, i: number) => (
                  <div key={i} className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-800 text-xs">Stage 0{i + 1}</span>
                      {formData.milestones.length > 2 && (
                        <button
                          type="button"
                          onClick={() => removeMilestone(i)}
                          className="text-red-500 hover:text-red-700 text-xs flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 size={13} /> Remove
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                      <div className="sm:col-span-6">
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Milestone Name (3–60)</label>
                        <input
                          type="text"
                          value={m.name}
                          onChange={(e) => handleMilestoneChange(i, "name", e.target.value)}
                          placeholder="e.g. Integration"
                          className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Payment Percent (%)</label>
                        <input
                          type="number"
                          min={1}
                          max={100}
                          value={m.paymentPercent}
                          onChange={(e) => handleMilestoneChange(i, "paymentPercent", e.target.value)}
                          className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white font-mono"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Due Day Offset (≤ {formData.durationDays})</label>
                        <input
                          type="number"
                          min={1}
                          max={formData.durationDays}
                          value={m.dueDayOffset}
                          onChange={(e) => handleMilestoneChange(i, "dueDayOffset", e.target.value)}
                          className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Deliverable (20–300 chars)</label>
                        <textarea
                          rows={2}
                          maxLength={300}
                          value={m.deliverable}
                          onChange={(e) => handleMilestoneChange(i, "deliverable", e.target.value)}
                          placeholder="Hardware, software artifact, or operational logs delivered..."
                          className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white resize-y"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Acceptance Test (20–300 chars)</label>
                        <textarea
                          rows={2}
                          maxLength={300}
                          value={m.acceptanceTest}
                          onChange={(e) => handleMilestoneChange(i, "acceptanceTest", e.target.value)}
                          placeholder="Objective verification test criteria to approve this milestone..."
                          className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white resize-y"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* IP Option */}
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <label className="block text-sm font-bold text-slate-800">
                Intellectual Property (IP) Framework <span className="text-red-500">*</span>
              </label>
              <div className="space-y-2">
                <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                  <input
                    type="radio"
                    name="ipOption"
                    value="OPTION_A"
                    checked={formData.ipOption === "OPTION_A"}
                    onChange={() => handleFieldChange("ipOption", "OPTION_A")}
                    className="mt-0.5 text-orange-600"
                  />
                  <div className="text-xs">
                    <span className="font-bold text-slate-800">Option A: </span>
                    <span className="text-slate-600">Startup keeps background IP; department gets a use licence.</span>
                  </div>
                </label>
                <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                  <input
                    type="radio"
                    name="ipOption"
                    value="OPTION_B"
                    checked={formData.ipOption === "OPTION_B"}
                    onChange={() => handleFieldChange("ipOption", "OPTION_B")}
                    className="mt-0.5 text-orange-600"
                  />
                  <div className="text-xs">
                    <span className="font-bold text-slate-800">Option B: </span>
                    <span className="text-slate-600">Joint ownership of pilot outputs only; background IP unaffected.</span>
                  </div>
                </label>
                <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                  <input
                    type="radio"
                    name="ipOption"
                    value="CUSTOM"
                    checked={formData.ipOption === "CUSTOM"}
                    onChange={() => handleFieldChange("ipOption", "CUSTOM")}
                    className="mt-0.5 text-orange-600"
                  />
                  <div className="text-xs flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800">Custom IP Option</span>
                      <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full border border-amber-200">
                        Needs legal review
                      </span>
                    </div>
                    <span className="text-slate-600">Department customized IP terms.</span>
                  </div>
                </label>
              </div>

              {formData.ipOption === "CUSTOM" && (
                <div className="p-4 bg-amber-50 rounded-xl border border-amber-200">
                  <label className="block text-xs font-bold text-amber-900 mb-1">
                    Custom IP Note (20–300 chars) <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={2}
                    maxLength={300}
                    value={formData.ipCustomNote}
                    onChange={(e) => handleFieldChange("ipCustomNote", e.target.value)}
                    placeholder="Describe custom IP terms for department legal counsel review..."
                    className="w-full px-3 py-2 text-xs rounded-lg border border-amber-300 bg-white"
                  />
                </div>
              )}
            </div>

            {/* Mandatory Statutory Acknowledgement Checkbox */}
            <div className="pt-4 border-t border-slate-200">
              <label className="flex items-start gap-3 p-4 rounded-xl border border-orange-200 bg-orange-50/50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.acknowledgement}
                  onChange={(e) => handleFieldChange("acknowledgement", e.target.checked)}
                  className="mt-0.5 w-4 h-4 text-orange-600 rounded border-slate-300 focus:ring-orange-500"
                />
                <span className="text-xs font-semibold text-slate-800 leading-relaxed">
                  {REQUIRED_ACKNOWLEDGEMENT_TEXT}
                </span>
              </label>
              {fieldErrors.acknowledgement && (
                <p className="text-xs text-red-600 font-medium mt-1">{fieldErrors.acknowledgement}</p>
              )}
            </div>

          </div>
        </section>
      )}

      {/* ========================================================= */}
      {/* SECTION 5: REVIEW SCREEN AND CHECKLIST */}
      {/* ========================================================= */}
      {currentSection === 5 && (
        <section className="w-full space-y-6">
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-2xs space-y-6">
            
            {/* Checklist Box */}
            <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
              <h3 className="font-extrabold text-[#10334A] text-sm uppercase tracking-wider">
                Submission Pre-Flight Checklist
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className={`p-3 rounded-xl border flex items-center justify-between ${
                  checklist.section1 ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-red-50 text-red-800 border-red-200"
                }`}>
                  <span className="font-bold">1. Problem Definition Complete</span>
                  {checklist.section1 ? <Check size={16} className="text-emerald-600" /> : <AlertCircle size={16} className="text-red-600" />}
                </div>

                <div className={`p-3 rounded-xl border flex items-center justify-between ${
                  checklist.section2 ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-red-50 text-red-800 border-red-200"
                }`}>
                  <span className="font-bold">2. Target Metrics &amp; Guardrails Complete</span>
                  {checklist.section2 ? <Check size={16} className="text-emerald-600" /> : <AlertCircle size={16} className="text-red-600" />}
                </div>

                <div className={`p-3 rounded-xl border flex items-center justify-between ${
                  checklist.section3 ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-red-50 text-red-800 border-red-200"
                }`}>
                  <span className="font-bold">3. Evaluation Weights Total 100%</span>
                  {checklist.section3 ? <Check size={16} className="text-emerald-600" /> : <AlertCircle size={16} className="text-red-600" />}
                </div>

                <div className={`p-3 rounded-xl border flex items-center justify-between ${
                  checklist.section4 ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-red-50 text-red-800 border-red-200"
                }`}>
                  <span className="font-bold">4. Budget &amp; Milestones (100%) Pass</span>
                  {checklist.section4 ? <Check size={16} className="text-emerald-600" /> : <AlertCircle size={16} className="text-red-600" />}
                </div>
              </div>

              {!allChecklistPass && (
                <p className="text-xs text-red-600 font-semibold pt-1">
                  Submission is locked until all checklist conditions pass. Click any "Edit" link below to resolve missing fields.
                </p>
              )}
            </div>

            {/* Grouped Summary with Section Edit Links */}
            <div className="space-y-4">
              
              {/* Group 1: Problem */}
              <div className="p-5 border border-slate-200 rounded-2xl bg-white space-y-2">
                <div className="flex justify-between items-center border-b pb-2">
                  <h4 className="font-bold text-[#10334A] text-sm">Section 1: Problem Summary</h4>
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentSection(1);
                      contentRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="text-xs text-orange-600 font-bold hover:underline cursor-pointer"
                  >
                    Edit Section 1
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div><strong className="text-slate-500">Title:</strong> <span className="font-bold text-slate-800">{formData.title}</span></div>
                  <div><strong className="text-slate-500">Department:</strong> <span className="font-bold text-slate-800">{formData.department}</span></div>
                  <div className="sm:col-span-2"><strong className="text-slate-500">Area Tags:</strong> <span className="font-bold text-slate-800">{formData.areaTags?.join(", ")}</span></div>
                  <div className="sm:col-span-2"><strong className="text-slate-500">Description:</strong> <p className="text-slate-700 mt-0.5 line-clamp-3">{formData.problemDescription}</p></div>
                </div>
              </div>

              {/* Group 2: Metrics */}
              <div className="p-5 border border-slate-200 rounded-2xl bg-white space-y-2">
                <div className="flex justify-between items-center border-b pb-2">
                  <h4 className="font-bold text-[#10334A] text-sm">Section 2: Metric Baseline &amp; Guardrails</h4>
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentSection(2);
                      contentRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="text-xs text-orange-600 font-bold hover:underline cursor-pointer"
                  >
                    Edit Section 2
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <div><strong className="text-slate-500">Measure Name:</strong> <span className="font-bold text-slate-800">{formData.measureName}</span></div>
                  <div><strong className="text-slate-500">Baseline:</strong> <span className="font-bold text-slate-800">{formData.baselineValue} {formData.measureUnit}</span></div>
                  <div><strong className="text-slate-500">Target:</strong> <span className="font-bold text-slate-800">{formData.targetValue} {formData.measureUnit}</span></div>
                  <div className="sm:col-span-3 text-emerald-700 font-bold font-mono">{changeRequiredText}</div>
                  <div className="sm:col-span-3">
                    <strong className="text-slate-500">Guardrails:</strong>
                    <ul className="list-disc pl-4 mt-1 space-y-0.5">
                      {formData.guardrails.map((g: any, idx: number) => (
                        <li key={idx} className="text-slate-700">
                          {g.name}: {g.direction === "AT_LEAST" ? "≥" : "≤"} {g.value} {g.unit}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Group 3: Eligibility */}
              <div className="p-5 border border-slate-200 rounded-2xl bg-white space-y-2">
                <div className="flex justify-between items-center border-b pb-2">
                  <h4 className="font-bold text-[#10334A] text-sm">Section 3: Eligibility &amp; Weighted Rubric</h4>
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentSection(3);
                      contentRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="text-xs text-orange-600 font-bold hover:underline cursor-pointer"
                  >
                    Edit Section 3
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div><strong className="text-slate-500">Exemption Decision:</strong> <span className="font-bold text-slate-800">{formData.relaxationDecision}</span></div>
                  <div><strong className="text-slate-500">Rule Basis:</strong> <span className="font-bold text-slate-800">{formData.ruleBasis || "N/A"}</span></div>
                  <div><strong className="text-slate-500">Weights Breakdown:</strong> <span className="font-bold text-slate-800">{formData.weightTechnical}% Tech / {formData.weightTeam}% Team / {formData.weightSecurity}% Security / {formData.weightCost}% Cost</span></div>
                  <div><strong className="text-slate-500">Pilots / Proposals:</strong> <span className="font-bold text-slate-800">{formData.pilotsToSelect} Pilots / {formData.proposalsToEvaluate} Proposals</span></div>
                </div>
              </div>

              {/* Group 4: Trial */}
              <div className="p-5 border border-slate-200 rounded-2xl bg-white space-y-2">
                <div className="flex justify-between items-center border-b pb-2">
                  <h4 className="font-bold text-[#10334A] text-sm">Section 4: Trial Budget &amp; Milestones</h4>
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentSection(4);
                      contentRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="text-xs text-orange-600 font-bold hover:underline cursor-pointer"
                  >
                    Edit Section 4
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <div><strong className="text-slate-500">Budget Ceiling:</strong> <span className="font-bold text-slate-800">{formatINR(formData.budgetCeiling)}</span></div>
                  <div><strong className="text-slate-500">Max Per Pilot:</strong> <span className="font-bold text-slate-800">{formatINR(formData.maxPerPilot)}</span></div>
                  <div><strong className="text-slate-500">Duration:</strong> <span className="font-bold text-slate-800">{formData.durationDays} Days</span></div>
                  <div className="sm:col-span-3">
                    <strong className="text-slate-500">Milestones ({formData.milestones.length}):</strong>
                    <ul className="list-disc pl-4 mt-1 space-y-0.5">
                      {formData.milestones.map((m: any, idx: number) => (
                        <li key={idx} className="text-slate-700">
                          {m.name} ({m.paymentPercent}%, Day {m.dueDayOffset}): {m.deliverable}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

            </div>

          </div>
        </section>
      )}

      </div>

      {/* ========================================================= */}
      {/* 3. FIXED BOTTOM FOOTER NAVIGATION */}
      {/* ========================================================= */}
      <div className="w-full shrink-0 bg-white border-t border-slate-200/90 px-4 py-3 sm:px-6 sm:py-3.5 flex items-center justify-between z-10 shadow-xs">
        <button
          type="button"
          onClick={prevSection}
          disabled={currentSection === 1}
          className="flex items-center gap-1.5 px-5 py-2 border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-xs sm:text-sm cursor-pointer"
        >
          <ArrowLeft size={15} />
          <span>Back</span>
        </button>

        <div className="text-xs font-semibold text-slate-500 hidden sm:flex items-center gap-2">
          <span>Step {currentSection} of 5</span>
          <span>•</span>
          <span className="text-slate-700 font-bold">{sectionMeta[currentSection - 1].title}</span>
          {lastSavedAt && (
            <>
              <span>•</span>
              <span className="text-slate-400 font-mono flex items-center gap-1">
                <Check size={11} className="text-emerald-500" /> Saved {lastSavedAt}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {currentSection < 5 ? (
            <button
              type="button"
              onClick={nextSection}
              className="flex items-center gap-2 px-6 py-2 bg-[#10334A] hover:bg-[#1a4a6b] text-white font-bold rounded-xl transition-all shadow-sm text-xs sm:text-sm cursor-pointer"
            >
              <span>Next: {sectionMeta[currentSection].title}</span>
              <ArrowRight size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinalSubmit}
              disabled={!allChecklistPass || isSubmitting}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold transition-all shadow-md text-xs sm:text-sm cursor-pointer ${
                allChecklistPass && !isSubmitting
                  ? "bg-orange-600 hover:bg-orange-700 text-white shadow-orange-600/30"
                  : "bg-slate-300 text-slate-500 cursor-not-allowed shadow-none"
              }`}
            >
              <span>{isSubmitting ? "Submitting Challenge..." : "Submit for Administrative Review"}</span>
              <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>

    </div>
  );
}
