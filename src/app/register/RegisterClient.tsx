"use client";

import { useState } from "react";
import { registerStartupUser } from "../actions/auth";
import { Lock, Mail, User, Building, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { DemoFillButton } from "@/components/demo/DemoFillButton";
import { getRegistrationDemoVariant } from "@/lib/demo/demoFill";

export default function RegisterClient() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [startupName, setStartupName] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const result = await registerStartupUser(formData);
    
    if (result?.error) {
      setError(result.error);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6EFE9] flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="max-w-md w-full mb-4">
        <Link href="/" className="inline-flex items-center gap-1.5 text-slate-500 hover:text-[#10334A] font-medium text-sm transition-colors">
          &larr; Back to Portal
        </Link>
      </div>

      <div className="max-w-md w-full bg-white rounded-2xl sm:rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
        <div className="p-6 sm:p-8">
          <div className="flex justify-between items-center mb-5 sm:mb-6">
            <div className="w-12"></div>
            <Logo className="w-12 h-12 sm:w-16 sm:h-16" withText={false} />
            <DemoFillButton
              onFill={(variantIndex) => {
                const v = getRegistrationDemoVariant(variantIndex);
                setName(v.name);
                setEmail(v.email);
                setStartupName(v.startupName);
                setPassword(v.password);
              }}
              label="Demo fill"
            />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-center text-[#10334A] mb-1.5 sm:mb-2">Create an Account</h2>
          <p className="text-center text-slate-500 text-xs sm:text-sm mb-6 sm:mb-8">Register your startup on <span className="font-semibold">Udyam Sandhi</span> to explore and apply to challenges</p>

          {error && (
            <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-[#10334A] mb-1">Full Name</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <User size={18} />
                </div>
                <input 
                  type="text" 
                  name="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required 
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all"
                  placeholder="Jane Doe"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-[#10334A] mb-1">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail size={18} />
                </div>
                <input 
                  type="email" 
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required 
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all"
                  placeholder="jane@startup.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-[#10334A] mb-1">Startup Name</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Building size={18} />
                </div>
                <input 
                  type="text" 
                  name="startupName"
                  value={startupName}
                  onChange={(e) => setStartupName(e.target.value)}
                  required 
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all"
                  placeholder="Acme Innovations"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-[#10334A] mb-1">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock size={18} />
                </div>
                <input 
                  type="password" 
                  name="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required 
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all"
                  placeholder="••••••••"
                  minLength={6}
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-orange-600 text-white font-bold py-3 rounded-xl hover:bg-orange-700 focus:ring-4 focus:ring-orange-600/30 transition-all shadow-lg shadow-orange-600/20 disabled:opacity-50 mt-6 flex justify-center items-center"
            >
              {loading ? "Creating Account..." : "Create Account"}
              {!loading && <ArrowRight size={18} className="ml-2" />}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Already have an account? <Link href="/login" className="text-orange-600 font-bold hover:underline">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
