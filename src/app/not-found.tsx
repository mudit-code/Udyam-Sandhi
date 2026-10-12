import Link from "next/link";
import { FileQuestion, ArrowLeft, Compass, Home } from "lucide-react";
import { Logo } from "@/components/Logo";

export const metadata = {
  title: "404 - Page Not Found | Udyam Sandhi",
  description: "The requested page could not be found.",
};

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#FBF8F5] text-[#10334A] flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-orange-600"
          >
            <ArrowLeft size={16} />
            <span>Back to Platform</span>
          </Link>

          <Link href="/">
            <Logo withText={true} className="w-8 h-8" />
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-sm max-w-lg w-full text-center space-y-6">
          
          {/* Badge */}
          <div className="flex justify-center">
            <span className="px-3 py-1 bg-red-50 text-red-700 text-xs rounded-lg font-bold border border-red-100">
              404 · Page Not Found
            </span>
          </div>

          {/* Icon */}
          <div className="w-16 h-16 rounded-2xl bg-orange-50 border border-orange-100 text-orange-600 flex items-center justify-center mx-auto">
            <FileQuestion size={32} />
          </div>

          {/* Heading and details */}
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#10334A] tracking-tight">
              Page Not Found
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed font-medium">
              The page you are looking for is currently unavailable or has been moved. Please verify the URL or navigate back using the links below.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/dashboard"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#10334A] text-white text-xs font-bold rounded-lg hover:bg-[#184561]"
            >
              <Compass size={14} />
              <span>Go to Dashboard</span>
            </Link>

            <Link
              href="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-white border border-slate-200 text-slate-700 text-xs font-bold rounded-lg hover:bg-slate-50"
            >
              <Home size={14} />
              <span>Back to Home</span>
            </Link>
          </div>

          {/* Footer note */}
          <div className="pt-4 border-t border-slate-100 text-[11px] text-slate-400 font-medium">
            Smart India Hackathon 2026 · Problem Statement SIH_26136
          </div>
        </div>
      </main>
    </div>
  );
}
