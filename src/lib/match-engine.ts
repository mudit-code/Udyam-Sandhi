/**
 * Semantic Matching Engine — Feature 2
 * Weighted formula: Domain(30) + TRL(25) + GFR(20) + TagOverlap(15) + Experience(10)
 * No external API. Fully deterministic.
 */

export interface MatchBreakdown {
  domainMatch: number;   // max 30
  trlFit: number;        // max 25
  gfrFit: number;        // max 20
  tagOverlap: number;    // max 15
  experienceBonus: number; // max 10
}

export interface MatchResult {
  startupId: string;
  startupName: string;
  totalScore: number;
  breakdown: MatchBreakdown;
  explanation: string[];
  dpiitVerified: boolean;
}

interface ChallengeForMatch {
  domain: string;
  dpiitRequirement?: string | null;
  sectorEligibility?: string | null;
  pilotDuration?: string | null;
}

interface StartupForMatch {
  id: string;
  name: string;
  dpiitNumber?: string | null;
  sectorTags: string[];
  technologyTags: string[];
  relevantExperience?: string | null;
  aiParsedDomain?: string | null;
  trlLevel?: number | null;
  // VPR count passed in separately
}

function domainMatchScore(challenge: ChallengeForMatch, startup: StartupForMatch): { score: number; reason: string } {
  const challengeDomain = challenge.domain.toLowerCase();
  const startupDomain = (startup.aiParsedDomain || "").toLowerCase();

  // Exact match
  if (startupDomain && challengeDomain.includes(startupDomain)) {
    return { score: 30, reason: `Domain alignment with ${startup.aiParsedDomain}: Strong match (30/30)` };
  }

  // Sector tag partial match
  const sectorTags = startup.sectorTags || [];
  const matchedTag = sectorTags.find((tag) =>
    challengeDomain.includes(tag.toLowerCase()) || tag.toLowerCase().includes(challengeDomain)
  );
  if (matchedTag) {
    return { score: 18, reason: `Sector tag "${matchedTag}" partially aligns with challenge domain (18/30)` };
  }

  return { score: 0, reason: `No domain alignment detected (0/30)` };
}

function trlFitScore(challenge: ChallengeForMatch, startup: StartupForMatch): { score: number; reason: string } {
  const trl = startup.trlLevel;
  if (!trl) return { score: 10, reason: "TRL level not parsed — default mid-level assumed (10/25)" };

  const duration = challenge.pilotDuration || "";

  // Short pilot (< 3 months) prefers higher TRL
  if (duration.includes("1 month") || duration.includes("2 month")) {
    if (trl >= 7) return { score: 25, reason: `TRL ${trl} — production-ready, ideal for short pilot (25/25)` };
    if (trl >= 5) return { score: 18, reason: `TRL ${trl} — beta-ready, suitable for short pilot (18/25)` };
    return { score: 8, reason: `TRL ${trl} — early stage, risky for short pilot (8/25)` };
  }

  // Longer pilot allows lower TRL
  if (trl >= 7) return { score: 25, reason: `TRL ${trl} — production-ready system (25/25)` };
  if (trl >= 5) return { score: 20, reason: `TRL ${trl} — validated prototype, good fit (20/25)` };
  if (trl >= 3) return { score: 12, reason: `TRL ${trl} — proof-of-concept stage (12/25)` };
  return { score: 5, reason: `TRL ${trl} — early-stage concept, higher risk (5/25)` };
}

function gfrFitScore(challenge: ChallengeForMatch, startup: StartupForMatch): { score: number; reason: string } {
  const requiresDpiit = challenge.dpiitRequirement === "REQUIRED" || challenge.dpiitRequirement === "PREFERRED";
  const hasDpiit = !!startup.dpiitNumber;

  if (requiresDpiit && hasDpiit) {
    return { score: 20, reason: "DPIIT-recognized startup meets GFR 170/173 exemption criteria (20/20)" };
  }
  if (!requiresDpiit && hasDpiit) {
    return { score: 15, reason: "DPIIT-recognized startup — eligible for EMD/experience waiver if needed (15/20)" };
  }
  if (requiresDpiit && !hasDpiit) {
    return { score: 5, reason: "DPIIT recognition required but not found — eligibility risk (5/20)" };
  }
  return { score: 12, reason: "DPIIT not required for this challenge (12/20)" };
}

function tagOverlapScore(challenge: ChallengeForMatch, startup: StartupForMatch): { score: number; reason: string } {
  const challengeWords = new Set(
    [challenge.domain, challenge.sectorEligibility || ""]
      .join(" ")
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 3)
  );

  const startupWords = new Set(
    [...(startup.sectorTags || []), ...(startup.technologyTags || [])]
      .join(" ")
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 3)
  );

  const intersection = [...challengeWords].filter((w) => startupWords.has(w));
  const union = new Set([...challengeWords, ...startupWords]);
  const jaccard = union.size > 0 ? intersection.length / union.size : 0;

  const score = Math.round(jaccard * 15);
  if (score >= 10) return { score, reason: `High keyword overlap with challenge requirements (${score}/15)` };
  if (score >= 5) return { score, reason: `Moderate keyword overlap with challenge domain (${score}/15)` };
  return { score: Math.max(score, 2), reason: `Low keyword overlap detected (${Math.max(score, 2)}/15)` };
}

export function computeMatchScore(
  challenge: ChallengeForMatch,
  startup: StartupForMatch,
  vprCount: number = 0
): MatchResult {
  const domain = domainMatchScore(challenge, startup);
  const trl = trlFitScore(challenge, startup);
  const gfr = gfrFitScore(challenge, startup);
  const tags = tagOverlapScore(challenge, startup);

  const expScore = vprCount >= 2 ? 10 : vprCount === 1 ? 7 : 0;
  const expReason =
    vprCount >= 2
      ? `${vprCount} Verified Pilot Records — proven cross-department track record (10/10)`
      : vprCount === 1
      ? "1 Verified Pilot Record — demonstrated pilot capability (7/10)"
      : "No prior VPRs in platform — new participant (0/10)";

  const breakdown: MatchBreakdown = {
    domainMatch: domain.score,
    trlFit: trl.score,
    gfrFit: gfr.score,
    tagOverlap: tags.score,
    experienceBonus: expScore,
  };

  const totalScore = domain.score + trl.score + gfr.score + tags.score + expScore;

  return {
    startupId: startup.id,
    startupName: startup.name,
    totalScore,
    breakdown,
    explanation: [domain.reason, trl.reason, gfr.reason, tags.reason, expReason],
    dpiitVerified: !!startup.dpiitNumber,
  };
}
