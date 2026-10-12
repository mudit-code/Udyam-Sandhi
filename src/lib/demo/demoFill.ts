/**
 * Pure generator functions for Demo Fill functionality across all forms with 4+ inputs.
 * Each generator provides 3 deterministic variants cycling in a fixed order.
 */

// Helper to compute dates relative to today (never in the past)
export function getRelativeDate(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().split("T")[0];
}

export function getRelativePastDate(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split("T")[0];
}

// -------------------------------------------------------------
// 1. CHALLENGE WIZARD (Sections 1, 2, 3, 4)
// -------------------------------------------------------------
export function getChallengeWizardDemoVariant(variantIndex: number) {
  const idx = variantIndex % 3;

  if (idx === 0) {
    // Variant 1: Ward Waste Route
    return {
      title: "Ward Solid Waste Route Optimization",
      department: "Municipal Corporation of Greater Mumbai (BMC)",
      areaTags: ["Waste & Sanitation"],
      problemDescription:
        "Municipal solid waste collection across Zone 4 suffers from significant vehicle route redundancy, resulting in high diesel expenditure and erratic morning collection schedules that leave communal waste bins overflowing across high-density residential wards. Sanitation workers face unpredictable shifts, while citizens experience uncollected organic waste for days during monsoon conditions.",
      
      measureName: "Average Ward Route Clearance Time",
      measureUnit: "hours",
      measureUnitOther: "",
      baselineValue: 4.0,
      baselineDate: getRelativePastDate(45),
      baselineSource: "Illustrative demo value, not an official statistic",
      targetValue: 2.5,
      measurementMethod:
        "Automated GPS telemetry log verification cross-referenced with RFID sensor bin clearance timestamp logs across all 18 primary ward collection routes.",
      guardrails: [
        {
          name: "Street Coverage Ratio",
          direction: "AT_LEAST",
          value: 100,
          unit: "percent",
        },
      ],

      eligibilityLabel: "DPIIT-recognised startups",
      relaxationDecision: "APPLY",
      ruleBasis: "Maharashtra State Innovative Startup Policy 2018",
      relaxationReason:
        "Startups bring advanced IoT sensor telemetry and dynamic route-planning algorithms that require relaxation of legacy multi-year municipal fleet tendering criteria.",
      applicationsOpenAt: getRelativeDate(0),
      applicationsCloseAt: getRelativeDate(21),
      closeShortReason: "",
      shortlistAnnounceBy: getRelativeDate(28),
      contactEmail: "sanitation.innovate@gov.in",
      evaluationMethod: "Weighted quality + cost (QCBS)",
      weightTechnical: 50,
      weightTeam: 20,
      weightSecurity: 10,
      weightCost: 20,
      scoringGuideTechnical:
        "Depth of IoT sensor durability and dynamic vehicle rerouting algorithms under congested urban traffic constraints.",
      scoringGuideTeam:
        "Skills for this problem and how realistic the delivery plan is. Lack of prior government work must not lower the score.",
      scoringGuideSecurity:
        "Robustness of sensor device telemetry encryption and cloud dashboard data access control protocols.",
      scoringGuideCost:
        "Capital cost per vehicle retrofitting and monthly SaaS subscription expense within departmental pilot allocations.",
      pilotsToSelect: 2,
      proposalsToEvaluate: 8,

      budgetCeiling: 1800000,
      maxPerPilot: 900000,
      durationDays: 90,
      pilotScope:
        "Deployment of ultrasonic fill sensors across 40 communal bins and automated route dispatch on 12 municipal collection trucks in Ward 14.",
      areaMatchingNote:
        "Two distinct municipal zones will be provisioned to run parallel trials with independent operational vehicle fleets.",
      dataSensitivity: "RESTRICTED",
      dataSharedDescription:
        "Sample anonymized historical route GPS coordinates and zone bin density map.",
      milestones: [
        {
          sequence: 1,
          name: "Sensor & Fleet Retrofitting",
          deliverable: "40 IoT bin sensors installed and vehicle GPS units calibrated",
          acceptanceTest:
            "100% sensor heartbeat data ingested without packet loss for 7 consecutive days",
          paymentPercent: 30,
          dueDayOffset: 30,
        },
        {
          sequence: 2,
          name: "Dynamic Dispatch Trials",
          deliverable: "Live route optimization engine controlling morning truck dispatch",
          acceptanceTest:
            "Route clearance completed within 3.0 hours across 20 monitored runs",
          paymentPercent: 40,
          dueDayOffset: 60,
        },
        {
          sequence: 3,
          name: "Final Performance Evaluation",
          deliverable: "Full 30-day verified operational trial report and API handoff",
          acceptanceTest:
            "Demonstrated target achievement of 2.5 hours with >=100% street coverage",
          paymentPercent: 30,
          dueDayOffset: 90,
        },
      ],
      ipOption: "OPTION_A",
      ipCustomNote: "",
      acknowledgement: true,
    };
  }

  if (idx === 1) {
    // Variant 2: Municipal Water Leakage
    return {
      title: "Municipal Distribution Water Leakage Reduction",
      department: "Pune Municipal Corporation (PMC)",
      areaTags: ["Water & Sewerage"],
      problemDescription:
        "Subterranean pipe distribution lines in the central urban zone experience persistent physical leakage and pressure anomalies, resulting in massive non-revenue clean drinking water loss and unhygienic surface seepage. Traditional manual acoustic listening rods cannot pinpoint deep fissures in high-noise traffic corridors, resulting in prolonged repair latency.",
      
      measureName: "Non-Revenue Distribution Water Loss",
      measureUnit: "percent",
      measureUnitOther: "",
      baselineValue: 32.0,
      baselineDate: getRelativePastDate(60),
      baselineSource: "Illustrative demo value, not an official statistic",
      targetValue: 22.0,
      measurementMethod:
        "Calibrated electromagnetic flow meters at district metering area boundaries calculating mass balance deltas before and after pressure management.",
      guardrails: [
        {
          name: "Leak Complaint Resolution Time",
          direction: "AT_MOST",
          value: 48,
          unit: "hours",
        },
      ],

      eligibilityLabel: "DPIIT-recognised startups",
      relaxationDecision: "APPLY",
      ruleBasis: "GFR Rule 173(i) (central)",
      relaxationReason:
        "Early-stage hydraulic acoustics and AI pressure analytics startups lack large balance sheets but provide superior non-invasive leak isolation technology.",
      applicationsOpenAt: getRelativeDate(0),
      applicationsCloseAt: getRelativeDate(21),
      closeShortReason: "",
      shortlistAnnounceBy: getRelativeDate(30),
      contactEmail: "waterworks.pmc@gov.in",
      evaluationMethod: "Weighted quality + cost (QCBS)",
      weightTechnical: 50,
      weightTeam: 20,
      weightSecurity: 10,
      weightCost: 20,
      scoringGuideTechnical:
        "Sensitivity and false-positive suppression rate of acoustic sensor arrays in high-density traffic zones.",
      scoringGuideTeam:
        "Skills for this problem and how realistic the delivery plan is. Lack of prior government work must not lower the score.",
      scoringGuideSecurity:
        "Data isolation of municipal GIS grid mappings and critical SCADA telemetry interfaces.",
      scoringGuideCost:
        "Per-kilometer sensor installation and total lifecycle software maintenance cost under municipal caps.",
      pilotsToSelect: 2,
      proposalsToEvaluate: 8,

      budgetCeiling: 1800000,
      maxPerPilot: 900000,
      durationDays: 90,
      pilotScope:
        "Installation of non-invasive acoustic sensors along 14 km of main feeder lines across District Metering Area 3.",
      areaMatchingNote:
        "Two parallel pipe loops with comparable age and diameter profiles will be allocated to the two pilot startups.",
      dataSensitivity: "RESTRICTED",
      dataSharedDescription:
        "GIS layout of feeder pipelines without revealing reservoir SCADA authentication endpoints.",
      milestones: [
        {
          sequence: 1,
          name: "Acoustic Sensor Array Deployment",
          deliverable: "Installation and network commissioning of 28 acoustic noise loggers",
          acceptanceTest:
            "Continuous telemetry reception across PMC central GIS dashboard for 72 hours",
          paymentPercent: 30,
          dueDayOffset: 30,
        },
        {
          sequence: 2,
          name: "Leak Isolation & Verification",
          deliverable: "Identification and ground-truthing of top 10 hidden leakage nodes",
          acceptanceTest:
            "Excavation confirmation achieving >85% leak location accuracy within 1.5m radius",
          paymentPercent: 40,
          dueDayOffset: 60,
        },
        {
          sequence: 3,
          name: "Loss Reduction Certification",
          deliverable: "Full water balance audit demonstrating verified loss percentage reduction",
          acceptanceTest:
            "District meter logs proving <=22% non-revenue water with <48h complaint resolution",
          paymentPercent: 30,
          dueDayOffset: 90,
        },
      ],
      ipOption: "OPTION_A",
      ipCustomNote: "",
      acknowledgement: true,
    };
  }

  // Variant 3: Hospital Outpatient Waiting Time
  return {
    title: "Civil Hospital Outpatient Registration & Waiting Time",
    department: "Maharashtra State Innovation Society (MSInS)",
    areaTags: ["Health Services"],
    problemDescription:
      "Vulnerable patients and families visiting government district hospitals wait in long, unmanaged queues across separate counters for token issuance, vitals recording, and doctor consultations. Overcrowding leads to cross-infections, patient frustration, and excessive clinical burden on nursing triage desks during early morning registration hours.",
    
    measureName: "Average Outpatient Queue Waiting Time",
    measureUnit: "minutes",
    measureUnitOther: "",
    baselineValue: 95.0,
    baselineDate: getRelativePastDate(30),
    baselineSource: "Illustrative demo value, not an official statistic",
    targetValue: 60.0,
    measurementMethod:
      "Digital timestamp difference between entrance QR/biometric token generation and consultation room doctor stethoscope check-in logged via OPD software.",
    guardrails: [
      {
        name: "Patient Satisfaction Score",
        direction: "AT_LEAST",
        value: 80,
        unit: "percent",
      },
    ],

    eligibilityLabel: "DPIIT-recognised startups",
    relaxationDecision: "APPLY",
    ruleBasis: "Maharashtra State Innovative Startup Policy 2018",
    relaxationReason:
      "Digital health workflow startups have proven consumer queue tech but lack 3-year public sector healthcare hospital delivery track records.",
    applicationsOpenAt: getRelativeDate(0),
    applicationsCloseAt: getRelativeDate(21),
    closeShortReason: "",
    shortlistAnnounceBy: getRelativeDate(25),
    contactEmail: "health.innovate@gov.in",
    evaluationMethod: "Weighted quality + cost (QCBS)",
    weightTechnical: 50,
    weightTeam: 20,
    weightSecurity: 10,
    weightCost: 20,
    scoringGuideTechnical:
      "Usability of voice-assisted multi-lingual patient kiosks and predictive queue load balancing.",
    scoringGuideTeam:
      "Skills for this problem and how realistic the delivery plan is. Lack of prior government work must not lower the score.",
    scoringGuideSecurity:
      "Patient data privacy, DISHA / ABHA compliance, and zero storage of confidential health records on third-party servers.",
    scoringGuideCost:
      "Hardware kiosk setup and software maintenance cost per consultation unit within sanctioned departmental limits.",
    pilotsToSelect: 2,
    proposalsToEvaluate: 8,

    budgetCeiling: 1800000,
    maxPerPilot: 900000,
    durationDays: 90,
    pilotScope:
      "Setup of 6 automated vernacular check-in kiosks and doctor queue notification displays in General Medicine & Pediatric OPD wings.",
    areaMatchingNote:
      "Two distinct hospital wings with comparable daily footfalls will be designated for simultaneous vendor evaluation.",
    dataSensitivity: "RESTRICTED",
    dataSharedDescription:
      "Aggregated hourly patient arrival counts by department with all PII stripped.",
    milestones: [
      {
        sequence: 1,
        name: "Kiosk & Queue Engine Setup",
        deliverable: "6 touch/voice kiosks installed and synced with hospital HMIS",
        acceptanceTest:
          "Successful processing of 500 simulated token generations with latency <2 seconds",
        paymentPercent: 30,
        dueDayOffset: 30,
      },
      {
        sequence: 2,
        name: "Live OPD Pilot Run",
        deliverable: "Real-time queue balancing operational across General Medicine OPD",
        acceptanceTest:
          "Daily average patient wait time reduced to <=75 minutes over 14 consecutive clinical days",
        paymentPercent: 40,
        dueDayOffset: 60,
      },
      {
        sequence: 3,
        name: "Full Target Achievement & Audit",
        deliverable: "End-of-trial operational audit including patient feedback survey",
        acceptanceTest:
          "Average wait time <=60 minutes and patient satisfaction rating >=80% verified",
        paymentPercent: 30,
        dueDayOffset: 90,
      },
    ],
    ipOption: "OPTION_A",
    ipCustomNote: "",
    acknowledgement: true,
  };
}

