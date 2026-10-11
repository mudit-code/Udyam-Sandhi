/**
 * TRL Parser — keyword-weighted domain & TRL classification engine.
 * No external AI API. Deterministic, fast, zero latency.
 * Feature 1: AI Pitch Deck & TRL Parser
 */

export interface TRLParseResult {
  domain: string;
  trlLevel: number;
  trlJustification: string;
  technologyTags: string[];
  confidence: "HIGH" | "MEDIUM" | "LOW";
}

// Domain taxonomy: domain name -> keywords to match
const DOMAIN_TAXONOMY: Record<string, string[]> = {
  AgriTech: [
    "agriculture", "farmer", "crop", "irrigation", "soil", "harvest", "food supply",
    "kisan", "mandi", "agri", "horticulture", "fertigation", "drone spray",
  ],
  HealthTech: [
    "health", "medical", "hospital", "patient", "diagnosis", "telemedicine",
    "ambulance", "clinical", "pharma", "drug", "ehr", "emr", "doctor", "nursing",
  ],
  EdTech: [
    "education", "school", "student", "teacher", "learning", "classroom",
    "curriculum", "lms", "assessment", "skill", "training", "e-learning",
  ],
  FinTech: [
    "finance", "payment", "banking", "loan", "credit", "insurance", "wallet",
    "nbfc", "upi", "fintech", "investment", "microfinance",
  ],
  SmartCity: [
    "smart city", "urban", "traffic", "municipality", "waste management",
    "streetlight", "parking", "civic", "gis", "infrastructure", "sanitation",
  ],
  CleanEnergy: [
    "solar", "renewable", "energy", "wind", "battery", "ev", "electric vehicle",
    "carbon", "emission", "green", "biomass", "hydrogen",
  ],
  WaterTech: [
    "water", "sewage", "wastewater", "drinking water", "pipeline", "leakage",
    "jal", "flood", "irrigation", "dam",
  ],
  Cybersecurity: [
    "security", "firewall", "encryption", "vpn", "threat", "malware", "siem",
    "pen test", "zero trust", "identity", "audit log",
  ],
  DroneRobotics: [
    "drone", "uav", "robot", "autonomous", "lidar", "payload", "surveillance",
    "mapping", "inspection",
  ],
  GovTech: [
    "government", "public sector", "procurement", "compliance", "citizen",
    "regulatory", "e-governance", "district", "panchayat", "municipal",
  ],
  LogisticsTech: [
    "logistics", "supply chain", "delivery", "warehouse", "tracking", "fleet",
    "last mile", "freight",
  ],
  WasteTech: [
    "waste", "recycling", "garbage", "landfill", "composting", "e-waste",
    "swachh", "dustbin",
  ],
  Biosciences: [
    "biotech", "genomics", "dna", "vaccine", "diagnostics", "laboratory",
    "pcr", "protein", "cell",
  ],
  SafetyTech: [
    "safety", "disaster", "emergency", "fire", "first responder",
    "rescue", "alert", "siren",
  ],
  DataAnalytics: [
    "analytics", "data", "dashboard", "visualization", "ml", "ai",
    "machine learning", "deep learning", "nlp", "prediction",
  ],
};

// TRL stage keyword groups
const TRL_STAGE_KEYWORDS: Array<{ level: number; keywords: string[]; justification: string }> = [
  {
    level: 2,
    keywords: ["concept", "idea", "research", "theoretical", "feasibility study", "paper"],
    justification: "Text describes early-stage concepts or theoretical research (TRL 1-2)",
  },
  {
    level: 3,
    keywords: ["proof of concept", "poc", "lab", "prototype sketch", "initial test", "experimental"],
    justification: "Proof of concept or laboratory-level prototype identified (TRL 3)",
  },
  {
    level: 4,
    keywords: ["prototype", "mvp", "minimum viable product", "alpha", "internal test", "wireframe"],
    justification: "Early prototype or MVP stage (TRL 4)",
  },
  {
    level: 5,
    keywords: ["beta", "pilot test", "limited users", "user testing", "sandbox", "controlled environment"],
    justification: "Beta testing or sandbox pilot environment (TRL 5-6)",
  },
  {
    level: 7,
    keywords: ["deployed", "live", "production", "customers", "clients", "revenue", "scale", "operational"],
    justification: "Live deployment with real customers or operational usage (TRL 7-8)",
  },
  {
    level: 9,
    keywords: ["government contract", "enterprise", "10000 users", "national", "proven", "certified"],
    justification: "Fully proven and certified system at national or enterprise scale (TRL 9)",
  },
];

