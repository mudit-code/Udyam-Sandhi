import { HelpCircle, Mail, Globe, Code2 } from "lucide-react";

export default function HelpSupportPage() {
  return (
    <div className="p-4 sm:p-8 max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#10334A] tracking-tight mb-2">Help & Support</h1>
        <p className="text-slate-500 text-sm sm:text-base font-medium">Information about the Udyam Sandhi platform.</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-sm text-center flex flex-col items-center">
        <div className="w-20 h-20 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mb-6 shadow-sm border border-orange-200">
          <HelpCircle size={40} />
        </div>
        <h2 className="text-2xl font-bold text-[#10334A] mb-4">About Udyam Sandhi</h2>
        <p className="text-slate-600 max-w-2xl leading-relaxed mb-8">
          Udyam Sandhi is a demonstration platform designed and developed for the <strong>Smart India Hackathon (SIH) 2026</strong>. It provides an innovative approach to public procurement, pilot management, and Challenge Owner workflows.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-3xl">
          <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 flex flex-col items-center gap-3">
            <Code2 size={24} className="text-slate-700" />
            <div className="font-bold text-[#10334A] text-sm">Built By</div>
            <a href="https://muditcodes.tech" target="_blank" rel="noopener noreferrer" className="text-blue-600 text-sm hover:underline font-medium">muditcodes.tech</a>
          </div>
          
          <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 flex flex-col items-center gap-3">
            <Globe size={24} className="text-slate-700" />
            <div className="font-bold text-[#10334A] text-sm">Event</div>
            <div className="text-slate-600 text-sm font-medium">SIH 2026</div>
          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 flex flex-col items-center gap-3">
            <Mail size={24} className="text-slate-700" />
            <div className="font-bold text-[#10334A] text-sm">Contact</div>
            <a href="mailto:muditcodes@gmail.com" className="text-blue-600 text-sm hover:underline font-medium">muditcodes@gmail.com</a>
          </div>
        </div>
      </div>
    </div>
  );
}