// -------------------------------------------------------------
// 2. TASK ASSIGNMENT FORM (Department Admin to Challenge Owner)
// -------------------------------------------------------------
export function getTaskAssignmentDemoVariant(variantIndex: number) {
  const idx = variantIndex % 3;
  const variants = [
    {
      topic: "Smart Traffic Flow Optimization",
      description:
        "Please formulate a comprehensive operational challenge statement targeting peak-hour vehicular congestion around the western suburban arterial corridor. Ensure measurable baseline travel delay KPIs and define sandbox trial constraints for adaptive AI signal controllers.",
      attachmentName: "Western_Corridor_Traffic_Survey_2026.pdf",
    },
    {
      topic: "Automated Water Quality Monitoring",
      description:
        "Formulate a problem brief for real-time sensing of potable water quality parameters (pH, turbidity, residual chlorine) across municipal distribution overhead reservoirs. Target low-cost IoT sensor telemetry with tamper-proof alert notifications.",
      attachmentName: "Municipal_Reservoir_Quality_Specs.pdf",
    },
    {
      topic: "Slum Sanitation Asset Monitoring",
      description:
        "Prepare an operational challenge focusing on continuous cleanliness verification and maintenance reporting for community toilet blocks across Zone 7. Focus on sensorized water availability and rapid grievance redressal.",
      attachmentName: "Community_Sanitation_Audit_Report.pdf",
    },
  ];
  return variants[idx];
}