// Technology tag keyword mapping
const TECH_TAG_KEYWORDS: Record<string, string[]> = {
  "Machine Learning": ["ml", "machine learning", "neural network", "deep learning", "model training"],
  "NLP": ["nlp", "natural language", "text processing", "sentiment", "chatbot"],
  "IoT": ["iot", "sensor", "embedded", "microcontroller", "raspberry", "arduino", "rfid"],
  "Blockchain": ["blockchain", "ledger", "smart contract", "web3", "nft", "ethereum"],
  "Cloud": ["aws", "azure", "gcp", "cloud", "serverless", "microservice", "kubernetes"],
  "Mobile App": ["android", "ios", "flutter", "react native", "mobile app"],
  "Computer Vision": ["computer vision", "image recognition", "object detection", "opencv", "yolo"],
  "GIS / Mapping": ["gis", "maps", "geospatial", "mapbox", "leaflet", "coordinates"],
  "Drone": ["drone", "uav", "quadcopter", "autopilot"],
  "Database": ["postgresql", "mysql", "mongodb", "database", "sql", "nosql"],
  "API Integration": ["api", "rest", "webhook", "integration", "third-party"],
  "Predictive Analytics": ["forecast", "predict", "regression", "time series", "analytics"],
};

function countKeywordMatches(text: string, keywords: string[]): number {
  const lower = text.toLowerCase();
  return keywords.reduce((count, kw) => (lower.includes(kw.toLowerCase()) ? count + 1 : count), 0);
}

export function parsePitchDeckText(text: string): TRLParseResult {
  if (!text || text.trim().length < 10) {
    return {
      domain: "General",
      trlLevel: 4,
      trlJustification: "Insufficient text for classification",
      technologyTags: [],
      confidence: "LOW",
    };
  }

  // Domain classification
  let bestDomain = "General";
  let bestDomainScore = 0;
  for (const [domain, keywords] of Object.entries(DOMAIN_TAXONOMY)) {
    const score = countKeywordMatches(text, keywords);
    if (score > bestDomainScore) {
      bestDomainScore = score;
      bestDomain = domain;
    }
  }

  // TRL level classification
  let bestTRL = 4; // default: MVP/prototype
  let bestTRLScore = 0;
  let bestJustification = "Default prototype assumption (TRL 4)";
  for (const stage of TRL_STAGE_KEYWORDS) {
    const score = countKeywordMatches(text, stage.keywords);
    if (score > bestTRLScore) {
      bestTRLScore = score;
      bestTRL = stage.level;
      bestJustification = stage.justification;
    }
  }

  // Technology tag extraction
  const detectedTags: string[] = [];
  for (const [tag, keywords] of Object.entries(TECH_TAG_KEYWORDS)) {
    if (countKeywordMatches(text, keywords) > 0) {
      detectedTags.push(tag);
    }
  }

  // Confidence based on total match strength
  const totalScore = bestDomainScore + bestTRLScore;
  const confidence: "HIGH" | "MEDIUM" | "LOW" =
    totalScore >= 5 ? "HIGH" : totalScore >= 2 ? "MEDIUM" : "LOW";

  return {
    domain: bestDomain,
    trlLevel: bestTRL,
    trlJustification: bestJustification,
    technologyTags: detectedTags.slice(0, 8),
    confidence,
  };
}
