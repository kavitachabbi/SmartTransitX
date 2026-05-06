"use client";
import { Bell, Search, User, ChevronDown, Command, Settings, AlertTriangle, Camera, LogOut } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";

export default function DashboardNav() {
  const { user, logout } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);

  const notifications = [
    { id: 1, title: "Critical hazard on Broadway", time: "2m ago", type: "critical" },
    { id: 2, title: "Vision Engine: Sync Complete", time: "15m ago", type: "system" },
    { id: 3, title: "Regional safety index ↑ 5%", time: "1h ago", type: "success" },
  ];

  return (
    <header className="h-24 glass border-b border-white/5 flex items-center justify-between px-10 sticky top-0 z-40 backdrop-blur-3xl">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-2xl px-5 py-3 w-[450px] group focus-within:border-cyan-500/50 transition-all focus-within:ring-4 focus-within:ring-cyan-500/10 shadow-2xl">
          <Search size={20} className="text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
          <input 
            type="text" 
            placeholder="Search Intelligence Grid (Cmd + K)" 
            className="bg-transparent border-none outline-none text-sm w-full font-medium placeholder:text-slate-600"
          />
          <div className="flex items-center gap-1.5 px-2 py-1 bg-white/5 rounded-lg border border-white/10">
            <Command size={10} className="text-slate-500" />
            <span className="text-[10px] font-black text-slate-500">K</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-8">
        <div className="hidden md:flex items-center gap-2 px-4 py-2 glass rounded-xl border-white/10">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Mainframe: Online</span>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className={cn(
              "p-3.5 rounded-2xl transition-all relative group",
              showNotifications ? "bg-white/10 text-white" : "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
            )}
          >
            <Bell size={22} />
            <span className="absolute top-3 right-3 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-[#020617] shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
          </button>

          <AnimatePresence>
            {showNotifications && (
              <motion.div 
                initial={{ opacity: 0, y: 15, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 15, scale: 0.95 }}
                className="absolute top-full right-0 mt-6 w-[400px] glass border border-white/10 rounded-[2.5rem] p-8 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.8)] overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
                  <Bell size={120} className="text-cyan-400" />
                </div>
                
                <div className="flex items-center justify-between mb-8 px-2 relative z-10">
                  <h4 className="text-xl font-black italic tracking-tight">Intelligence Feed</h4>
                  <button className="text-[10px] font-black uppercase tracking-widest text-cyan-400 hover:underline">Clear Log</button>
                </div>
                
                <div className="space-y-4 relative z-10">
                  {notifications.map((n) => (
                    <div key={n.id} className="p-5 rounded-3xl hover:bg-white/5 transition-all cursor-pointer flex gap-5 border border-transparent hover:border-white/5 group">
                      <div className={cn(
                        "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-2xl transition-transform group-hover:scale-110",
                        n.type === 'critical' ? 'bg-red-500/10 text-red-400' : 
                        n.type === 'system' ? 'bg-cyan-500/10 text-cyan-400' : 'bg-green-500/10 text-green-400'
                      )}>
                        {n.type === 'critical' ? <AlertTriangle size={20} /> : <Bell size={20} />}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-bold text-slate-200 group-hover:text-white transition-colors">{n.title}</p>
                        <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500 mt-1">{n.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
                
                <button className="w-full mt-8 py-5 text-xs font-black uppercase tracking-[0.2em] text-slate-400 hover:text-white transition-all border-t border-white/5 pt-8">
                  Open Mission Control
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <Link href="/report" className="hidden lg:flex items-center gap-3 glass px-5 py-3 rounded-2xl border-white/5 hover:border-cyan-500/50 transition-all group shadow-xl">
           <div className="w-8 h-8 rounded-xl neon-gradient flex items-center justify-center text-black group-hover:rotate-12 transition-transform">
             <Camera size={18} />
           </div>
           <span className="text-xs font-black uppercase tracking-widest text-slate-300 group-hover:text-white transition-colors">Report Anomaly</span>
        </Link>

        {/* User Profile */}
        <div className="flex items-center gap-5 pl-8 border-l border-white/10 group relative">
          <div className="text-right hidden xl:block">
            <p className="text-sm font-black italic tracking-tight uppercase">{user?.name || "Access Restricted"}</p>
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500">{user?.role || "System Hub"}</p>
          </div>
          <div className="relative">
            <div className={cn(
              "w-14 h-14 rounded-2xl border flex items-center justify-center shadow-2xl transition-all group-hover:scale-110",
              user?.role === 'admin' ? "bg-purple-500/10 border-purple-500/30 text-purple-400" : "bg-cyan-500/10 border-cyan-500/30 text-cyan-400"
            )}>
              <User size={24} />
            </div>
            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-4 border-[#020617] shadow-lg" />
          </div>
          <button 
            onClick={logout}
            className="p-2.5 bg-white/5 rounded-xl text-slate-500 hover:text-red-400 hover:bg-red-400/10 transition-all border border-white/5"
            title="Disconnect Neural Link"
          >
             <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
