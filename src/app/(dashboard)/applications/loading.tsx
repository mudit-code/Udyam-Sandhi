import { Skeleton } from "@/components/ui/skeleton";

export default function ApplicationsLoading() {
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center space-x-4">
          <Skeleton className="w-12 h-12 rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-60 rounded-lg" />
            <Skeleton className="h-4 w-96 rounded" />
          </div>
        </div>
      </div>

      {/* Applications List */}
      <div className="grid grid-cols-1 gap-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-2.5 flex-1">
              <div className="flex items-center space-x-3">
                <Skeleton className="h-6 w-28 rounded-full" />
                <Skeleton className="h-4 w-40 rounded" />
              </div>
              <Skeleton className="h-6 w-3/4 max-w-lg rounded-lg" />
              <Skeleton className="h-4 w-48 rounded" />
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
