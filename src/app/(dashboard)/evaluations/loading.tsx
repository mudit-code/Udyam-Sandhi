import { Skeleton } from "@/components/ui/skeleton";

export default function EvaluationsLoading() {
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-300">
      {/* Top Banner Card */}
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center space-x-4">
          <Skeleton className="w-12 h-12 rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-48 rounded-lg" />
            <Skeleton className="h-4 w-80 rounded" />
          </div>
        </div>
      </div>

      {/* Challenge Context Banner Placeholder */}
      <div className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <Skeleton className="h-4 w-32 rounded bg-emerald-200/80" />
            <Skeleton className="h-6 w-72 rounded bg-emerald-200/80" />
          </div>
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-32 rounded-xl bg-emerald-200/80" />
            <Skeleton className="h-10 w-44 rounded-xl bg-emerald-200/80" />
          </div>
        </div>
      </div>

      {/* Evaluation List Items */}
      <div className="grid grid-cols-1 gap-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-3 flex-1">
              <div className="flex items-center space-x-3">
                <Skeleton className="h-6 w-32 rounded-full" />
                <Skeleton className="h-4 w-36 rounded" />
              </div>
              <Skeleton className="h-6 w-3/4 max-w-md rounded-lg" />
            </div>

            <div className="flex items-center space-x-4">
              <Skeleton className="h-4 w-24 rounded" />
              <Skeleton className="w-10 h-10 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
