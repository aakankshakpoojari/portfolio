"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Lock, Mail, KeyRound, Sparkles } from "lucide-react";

const ADMIN_EMAIL = (
  process.env.NEXT_PUBLIC_ADMIN_EMAIL || "aakankshakpoojari265@gmail.com"
).toLowerCase();

interface AdminLoginProps {
  onSuccess: () => void;
}

export function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [mode, setMode] = useState<"signin" | "magic" | "setup">("signin");
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    const normalized = email.trim().toLowerCase();
    if (normalized !== ADMIN_EMAIL) {
      setError("Access restricted. Only the portfolio owner email is authorized.");
      return;
    }

    setLoading(true);
    const supabase = createClient();

    try {
      if (mode === "signin") {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: normalized,
          password,
        });
        if (signInError) throw signInError;
        onSuccess();
      } else if (mode === "magic") {
        const { error: otpError } = await supabase.auth.signInWithOtp({
          email: normalized,
          options: {
            emailRedirectTo: `${window.location.origin}/aakanksha-edits`,
          },
        });
        if (otpError) throw otpError;
        setInfo("Magic sign-in link sent to your email. Open it to enter the dashboard.");
      } else {
        if (password.length < 8) {
          throw new Error("Password must be at least 8 characters.");
        }
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: normalized,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/aakanksha-edits`,
          },
        });
        if (signUpError) throw signUpError;
        if (data.session) {
          onSuccess();
        } else {
          setInfo(
            "Admin account created! Check your inbox to confirm your email, then sign in."
          );
          setMode("signin");
        }
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Authentication failed.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#03140b] text-[#e5f1e8] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md rounded-2xl border border-emerald-500/20 bg-[#072013] shadow-2xl p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">
              Portfolio Studio
            </h1>
            <p className="text-xs font-mono text-emerald-300/70">
              /aakanksha-edits · Owner Access Only
            </p>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#03140b] border border-emerald-500/15 mb-6 text-xs font-medium">
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setError(null);
              setInfo(null);
            }}
            className={`py-2 rounded-lg transition-colors ${
              mode === "signin"
                ? "bg-emerald-600 text-white"
                : "text-emerald-200/70 hover:text-white"
            }`}
          >
            Password
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("magic");
              setError(null);
              setInfo(null);
            }}
            className={`py-2 rounded-lg transition-colors ${
              mode === "magic"
                ? "bg-emerald-600 text-white"
                : "text-emerald-200/70 hover:text-white"
            }`}
          >
            Magic Link
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("setup");
              setError(null);
              setInfo(null);
            }}
            className={`py-2 rounded-lg transition-colors ${
              mode === "setup"
                ? "bg-emerald-600 text-white"
                : "text-emerald-200/70 hover:text-white"
            }`}
          >
            First Setup
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-emerald-300/80 mb-1.5">
              Admin Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-emerald-400/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#03140b] border border-emerald-500/25 text-white text-sm focus:outline-none focus:border-emerald-400"
                placeholder="you@example.com"
              />
            </div>
          </div>

          {mode !== "magic" && (
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-emerald-300/80 mb-1.5">
                {mode === "setup" ? "Create Password (min 8 chars)" : "Password"}
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-emerald-400/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#03140b] border border-emerald-500/25 text-white text-sm focus:outline-none focus:border-emerald-400"
                  placeholder="••••••••"
                />
              </div>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-red-500/15 border border-red-400/30 text-red-200 text-xs">
              {error}
            </div>
          )}

          {info && (
            <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 text-xs">
              {info}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-[#03140b] font-bold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            {mode === "magic" && <Sparkles className="w-4 h-4" />}
            {loading
              ? "Please wait..."
              : mode === "signin"
              ? "Sign In to Dashboard"
              : mode === "magic"
              ? "Send Magic Link"
              : "Create Admin Account"}
          </button>
        </form>
      </div>
    </div>
  );
}
