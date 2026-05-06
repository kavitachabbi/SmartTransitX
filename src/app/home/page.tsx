"use client";
import Hero from "@/components/Hero";
import Problem from "@/components/Problem";
import Solution from "@/components/Solution";
import Features from "@/components/Features";
import LiveMap from "@/components/LiveMap";
import CTA from "@/components/CTA";
import TrustSection from "@/components/TrustSection";
import Link from "next/link";
import { Bell, Camera, User, Menu, X, LogOut, LayoutDashboard } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { useToast, ToastContainer } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import ReportFlow from "@/components/ReportFlow";
import TrafficCommandCenter from "@/components/TrafficCommandCenter";
import ComplaintManagement from "@/components/ComplaintManagement";
import TrafficAlerts from "@/components/TrafficAlerts";

export default function LandingPage() {
  const { user, logout, isLoading } = useAuth();
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const [showNotify, setShowNotify] = useState(false);
  const [isExploring, setIsExploring] = useState(false);
  const [expandedModule, setExpandedModule] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { toasts, showToast, removeToast } = useToast();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/");
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    
    const timer = setTimeout(() => {
      showToast("High traffic detected nearby", "info");
    }, 5000);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      clearTimeout(timer);
    };
  }, [showToast]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const navLinks = [
    ...(user?.role === "admin" ? [{ label: "Dashboard", href: "/dashboard" }] : []),
    { label: "Features", href: "#features" },
    { label: "Live Map", href: "#map" },
    { label: "Trust", href: "#trust" },
  ];

  return (
    <main className="bg-[#020617] text-white relative min-h-screen">
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      
      <nav className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500 py-6 px-6",
        isScrolled ? "py-4" : "py-6"
      )}>
        <div className={cn(
          "max-w-7xl mx-auto glass rounded-[2rem] px-8 py-3 flex items-center justify-between border-white/5 backdrop-blur-3xl transition-all duration-500",
          isScrolled && "shadow-2xl shadow-cyan-500/10 border-white/10"
        )}>
          <Link href="/home" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl neon-gradient flex items-center justify-center group-hover:rotate-12 transition-transform">
              <span className="font-bold text-black text-sm">S</span>
            </div>
            <span className="font-bold text-xl tracking-tight">SmartTransitX</span>
          </Link>
          
          <div className="hidden lg:flex items-center gap-10">
            {navLinks.map((link) => (
              <a 
                key={link.label}
                href={link.href} 
                className="text-sm font-semibold text-slate-400 hover:text-white transition-colors relative group"
              >
                {link.label}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-cyan-400 transition-all group-hover:w-full" />
              </a>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <div className="relative">
              <button 
                onClick={() => setShowNotify(!showNotify)}
                className="p-2.5 bg-white/5 rounded-xl hover:bg-white/10 transition-all relative group"
              >
                <Bell size={20} className="text-slate-400 group-hover:text-white" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-[#020617]" />
              </button>
              
              <AnimatePresence>
                {showNotify && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute top-full right-0 mt-4 w-80 glass border border-white/10 rounded-3xl p-6 shadow-2xl overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 p-6 opacity-10">
                      <Bell size={64} className="text-cyan-500" />
                    </div>
                    <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-6">Live Alerts</p>
                    <div className="space-y-4 relative z-10">
                      <div className="p-4 bg-white/5 rounded-2xl border border-white/5 hover:border-cyan-500/30 transition-all cursor-pointer">
                        <p className="font-bold text-cyan-400 text-sm mb-1">Pothole Reported</p>
                        <p className="text-slate-400 text-xs">New report near your location.</p>
                      </div>
                      <div className="p-4 bg-white/5 rounded-2xl border border-white/5 hover:border-orange-500/30 transition-all cursor-pointer">
                        <p className="font-bold text-orange-400 text-sm mb-1">High Traffic</p>
                        <p className="text-slate-400 text-xs">Density alert on Broadway.</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex items-center gap-4">
              {user?.role === "admin" && (
                <button 
                  onClick={() => router.push("/dashboard")}
                  className="hidden lg:flex items-center gap-2 glass px-5 py-2.5 rounded-xl border-white/10 hover:bg-white/5 transition-all text-[10px] font-black uppercase tracking-[0.2em]"
                >
                  <LayoutDashboard size={16} className="text-cyan-400" />
                  Console Dashboard
                </button>
              )}

              <div className="hidden sm:flex items-center gap-3 glass px-4 py-2 rounded-xl border-white/10">
                <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20">
                  <User size={16} className="text-cyan-400" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 leading-none mb-1">{user.role}</span>
                  <span className="text-xs font-bold leading-none">{user.name.split(' ')[0]}</span>
                </div>
                <button 
                  onClick={logout}
                  className="ml-2 p-1.5 hover:bg-red-500/10 hover:text-red-400 rounded-lg transition-all"
                  title="Logout"
                >
                  <LogOut size={16} />
                </button>
              </div>
              
              <Link href="/report" className="ripple neon-gradient px-6 py-2.5 rounded-xl text-black font-bold text-sm shadow-[0_0_20px_rgba(34,211,238,0.2)] hover:scale-105 active:scale-95 transition-all flex items-center gap-2">
                <Camera size={16} /> Report
              </Link>

              <button 
                className="lg:hidden p-2.5 glass rounded-xl"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              >
                {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="lg:hidden mt-4 glass rounded-[2rem] p-8 border-white/10 flex flex-col gap-6"
            >
              {navLinks.map((link) => (
                <a 
                  key={link.label}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-xl font-bold text-slate-400 hover:text-cyan-400 transition-colors"
                >
                  {link.label}
                </a>
              ))}
              <div className="h-px bg-white/5" />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20">
                    <User size={24} className="text-cyan-400" />
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase tracking-widest text-slate-500">{user.role}</p>
                    <p className="text-lg font-bold">{user.name}</p>
                  </div>
                </div>
                <button 
                  onClick={logout}
                  className="p-3 bg-red-500/10 text-red-400 rounded-xl"
                >
                  <LogOut size={24} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <AnimatePresence mode="wait">
        {!isExploring ? (
          <motion.div
            key="landing-content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
          >
            <Hero onExplore={() => setIsExploring(true)} />
            
            <div id="features" className="scroll-mt-32">
              <Features />
            </div>

            <Problem />
            <Solution />

            <div id="trust" className="scroll-mt-32">
              <TrustSection />
            </div>

            <div id="map" className="scroll-mt-32">
              <LiveMap />
            </div>

            <CTA />
            
            <footer className="py-32 px-6 border-t border-white/5 relative overflow-hidden">
              <div className="absolute bottom-0 left-0 w-full h-1/2 bg-blue-600/5 blur-[120px] rounded-full pointer-events-none" />
              
              <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-16 relative z-10">
                <div className="col-span-2">
                  <div className="flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 rounded-xl neon-gradient flex items-center justify-center">
                      <span className="font-bold text-black text-lg">S</span>
                    </div>
                    <span className="font-bold text-2xl tracking-tight">SmartTransitX</span>
                  </div>
                  <p className="text-slate-400 max-w-sm leading-relaxed text-lg mb-8">
                    Advancing urban mobility through AI-driven insights and community-powered reporting.
                  </p>
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-full glass flex items-center justify-center hover:bg-white/10 cursor-pointer transition-all">
                      <span className="font-bold text-xs">TW</span>
                    </div>
                    <div className="w-10 h-10 rounded-full glass flex items-center justify-center hover:bg-white/10 cursor-pointer transition-all">
                      <span className="font-bold text-xs">LI</span>
                    </div>
                    <div className="w-10 h-10 rounded-full glass flex items-center justify-center hover:bg-white/10 cursor-pointer transition-all">
                      <span className="font-bold text-xs">GH</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-bold mb-8 text-lg">Platform</h4>
                  <ul className="space-y-4 text-slate-400 font-medium">
                    <li><Link href="/report" className="hover:text-cyan-400 transition-colors">Incident Reporting</Link></li>
                    {user?.role === "admin" && (
                      <li><Link href="/dashboard" className="hover:text-cyan-400 transition-colors">Authority Dashboard</Link></li>
                    )}
                    <li><a href="#" className="hover:text-cyan-400 transition-colors">Smart Navigation</a></li>
                    <li><a href="#" className="hover:text-cyan-400 transition-colors">API Console</a></li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-bold mb-8 text-lg">Company</h4>
                  <ul className="space-y-4 text-slate-400 font-medium">
                    <li><a href="#" className="hover:text-cyan-400 transition-colors">Mission Control</a></li>
                    <li><a href="#" className="hover:text-cyan-400 transition-colors">Global Privacy</a></li>
                    <li><a href="#" className="hover:text-cyan-400 transition-colors">Security Audit</a></li>
                    <li><a href="#" className="hover:text-cyan-400 transition-colors">Contact Hub</a></li>
                  </ul>
                </div>
              </div>
              
              <div className="max-w-7xl mx-auto mt-32 pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-6 text-slate-500 text-sm">
                <p>© 2024 SmartTransitX AI. The future is connected.</p>
                <div className="flex gap-10">
                  <a href="#" className="hover:text-white transition-colors">Privacy Shield</a>
                  <a href="#" className="hover:text-white transition-colors">Ethical AI</a>
                </div>
              </div>
            </footer>

            <motion.div 
              className="lg:hidden fixed bottom-8 right-8 z-[90]"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <Link href="/report" className="w-16 h-16 neon-gradient rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(34,211,238,0.4)] border-4 border-[#020617] ripple">
                <Camera className="w-8 h-8 text-black" />
              </Link>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key="explore-content"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="min-h-screen flex items-center justify-center pt-32 pb-20 px-6 relative overflow-hidden"
          >
            <div className="absolute inset-0 z-0">
              <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-cyan-600/10 rounded-full blur-[150px]" />
              <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-blue-600/10 rounded-full blur-[150px]" />
              <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-[0.03] pointer-events-none" />
            </div>

            <div className="max-w-7xl mx-auto relative z-10 w-full">
              <div className="text-center mb-20">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="inline-block px-4 py-1.5 glass rounded-full border-white/10 text-cyan-400 text-[10px] font-black uppercase tracking-[0.3em] mb-8"
                >
                  Neural Grid Active
                </motion.div>
                <motion.h2 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-6xl md:text-8xl font-black italic tracking-tighter mb-8 leading-[0.85]"
                >
                  Smart City <span className="neon-text">Modules.</span>
                </motion.h2>
                <motion.p 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="text-slate-400 text-xl md:text-2xl font-medium max-w-2xl mx-auto leading-tight"
                >
                  Deploying autonomous infrastructure management across the urban grid.
                </motion.p>
              </div>

              <div className="relative">
                <AnimatePresence mode="wait">
                  {expandedModule === "pothole" ? (
                    <motion.div
                      key="pothole-expanded"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                      className="w-full"
                    >
                      <ReportFlow 
                        showTitle={true} 
                        onClose={() => setExpandedModule(null)} 
                      />
                    </motion.div>
                  ) : expandedModule === "traffic" ? (
                    <motion.div
                      key="traffic-expanded"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                      className="w-full"
                    >
                      <TrafficCommandCenter 
                        onClose={() => setExpandedModule(null)} 
                      />
                    </motion.div>
                  ) : expandedModule === "complaint" ? (
                    <motion.div
                      key="complaint-expanded"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                      className="w-full"
                    >
                      <ComplaintManagement 
                        onClose={() => setExpandedModule(null)} 
                      />
                    </motion.div>
                  ) : expandedModule === "alerts" ? (
                    <motion.div
                      key="alerts-expanded"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                      className="w-full"
                    >
                      <TrafficAlerts 
                        onClose={() => setExpandedModule(null)} 
                      />
                    </motion.div>
                  ) : (
                    <motion.div 
                      key="modules-grid"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="grid md:grid-cols-2 lg:grid-cols-4 gap-8"
                    >
                      {[
                        { id: "pothole", title: "Pothole Reporting", desc: "Report road damage with image + location tracking.", icon: "🛣️", video: "/videos/pothole.mp4" },
                        { id: "traffic", title: "AI Traffic Detection", desc: "Detect and predict traffic congestion using neural AI.", icon: "🚦" },
                        { id: "complaint", title: "Complaint Tracking", desc: "Track issues with smart priority and authority handling.", icon: "📊" },
                        { id: "alerts", title: "Real-Time Traffic Alerts", desc: "Live alerts for accidents, congestion, and roadblocks.", icon: "⚡" },
                        ...(user?.role === "admin" ? [{ id: "dashboard", title: "Authority Dashboard", desc: "Full infrastructure command and data visualization center.", icon: "🖥️" }] : [])
                      ].map((feature, i) => (
                        <motion.div
                          key={feature.id}
                          initial={{ opacity: 0, y: 40 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.1, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                          whileHover={{ y: -10, scale: 1.02 }}
                          onClick={() => {
                            if (feature.id === "dashboard") {
                              router.push("/dashboard");
                            } else {
                              setExpandedModule(feature.id);
                            }
                          }}
                          className={cn(
                            "glass-card rounded-[3.5rem] border-white/5 hover:border-cyan-500/40 transition-all group relative overflow-hidden h-full flex flex-col cursor-pointer",
                            feature.id === "pothole" ? "p-0" : "p-10",
                            (feature.id === "pothole" || feature.id === "traffic" || feature.id === "complaint" || feature.id === "alerts" || feature.id === "dashboard") && "hover:shadow-[0_0_40px_rgba(34,211,238,0.1)]"
                          )}
                        >
                          {feature.video ? (
                            <div className="relative w-full aspect-video overflow-hidden rounded-t-[3.5rem]">
                              <video 
                                src={feature.video}
                                autoPlay
                                muted
                                loop
                                playsInline
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-[#020617] to-transparent opacity-60" />
                            </div>
                          ) : (
                            <>
                              <div className="absolute top-0 right-0 p-10 opacity-[0.03] group-hover:opacity-10 group-hover:scale-150 transition-all text-6xl">
                                {feature.icon}
                              </div>
                              <div className="text-6xl mb-12 group-hover:scale-110 transition-transform origin-left">{feature.icon}</div>
                            </>
                          )}

                          <div className={cn(
                            "flex flex-col flex-grow",
                            feature.id === "pothole" ? "p-10 pt-6" : ""
                          )}>
                            <h3 className={cn(
                              "text-2xl font-black italic mb-4 tracking-tight transition-colors",
                              feature.id === "pothole" ? "text-cyan-400" : "group-hover:text-cyan-400"
                            )}>
                              {feature.title}
                            </h3>
                            <p className="text-slate-400 font-medium leading-relaxed flex-grow text-lg">
                              {feature.desc}
                            </p>
                            <div className="mt-12 pt-8 border-t border-white/5 flex items-center justify-between">
                              <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">System: Operational</span>
                              <div className="w-2.5 h-2.5 rounded-full bg-cyan-500 shadow-[0_0_15px_rgba(34,211,238,0.6)] animate-pulse" />
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2 }}
                className="mt-20 text-center"
              >
                <button 
                  onClick={() => setIsExploring(false)}
                  className="text-slate-500 hover:text-white font-black text-xs tracking-[0.4em] transition-all uppercase group flex items-center gap-4 mx-auto"
                >
                  <div className="h-px w-8 bg-slate-800 group-hover:w-12 group-hover:bg-white transition-all" />
                  Return to Grid
                  <div className="h-px w-8 bg-slate-800 group-hover:w-12 group-hover:bg-white transition-all" />
                </button>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
