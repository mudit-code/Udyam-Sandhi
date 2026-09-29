"use client";

import { useState } from "react";
import { loginWithCredentials } from "../actions/auth";
import { Lock, Mail, ChevronDown, UserCircle2 } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { RoleSelect } from "@/components/RoleSelect";

export default function LoginClient() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const result = await loginWithCredentials(formData);
    
    // loginWithCredentials redirects on success. If it returns, there was an error.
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
          <div className="flex justify-center mb-5 sm:mb-6">
            <Logo className="w-12 h-12 sm:w-16 sm:h-16" withText={false} />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-center text-[#10334A] mb-1.5 sm:mb-2">Welcome Back</h2>
          <p className="text-center text-slate-500 text-xs sm:text-sm mb-6 sm:mb-8">Sign in to your <span className="font-semibold">Udyam Sandhi</span> account</p>

          {error && (
            <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-[#10334A] mb-1">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail size={18} />
                </div>
                <input 
                  type="email" 
                  name="email"
                  required 
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all"
                  placeholder="name@example.com"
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
                  required 
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-[#10334A] mb-1">Role</label>
              <RoleSelect />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-orange-600 text-white font-bold py-3 rounded-xl hover:bg-orange-700 focus:ring-4 focus:ring-orange-600/30 transition-all shadow-lg shadow-orange-600/20 disabled:opacity-50 mt-4"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        </div>
        
        {/* Helper for MVP testing */}
        <div className="bg-slate-50 p-6 border-t border-slate-200">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">MVP Test Accounts (Any password works)</h3>
          <ul className="text-xs text-slate-600 space-y-2 font-mono">
            <li><span className="font-semibold text-slate-900">Startup:</span> startup@example.com</li>
            <li><span className="font-semibold text-slate-900">Dept Admin:</span> admin@gov.in</li>
            <li><span className="font-semibold text-slate-900">Challenge Owner:</span> owner@gov.in</li>
            <li><span className="font-semibold text-slate-900">Pilot Manager:</span> pilot@gov.in</li>
            <li><span className="font-semibold text-slate-900">Procurement:</span> procurement@gov.in</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