export function getPilotTaskAssignmentDemoVariant(variantIndex: number) {
  const idx = variantIndex % 3;
  const variants = [
    {
      topic: "Western Corridor AI Traffic Sandbox Trial",
      description:
        "Supervise deployment of adaptive edge sensor pods across Western Corridor junctions. Verify real-time queue latency reduction and certify weekly milestone telemetry.",
      attachmentName: "Corridor_Pilot_Sandbox_Spec.pdf",
    },
    {
      topic: "Municipal Reservoir Automated Telemetry Pilot",
      description:
        "Oversee IoT telemetry sensor installation across 3 elevated service reservoirs in Sector 12. Validate daily chlorine sensor calibration data and approve milestone evidence seal.",
      attachmentName: "Reservoir_Calibration_Protocol.pdf",
    },
    {
      topic: "Zone 7 Sanitation Edge Camera Pilot",
      description:
        "Monitor computer vision pilot in Zone 7 community sanitation units. Verify hardware durability under heavy humidity and generate SHA-256 integrity seal for milestone tranche 1.",
      attachmentName: "Zone7_Sanitation_Pilot_Scope.pdf",
    },
  ];
  return variants[idx];
}

export function getProcurementTaskAssignmentDemoVariant(variantIndex: number) {
  const idx = variantIndex % 3;
  const variants = [
    {
      topic: "GFR 192(iv) Single-Source Direct Procurement Audit",
      description:
        "Statutory validation under GFR Rule 192(iv) for verified Western Corridor Traffic AI system. Audit Stage A & B evaluation dossiers and confirm cost justification before direct tender award.",
      attachmentName: "GFR_192_Single_Source_Audit.pdf",
    },
    {
      topic: "Escrow Milestone 2 Payout Authorization",
      description:
        "Inspect cryptographic evidence seal sha256:7f3a... for Reservoir Pilot Milestone 2. Verify deliverable sign-off from Pilot Manager and authorize release of INR 15,00,000 from municipal escrow account.",
      attachmentName: "Escrow_Disbursement_Form_M2.pdf",
    },
    {
      topic: "Fair Market Value (FMV) & QCBS Audit Review",
      description:
        "Audit cost-effectiveness justification and intellectual property licensing terms for Zone 7 sensor deployment. Certify adherence to CVC public procurement transparency guidelines.",
      attachmentName: "FMV_Benchmarking_Audit_Report.pdf",
    },
  ];
  return variants[idx];
}

