import Link from "next/link";
import { ArrowRight, ShieldCheck, Rocket, Search } from "lucide-react";
import { Logo } from "@/components/Logo";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F6EFE9] flex flex-col font-sans overflow-x-hidden">
      {/* Navbar */}
      <header className="border-b border-black/[0.04] bg-[#F6EFE9]/80 backdrop-blur-md shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="hover:opacity-90 transition-opacity">
            <Logo withText={true} />
          </Link>
          <nav className="flex items-center space-x-6">
            <Link href="/login" className="text-sm font-bold text-slate-600 hover:text-orange-600 transition-colors">
              Log In
            </Link>
            <Link href="/register" className="text-sm font-bold bg-orange-600 text-white px-7 py-3 rounded-full hover:bg-orange-700 transition-all shadow-sm hover:-translate-y-0.5 hover:shadow-orange-600/20">
              Sign Up
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        {/* Modern Split Hero Section */}
        <section className="relative w-full max-w-7xl mx-auto px-6 pt-24 pb-32 flex flex-col lg:flex-row items-center gap-16 z-10">
          
          {/* Left Column: Copy & CTA */}
          <div className="flex-1 space-y-8 text-center lg:text-left z-10">
            <div className="inline-flex items-center space-x-2 bg-white px-4 py-1.5 rounded-full border border-orange-100 shadow-sm">
              <span className="flex h-2 w-2 rounded-full bg-orange-600 animate-pulse"></span>
              <span className="text-xs font-bold text-[#C75A00] uppercase tracking-wider">Public Procurement Reimagined</span>
            </div>
            
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-[#10334A] leading-[1.1]">
              Scale your <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-orange-700">Startup</span> <br className="hidden lg:block" /> with Gov Pilots
            </h1>
            
            <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              <span className="font-semibold text-[#10334A]">Udyam Sandhi</span> bridges the gap between emerging innovators and government scale. Discover challenges, run funded pilots, and unlock direct procurement.
            </p>
            
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <Link href="/register" className="flex items-center space-x-2 bg-orange-600 text-white px-8 py-3.5 rounded-full font-bold hover:bg-orange-700 transition-all shadow-xl hover:-translate-y-0.5 hover:shadow-orange-600/30">
                <span>Start Building</span>
                <ArrowRight size={18} />
              </Link>
              <Link href="/login" className="flex items-center space-x-2 bg-white text-[#10334A] border-2 border-slate-200 px-8 py-3.5 rounded-full font-bold hover:border-[#10334A] hover:bg-orange-50 transition-all shadow-sm">
                <span>Explore Challenges</span>
              </Link>
            </div>
            
            <div className="pt-8 flex items-center justify-center lg:justify-start gap-4">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className={`w-10 h-10 rounded-full border-2 border-[#F6EFE9] flex items-center justify-center text-white text-xs font-bold ${['bg-[#405C66]', 'bg-[#F28832]', 'bg-[#5B94FF]', 'bg-[#3CC895]'][i-1]}`}>
                    {['gov', 'ai', 'iot', 'bio'][i-1]}
                  </div>
                ))}
              </div>
              <p className="text-sm font-bold text-[#405C66]">Trusted by 50+ Gov Departments</p>
            </div>
          </div>

          {/* Right Column: Floating UI Graphic */}
          <div className="flex-1 relative w-full max-w-lg lg:max-w-none aspect-square lg:aspect-auto lg:h-[600px] flex items-center justify-center">
            {/* Background glowing orbs */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-orange-400/20 rounded-full blur-3xl mix-blend-multiply"></div>
            <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-blue-400/15 rounded-full blur-3xl mix-blend-multiply"></div>
            
            {/* Floating Glassmorphism Cards */}
            <div className="relative w-full max-w-[450px] h-[450px] perspective-1000">
              
              {/* Card 1: Challenge Card (Background) */}
              <div className="absolute top-0 right-0 w-3/4 bg-white/70 backdrop-blur-lg border border-white p-5 rounded-2xl shadow-xl transform rotate-3 translate-x-4 -translate-y-4 hover:rotate-0 hover:translate-x-0 hover:-translate-y-6 transition-all duration-500 cursor-default">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600"><Search size={16} /></div>
                  <div>
                    <div className="text-xs font-bold text-slate-500">NEW CHALLENGE</div>
                    <div className="text-sm font-bold text-[#10334A]">Smart City Traffic AI</div>
                  </div>
                </div>
                <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden mb-2">
                  <div className="w-2/3 h-full bg-blue-500"></div>
                </div>
                <div className="text-[10px] text-slate-500 font-medium">Closes in 4 days</div>
              </div>

              {/* Card 2: Main Application Status (Foreground, Center) */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[110%] bg-white border border-slate-100 p-6 rounded-3xl shadow-2xl z-20 transform hover:scale-105 transition-all duration-500 cursor-default">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-xl font-bold text-[#10334A] mb-1">Pilot Validation</h3>
                    <p className="text-xs font-semibold text-emerald-600 bg-emerald-50 inline-flex items-center gap-1 px-2 py-1 rounded-md">
                      <ShieldCheck size={14} /> Approved for Procurement
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center">
                    <Rocket size={24} className="text-orange-600" />
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                      <span className="text-sm font-bold text-[#10334A]">Technical Audit</span>
                    </div>
                    <span className="text-xs font-bold text-slate-500">100%</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                      <span className="text-sm font-bold text-[#10334A]">Field Pilot Phase</span>
                    </div>
                    <span className="text-xs font-bold text-slate-500">Completed</span>
                  </div>
                </div>
                
                <div className="mt-6 pt-5 border-t border-slate-100 flex justify-between items-center">
                  <div className="text-sm font-bold text-slate-400">Total Value</div>
                  <div className="text-2xl font-extrabold text-[#10334A]">₹2.5 Cr</div>
                </div>
              </div>

              {/* Card 3: Floating Notification (Bottom Left) */}
              <div className="absolute -bottom-6 -left-6 bg-[#10334A] text-white p-4 pr-6 rounded-[1.25rem] shadow-2xl z-30 flex items-center gap-4 transform -rotate-2 hover:rotate-0 hover:scale-110 transition-all duration-500 cursor-default">
                <div className="w-11 h-11 rounded-full bg-[#124E52] flex items-center justify-center border border-[#185e63]">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="#FCE100" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
                  </svg>
                </div>
                <div>
                  <div className="text-base font-extrabold tracking-tight leading-none mb-1">Contract Generated</div>
                  <div className="text-[13px] text-[#A2B7C4] font-medium leading-none">Ready for signing</div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* Bento Grid Feature Section */}
        <section className="w-full bg-white rounded-t-[3rem] py-24 px-6 border-t border-orange-50 shadow-[0_-20px_50px_rgba(0,0,0,0.02)] relative z-20">
          <div className="max-w-7xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-4xl md:text-5xl font-extrabold text-[#10334A] mb-4">The Procurement OS</h2>
              <p className="text-lg text-slate-500 font-medium">An end-to-end pipeline designed for speed, transparency, and massive scale.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 md:grid-rows-2 gap-6 max-w-6xl mx-auto">
              
              {/* Feature 1 (Large Card) */}
              <div className="md:col-span-2 md:row-span-2 bg-gradient-to-br from-orange-50 to-orange-100/50 p-8 md:p-12 rounded-3xl border border-orange-100 relative overflow-hidden group">
                <div className="relative z-10 w-full md:w-2/3">
                  <div className="w-14 h-14 bg-orange-600 text-white rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-orange-600/30">
                    <Search size={28} />
                  </div>
                  <h3 className="text-3xl font-extrabold text-[#10334A] mb-4">Discover Real Problems</h3>
                  <p className="text-lg text-orange-900/70 leading-relaxed mb-8">
                    Government ministries publish highly detailed operational challenges. Stop guessing what the market needs, and start solving validated, funded problem statements.
                  </p>
                  <button className="text-orange-700 font-bold flex items-center gap-2 hover:gap-4 transition-all">
                    Explore Challenges <ArrowRight size={18} />
                  </button>
                </div>
                {/* Decorative graphic */}
                <div className="absolute right-0 bottom-0 w-64 h-64 bg-orange-200/50 rounded-tl-full blur-2xl transform translate-x-1/3 translate-y-1/3 group-hover:scale-150 transition-transform duration-700"></div>
              </div>

              {/* Feature 2 (Small Top Right) */}
              <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 hover:border-slate-300 transition-colors group relative overflow-hidden">
                <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <Rocket size={24} />
                </div>
                <h3 className="text-xl font-bold text-[#10334A] mb-3">Execute Funded Pilots</h3>
                <p className="text-slate-500 font-medium text-sm leading-relaxed">
                  Enter a secure workspace to collaborate with gov officials. Deliver milestones and receive staged payments.
                </p>
              </div>

              {/* Feature 3 (Small Bottom Right) */}
              <div className="bg-[#10334A] p-8 rounded-3xl border border-[#184561] hover:bg-[#0B2538] transition-colors group relative overflow-hidden text-white">
                <div className="w-12 h-12 bg-emerald-500/20 text-emerald-400 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <ShieldCheck size={24} />
                </div>
                <h3 className="text-xl font-bold mb-3">Direct Procurement</h3>
                <p className="text-slate-300 font-medium text-sm leading-relaxed">
                  Successfully validated pilots generate a definitive record, fast-tracking you to massive scale.
                </p>
              </div>

            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white py-12 text-center text-slate-500 text-sm border-t border-slate-100">
        &copy; 2026 Udyam Sandhi Platform. Empowering Startups for Public Good.
      </footer>
    </div>
  );
}
