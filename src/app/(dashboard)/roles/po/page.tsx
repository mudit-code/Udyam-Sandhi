import { FileBadge, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function ProcurementOfficerDashboard() {
  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-8">
      <Link href="/roles" className="inline-flex items-center text-slate-500 hover:text-[#10334A] font-bold text-sm transition-colors mb-2">
        <ArrowLeft size={16} className="mr-2" />
        Back to Roles
      </Link>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-[#10334A] flex items-center gap-2">
            <FileBadge size={20} className="text-emerald-600" />
            Procurement Officer Dashboard
          </h3>
          <button className="bg-emerald-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-emerald-700 transition-colors shadow-xs cursor-pointer text-sm">
            Assign a New Task
          </button>
        </div>
        <div>
          <h4 className="font-semibold text-slate-700 mb-3">Ongoing Tasks</h4>
          <div className="text-sm text-slate-500 bg-slate-50 p-6 rounded-xl border border-slate-100 text-center">
            No active procurement tasks.
          </div>
        </div>
      </div>
    </div>
  );
}