// -------------------------------------------------------------
// 3. STAGE 1 APPLICATION FORM (Variants: Strong / Average / Weak)
// -------------------------------------------------------------
export function getStage1ApplicationDemoVariant(
  variantIndex: number,
  challenge?: any
) {
  const idx = variantIndex % 3;
  const title = challenge?.title || "Operational Challenge";
  const measure = challenge?.measureName || "Target KPI";
  const baseline = challenge?.baselineValue ?? "Baseline";
  const target = challenge?.targetValue ?? "Target";
  const unit = challenge?.measureUnit || "units";

  if (idx === 0) {
    // Strong variant: Direct, quantitative, high alignment
    return {
      eligibilityConfirmations: true,
      proposedApproach: `Our technical solution directly addresses "${title}" by deploying an edge-computing IoT sensor architecture and dynamic optimization algorithms. We specifically target the defined measure (${measure}) to shift performance from ${baseline} ${unit} to the required target of ${target} ${unit}. Telemetry is processed on-device with sub-second latency and verified against operational guardrails through calibrated hardware sensors. The primary operational risk is field communication packet loss during peak interference hours, which we mitigate via offline store-and-forward edge caching and dual cellular failover.`,
      relevantExperience: `Our multidisciplinary engineering and field team includes 4 systems engineers and 2 civic operations specialists with hands-on experience deploying edge IoT and real-time civic analytics across 2 municipal sandbox environments. Our lead architect previously architected digital public infrastructure frameworks for Indian urban local bodies. Prior government work is not a prerequisite, but our technical competencies in firmware, cloud pipelines, and ruggedized enclosures ensure dependable trial execution within the specified pilot boundaries.`,
      startWithinDays: 14,
      needsFromDepartment: [
        "Data access",
        "Field access",
        "Integration with existing systems",
      ],
      readinessNote:
        "All edge hardware and sensor enclosures are pre-fabricated in our Pune facility and ready for field mounting upon administrative clearance.",
      dpiitCertificatePath: "DPIIT_CERT_STRONG_DEMO.pdf",
      attachmentPaths: [
        "System_Architecture_Blueprint.pdf",
        "Safety_Compliance_Certificate.pdf",
      ],
      declarations: true,
    };
  }

  if (idx === 1) {
    // Average variant: Standard capability, acceptable
    return {
      eligibilityConfirmations: true,
      proposedApproach: `We propose a cloud-hosted predictive analytics dashboard and off-the-shelf telemetry monitoring system engineered for "${title}". Our platform aims to improve ${measure} from ${baseline} ${unit} closer to ${target} ${unit} by providing department field officers with daily automated exception alerts and scheduled reports. We measure progress using periodic sampling logs cross-referenced with supervisor records. The main risk involves user adoption by field personnel, which we will address through hands-on vernacular training sessions and simplified user interfaces.`,
      relevantExperience: `Our core team consists of full-stack software developers and a data science lead with experience developing enterprise logistics and monitoring web portals. While we have primarily worked on commercial logistics dashboards, our modular microservices architecture is adaptable to municipal department operational workflows. The team possesses the required software development and API integration skills to deliver all trial commitments.`,
      startWithinDays: 30,
      needsFromDepartment: ["Data access", "Staff time"],
      readinessNote:
        "Software platform is deployed in cloud staging; needs department API credentials and user account lists to begin onboarding.",
      dpiitCertificatePath: "DPIIT_CERT_AVERAGE_DEMO.pdf",
      attachmentPaths: ["Platform_Overview_Deck.pdf"],
      declarations: true,
    };
  }

  // Weak variant: Vague, minimal depth
  return {
    eligibilityConfirmations: true,
    proposedApproach: `We plan to build a digital mobile application and web portal to help the department manage issues related to "${title}". Our approach will look at the existing data and attempt to improve ${measure} from ${baseline} towards ${target} using general machine learning algorithms and notifications. We will measure the impact by checking monthly statistics provided by the department. The main challenge will be obtaining proper data from legacy systems in a timely manner.`,
    relevantExperience: `We are a newly registered technology startup with software engineers skilled in React, Python, and mobile application development. We are enthusiastic about solving civic challenges and expanding our portfolio in public sector pilot initiatives. Our team is committed to dedicating necessary hours to deliver the application as per basic guidelines.`,
    startWithinDays: 60,
    needsFromDepartment: [
      "Data access",
      "Field access",
      "Integration with existing systems",
      "Staff time",
    ],
    readinessNote:
      "Will require initial workshops with department technical teams to define complete database schemas.",
    dpiitCertificatePath: "DPIIT_CERT_WEAK_DEMO.pdf",
    attachmentPaths: [],
    declarations: true,
  };
}

