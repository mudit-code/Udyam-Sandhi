import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import Link from "next/link";
import { redirect } from "next/navigation";
import { FileBadge, ChevronRight, CheckCircle2, AlertTriangle, ShieldCheck } from "lucide-react";
import { TableRefreshButton } from "@/components/TableRefreshButton";

export const dynamic = "force-dynamic";

export default async function RecordsPage() {
  const user = await getSimulationUser();
  if (!user) redirect("/");

  let records = [];
  if (user.roles.some(r => r.role.name === 'STARTUP') && user.startupId) {
    records = await prisma.verifiedPilotRecord.findMany({
      where: { pilot: { application: { startupId: user.startupId } } },
      include: { procurementReview: true }
    });
  } else {
    records = await prisma.verifiedPilotRecord.findMany({
      include: { procurementReview: true }
    });
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl border shadow-sm">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center space-x-3">
            <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
              <FileBadge size={24} />
            </div>
            <span>Knowledge Base</span>
          </h1>
          <p className="text-slate-500 mt-2 ml-15">Review verified pilot records and formal procurement decisions.</p>
        </div>
        <TableRefreshButton title="Fetch latest verified records" />
      </div>

      <div className="grid grid-cols-1 gap-4">
        {records.length === 0 && (
          <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 flex flex-col items-center justify-center text-slate-400">
            <FileBadge size={48} className="mb-4 opacity-50" />
            <p className="text-lg font-medium text-slate-600">No records found</p>
            <p className="text-sm">There are no verified pilot records available yet.</p>
          </div>
        )}
        
        {records.map(r => (
          <Link 
            key={r.id}
            href={`/records/${r.id}`}
            className="group bg-white rounded-2xl border shadow-sm hover:shadow-md hover:border-purple-300 transition-all p-6 flex flex-col md:flex-row md:items-center justify-between"
          >
            <div className="space-y-1 mb-4 md:mb-0">
              <div className="flex items-center space-x-3 mb-2">
                <span className={`flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                  r.validationVerdict === 'VALIDATED' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'
                }`}>
                  {r.validationVerdict === 'VALIDATED' ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
                  <span>{r.validationVerdict}</span>
                </span>
                <span className="flex items-center space-x-1 text-sm font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                  <ShieldCheck size={16} />
                  <span>{r.status.replace(/_/g, ' ')}</span>
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 group-hover:text-purple-700 transition-colors">
                {r.challengeTitle}
              </h3>
              <p className="text-sm font-medium text-slate-500">
                {r.departmentName} &bull; Startup: {r.startupName}
              </p>
            </div>

            <div className="flex items-center space-x-4 text-slate-400 group-hover:text-purple-600 transition-colors">
              <span className="text-sm font-medium">View Verified Record</span>
              <div className="w-10 h-10 rounded-full bg-slate-50 group-hover:bg-purple-50 flex items-center justify-center transition-colors">
                <ChevronRight size={20} />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
