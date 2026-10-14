"use client";

import { useState } from "react";
import { loginWithCredentials } from "../actions/auth";
import { Lock, Mail } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { RoleSelect } from "@/components/RoleSelect";

export default function LoginClient({ isLoggedIn = false }: { isLoggedIn?: boolean }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleRoleSelect = (role: string) => {
    let newEmail = "";
    if (role === "STARTUP") newEmail = "startup@example.com";
    else if (role === "DEPARTMENT_ADMIN") newEmail = "admin@gov.in";
    else if (role === "CHALLENGE_OWNER") newEmail = "owner@gov.in";
    else if (role === "PILOT_MANAGER") newEmail = "pilot@gov.in";
    else if (role === "PROCUREMENT_OFFICER") newEmail = "procurement@gov.in";
    
    if (newEmail) {
      setEmail(newEmail);
      setPassword("password123");
    }
  };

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
    <div className="min-h-screen bg-[#F6EFE9] flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="max-w-md w-full mb-4 flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-1.5 text-slate-500 hover:text-[#10334A] font-medium text-sm transition-colors">
          &larr; Back to Portal
        </Link>
        {isLoggedIn && (
          <Link href="/dashboard" className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-orange-600 hover:text-orange-700 bg-orange-50 hover:bg-orange-100 border border-orange-200 px-3 py-1 rounded-full transition-colors">
            Go to Dashboard &rarr;
          </Link>
        )}
      </div>

      <div className="max-w-md w-full shrink-0 bg-[#FAFAFA] rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200">
        <div className="flex justify-center mb-6">
          <Logo className="w-16 h-16" withText={false} />
        </div>
        <h2 className="text-2xl font-bold text-center text-[#10334A] mb-2">Welcome Back</h2>
        <p className="text-center text-slate-500 text-sm mb-8">Sign in to your <span className="font-semibold">Udyam Sandhi</span> account</p>

        {error && (
          <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-bold text-[#10334A] mb-1">Role</label>
            <RoleSelect onRoleSelect={handleRoleSelect} />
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
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all bg-white"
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all bg-white"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-orange-600 text-white font-bold py-3 rounded-xl hover:bg-orange-700 focus:ring-4 focus:ring-orange-600/30 transition-all shadow-lg shadow-orange-600/20 disabled:opacity-50 mt-4 cursor-pointer"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-6">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="text-orange-600 font-bold hover:underline">
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}
