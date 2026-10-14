"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  FileText, 
  ChevronRight, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  AlertTriangle, 
  Search, 
  Sparkles, 
  Award, 
  ArrowRight, 
  RotateCcw,
  Eye,
  Loader2,
  Download,
  ChevronDown,
  Presentation
} from "lucide-react";
import { confirmLonglistAction, forwardToEvaluationsAction } from "@/app/actions/application";
import { fastTrackLonglistAction } from "@/app/actions/demo";
import { Stage2SubmissionModal } from "@/components/Stage2SubmissionModal";
import { TableRefreshButton } from "@/components/TableRefreshButton";

interface ApplicationsClientProps {
  applications: any[];
  user: any;
  isStartup: boolean;
  isChallengeOwner: boolean;
  challenges: any[];
  filterChallengeId?: string;
  forwardedChallengeIds?: string[];
}

export function ApplicationsClient({
  applications,
  user,
  isStartup,
  isChallengeOwner,
  challenges,
  filterChallengeId,
  forwardedChallengeIds = [],
}: ApplicationsClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedChallengeId, setSelectedChallengeId] = useState<string>(
    filterChallengeId ||
    challenges.find((c) => applications.some((a) => a.challengeId === c.id))?.id ||
    (challenges.length > 0 ? challenges[0].id : "")
  );
  const [localForwardedIds, setLocalForwardedIds] = useState<string[]>(forwardedChallengeIds);
  const [isConfirmingLonglist, setIsConfirmingLonglist] = useState(false);
  const [longlistMessage, setLonglistMessage] = useState<string | null>(null);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [stage2App, setStage2App] = useState<any>(null);
  const [isAutoChecking, setIsAutoChecking] = useState(false);
  const [isForwarding, setIsForwarding] = useState(false);

  useEffect(() => {
    if (filterChallengeId) {
      setSelectedChallengeId(filterChallengeId);
    }
  }, [filterChallengeId]);

  useEffect(() => {
    setLocalForwardedIds(forwardedChallengeIds);
  }, [forwardedChallengeIds]);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  // Dynamic pageSize based on viewport height to fit view
  useEffect(() => {
    const updatePageSize = () => {
      const h = window.innerHeight;
      if (h > 1050) {
        setPageSize(12);
      } else if (h > 900) {
        setPageSize(10);
      } else if (h > 720) {
        setPageSize(8);
      } else {
        setPageSize(6);
      }
    };
    updatePageSize();
    window.addEventListener("resize", updatePageSize);
    return () => window.removeEventListener("resize", updatePageSize);
  }, []);

  // Reset to first page on search, filter, or challenge change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, activeTab, selectedChallengeId, pageSize]);

  const selectedChallenge = challenges.find((c) => c.id === selectedChallengeId);

  // Filter applications by selected challenge for Challenge Owner
  const challengeApps =
    isChallengeOwner && selectedChallengeId && selectedChallengeId !== "ALL"
      ? applications.filter((a) => a.challengeId === selectedChallengeId)
      : applications;

  // Counts for tabs
  const tabCounts = useMemo(() => {
    return {
      ALL: challengeApps.length,
      PENDING: challengeApps.filter((a) => a.status === "APPLICATION_SUBMITTED").length,
      NEEDS_CORRECTION: challengeApps.filter((a) => a.status === "NEEDS_CORRECTION").length,
      NOT_ELIGIBLE: challengeApps.filter((a) => a.status === "INELIGIBLE" || a.status === "NOT_ELIGIBLE").length,
      ELIGIBLE: challengeApps.filter((a) => a.status === "ELIGIBLE" || a.status === "LONGLISTED" || a.status === "STAGE2_SUBMITTED" || a.status === "NOT_ADVANCED").length,
    };
  }, [challengeApps]);

  const longlistedCount = useMemo(
    () =>
      challengeApps.filter((a) =>
        [
          "LONGLISTED",
          "STAGE2_SUBMITTED",
          "EVALUATION",
          "EVALUATION_COMPLETED",
          "SHORTLISTED_FOR_PILOT",
          "NOT_SHORTLISTED",
        ].includes(a.status)
      ).length,
    [challengeApps]
  );
  const eligibleOnlyCount = useMemo(
    () => challengeApps.filter((a) => a.status === "ELIGIBLE").length,
    [challengeApps]
  );
  const notEligibleCount = useMemo(
    () => challengeApps.filter((a) => a.status === "INELIGIBLE" || a.status === "NOT_ELIGIBLE").length,
    [challengeApps]
  );

  const filteredApps = useMemo(() => {
    return challengeApps.filter((app) => {
      const q = searchQuery.toLowerCase();
      const startupName = app.startup?.name?.toLowerCase() || "";
      const challengeTitle = app.challenge?.title?.toLowerCase() || "";
      const deptName = app.challenge?.department?.name?.toLowerCase() || "";
      const remark = app.eligibilityRemark?.toLowerCase() || "";

      if (searchQuery && !startupName.includes(q) && !challengeTitle.includes(q) && !deptName.includes(q) && !remark.includes(q)) {
        return false;
      }

      if (activeTab === "ALL") return true;
      if (activeTab === "PENDING") return app.status === "APPLICATION_SUBMITTED";
      if (activeTab === "NEEDS_CORRECTION") return app.status === "NEEDS_CORRECTION";
      if (activeTab === "NOT_ELIGIBLE") return app.status === "INELIGIBLE" || app.status === "NOT_ELIGIBLE";
      if (activeTab === "ELIGIBLE") return app.status === "ELIGIBLE" || app.status === "LONGLISTED" || app.status === "STAGE2_SUBMITTED" || app.status === "NOT_ADVANCED";
      return true;
    });
  }, [challengeApps, searchQuery, activeTab]);

  const totalPages = Math.max(1, Math.ceil(filteredApps.length / pageSize));
  const startIndex = filteredApps.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(currentPage * pageSize, filteredApps.length);

  const paginatedApps = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredApps.slice(start, start + pageSize);
  }, [filteredApps, currentPage, pageSize]);

  // Longlist Calculations for selected challenge
  const isWindowClosed = selectedChallenge?.applicationsCloseAt
    ? new Date(selectedChallenge.applicationsCloseAt) < new Date()
    : false;

  const pendingCount = challengeApps.filter((a) => a.status === "APPLICATION_SUBMITTED").length;
  const hasPendingSubmissions = pendingCount > 0;
  const eligibleApps = useMemo(() => {
    return challengeApps
      .filter((a) => a.status === "ELIGIBLE" || a.status === "LONGLISTED" || a.status === "STAGE2_SUBMITTED" || a.status === "NOT_ADVANCED")
      .sort((a, b) => {
        const dateA = a.firstSubmittedAt ? new Date(a.firstSubmittedAt).getTime() : 0;
        const dateB = b.firstSubmittedAt ? new Date(b.firstSubmittedAt).getTime() : 0;
        return dateA - dateB;
      });
  }, [challengeApps]);

  const N = selectedChallenge?.proposalsToEvaluate || 4;
  const isSelectedChallengeForwarded = Boolean(localForwardedIds.includes(selectedChallengeId));
  const isStage2Started = useMemo(() => {
    if (!selectedChallengeId) return false;
    if (localForwardedIds.includes(selectedChallengeId)) return true;
    if (selectedChallenge && ["EVALUATION", "PILOT", "COMPLETED"].includes(selectedChallenge.status)) return true;
    return challengeApps.some((a) =>
      [
        "STAGE2_SUBMITTED",
        "EVALUATION",
        "EVALUATION_COMPLETED",
        "SHORTLISTED_FOR_PILOT",
        "NOT_SHORTLISTED",
      ].includes(a.status)
    );
  }, [selectedChallengeId, localForwardedIds, selectedChallenge, challengeApps]);
  const isLonglistAlreadyConfirmed = longlistedCount > 0;

  const handleAutoCheckLonglist = async () => {
    if (!selectedChallengeId || isStage2Started) return;
    setIsAutoChecking(true);
    setLonglistMessage(null);
    try {
      const res = await fastTrackLonglistAction(selectedChallengeId);
      setLonglistMessage(`Submissions auto-reviewed: Longlisted all ${res.longlisted} eligible proposals.`);
      router.refresh();
    } catch (err: any) {
      setLonglistMessage(err.message || "Failed to auto-check submissions");
    } finally {
      setIsAutoChecking(false);
    }
  };

  const handleForwardToStage2 = async () => {
    if (!selectedChallengeId) return;
    setIsForwarding(true);
    setLonglistMessage(null);
    try {
      await forwardToEvaluationsAction(selectedChallengeId);
      setLocalForwardedIds(prev => [...new Set([...prev, selectedChallengeId])]);
      setLonglistMessage("Results forwarded to Stage 2! Longlisted startups can now fill their Stage 2 proposal forms.");
      router.refresh();
    } catch (err: any) {
      setLonglistMessage(err.message || "Failed to forward to Stage 2");
    } finally {
      setIsForwarding(false);
    }
  };

  const handleConfirmLonglist = async () => {
    if (!selectedChallengeId) return;
    setIsConfirmingLonglist(true);
    setLonglistMessage(null);
    try {
      const res = await confirmLonglistAction(selectedChallengeId);
      setLonglistMessage(`Longlist confirmed successfully: All ${res.longlisted} eligible startups advanced.`);
      router.refresh();
    } catch (err: any) {
      setLonglistMessage(err.message || "Failed to confirm longlist");
      setIsConfirmingLonglist(false);
    }
  };

  const handleExportCSV = (exportType: "CURRENT" | "LONGLISTED" | "ELIGIBLE" | "NOT_ELIGIBLE" | "ALL") => {
    let listToExport = challengeApps;
    if (exportType === "CURRENT") listToExport = filteredApps;
    else if (exportType === "LONGLISTED") listToExport = challengeApps.filter((a) => a.status === "LONGLISTED" || a.status === "STAGE2_SUBMITTED");
    else if (exportType === "ELIGIBLE") listToExport = challengeApps.filter((a) => a.status === "ELIGIBLE");
    else if (exportType === "NOT_ELIGIBLE") listToExport = challengeApps.filter((a) => a.status === "INELIGIBLE" || a.status === "NOT_ELIGIBLE");

    if (listToExport.length === 0) {
      alert("No application records found matching the selected export criteria.");
      return;
    }

    const headers = [
      "Application ID",
      "Startup Name",
      "DPIIT Number",
      "Status",
      "Submitted Date",
      "Operating Sectors",
      "Review Remarks / Reason",
    ];

    const escapeCsv = (val: any) => {
      if (val === null || val === undefined) return '""';
      const str = String(val).replace(/"/g, '""').replace(/\r?\n/g, " ").trim();
      return `"${str}"`;
    };

    const formatStatus = (s: string) => {
      switch (s) {
        case "LONGLISTED":
          return "Longlisted";
        case "ELIGIBLE":
          return "Eligible";
        case "NOT_ELIGIBLE":
        case "INELIGIBLE":
          return "Not Eligible";
        case "APPLICATION_SUBMITTED":
          return "Pending Review";
        case "NEEDS_CORRECTION":
          return "Needs Correction";
        case "STAGE2_SUBMITTED":
          return "Stage 2 Dossier Ready";
        case "NOT_ADVANCED":
          return "Below Cut-off";
        default:
          return s ? s.replace(/_/g, " ") : "N/A";
      }
    };

    const rows = listToExport.map((app) => [
      escapeCsv(app.id),
      escapeCsv(app.startup?.name || "Startup"),
      escapeCsv(app.startup?.dpiitNumber || "N/A"),
      escapeCsv(formatStatus(app.status)),
      escapeCsv(app.firstSubmittedAt ? new Date(app.firstSubmittedAt).toISOString().split("T")[0] : "N/A"),
      escapeCsv((app.startup?.sectorTags || []).join(", ")),
      escapeCsv(app.eligibilityRemark || (app.eligibilityReasonCodes || []).join("; ") || "Verified"),
    ]);

    // Use UTF-8 BOM (\uFEFF) for Microsoft Excel compatibility and CRLF line endings
    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const challengeSlug = selectedChallenge?.title
      ? selectedChallenge.title.toLowerCase().replace(/[^a-z0-9]+/g, "_").slice(0, 25)
      : "applications";
    const filename = `${challengeSlug}_${exportType.toLowerCase()}_${new Date().toISOString().slice(0, 10)}.csv`;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const startupLonglistedApp = isStartup ? applications.find(a => a.status === "LONGLISTED" || a.status === "STAGE2_SUBMITTED") : null;

  const getStatusBadge = (app: any) => {
    if (isStartup) {
      switch (app.status) {
        case "APPLICATION_SUBMITTED":
          return {
            label: "Under Review",
            color: "bg-blue-50 text-blue-700 border-blue-200",
            dot: "bg-blue-500",
            icon: <Clock size={12} className="text-blue-500" />,
            desc: "Your proposal is queued for eligibility verification by the Challenge Owner.",
          };
        case "NEEDS_CORRECTION":
          return {
            label: "Needs Correction",
            color: "bg-amber-50 text-amber-800 border-amber-300",
            dot: "bg-amber-500",
            icon: <AlertTriangle size={12} className="text-amber-600" />,
            desc: app.eligibilityRemark
              ? `Reviewer feedback: "${app.eligibilityRemark}". Please click to edit and resubmit.`
              : "Reviewer requested documentation correction. Click to resubmit.",
          };
        case "INELIGIBLE":
        case "NOT_ELIGIBLE":
          return {
            label: "Not Eligible",
            color: "bg-red-50 text-red-700 border-red-200",
            dot: "bg-red-500",
            icon: <XCircle size={12} className="text-red-500" />,
            desc: app.eligibilityRemark ? `Reason: ${app.eligibilityRemark}` : "Does not meet criteria.",
          };
        case "ELIGIBLE":
          return {
            label: "Eligible (Pending Longlist)",
            color: "bg-emerald-50 text-emerald-800 border-emerald-200",
            dot: "bg-emerald-500",
            icon: <CheckCircle2 size={12} className="text-emerald-600" />,
            desc: "Eligibility verified. Awaiting longlist cut-off selection.",
          };
        case "STAGE2_SUBMITTED":
          return {
            label: "Stage 2 Submitted",
            color: "bg-purple-100 text-purple-900 border-purple-300",
            dot: "bg-purple-600",
            icon: <Presentation size={12} className="text-purple-700" />,
            desc: "Stage 2 technical proposal qualified. Pilot trial allocation is awaited.",
          };
        case "LONGLISTED":
          return {
            label: "Invited to Stage 2",
            color: "bg-purple-50 text-purple-800 border-purple-200",
            dot: "bg-purple-500",
            icon: <Award size={12} className="text-purple-600" />,
            desc: "Ranked above cut-off. Invited to Stage 2 evaluations.",
          };
        case "NOT_ADVANCED":
          return {
            label: "Below Cut-Off",
            color: "bg-slate-100 text-slate-700 border-slate-300",
            dot: "bg-slate-400",
            icon: <Clock size={12} className="text-slate-500" />,
            desc: "Eligible, but ranked below the longlist cut-off.",
          };
        default:
          return {
            label: app.status.replace(/_/g, " "),
            color: "bg-slate-50 text-slate-700 border-slate-200",
            dot: "bg-slate-400",
            icon: <Clock size={12} className="text-slate-500" />,
            desc: "",
          };
      }
    }

    // Government / Challenge Owner View
    switch (app.status) {
      case "APPLICATION_SUBMITTED":
        return {
          label: "Pending Review",
          color: "bg-blue-50 text-blue-700 border-blue-200",
          dot: "bg-blue-500",
          icon: <Clock size={12} className="text-blue-500" />,
        };
      case "NEEDS_CORRECTION":
        return {
          label: "Needs Correction",
          color: "bg-amber-50 text-amber-800 border-amber-300",
          dot: "bg-amber-500",
          icon: <AlertTriangle size={12} className="text-amber-600" />,
        };
      case "INELIGIBLE":
      case "NOT_ELIGIBLE":
        return {
          label: "Not Eligible",
          color: "bg-red-50 text-red-700 border-red-200",
          dot: "bg-red-500",
          icon: <XCircle size={12} className="text-red-500" />,
        };
      case "ELIGIBLE":
        return {
          label: "Eligible",
          color: "bg-emerald-50 text-emerald-800 border-emerald-200",
          dot: "bg-emerald-500",
          icon: <CheckCircle2 size={12} className="text-emerald-600" />,
        };
      case "LONGLISTED":
        return {
          label: "Longlisted",
          color: "bg-purple-50 text-purple-800 border-purple-200",
          dot: "bg-purple-500",
          icon: <Award size={12} className="text-purple-600" />,
        };
      case "STAGE2_SUBMITTED":
        return {
          label: "Stage 2 Dossier Ready",
          color: "bg-purple-100 text-purple-900 border-purple-300",
          dot: "bg-purple-600",
          icon: <Presentation size={12} className="text-purple-700" />,
        };
      case "NOT_ADVANCED":
        return {
          label: "Below Cut-off",
          color: "bg-slate-100 text-slate-700 border-slate-300",
          dot: "bg-slate-400",
          icon: <Clock size={12} className="text-slate-500" />,
        };
      default:
        return {
          label: app.status.replace(/_/g, " "),
          color: "bg-slate-50 text-slate-700 border-slate-200",
          dot: "bg-slate-400",
          icon: <Clock size={12} className="text-slate-500" />,
        };
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-4 sm:pb-6 max-w-7xl mx-auto w-full h-[calc(100vh-4rem)] max-h-[calc(100vh-4rem)] flex flex-col overflow-hidden space-y-3 sm:space-y-4 animate-in fade-in duration-200">
      
      {/* Pinned Top Header */}
      <div className="shrink-0 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-2 border-b border-slate-200/80">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#10334A] tracking-tight flex items-center gap-2.5">
            <span className="flex items-center gap-2">
              <FileText size={22} className="text-[#F28832]" />
              <span>Applications Inbox (Stage 1)</span>
            </span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
              {challengeApps.length}
            </span>
          </h1>
        </div>

        {/* Challenge selector for Challenge Owner if multiple challenges */}
        {isChallengeOwner && challenges.length > 0 && (
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <label className="text-xs font-bold text-slate-500 whitespace-nowrap">Challenge:</label>
            <select
              value={selectedChallengeId}
              onChange={(e) => setSelectedChallengeId(e.target.value)}
              className="text-xs font-bold px-3 py-1.5 bg-white border border-slate-200 rounded-xl focus:ring-1 focus:ring-orange-500 focus:border-orange-500 outline-none text-slate-800 shadow-2xs max-w-[240px] truncate"
            >
              {challenges.length > 1 && (
                <option value="ALL">All Challenges ({applications.length})</option>
              )}
              {challenges.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Dismissible Feedback Message */}
      {longlistMessage && (
        <div className="shrink-0 p-3 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center justify-between gap-2 shadow-2xs animate-in fade-in duration-150">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
            <span>{longlistMessage}</span>
          </div>
          <button
            onClick={() => setLonglistMessage(null)}
            className="text-emerald-700 hover:text-emerald-900 text-xs px-2 py-0.5 rounded cursor-pointer font-bold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Challenge Owner: Compact Longlist Governance Strip */}
      {isChallengeOwner && selectedChallenge && (
        <div className="shrink-0 bg-white border border-slate-200 rounded-xl p-3 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-[#10334A] px-2 py-0.5 rounded border border-slate-200 shrink-0">
              Governance
            </span>
            <span className="text-slate-600 truncate">
              Window:{" "}
              <strong className={isWindowClosed ? "text-red-700" : "text-emerald-700"}>
                {isWindowClosed ? "Closed" : "Open (Submissions Arriving)"}
              </strong>
              {longlistedCount > 0 && (
                <> • Longlist: <strong className="text-purple-700 font-bold">{longlistedCount} Startups</strong></>
              )}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
            {!isWindowClosed ? (
              <div className="flex items-center gap-2">
                <span className="text-slate-500 text-xs italic hidden md:inline">
                  Window is open — actions unlock once closed by Admin
                </span>
                <button
                  type="button"
                  disabled
                  title="Actions locked until application window closes"
                  className="px-3.5 py-1.5 bg-slate-100 text-slate-400 border border-slate-200 rounded-lg text-xs font-semibold cursor-not-allowed flex items-center gap-1.5 opacity-80"
                >
                  <Clock size={12} />
                  <span>Actions Locked ({challengeApps.length} Received)</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                {isStage2Started ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled
                      title="Auto Check is disabled: Stage 2 has already started."
                      className="px-3.5 py-1.5 bg-slate-100 text-slate-400 border border-slate-200 rounded-lg text-xs font-semibold cursor-not-allowed flex items-center gap-1.5 opacity-75"
                    >
                      <Sparkles size={13} className="text-slate-400" />
                      <span>Auto Check (Disabled in Stage 2)</span>
                    </button>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-purple-50 text-purple-800 border border-purple-200">
                      <CheckCircle2 size={12} className="text-purple-600" />
                      <span>Forwarded to Stage 2</span>
                    </span>
                    <Link
                      href={`/evaluations?challengeId=${selectedChallengeId}`}
                      className="px-3 py-1.5 bg-[#10334A] hover:bg-slate-900 text-white font-bold rounded-lg text-xs transition-colors flex items-center gap-1.5 shadow-2xs"
                    >
                      <span>Evaluations Desk</span>
                      <ChevronRight size={12} />
                    </Link>
                  </div>
                ) : longlistedCount === 0 ? (
                  <button
                    type="button"
                    onClick={handleAutoCheckLonglist}
                    disabled={isAutoChecking || challengeApps.length === 0 || isStage2Started}
                    title={isStage2Started ? "Auto Check is disabled: Stage 2 has already started." : undefined}
                    className="px-3.5 py-1.5 bg-[#F28832] hover:bg-[#e07722] disabled:opacity-50 text-white rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer flex items-center gap-1.5"
                  >
                    {isAutoChecking ? (
                      <>
                        <Loader2 size={13} className="animate-spin" />
                        <span>Auto Checking...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={13} />
                        <span>Auto Check</span>
                      </>
                    )}
                  </button>
                ) : (
                  <>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                      <CheckCircle2 size={12} className="text-emerald-600" />
                      <span>Longlist Ready ({longlistedCount} Startups)</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleForwardToStage2}
                      disabled={isForwarding}
                      className="px-3.5 py-1.5 bg-purple-700 hover:bg-purple-800 disabled:opacity-50 text-white rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer flex items-center gap-1.5"
                    >
                      {isForwarding ? (
                        <>
                          <Loader2 size={12} className="animate-spin" />
                          <span>Forwarding to Stage 2...</span>
                        </>
                      ) : (
                        <>
                          <ArrowRight size={12} />
                          <span>Forward to Stage 2</span>
                        </>
                      )}
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Startup: Stage 2 Technical Proposal Announcement Banner */}
      {isStartup && startupLonglistedApp && (
        (localForwardedIds.includes(startupLonglistedApp.challengeId) || startupLonglistedApp.status === "STAGE2_SUBMITTED") ? (
          <div className="shrink-0 bg-gradient-to-r from-purple-50 via-indigo-50/70 to-purple-50 border border-purple-200 rounded-xl p-3 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs animate-in fade-in duration-200">
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
                <Presentation size={16} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-purple-950 text-sm">
                    🎉 Stage 2 Qualified: {startupLonglistedApp.startup?.name}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-200/80 text-purple-900">
                    {startupLonglistedApp.status === "STAGE2_SUBMITTED" ? "Dossier Submitted" : "Stage 2 Form Open"}
                  </span>
                </div>
                <p className="text-slate-600 text-xs mt-0.5 leading-snug">
                  {startupLonglistedApp.status === "STAGE2_SUBMITTED"
                    ? `Your Stage 2 technical presentation deck, prototype demo video, and 90-day trial plan have been qualified. Pilot trial allocation and workspace initiation are currently awaited.`
                    : `Your Stage 1 proposal has been longlisted! Please submit your Stage 2 Pitch Deck (PPT/PDF), Prototype Demo link, and Technical Specs to proceed to scoring.`}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setStage2App(startupLonglistedApp)}
              className="shrink-0 px-3.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg text-xs transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer"
            >
              <Presentation size={13} />
              <span>{startupLonglistedApp.status === "STAGE2_SUBMITTED" ? "View / Edit Stage 2 Dossier" : "Fill Stage 2 Form"}</span>
            </button>
          </div>
        ) : (
          <div className="shrink-0 bg-slate-50 border border-slate-200 rounded-xl p-3 shadow-2xs flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-slate-700">
              <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
              <span>
                <strong>Stage 1 Proposal Longlisted:</strong> Challenge Owner has qualified your proposal. The Stage 2 technical proposal form will be published once Stage 1 concludes.
              </span>
            </div>
          </div>
        )
      )}

      {/* Filter Tabs & Search Bar */}
      <div className="shrink-0 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
        {/* Minimal Tab Bar */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-medium text-slate-600 self-start overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={() => setActiveTab("ALL")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "ALL" 
                ? "bg-white text-slate-900 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            All <span className="opacity-70 ml-1">({tabCounts.ALL})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("PENDING")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "PENDING" 
                ? "bg-white text-blue-800 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            Pending <span className="opacity-70 ml-1">({tabCounts.PENDING})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("NEEDS_CORRECTION")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "NEEDS_CORRECTION" 
                ? "bg-white text-amber-800 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            Needs Correction <span className="opacity-70 ml-1">({tabCounts.NEEDS_CORRECTION})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("NOT_ELIGIBLE")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "NOT_ELIGIBLE" 
                ? "bg-white text-red-800 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            Not Eligible <span className="opacity-70 ml-1">({tabCounts.NOT_ELIGIBLE})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("ELIGIBLE")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "ELIGIBLE" 
                ? "bg-white text-emerald-800 shadow-xs font-semibold" 
                : "hover:text-slate-900"
            }`}
          >
            Eligible <span className="opacity-70 ml-1">({tabCounts.ELIGIBLE})</span>
          </button>
        </div>

        {/* Right Controls: Refresh, CSV Export & Search */}
        <div className="flex items-center gap-2">
          {/* Refresh Table Button */}
          <TableRefreshButton title="Fetch latest applications" />

          {/* CSV Export Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 shadow-2xs cursor-pointer transition-colors whitespace-nowrap"
            >
              <Download size={13} className="text-slate-500" />
              <span>CSV</span>
              <ChevronDown size={12} className="text-slate-400" />
            </button>

            {showExportMenu && (
              <>
                <div 
                  className="fixed inset-0 z-20" 
                  onClick={() => setShowExportMenu(false)} 
                />
                <div className="absolute right-0 mt-1.5 w-64 bg-white border border-slate-200 rounded-xl shadow-lg z-30 py-1.5 text-xs text-slate-700 divide-y divide-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      handleExportCSV("ALL");
                      setShowExportMenu(false);
                    }}
                    className="w-full text-left px-3.5 py-2.5 hover:bg-slate-50 flex items-center justify-between font-bold text-slate-900 cursor-pointer"
                  >
                    <span>All Applications</span>
                    <span className="text-[10px] bg-slate-200 text-slate-800 px-2 py-0.5 rounded-full font-bold">
                      {challengeApps.length}
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={filteredApps.length === 0}
                    onClick={() => {
                      if (filteredApps.length > 0) {
                        handleExportCSV("CURRENT");
                        setShowExportMenu(false);
                      }
                    }}
                    className={`w-full text-left px-3.5 py-2 flex items-center justify-between font-medium ${
                      filteredApps.length === 0 
                        ? "text-slate-400 opacity-50 cursor-not-allowed" 
                        : "hover:bg-slate-50 cursor-pointer"
                    }`}
                  >
                    <span>Current Filtered View</span>
                    <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full font-bold">
                      {filteredApps.length}
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={longlistedCount === 0}
                    onClick={() => {
                      if (longlistedCount > 0) {
                        handleExportCSV("LONGLISTED");
                        setShowExportMenu(false);
                      }
                    }}
                    className={`w-full text-left px-3.5 py-2 flex items-center justify-between font-medium ${
                      longlistedCount === 0 
                        ? "text-slate-400 opacity-50 cursor-not-allowed" 
                        : "hover:bg-purple-50 hover:text-purple-900 cursor-pointer"
                    }`}
                  >
                    <span>Longlisted Startups</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      longlistedCount === 0 ? "bg-slate-100 text-slate-400" : "bg-purple-100 text-purple-800"
                    }`}>
                      {longlistedCount}
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={eligibleOnlyCount === 0}
                    onClick={() => {
                      if (eligibleOnlyCount > 0) {
                        handleExportCSV("ELIGIBLE");
                        setShowExportMenu(false);
                      }
                    }}
                    className={`w-full text-left px-3.5 py-2 flex items-center justify-between font-medium ${
                      eligibleOnlyCount === 0 
                        ? "text-slate-400 opacity-50 cursor-not-allowed" 
                        : "hover:bg-emerald-50 hover:text-emerald-900 cursor-pointer"
                    }`}
                  >
                    <span>Eligible Startups</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      eligibleOnlyCount === 0 ? "bg-slate-100 text-slate-400" : "bg-emerald-100 text-emerald-800"
                    }`}>
                      {eligibleOnlyCount}
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={notEligibleCount === 0}
                    onClick={() => {
                      if (notEligibleCount > 0) {
                        handleExportCSV("NOT_ELIGIBLE");
                        setShowExportMenu(false);
                      }
                    }}
                    className={`w-full text-left px-3.5 py-2 flex items-center justify-between font-medium ${
                      notEligibleCount === 0 
                        ? "text-slate-400 opacity-50 cursor-not-allowed" 
                        : "hover:bg-red-50 hover:text-red-900 cursor-pointer"
                    }`}
                  >
                    <span>Not Eligible Startups</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      notEligibleCount === 0 ? "bg-slate-100 text-slate-400" : "bg-red-100 text-red-800"
                    }`}>
                      {notEligibleCount}
                    </span>
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Minimal Search Input */}
          <div className="relative w-full sm:w-60">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search proposals, startups..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500"
            />
          </div>
        </div>
      </div>

      {/* Clean Table Card: strictly fits within screen without page scrolling, only rows scroll internally */}
      <div className="flex-1 min-h-0 flex flex-col bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
        
        {/* Table / List Header Row (Pinned) */}
        <div className="shrink-0 hidden md:grid md:grid-cols-[minmax(0,2fr)_150px_160px_130px_120px] gap-4 px-5 py-3 bg-slate-50/90 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider items-center">
          <div>Startup &amp; Proposal</div>
          <div>Status</div>
          <div>Challenge / Dept</div>
          <div>Submitted</div>
          <div className="text-right">Action</div>
        </div>

        {/* Applications Scroll Area */}
        <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-200 flex flex-col">
          {filteredApps.length === 0 ? (
            <div className="p-12 text-center flex flex-col items-center justify-center text-slate-400 my-auto">
              <FileText size={36} className="mb-3 text-slate-300 stroke-[1.5]" />
              <p className="text-sm font-semibold text-slate-600">No applications in this view</p>
              <p className="text-xs text-slate-400 mt-1">
                {isStartup
                  ? "You haven't submitted any Stage 1 proposals yet."
                  : "No applications match the current filter selection."}
              </p>
            </div>
          ) : (
            paginatedApps.map((app) => {
              const badge = getStatusBadge(app);
              const isCorrection = app.status === "NEEDS_CORRECTION";
              const targetUrl =
                isStartup && (app.status === "DRAFT" || isCorrection)
                  ? `/applications/${app.id}/edit`
                  : `/applications/${app.id}`;

              return (
                <div 
                  key={app.id} 
                  className="px-5 py-3.5 sm:py-4 border-b border-slate-200/80 even:bg-slate-50/50 odd:bg-white hover:bg-orange-50/40 transition-colors flex flex-col md:grid md:grid-cols-[minmax(0,2fr)_150px_160px_130px_120px] gap-2 md:gap-4 md:items-center"
                >
                  {/* Startup & Proposal Title */}
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className={`w-2 h-2 rounded-full shrink-0 mt-1.5 ${badge.dot}`} />
                    
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <Link
                          href={targetUrl}
                          className="font-bold text-slate-900 hover:text-orange-600 transition-colors text-sm truncate"
                          title={app.startup?.name || "Startup Proposal"}
                        >
                          {app.startup?.name || "Startup Proposal"}
                        </Link>
                        {app.isDemo && (
                          <span className="text-[9px] uppercase font-bold bg-orange-100 text-orange-800 border border-orange-200 px-1.5 py-0.2 rounded font-mono shrink-0">
                            DEMO
                          </span>
                        )}
                      </div>



                      {app.eligibilityRemark && (
                        <div className="mt-1 flex items-center gap-1 text-[11px] text-amber-800 bg-amber-50/90 border border-amber-200/80 px-2 py-0.5 rounded max-w-full truncate" title={app.eligibilityRemark}>
                          <AlertTriangle size={11} className="text-amber-600 shrink-0" />
                          <span className="truncate">&ldquo;{app.eligibilityRemark}&rdquo;</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Status Pill */}
                  <div className="flex items-center">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${badge.color}`}>
                      {badge.icon}
                      <span>{badge.label}</span>
                    </span>
                  </div>

                  {/* Challenge / Department */}
                  <div className="flex flex-col min-w-0 text-xs">
                    <span className="text-slate-700 font-medium truncate" title={app.challenge?.department?.name}>
                      {app.challenge?.department?.name || "Municipal Corp"}
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">
                      ID: {app.id.slice(0, 8)}...
                    </span>
                  </div>

                  {/* Submitted Date */}
                  <div className="text-xs text-slate-500 whitespace-nowrap">
                    {app.firstSubmittedAt
                      ? new Date(app.firstSubmittedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                      : "Draft"}
                  </div>

                  {/* Action Button */}
                  <div className="flex items-center justify-end pt-1 md:pt-0">
                    {isStartup && isCorrection ? (
                      <Link 
                        href={targetUrl} 
                        className="inline-flex items-center gap-1 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors shadow-2xs"
                      >
                        <RotateCcw size={12} />
                        <span>Resubmit</span>
                      </Link>
                    ) : isStartup && (app.status === "LONGLISTED" || app.status === "STAGE2_SUBMITTED") ? (
                      (localForwardedIds.includes(app.challengeId) || app.status === "STAGE2_SUBMITTED") ? (
                        <button 
                          type="button"
                          onClick={() => setStage2App(app)} 
                          className="inline-flex items-center gap-1 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors shadow-2xs cursor-pointer"
                        >
                          <Presentation size={12} />
                          <span>{app.status === "STAGE2_SUBMITTED" ? "Stage 2 Dossier" : "Fill Stage 2 Form"}</span>
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-purple-50 text-purple-700 text-[11px] font-semibold px-2.5 py-1 rounded-lg border border-purple-200">
                          <span>Awaiting Stage 2</span>
                        </span>
                      )
                    ) : isStartup && app.status === "DRAFT" ? (
                      <Link 
                        href={targetUrl} 
                        className="inline-flex items-center gap-1 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors shadow-2xs"
                      >
                        <span>Resume</span>
                        <ChevronRight size={12} />
                      </Link>
                    ) : isChallengeOwner && app.status === "APPLICATION_SUBMITTED" ? (
                      !isWindowClosed ? (
                        <span 
                          className="inline-flex items-center gap-1 bg-slate-100 text-slate-400 text-xs font-medium px-2.5 py-1 rounded-lg border border-slate-200 cursor-not-allowed"
                          title="Actions locked until application window closes"
                        >
                          <Clock size={11} />
                          <span>Window Open</span>
                        </span>
                      ) : (
                        <Link 
                          href={targetUrl} 
                          className="inline-flex items-center gap-1 bg-[#F28832] hover:bg-[#e07722] text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors shadow-2xs"
                        >
                          <span>Review</span>
                          <ChevronRight size={12} />
                        </Link>
                      )
                    ) : (
                      <Link 
                        href={targetUrl} 
                        className="inline-flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-bold px-3 py-1.5 rounded-lg transition-colors"
                      >
                        <Eye size={12} />
                        <span>View</span>
                      </Link>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Pinned Pagination Footer */}
        <div className="shrink-0 px-5 py-3 border-t border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            Showing <span className="font-semibold text-slate-700">{startIndex}</span> to{" "}
            <span className="font-semibold text-slate-700">{endIndex}</span> of{" "}
            <span className="font-semibold text-slate-700">{filteredApps.length}</span> applications
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors font-medium cursor-pointer"
            >
              Previous
            </button>
            
            <div className="px-2 text-slate-600 font-semibold">
              Page {currentPage} of {totalPages}
            </div>

            <button
              type="button"
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors font-medium cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>

      </div>

      {/* Stage 2 Technical Proposal Modal */}
      {stage2App && (
        <Stage2SubmissionModal
          application={stage2App}
          isOpen={Boolean(stage2App)}
          onClose={() => setStage2App(null)}
          onSuccess={() => {
            setStage2App(null);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