// -------------------------------------------------------------
// 4. ELIGIBILITY REVIEW FORM (Challenge Owner)
// -------------------------------------------------------------
export function getEligibilityReviewDemoVariant(variantIndex: number) {
  const idx = variantIndex % 3;

  if (idx === 0) {
    // Variant 1: Eligible, Top Rating (5)
    return {
      submittedOnTime: true,
      recognitionChecked: true,
      areaFitConfirmed: true,
      conflictDeclared: false,
      conflictNotes: "",
      decision: "ELIGIBLE",
      approachFitRating: 5,
      eligibilityRemark:
        "Thorough and well-evidenced technical approach directly tackling stated KPI and guardrails with clear risk mitigation.",
      reasonCodes: [],
    };
  }

  if (idx === 1) {
    // Variant 2: Needs Correction (Document Unclear)
    return {
      submittedOnTime: true,
      recognitionChecked: false,
      areaFitConfirmed: true,
      conflictDeclared: false,
      conflictNotes: "",
      decision: "NEEDS_CORRECTION",
      approachFitRating: null,
      eligibilityRemark:
        "The uploaded DPIIT certificate document is blurred and the QR validation seal cannot be verified. Please upload a clear official copy.",
      reasonCodes: ["DOCUMENT_UNCLEAR_OR_WRONG"],
    };
  }

  // Variant 3: Not Eligible (Outside Areas)
  return {
    submittedOnTime: true,
    recognitionChecked: true,
    areaFitConfirmed: false,
    conflictDeclared: false,
    conflictNotes: "",
    decision: "NOT_ELIGIBLE",
    approachFitRating: null,
    eligibilityRemark:
      "The startup profile and submitted capability statement focus entirely on fintech payments and do not align with the urban sanitation and waste sector specified for this challenge.",
    reasonCodes: ["OUTSIDE_AREAS"],
  };
}

