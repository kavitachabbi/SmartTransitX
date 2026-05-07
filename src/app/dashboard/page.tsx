"use client";
import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { Zap } from "lucide-react";

export default function DashboardRedirect() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.push("/");
      } else if (user.role === "authority") {
        router.push("/dashboard/admin");
      } else {
        router.push("/dashboard/user");
      }
    }
  }, [user, isLoading, router]);

  return (
    <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center gap-6">
      <div className="relative">
        <div className="w-24 h-24 rounded-3xl neon-gradient animate-pulse flex items-center justify-center shadow-[0_0_50px_rgba(34,211,238,0.2)]">
          <Zap size={40} className="text-black" />
        </div>
        <div className="absolute inset-0 rounded-3xl border-2 border-cyan-500/20 animate-ping" />
      </div>
      <div className="flex flex-col items-center gap-2">
        <h2 className="text-xl font-bold tracking-tight">Synchronizing Grid...</h2>
        <p className="text-slate-500 text-sm font-medium">Preparing your secure workspace</p>
      </div>
    </div>
  );
}
