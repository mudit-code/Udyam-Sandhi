import {
  toISTInputString,
  DEFAULT_SCORING_GUIDES,
} from "@/lib/challengeValidation";

export function generateDemoDataForTitle(rawTitle: string, departmentName: string = "Municipal Corporation") {
  const titleLower = (rawTitle || "").toLowerCase().trim();
  const now = new Date();
  const applicationsOpenAt = toISTInputString(now);
  const applicationsCloseAt = toISTInputString(new Date(Date.now() + 21 * 24 * 60 * 60 * 1000));
  const shortlistAnnounceBy = new Date(Date.now() + 28 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const baselineDate = now.toISOString().slice(0, 10);

  // 1. Urban Heat Island / Cooling / Microclimate
  if (
    titleLower.includes("heat") ||
    titleLower.includes("microclimate") ||
    titleLower.includes("island") ||
    titleLower.includes("cooling") ||
    titleLower.includes("thermal")
  ) {
    const finalTitle = rawTitle.trim() || "Urban Heat Island Mitigation & Microclimate Sensor Array";
    return {
      title: finalTitle,
      department: departmentName,
      areaTags: ["Energy & Environment", "Public Safety & Disaster"],
      problemDescription:
        "In dense municipal wards with heavy concrete density and sparse tree canopy, summer land surface temperatures surge up to 7°C higher than surrounding rural baselines. Vulnerable informal settlements experience severe localized heat stress, heat-related medical emergencies, and elevated energy stress on local substations. Currently, the municipal administration lacks high-resolution microclimate telemetry and automated heat mitigation trigger mechanisms to target cooling mists, reflective canopies, and cool-roof interventions in vulnerable neighborhoods.",
      measureName: "Peak daytime microclimate temperature differential",
      measureUnit: "other",
      measureUnitOther: "°C",
      baselineValue: "7.2",
      baselineDate,
      baselineSource: "Ward environmental pilot thermal survey",
      targetValue: "3.5",
      measurementMethod:
        "Continuous IoT microclimate telemetry logged at 15-minute intervals across 25 calibrated ambient sensor stations and cross-referenced with satellite thermal radiance data.",
      guardrails: [
        {
          name: "Microclimate sensor station operational uptime",
          direction: "AT_LEAST",
          value: "98.5",
          unit: "percent",
        },
        {
          name: "Maximum cooling intervention response latency",
          direction: "AT_MOST",
          value: "45",
          unit: "minutes",
        },
      ],
      eligibilityLabel: "DPIIT-recognised startups",
      relaxationDecision: "APPLY",
      ruleBasis: "GFR Rule 173(i) (central)",
      relaxationReason:
        "Relaxation of prior turnover and experience barriers granted under GFR Rule 173(i) to enable climate-tech startups with specialized edge microclimate sensing and passive cooling solutions to participate.",
      applicationsOpenAt,
      applicationsCloseAt,
      closeShortReason: "",
      shortlistAnnounceBy,
      contactEmail: "environment@bmc.gov.in",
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
      budgetCeiling: "1800000",
      maxPerPilot: "900000",
      durationDays: 90,
      pilotScope:
        "Field sandbox deployment of 25 solar-powered ambient microclimate telemetry nodes across two designated vulnerable heat corridors (Ward M-East and Ward F-North), integrating real-time telemetry with municipal alert dashboards and automated cooling mist triggers.",
      areaMatchingNote:
        "Startup 1 is assigned Ward M-East (high-density informal settlement cluster); Startup 2 is assigned Ward F-North (industrial/commercial thermal corridor) to validate sensor resilience under varied ambient conditions.",
      dataSensitivity: "PUBLIC",
      dataSharedDescription:
        "Ward topological maps, GIS tree canopy density datasets, and aggregated historical heat mortality incident logs. Zero identifiable citizen or resident personal data.",
      milestones: [
        {
          name: "Sensor Array Hardware Deployment",
          deliverable: "Fabrication and pole-mounting of 25 calibrated multi-sensor microclimate stations across designated wards with cellular backhaul.",
          acceptanceTest: "Continuous sensor telemetry ping streaming to municipal IoT server for 72 consecutive hours with zero packet loss.",
          paymentPercent: 30,
          dueDayOffset: 30,
        },
        {
          name: "Telemetry Integration & Alert Pipeline",
          deliverable: "Live dashboard visualization showing spatial heat contours, microclimate anomalies, and automated cooling dispatch triggers.",
          acceptanceTest: "Simulated temperature threshold breaches trigger automated operational alerts to municipal disaster control center within 60 seconds.",
          paymentPercent: 40,
          dueDayOffset: 60,
        },
        {
          name: "Field Mitigation Performance Audit",
          deliverable: "Final comprehensive field audit report demonstrating localized cooling impact and temperature differential reduction to 3.5°C or below.",
          acceptanceTest: "Independent third-party environmental audit verifying sustained 3.5°C or lower differential during peak afternoon heat windows.",
          paymentPercent: 30,
          dueDayOffset: 90,
        },
      ],
      ipOption: "OPTION_A",
      ipCustomNote: "",
      acknowledgement: true,
    };
  }

  // 2. Smart Traffic Optimization
  if (
    titleLower.includes("traffic") ||
    titleLower.includes("signal") ||
    titleLower.includes("congestion") ||
    titleLower.includes("junction")
  ) {
    const finalTitle = rawTitle.trim() || "Smart Traffic Optimization & Adaptive Signal Control";
    return {
      title: finalTitle,
      department: departmentName,
      areaTags: ["Urban Mobility", "Public Safety & Disaster"],
      problemDescription:
        "Major transit corridors across the municipal arterial road network suffer from severe vehicular gridlock during peak morning and evening rush hours. The existing fixed-cycle traffic signal controllers cannot respond to dynamic lane queues or asymmetrical tidal traffic surges. This leads to average junction clearance delays of 32.0 minutes, high commuter frustration, increased air pollutant emissions at choke points, and delayed emergency response vehicles.",
      measureName: "Average peak-hour corridor traversal delay",
      measureUnit: "minutes",
      measureUnitOther: "",
      baselineValue: "32.0",
      baselineDate,
      baselineSource: "Municipal Traffic Police corridor probe timing log",
      targetValue: "18.0",
      measurementMethod:
        "Cross-correlated GPS floating vehicle probe data and automated junction ANPR timestamp logs along the trial transit corridor.",
      guardrails: [
        {
          name: "Pedestrian crosswalk safety phase minimum duration",
          direction: "AT_LEAST",
          value: "25",
          unit: "seconds",
        },
      ],
      eligibilityLabel: "DPIIT-recognised startups",
      relaxationDecision: "APPLY",
      ruleBasis: "GFR Rule 173(i) (central)",
      relaxationReason:
        "Relaxation of prior turnover and experience barriers granted under GFR Rule 173(i) to enable civic-tech startups specializing in computer vision and traffic flow algorithms to deploy live controllers.",
      applicationsOpenAt,
      applicationsCloseAt,
      closeShortReason: "",
      shortlistAnnounceBy,
      contactEmail: "traffic@bmc.gov.in",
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
      budgetCeiling: "1800000",
      maxPerPilot: "900000",
      durationDays: 90,
      pilotScope:
        "Edge-AI adaptive signal controller deployment interfacing with 8 municipal camera junction feeds along the Western Express corridor to dynamically modulate signal green times.",
      areaMatchingNote:
        "Startup 1 is assigned Corridor Segment North (Junctions 1-4); Startup 2 is assigned Corridor Segment South (Junctions 5-8) to validate coordination across junction handoffs.",
      dataSensitivity: "PUBLIC",
      dataSharedDescription:
        "Historical traffic volume counts, signal geometry schematics, and road junction coordinates. No personal vehicle registration or facial identity data.",
      milestones: [
        {
          name: "Camera Feed Ingestion & Telemetry",
          deliverable: "API streaming from 8 junction cameras with sub-second video analytics.",
          acceptanceTest: "Continuous telemetry stream with 99.5% uptime over 72 consecutive hours.",
          paymentPercent: 30,
          dueDayOffset: 30,
        },
        {
          name: "Adaptive Signal Live Optimization",
          deliverable: "Live automated phase modulation operating during peak commute hours across all 8 junctions.",
          acceptanceTest: "Daily traffic management control center sign-off confirming zero phase collision or lockouts.",
          paymentPercent: 40,
          dueDayOffset: 60,
        },
        {
          name: "Corridor Delay Reduction Audit",
          deliverable: "Verified corridor transit delay reduced to 18.0 minutes or lower without pedestrian safety compromises.",
          acceptanceTest: "Independent audit confirming minimum 14-minute average reduction during peak hours.",
          paymentPercent: 30,
          dueDayOffset: 90,
        },
      ],
      ipOption: "OPTION_A",
      ipCustomNote: "",
      acknowledgement: true,
    };
  }

  // 3. Public Transit Commuter App
  if (
    titleLower.includes("transit") ||
    titleLower.includes("commuter") ||
    titleLower.includes("bus") ||
    titleLower.includes("transport")
  ) {
    const finalTitle = rawTitle.trim() || "Real-Time Public Transit Commuter Telemetry & Crowd Analytics";
    return {
      title: finalTitle,
      department: departmentName,
      areaTags: ["Urban Mobility", "Citizen Services"],
      problemDescription:
        "Municipal bus passengers currently experience severe uncertainty due to erratic headway intervals and lack of live arrival predictability at bus shelters. Commuters endure unpredictable wait times averaging 24 minutes, while overcrowded buses bypass waiting passengers at major stops. The lack of reliable open-transit data discourages public bus patronage and increases reliance on private vehicles, aggravating urban road congestion.",
      measureName: "Real-time bus arrival prediction accuracy",
      measureUnit: "percent",
      measureUnitOther: "",
      baselineValue: "54.0",
      baselineDate,
      baselineSource: "Transit fleet GPS operational schedule adherence logs",
      targetValue: "92.0",
      measurementMethod:
        "Automated GPS telemetry log comparisons against published stop timestamps across 15,000 recorded passenger trips.",
      guardrails: [
        {
          name: "Passenger mobile app service availability",
          direction: "AT_LEAST",
          value: "99.5",
          unit: "percent",
        },
      ],
      eligibilityLabel: "DPIIT-recognised startups",
      relaxationDecision: "APPLY",
      ruleBasis: "GFR Rule 173(i) (central)",
      relaxationReason:
        "Relaxation of prior turnover and experience barriers granted under GFR Rule 173(i) to enable mobility startups with specialized open transit GTFS protocols and predictive telemetry models.",
      applicationsOpenAt,
      applicationsCloseAt,
      closeShortReason: "",
      shortlistAnnounceBy,
      contactEmail: "transit@bmc.gov.in",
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
      budgetCeiling: "1800000",
      maxPerPilot: "900000",
      durationDays: 90,
      pilotScope:
        "Deployment of passenger PWA app and real-time GPS telemetry ingest pipeline across 120 municipal buses on Routes 101, 204, and 305.",
      areaMatchingNote:
        "Startup 1 is assigned Route Group A (North corridor); Startup 2 is assigned Route Group B (East feeder loops) to benchmark algorithmic performance across diverse route topographies.",
      dataSensitivity: "PUBLIC",
      dataSharedDescription:
        "Bus route stop coordinates, scheduled timetables, and vehicle fleet IDs. No passenger identity or payment information is collected.",
      milestones: [
        {
          name: "Bus Telematics Gateway Integration",
          deliverable: "Live GPS streaming paired with transit fleet database.",
          acceptanceTest: "99.5% telematics ingest reliability over 72 hours.",
          paymentPercent: 30,
          dueDayOffset: 30,
        },
        {
          name: "Commuter PWA Beta Deployment",
          deliverable: "Live stop arrival predictions and passenger crowd density indices deployed to 5,000 trial riders.",
          acceptanceTest: "Daily active rider telemetry logs with sub-second ETA updates.",
          paymentPercent: 40,
          dueDayOffset: 60,
        },
        {
          name: "Arrival Accuracy & Rider Satisfaction Audit",
          deliverable: "Verification of 92%+ prediction accuracy within ±60 seconds.",
          acceptanceTest: "Third-party audit verifying arrival accuracy across 10,000 recorded stop arrivals.",
          paymentPercent: 30,
          dueDayOffset: 90,
        },
      ],
      ipOption: "OPTION_A",
      ipCustomNote: "",
      acknowledgement: true,
    };
  }

  // 4. Digital Identity / Citizen Services
  if (
    titleLower.includes("identity") ||
    titleLower.includes("welfare") ||
    titleLower.includes("citizen") ||
    titleLower.includes("credential") ||
    titleLower.includes("blockchain")
  ) {
    const finalTitle = rawTitle.trim() || "Digital Identity & Verifiable Credentials for Citizen Welfare Services";
    return {
      title: finalTitle,
      department: departmentName,
      areaTags: ["Citizen Services", "Finance & Revenue"],
      problemDescription:
        "Citizens eligible for municipal welfare programs face tedious, repetitive in-person document verifications at civic wards, requiring multiple photocopied government certificates and resulting in 14-day average processing queues. Administrative staff are overwhelmed by manual document reviews, and fraudulent duplicate claims persist due to fragmented legacy records. The bureaucratic overhead delays critical benefit disbursement to vulnerable families.",
      measureName: "Citizen entitlement verification turnaround time",
      measureUnit: "days",
      measureUnitOther: "",
      baselineValue: "14.0",
      baselineDate,
      baselineSource: "Municipal Citizen Welfare facilitation center logs",
      targetValue: "2.0",
      measurementMethod:
        "System log audit measuring elapsed time from citizen credential submission to municipal entitlement issuance across 5,000 welfare applications.",
      guardrails: [
        {
          name: "Zero citizen PII exposure & cryptographic audit integrity",
          direction: "AT_LEAST",
          value: "100",
          unit: "percent",
        },
      ],
      eligibilityLabel: "DPIIT-recognised startups",
      relaxationDecision: "APPLY",
      ruleBasis: "GFR Rule 173(i) (central)",
      relaxationReason:
        "Relaxation of prior turnover and experience barriers granted under GFR Rule 173(i) to enable digital identity startups holding ISO 27001 certifications to implement privacy-preserving verifiable credentials.",
      applicationsOpenAt,
      applicationsCloseAt,
      closeShortReason: "",
      shortlistAnnounceBy,
      contactEmail: "welfare@bmc.gov.in",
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
      budgetCeiling: "1800000",
      maxPerPilot: "900000",
      durationDays: 90,
      pilotScope:
        "Deployment of a verifiable credentials gateway and lightweight citizen credential wallet across Ward A and Ward C civic facilitation centers.",
      areaMatchingNote:
        "Startup 1 is deployed at Ward A facilitation center; Startup 2 is deployed at Ward C center to assess interoperability across diverse resident demographics.",
      dataSensitivity: "RESTRICTED",
      dataSharedDescription:
        "Anonymized welfare entitlement schema definitions and verification API specifications. No plaintext citizen demographic records are shared.",
      milestones: [
        {
          name: "Credential Gateway & Directory Sandbox",
          deliverable: "API integration with municipal welfare database and DigiLocker schema.",
          acceptanceTest: "Successful credential issuance and revocation test suite.",
          paymentPercent: 30,
          dueDayOffset: 30,
        },
        {
          name: "Civic Center Pilot & Field Onboarding",
          deliverable: "Live digital verification processing across 2 municipal welfare centers.",
          acceptanceTest: "Zero downtime across 2,000 citizen verification transactions.",
          paymentPercent: 40,
          dueDayOffset: 60,
        },
        {
          name: "Turnaround Time & Security Audit",
          deliverable: "Third-party validation verifying processing reduction to 2 days or less with zero security vulnerabilities.",
          acceptanceTest: "Audit report confirming zero PII leaks and 2-day SLA.",
          paymentPercent: 30,
          dueDayOffset: 90,
        },
      ],
      ipOption: "OPTION_A",
      ipCustomNote: "",
      acknowledgement: true,
    };
  }

  // 5. Water & Sewerage Quality / Leakage
  if (
    titleLower.includes("water") ||
    titleLower.includes("sewer") ||
    titleLower.includes("drain") ||
    titleLower.includes("pipe") ||
    titleLower.includes("leak")
  ) {
    const finalTitle = rawTitle.trim() || "Real-Time Municipal Water Quality & Distribution Leakage Detection";
    return {
      title: finalTitle,
      department: departmentName,
      areaTags: ["Water & Sewerage", "Energy & Environment"],
      problemDescription:
        "Municipal water distribution infrastructure loses an estimated 35% of potable water supply to subsurface pipeline leaks before reaching citizen taps, while intermittent contamination events remain undetected for hours. Field technicians rely on manual complaint escalations and scheduled grab-sampling, resulting in slow contamination isolation and substantial non-revenue water wastage across municipal distribution zones.",
      measureName: "Non-revenue pipeline distribution water loss rate",
      measureUnit: "percent",
      measureUnitOther: "",
      baselineValue: "35.0",
      baselineDate,
      baselineSource: "Departmental hydraulic audit & bulk meter logs",
      targetValue: "16.0",
      measurementMethod:
        "Continuous acoustic telemetry paired with calibrated pressure and flow differential calculations across trial pipeline zones.",
      guardrails: [
        {
          name: "Potable water quality standard compliance",
          direction: "AT_LEAST",
          value: "99.0",
          unit: "percent",
        },
      ],
      eligibilityLabel: "DPIIT-recognised startups",
      relaxationDecision: "APPLY",
      ruleBasis: "GFR Rule 173(i) (central)",
      relaxationReason:
        "Relaxation of prior turnover and experience barriers granted under GFR Rule 173(i) to enable hydraulic sensing and water IoT startups to demonstrate edge leak detection.",
      applicationsOpenAt,
      applicationsCloseAt,
      closeShortReason: "",
      shortlistAnnounceBy,
      contactEmail: "water@bmc.gov.in",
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
      budgetCeiling: "1800000",
      maxPerPilot: "900000",
      durationDays: 90,
      pilotScope:
        "Installation of 40 acoustic leak sensors and continuous water quality telemetry probes across 15 km of municipal distribution pipeline in Zone 3.",
      areaMatchingNote:
        "Startup 1 is deployed in Zone 3 North (residential trunk); Startup 2 in Zone 3 South (mixed commercial grid).",
      dataSensitivity: "PUBLIC",
      dataSharedDescription:
        "Pipeline network GIS centerlines and bulk meter inlet volumes. No customer billing or personal resident data is shared.",
      milestones: [
        {
          name: "Sensor Array Installation & SCADA Pairing",
          deliverable: "Telemetry stream verified across 40 pipeline nodes.",
          acceptanceTest: "Continuous telemetry ping streaming with 99.5% uptime over 72 consecutive hours.",
          paymentPercent: 30,
          dueDayOffset: 30,
        },
        {
          name: "Automated Anomaly & Leak Detection Pipeline",
          deliverable: "Automated dispatch of localized leak alerts within 15 minutes of occurrence.",
          acceptanceTest: "Verification of 3 simulated leaks detected and localized within 5 meters.",
          paymentPercent: 40,
          dueDayOffset: 60,
        },
        {
          name: "Water Loss Reduction Field Audit",
          deliverable: "Verified non-revenue water loss reduction to 16% or below.",
          acceptanceTest: "Supervisory hydraulic engineer audit verifying sustained loss reduction.",
          paymentPercent: 30,
          dueDayOffset: 90,
        },
      ],
      ipOption: "OPTION_A",
      ipCustomNote: "",
      acknowledgement: true,
    };
  }

  // 6. Solid Waste Route Optimization (Default / Waste)
  if (
    titleLower.includes("waste") ||
    titleLower.includes("sanitation") ||
    titleLower.includes("garbage") ||
    titleLower.includes("cleaning")
  ) {
    const finalTitle = rawTitle.trim() || "Automated Municipal Solid Waste Route Optimization & Fuel Reduction";
    return {
      title: finalTitle,
      department: departmentName,
      areaTags: ["Waste & Sanitation", "Urban Mobility"],
      problemDescription:
        "Every morning in Ward G-North, 42 municipal waste collection vehicles navigate static, unoptimized routes regardless of real-time bin occupancy. This results in 38% redundant trips to half-empty bins while high-density commercial markets overflow. The delayed pickups trigger citizen complaints, severe localized traffic congestion, and excessive municipal diesel consumption totaling 4.0 hours per route.",
      measureName: "Average collection route clearance duration",
      measureUnit: "hours",
      measureUnitOther: "",
      baselineValue: "4.0",
      baselineDate,
      baselineSource: "Illustrative demo value, not an official statistic",
      targetValue: "2.5",
      measurementMethod:
        "GPS departure-to-dumping telemetry logs cross-verified with automated weighbridge gate-in timestamps across all trial fleet vehicles.",
      guardrails: [
        {
          name: "Street collection coverage",
          direction: "AT_LEAST",
          value: "100",
          unit: "percent",
        },
      ],
      eligibilityLabel: "DPIIT-recognised startups",
      relaxationDecision: "APPLY",
      ruleBasis: "GFR Rule 173(i) (central)",
      relaxationReason:
        "Relaxation of prior turnover and experience barriers granted under GFR Rule 173(i) to enable certified DPIIT civic-tech innovators to demonstrate dynamic route algorithms.",
      applicationsOpenAt,
      applicationsCloseAt,
      closeShortReason: "",
      shortlistAnnounceBy,
      contactEmail: "solidwaste@bmc.gov.in",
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
      budgetCeiling: "1800000",
      maxPerPilot: "900000",
      durationDays: 90,
      pilotScope:
        "Field sandbox trial across 2 distinct municipal zones (Dharavi and Dadar West), deploying IoT fill sensors on 60 community bins and dynamic navigation tablets on 15 collection vehicles.",
      areaMatchingNote:
        "Top-ranked startup is allocated Zone 1 (High density), second-ranked startup is allocated Zone 2 (Commercial corridor) to prevent operational friction.",
      dataSensitivity: "PUBLIC",
      dataSharedDescription:
        "Historical bin location GIS coordinates and road network graphs. No personal citizen records or financial data are exposed.",
      milestones: [
        {
          name: "Integration",
          deliverable: "API handshake between startup fleet server and municipal command dashboard with sensor pairing.",
          acceptanceTest: "Successful telemetry stream for 72 consecutive hours with zero dropped GPS packets.",
          paymentPercent: 30,
          dueDayOffset: 30,
        },
        {
          name: "Deployment",
          deliverable: "Live route dispatching for 15 municipal trucks across Dharavi and Dadar wards.",
          acceptanceTest: "Daily supervisor sign-off confirming 100% scheduled bin collections without missed bins.",
          paymentPercent: 40,
          dueDayOffset: 60,
        },
        {
          name: "Performance Validation",
          deliverable: "Final field audit validating reduction in route time from 4.0 to 2.5 hours.",
          acceptanceTest: "Independent audit verifying at least 1.5-hour reduction per vehicle with 100% street coverage.",
          paymentPercent: 30,
          dueDayOffset: 90,
        },
      ],
      ipOption: "OPTION_A",
      ipCustomNote: "",
      acknowledgement: true,
    };
  }

  // 7. General / Universal Tailored Fallback for ANY custom Problem Statement Title
  const finalTitle = rawTitle.trim() || "Municipal Operational Innovation Challenge";
  
  // Choose sensible area tag
  let detectedTag = "Citizen Services";
  if (titleLower.includes("health") || titleLower.includes("clinic") || titleLower.includes("hospital")) {
    detectedTag = "Health Services";
  } else if (titleLower.includes("school") || titleLower.includes("education") || titleLower.includes("skill")) {
    detectedTag = "Education & Skilling";
  } else if (titleLower.includes("energy") || titleLower.includes("solar") || titleLower.includes("power")) {
    detectedTag = "Energy & Environment";
  } else if (titleLower.includes("agri") || titleLower.includes("farm") || titleLower.includes("rural")) {
    detectedTag = "Agriculture & Rural";
  } else if (titleLower.includes("safety") || titleLower.includes("disaster") || titleLower.includes("police")) {
    detectedTag = "Public Safety & Disaster";
  } else if (titleLower.includes("tax") || titleLower.includes("finance") || titleLower.includes("revenue")) {
    detectedTag = "Finance & Revenue";
  }

  return {
    title: finalTitle,
    department: departmentName,
    areaTags: [detectedTag],
    problemDescription: `In municipal operations regarding "${finalTitle}", department field teams currently face significant operational hurdles due to legacy manual workflows, fragmented monitoring, and absence of automated real-time telemetry. This results in service delivery bottlenecks, increased municipal operational costs, and reduced responsiveness for citizens. The municipal administration requires an innovative, field-validated technology solution to automate workflows, capture live telemetry, and achieve verifiable operational improvements.`,
    measureName: `Operational efficiency index for ${finalTitle.slice(0, 30)}`,
    measureUnit: "percent",
    measureUnitOther: "",
    baselineValue: "42.0",
    baselineDate,
    baselineSource: "Municipal departmental internal operations review",
    targetValue: "85.0",
    measurementMethod: `Continuous automated log telemetry cross-verified with weekly municipal supervisory inspection reports across the trial operational zones.`,
    guardrails: [
      {
        name: "System uptime and operational availability",
        direction: "AT_LEAST",
        value: "99.0",
        unit: "percent",
      },
    ],
    eligibilityLabel: "DPIIT-recognised startups",
    relaxationDecision: "APPLY",
    ruleBasis: "GFR Rule 173(i) (central)",
    relaxationReason:
      "Relaxation of prior turnover and experience barriers granted under GFR Rule 173(i) to enable innovative DPIIT-recognized startups to demonstrate field-validated technology solutions.",
    applicationsOpenAt,
    applicationsCloseAt,
    closeShortReason: "",
    shortlistAnnounceBy,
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
    budgetCeiling: "1800000",
    maxPerPilot: "900000",
    durationDays: 90,
    pilotScope: `Field sandbox deployment to test and validate technology capabilities for ${finalTitle} across designated municipal wards under real-world conditions.`,
    areaMatchingNote:
      "Ward A and Ward B assigned sequentially based on highest technical ranking to assess operational resilience across diverse municipal operating conditions.",
    dataSensitivity: "PUBLIC",
    dataSharedDescription:
      "Aggregated operational logs and municipal boundary maps. No citizen personal data or confidential records are exposed.",
    milestones: [
      {
        name: "Integration & Sandbox Setup",
        deliverable: `Core system integration and API handshake established with municipal server infrastructure for ${finalTitle.slice(0, 30)}.`,
        acceptanceTest: "Continuous telemetry ping streaming for 72 consecutive hours with zero data transmission loss.",
        paymentPercent: 30,
        dueDayOffset: 30,
      },
      {
        name: "Field Deployment & Training",
        deliverable: `Live operational pilot deployment and supervisory training across designated municipal pilot zones.`,
        acceptanceTest: "Weekly supervisory sign-off confirming full system operational uptime and compliance with field operating standards.",
        paymentPercent: 40,
        dueDayOffset: 60,
      },
      {
        name: "Performance Validation Audit",
        deliverable: `Comprehensive third-party validation report confirming operational efficiency improvement to 85% or higher.`,
        acceptanceTest: "Independent audit verifying target operational improvement thresholds have been achieved.",
        paymentPercent: 30,
        dueDayOffset: 90,
      },
    ],
    ipOption: "OPTION_A",
    ipCustomNote: "",
    acknowledgement: true,
  };
}