// -------------------------------------------------------------
// 5. EVALUATION FORM (Technical, Team, Security criteria)
// -------------------------------------------------------------
export function getEvaluationDemoVariant(
  variantIndex: number,
  criteria: Array<{ id: string; name: string; weight: number }> = []
) {
  const idx = variantIndex % 3;

  const scorePacks = [
    {
      scores: [88, 85, 90],
      notes: [
        "Highly comprehensive technical architecture with strong edge sensor reliability under Indian ambient conditions.",
        "Demonstrated technical execution capability; prior municipal sandbox experience provides strong delivery confidence.",
        "Strict adherence to data encryption and robust access control protocols compliant with state cybersecurity standards.",
      ],
    },
    {
      scores: [72, 70, 75],
      notes: [
        "Adequate technical proposal addressing the core problem, though fallback telemetry during network outages needs refinement.",
        "Competent engineering team with sound software skills, though operational civic deployment experience is limited.",
        "Standard industry security safeguards implemented; cloud hosting endpoints adhere to baseline encryption requirements.",
      ],
    },
    {
      scores: [58, 62, 60],
      notes: [
        "Proposal provides only high-level conceptual descriptions without granular hardware specifications or field sampling methods.",
        "Team lacks specialized embedded systems capability needed for ruggedized outdoor sensor deployments.",
        "Minimal cybersecurity details provided; data retention and authorization policies require substantial clarification.",
      ],
    },
  ];

  const pack = scorePacks[idx];
  const result: Record<string, { score: number; notes: string }> = {};

  criteria.forEach((crit, i) => {
    // Skip cost criterion (cost is calculated automatically)
    if (crit.name.toLowerCase().includes("cost")) return;
    const s = pack.scores[i % pack.scores.length];
    const n = pack.notes[i % pack.notes.length];
    result[crit.id] = { score: s, notes: n };
  });

  return result;
}

