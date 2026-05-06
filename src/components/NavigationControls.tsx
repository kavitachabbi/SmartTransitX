"use client";
import { useRouter, usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export default function NavigationControls() {
  const router = useRouter();
  const pathname = usePathname();
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);

  useEffect(() => {
    // Simple logic to check history
    // Note: window.history.length is not perfectly reliable for "back" availability
    // but it's a decent heuristic for an app-level UI.
    const checkHistory = () => {
      setCanGoBack(window.history.length > 1);
      // "Forward" is hard to detect, but we can check if state exists for forward
      // Actually, standard browser APIs don't expose forward history availability directly.
      // We will assume it's true if we have navigated at all and then went back.
      // For this implementation, we'll keep it active if length is significant.
      setCanGoForward(true); 
    };

    checkHistory();
    
    // Keyboard Shortcuts
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.key === "ArrowLeft") {
        router.back();
      }
      if (e.altKey && e.key === "ArrowRight") {
        window.history.forward();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [pathname, router]);

  return (
    <>
      {/* Desktop Navigation */}
      <div className="fixed top-8 left-8 z-[100] hidden md:flex items-center gap-3">
        <div className="glass p-2 rounded-2xl border-white/10 flex items-center gap-1 shadow-2xl">
          {/* Back Button */}
          <button
            onClick={() => router.back()}
            disabled={!canGoBack}
            className={cn(
              "p-3 rounded-xl transition-all flex items-center justify-center relative group",
              canGoBack 
                ? "bg-white/5 text-slate-300 hover:bg-cyan-500/20 hover:text-cyan-400 hover:scale-110 active:scale-95" 
                : "opacity-30 cursor-not-allowed text-slate-600"
            )}
          >
            <ChevronLeft size={20} />
            <span className="absolute -bottom-12 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-black/80 backdrop-blur-md rounded-lg text-[10px] font-black uppercase tracking-widest text-white border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              Go Back (Alt+←)
            </span>
          </button>

          {/* Forward Button */}
          <button
            onClick={() => window.history.forward()}
            disabled={!canGoForward}
            className={cn(
              "p-3 rounded-xl transition-all flex items-center justify-center relative group",
              canGoForward 
                ? "bg-white/5 text-slate-300 hover:bg-purple-500/20 hover:text-purple-400 hover:scale-110 active:scale-95" 
                : "opacity-30 cursor-not-allowed text-slate-600"
            )}
          >
            <ChevronRight size={20} />
            <span className="absolute -bottom-12 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-black/80 backdrop-blur-md rounded-lg text-[10px] font-black uppercase tracking-widest text-white border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              Go Forward (Alt+→)
            </span>
          </button>
        </div>

        <div className="glass px-4 py-2 rounded-xl border-white/5 flex items-center gap-3 opacity-50 hover:opacity-100 transition-opacity">
           <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(34,211,238,0.5)]" />
           <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Neural Sync</span>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="fixed bottom-8 left-8 z-[100] flex md:hidden items-center gap-3">
        <div className="glass p-1.5 rounded-2xl border-white/10 flex items-center gap-1 shadow-2xl">
          <button
            onClick={() => router.back()}
            disabled={!canGoBack}
            className={cn(
              "p-4 rounded-xl transition-all flex items-center justify-center active:scale-90",
              canGoBack 
                ? "bg-white/5 text-slate-300 active:bg-cyan-500/20 active:text-cyan-400" 
                : "opacity-30 cursor-not-allowed text-slate-600"
            )}
          >
            <ChevronLeft size={24} />
          </button>

          <button
            onClick={() => window.history.forward()}
            disabled={!canGoForward}
            className={cn(
              "p-4 rounded-xl transition-all flex items-center justify-center active:scale-90",
              canGoForward 
                ? "bg-white/5 text-slate-300 active:bg-purple-500/20 active:text-purple-400" 
                : "opacity-30 cursor-not-allowed text-slate-600"
            )}
          >
            <ChevronRight size={24} />
          </button>
        </div>
      </div>
    </>
  );
}
