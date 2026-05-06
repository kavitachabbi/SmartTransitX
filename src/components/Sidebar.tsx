"use client";
import { 
  LayoutDashboard, 
  Map as MapIcon, 
  FileText, 
  Bell, 
  Settings, 
  LogOut, 
  ShieldAlert,
  Menu,
  X,
  Zap,
  Activity
} from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

import { useAuth } from "@/context/AuthContext";

interface SidebarProps {
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

export default function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const { user, logout, isLoading } = useAuth();
  const [isOpen, setIsOpen] = useState(true);

  const navItems = [
    { id: "overview", icon: <LayoutDashboard size={20} />, label: "Overview", adminOnly: true },
    { id: "potholes", icon: <Activity size={20} />, label: "Pothole Reports" },
    { id: "traffic", icon: <Zap size={20} />, label: "Traffic Intel" },
    { id: "complaints", icon: <FileText size={20} />, label: "Complaints" },
    { id: "alerts", icon: <Bell size={20} />, label: "Alerts" },
    { id: "map", icon: <MapIcon size={20} />, label: "Live Map" },
    { id: "settings", icon: <Settings size={20} />, label: "Settings" },
  ];

  // Filter items based on role
  const filteredItems = navItems.filter(item => !item.adminOnly || user?.role === 'admin');

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) setIsOpen(false);
      else setIsOpen(true);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  if (isLoading) return null;

  return (
    <>
      <button 
        className="lg:hidden fixed top-6 left-6 z-[60] glass p-3 rounded-2xl shadow-2xl border-white/10"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      <aside className={cn(
        "fixed top-0 left-0 h-full glass border-r border-white/5 z-50 transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] flex flex-col overflow-hidden",
        isOpen ? "w-72" : "w-0 -translate-x-full lg:w-24 lg:translate-x-0"
      )}>
        <div className="p-10 mb-8">
          <Link href="/home" className="flex items-center gap-4 group">
            <div className="w-12 h-12 rounded-xl neon-gradient flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(34,211,238,0.3)] group-hover:rotate-12 transition-transform">
              <span className="font-black text-black text-xl">S</span>
            </div>
            {isOpen && (
              <motion.span 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="font-black text-2xl tracking-tighter whitespace-nowrap"
              >
                SmartTransitX
              </motion.span>
            )}
          </Link>
        </div>

        <nav className="flex-1 px-6 space-y-3">
          {filteredItems.map((item, idx) => {
            const isActive = activeTab === item.id;
            return (
              <button 
                key={idx}
                onClick={() => onTabChange?.(item.id)}
                className={cn(
                  "w-full flex items-center gap-5 px-5 py-4 rounded-[1.5rem] transition-all group relative text-left",
                  isActive ? "bg-cyan-500/10 text-cyan-400 shadow-[inset_0_0_20px_rgba(34,211,238,0.05)]" : "text-slate-500 hover:text-white hover:bg-white/5"
                )}
              >
                {isActive && (
                  <motion.div 
                    layoutId="active-pill"
                    className="absolute left-0 w-1 h-8 bg-cyan-400 rounded-r-full"
                  />
                )}
                <div className={cn(
                  "transition-colors",
                  isActive ? "text-cyan-400" : "group-hover:text-white"
                )}>
                  {item.icon}
                </div>
                {isOpen && <span className="font-bold text-sm tracking-wide">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="p-6 mt-auto">
          <div className={cn(
            "p-6 rounded-[2rem] bg-white/5 border border-white/5 mb-6 relative overflow-hidden group",
            !isOpen && "hidden lg:block lg:p-4 lg:rounded-2xl"
          )}>
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:rotate-12 transition-transform">
              <Zap size={isOpen ? 48 : 32} className="text-cyan-400" />
            </div>
            {isOpen ? (
              <>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-400 mb-2">{user?.role === 'admin' ? 'Authority Status' : 'Citizen Level'}</p>
                <div className="flex items-center gap-2">
                  <Activity size={14} className="text-green-500" />
                  <span className="text-xs font-bold">{user?.role === 'admin' ? 'Grid Verified' : 'Community Active'}</span>
                </div>
              </>
            ) : (
              <div className="flex justify-center">
                <Activity size={20} className="text-green-500" />
              </div>
            )}
          </div>

          <button 
            onClick={logout}
            className="w-full flex items-center gap-5 px-5 py-4 rounded-[1.5rem] text-slate-500 hover:text-red-400 hover:bg-red-400/5 transition-all group"
          >
            <LogOut size={20} className="group-hover:-translate-x-1 transition-transform" />
            {isOpen && <span className="font-bold text-sm tracking-wide">De-authenticate</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
