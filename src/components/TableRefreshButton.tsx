"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { RotateCw, Check } from "lucide-react";

export interface TableRefreshButtonProps {
  /** Optional custom async or sync callback to execute on refresh */
  onRefresh?: () => Promise<void> | void;
  /** Custom extra styling classes */
  className?: string;
  /** Label text, defaults to "Refresh" */
  label?: string;
  /** Tooltip / title attribute, defaults to "Fetch latest data" */
  title?: string;
  /** Whether to show the text label alongside the icon */
  showLabel?: boolean;
}

export function TableRefreshButton({
  onRefresh,
  className = "",
  label = "Refresh",
  title = "Fetch latest data",
  showLabel = true,
}: TableRefreshButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [justUpdated, setJustUpdated] = useState(false);

  const handleRefresh = async () => {
    if (isRefreshing || isPending) return;
    setIsRefreshing(true);
    setJustUpdated(false);

    try {
      if (onRefresh) {
        await onRefresh();
      }
      startTransition(() => {
        router.refresh();
      });
    } catch (err) {
      console.error("Refresh failed:", err);
    } finally {
      // Ensure the spinning animation provides clear user feedback (min 600ms)
      setTimeout(() => {
        setIsRefreshing(false);
        setJustUpdated(true);
        setTimeout(() => {
          setJustUpdated(false);
        }, 1500);
      }, 600);
    }
  };

  const active = isRefreshing || isPending;

  return (
    <button
      type="button"
      onClick={handleRefresh}
      disabled={active}
      title={title}
      aria-label={title}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 active:bg-slate-100 disabled:opacity-75 disabled:cursor-wait border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 shadow-2xs cursor-pointer transition-all duration-150 select-none ${className}`}
    >
      {justUpdated ? (
        <Check size={13} className="text-emerald-600 animate-in zoom-in-50 duration-150" />
      ) : (
        <RotateCw
          size={13}
          className={`text-slate-500 transition-transform ${
            active ? "animate-spin text-orange-600" : ""
          }`}
        />
      )}
      {showLabel && (
        <span className={justUpdated ? "text-emerald-700 font-bold" : ""}>
          {justUpdated ? "Updated" : active ? "Refreshing..." : label}
        </span>
      )}
    </button>
  );
}