// -------------------------------------------------------------
// 6. MILESTONE EVIDENCE SUBMISSION (Startup)
// -------------------------------------------------------------
export function getMilestoneEvidenceDemoVariant(variantIndex: number) {
  const idx = variantIndex % 3;
  const variants = [
    {
      evidenceText:
        "Completed deployment of 40 ultrasonic IoT level sensors across designated Ward 14 communal collection points. All sensor telemetry nodes successfully calibrated and streaming live heartbeat signals to the municipal central dashboard with 99.4% uptime over the past 7 days.",
      metricsAchieved: "40/40 sensors operational; 0 packet losses recorded.",
    },
    {
      evidenceText:
        "Initiated dynamic route dispatch across 12 municipal collection trucks using live fill-level telemetry. Morning route collection completed within an average of 2.8 hours per zone, representing a 30% reduction from baseline travel durations.",
      metricsAchieved: "Average clearance time reduced from 4.0h to 2.8h.",
    },
    {
      evidenceText:
        "Final operational trial audit concluded. Demonstrated stable achievement of 2.45 hours average clearance time across 30 consecutive trial days while maintaining 100% street coverage compliance verified by GPS audit logs.",
      metricsAchieved: "Target achieved: 2.45 hours (Target <= 2.5 hours).",
    },
  ];
  return variants[idx];
}

// -------------------------------------------------------------
// 7. MILESTONE REVIEW / APPROVE / REJECT (Pilot Manager)
// -------------------------------------------------------------
export function getMilestoneReviewDemoVariant(variantIndex: number) {
  const idx = variantIndex % 3;
  const variants = [
    {
      approved: true,
      remarks:
        "Verified all 40 physical sensor installations on-site in Ward 14. Telemetry data stream confirmed active and meeting all required acceptance criteria.",
      curePeriodDays: 0,
    },
    {
      approved: false,
      remarks:
        "Sensor telemetry in Sector 3 experienced frequent signal dropouts on 4 collection points. A 7-day cure period is granted to calibrate antennas.",
      curePeriodDays: 7,
    },
    {
      approved: true,
      remarks:
        "Final trial telemetry audit authenticated. Achieved KPI target verified with zero operational guardrail violations. Recommended for cryptographic integrity seal.",
      curePeriodDays: 0,
    },
  ];
  return variants[idx];
}

