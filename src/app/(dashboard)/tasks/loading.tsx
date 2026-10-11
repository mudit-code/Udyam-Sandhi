import { Skeleton } from "@/components/ui/skeleton";

export default function TasksLoading() {
  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-300">
      {/* Page Title & Subtitle */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <Skeleton className="w-8 h-8 rounded-lg" />
          <Skeleton className="h-8 w-64 rounded-lg" />
        </div>
        <Skeleton className="h-4 w-96 rounded-md" />
      </div>

      {/* Summary Widgets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <Skeleton className="w-12 h-12 rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-3.5 w-20 rounded" />
            <Skeleton className="h-5 w-16 rounded" />
          </div>
        </div>
      </div>

      {/* Task Board Card */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <Skeleton className="h-5 w-28 rounded-md" />
        </div>
        <div className="divide-y divide-slate-100">
          {[1, 2, 3].map((i) => (
            <div key={i} className="p-6 space-y-4">
              <div className="flex flex-col md:flex-row justify-between gap-4 md:items-center">
                <div className="flex items-center gap-3">
                  <Skeleton className="w-9 h-9 rounded-lg" />
                  <div className="space-y-2">
                    <Skeleton className="h-5 w-72 rounded-md" />
                    <Skeleton className="h-3 w-36 rounded" />
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Skeleton className="h-7 w-24 rounded-full" />
                  <Skeleton className="h-9 w-32 rounded-xl hidden md:block" />
                </div>
              </div>

              <div className="pl-12 space-y-2">
                <Skeleton className="h-4 w-full max-w-2xl rounded" />
                <Skeleton className="h-4 w-3/4 max-w-xl rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
