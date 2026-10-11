import { Skeleton } from "@/components/ui/skeleton";

export default function TaskDetailLoading() {
  return (
    <div className="max-w-4xl mx-auto p-8 animate-in fade-in duration-300">

      {/* Main card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-12 shadow-sm text-center flex flex-col items-center">
        {/* Status circle icon placeholder */}
        <Skeleton className="w-20 h-20 rounded-full mb-6" />

        {/* Title */}
        <Skeleton className="h-9 w-64 rounded-xl mb-3" />

        {/* Subtitle / description lines */}
        <div className="space-y-2 mb-10 w-full max-w-lg flex flex-col items-center">
          <Skeleton className="h-4 w-full rounded" />
          <Skeleton className="h-4 w-4/5 rounded" />
        </div>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-md">
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-12 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}