// -------------------------------------------------------------
// 8. INDEPENDENT VALIDATION REVIEW (Procurement Officer / Validator)
// -------------------------------------------------------------
export function getValidationDemoVariant(variantIndex: number) {
  const idx = variantIndex % 3;
  const variants = [
    {
      verdict: "VALIDATED",
      actualMetric: "2.42 hours (Baseline: 4.0h, Target: 2.5h)",
      notes:
        "Independent field audit confirmed that the solution consistently achieved the targeted KPI across the 90-day sandbox trial. 100% street coverage was maintained with zero citizen complaints recorded.",
    },
    {
      verdict: "VALIDATED",
      actualMetric: "2.48 hours (Baseline: 4.0h, Target: 2.5h)",
      notes:
        "Trial achieved required performance thresholds. Operational robustness verified through simulated peak-waste monsoon condition test runs.",
    },
    {
      verdict: "NOT_VALIDATED",
      actualMetric: "3.15 hours (Baseline: 4.0h, Target: 2.5h)",
      notes:
        "The trial failed to achieve the mandatory target clearance time of 2.5 hours, averaging 3.15 hours due to persistent sensor calibration errors in Zone 4.",
    },
  ];
  return variants[idx];
}

// -------------------------------------------------------------
// 9. PROCUREMENT OUTCOME & REVIEW (Procurement Officer)
// -------------------------------------------------------------
export function getProcurementOutcomeDemoVariant(variantIndex: number) {
  const idx = variantIndex % 3;
  const variants = [
    {
      decision: "SCALE",
      route: "GeM Custom Bid under Rule 149 with GFR 173(i) DPIIT exemption",
      notes:
        "Validated pilot outcomes warrant city-wide procurement transition across all 24 municipal administrative wards. Draft tender specifications formulated using verified baseline-to-target actuals.",
    },
    {
      decision: "EXTEND",
      route: "Sandbox Extension for Monsoonal Stress-Testing",
      notes:
        "Extend pilot trial for an additional 45 days to evaluate system resilience during high-intensity monsoon rainfall conditions before final open tender floating.",
    },
    {
      decision: "PROCUREMENT_INITIATED",
      route: "Open Public Tender on MahaTenders with QCBS Evaluation",
      notes:
        "Open public tender specification compiled based on proven pilot metrics. The tested startup competes on open market with verified pilot performance edge.",
    },
  ];
  return variants[idx];
}

// -------------------------------------------------------------
// 10. STARTUP REGISTRATION FORM
// -------------------------------------------------------------
export function getRegistrationDemoVariant(variantIndex: number) {
  const idx = variantIndex % 3;
  const variants = [
    {
      name: "Aditya Verma",
      email: "aditya.verma@civicterra.com",
      startupName: "CivicTerra Innovations Private Limited",
      password: "password123",
    },
    {
      name: "Sneha Kulkarni",
      email: "sneha@jalrakshak.in",
      startupName: "JalRakshak IoT Solutions",
      password: "password123",
    },
    {
      name: "Karan Singhania",
      email: "karan@swachhpath.ai",
      startupName: "SwachhPath Analytics",
      password: "password123",
    },
  ];
  return variants[idx];
}

// -------------------------------------------------------------
// 11. RETURN CHALLENGE WITH REMARKS DIALOG
// -------------------------------------------------------------
export function getReturnWithRemarksDemoVariant(variantIndex: number) {
  const idx = variantIndex % 3;
  const variants = [
    {
      confirmRelaxation: true,
      confirmMethod: true,
      confirmBudget: true,
      remarks:
        "Please refine the target measurement methodology in Section 2 to specify exact digital verification tools, and re-check milestone payment offsets totaling 90 days.",
    },
    {
      confirmRelaxation: true,
      confirmMethod: true,
      confirmBudget: true,
      remarks:
        "The problem description needs more granular baseline data. Please cite the specific municipal audit report from which the 32% baseline figure was derived.",
    },
    {
      confirmRelaxation: true,
      confirmMethod: true,
      confirmBudget: true,
      remarks:
        "Evaluation weights must ensure Cost is at least 20%. Please adjust Technical weight down to 50% and raise Cost weight to meet GFR Rule 192(iv) requirements.",
    },
  ];
  return variants[idx];
}
