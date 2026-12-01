"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { adminFetch } from "@/lib/admin-api";
import { AdminLogin } from "@/components/admin/AdminLogin";
import {
  AdminDashboard,
  type PortfolioDataBundle,
} from "@/components/admin/AdminDashboard";
import { Loader2, ShieldAlert } from "lucide-react";

const ADMIN_EMAIL = (
  process.env.NEXT_PUBLIC_ADMIN_EMAIL || "aakankshakpoojari265@gmail.com"
).toLowerCase();

export default function AakankshaEditsPage() {
  const [status, setStatus] = useState<
    "loading" | "unauthenticated" | "unauthorized" | "authenticated"
  >("loading");
  const [userEmail, setUserEmail] = useState<string>("");
  const [data, setData] = useState<PortfolioDataBundle | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadPortfolio = useCallback(async () => {
    setStatus("loading");
    setLoadError(null);

    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) {
      setStatus("unauthenticated");
      return;
    }

    const email = (session.user.email || "").toLowerCase();
    setUserEmail(session.user.email || "");

    if (email !== ADMIN_EMAIL) {
      setStatus("unauthorized");
      return;
    }

    try {
      const bundle = await adminFetch<PortfolioDataBundle>("/portfolio");
      setData(bundle);
      setStatus("authenticated");
    } catch (err: unknown) {
      setLoadError(
        err instanceof Error ? err.message : "Failed to load admin data."
      );
      setStatus("authenticated");
    }
  }, []);

  useEffect(() => {
    loadPortfolio();

    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      loadPortfolio();
    });

    return () => subscription.unsubscribe();
  }, [loadPortfolio]);

  if (status === "loading") {
    return (
      <div className="min-h-screen w-full bg-[#03140b] text-emerald-200 flex items-center justify-center gap-3 font-mono text-sm">
        <Loader2 className="w-5 h-5 animate-spin text-emerald-400" />
        Loading studio...
      </div>
    );
  }

  if (status === "unauthenticated") {
    return <AdminLogin onSuccess={loadPortfolio} />;
  }

  if (status === "unauthorized") {
    return (
      <div className="min-h-screen w-full bg-[#03140b] text-[#e5f1e8] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-red-400/30 bg-[#1a0a0a] p-8 text-center space-y-4">
          <ShieldAlert className="w-10 h-10 text-red-400 mx-auto" />
          <h1 className="text-xl font-bold text-white">Access Denied</h1>
          <p className="text-sm text-red-200/80">
            Signed in as <span className="font-mono">{userEmail}</span>, which is
            not authorized to edit this portfolio.
          </p>
          <button
            type="button"
            onClick={async () => {
              const supabase = createClient();
              await supabase.auth.signOut();
              setStatus("unauthenticated");
            }}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  if (loadError || !data) {
    return (
      <div className="min-h-screen w-full bg-[#03140b] text-[#e5f1e8] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-red-400/30 bg-[#072013] p-8 text-center space-y-4">
          <h1 className="text-lg font-bold text-white">Connection Error</h1>
          <p className="text-sm text-red-200">{loadError || "Could not load data."}</p>
          <button
            type="button"
            onClick={loadPortfolio}
            className="px-4 py-2 rounded-xl bg-emerald-500 text-[#03140b] font-bold text-sm cursor-pointer"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <AdminDashboard
      initialData={data}
      userEmail={userEmail}
      onSignedOut={() => {
        setData(null);
        setStatus("unauthenticated");
      }}
    />
  );
}
