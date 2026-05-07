"use client";
import Sidebar from "@/components/Sidebar";
import DashboardNav from "@/components/DashboardNav";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Activity, 
  Car, 
  AlertCircle, 
  TrendingUp, 
  Map as MapIcon, 
  Camera, 
  ShieldCheck, 
  Zap,
  ChevronRight,
  Clock,
  Route,
  Navigation
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/Toast";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { getAllTrafficReports } from "@/lib/api";
import { TrafficReport } from "@/types/database";
import { insforge } from "@/lib/insforge";

export default function TrafficIntelligencePage() {
  const [vehicleCount, setVehicleCount] = useState(0);
  const [trafficLevel, setTrafficLevel] = useState<"low" | "medium" | "high">("low");
  const [reports, setReports] = useState<TrafficReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    const fetchTraffic = async () => {
      try {
        const data = await getAllTrafficReports();
        setReports(data);
        setVehicleCount(data.length * 42); // Simulated density multiplier
        
        // Calculate aggregate traffic level
        const levels = data.map(r => r.traffic_level);
        if (levels.includes('high')) setTrafficLevel('high');
        else if (levels.includes('medium')) setTrafficLevel('medium');
        else setTrafficLevel('low');
        
      } catch (err) {
        console.error("Traffic sync error:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTraffic();

    insforge.realtime.connect().then(() => {
      insforge.realtime.subscribe('traffic_reports');
      insforge.realtime.on('INSERT_traffic_reports', (payload: any) => {
        setReports(prev => [payload.record, ...prev]);
        setVehicleCount(prev => prev + 1);
        showToast("New Traffic Intelligence Logged", "info");
      });
    });

    return () => {
      insforge.realtime.unsubscribe('traffic_reports');
    };
  }, [showToast]);

  return (
    <div className="flex min-h-screen bg-[#020617] text-white overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 flex flex-col relative overflow-y-auto">
  
        <DashboardNav />

        <div className="p-10 space-y-10">
          {/* Header Section */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-2 h-2 rounded-full bg-cyan-500 animate-ping" />
                <span className="text-xs font-black uppercase tracking-[0.3em] text-cyan-400">Live Mission Control</span>
              </div>
              <h1 className="text-5xl font-black italic tracking-tighter">Traffic <span className="neon-text">Intelligence.</span></h1>
            </div>

            <div className="flex gap-4 p-2 glass rounded-3xl border-white/5 backdrop-blur-3xl">
              <div className={cn(
                "flex items-center gap-2 px-5 py-2.5 rounded-2xl transition-all",
                trafficLevel === "low" ? "bg-green-500 text-black font-black" : "bg-white/5 text-slate-500"
              )}>
                <span className="text-[10px] uppercase tracking-widest">Optimized</span>
              </div>
              <div className={cn(
                "flex items-center gap-2 px-5 py-2.5 rounded-2xl transition-all",
                trafficLevel === "medium" ? "bg-orange-500 text-black font-black" : "bg-white/5 text-slate-500"
              )}>
                <span className="text-[10px] uppercase tracking-widest">Congested</span>
              </div>
              <div className={cn(
                "flex items-center gap-2 px-5 py-2.5 rounded-2xl transition-all",
                trafficLevel === "high" ? "bg-red-500 text-black font-black" : "bg-white/5 text-slate-500"
              )}>
                <span className="text-[10px] uppercase tracking-widest">Critical</span>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-10">
            {/* Main Visualizer: Traffic Map */}
            <div className="lg:col-span-2 space-y-10">
              <div className="relative glass rounded-[3.5rem] border-white/10 overflow-hidden min-h-[500px] shadow-2xl group">
                {/* Map Overlay SVG */}
                <div className="absolute inset-0 z-0 bg-[#0a0f1d] opacity-50" style={{ backgroundImage: 'radial-gradient(circle, #334155 1px, transparent 1px)', backgroundSize: '50px 50px' }} />
                
                <svg className="absolute inset-0 w-full h-full p-20 z-10" viewBox="0 0 800 400">
                  {/* Road Network */}
                  <path d="M50,200 L750,200" stroke="#1e293b" strokeWidth="20" strokeLinecap="round" />
                  <path d="M400,50 L400,350" stroke="#1e293b" strokeWidth="20" strokeLinecap="round" />
                  
                  {/* Traffic Density Overlays */}
                  <motion.path 
                    d="M50,200 L400,200" 
                    stroke="#22c55e" 
                    strokeWidth="12" 
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 2 }}
                  />
                  <motion.path 
                    d="M400,200 L750,200" 
                    stroke="#ef4444" 
                    strokeWidth="12" 
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 2, delay: 0.5 }}
                    className="drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]"
                  />
                  
                  {/* Moving Vehicle Markers */}
                  <motion.circle 
                    r="6" 
                    fill="#34d399" 
                    animate={{ 
                      cx: [50, 400], 
                      cy: [200, 200] 
                    }} 
                    transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                  />
                  <motion.circle 
                    r="8" 
                    fill="#f87171" 
                    animate={{ 
                      cx: [400, 450, 420, 480], 
                      cy: [200, 205, 195, 200] 
                    }} 
                    transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                    className="drop-shadow-[0_0_8px_rgba(248,113,113,0.8)]"
                  />
                </svg>

                {/* Map Interface Overlay */}
                <div className="absolute top-10 left-10 z-20 flex flex-col gap-4">
                  <div className="glass p-5 rounded-[2rem] border-white/10 flex items-center gap-4 shadow-2xl backdrop-blur-2xl">
                    <div className="w-12 h-12 bg-red-500/10 rounded-2xl flex items-center justify-center">
                      <AlertCircle size={24} className="text-red-400" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Zone Alpha</p>
                      <p className="text-sm font-bold">Critical Bottleneck</p>
                    </div>
                  </div>
                </div>

                <div className="absolute bottom-10 right-10 z-20">
                  <div className="glass p-8 rounded-[2.5rem] border-white/10 backdrop-blur-3xl max-w-[280px]">
                    <div className="flex items-center gap-3 mb-6">
                      <Route size={20} className="text-green-400" />
                      <span className="text-xs font-black uppercase tracking-widest text-green-400">Optimization Active</span>
                    </div>
                    <p className="text-sm font-bold leading-relaxed mb-6">Alternative Path: Switch to <span className="text-cyan-400 underline underline-offset-4">Sector 7 Corridor</span> to save 12 mins.</p>
                    <button className="w-full py-3 neon-gradient rounded-xl text-black font-black text-[10px] uppercase tracking-widest shadow-2xl hover:scale-105 active:scale-95 transition-all">Apply Reroute</button>
                  </div>
                </div>
              </div>

              {/* Data Grid Section */}
              <div className="grid md:grid-cols-3 gap-6">
                 <div className="glass p-8 rounded-[2.5rem] border-white/5 relative overflow-hidden group hover:border-cyan-500/30 transition-all">
                   <TrendingUp size={64} className="absolute -bottom-4 -right-4 text-cyan-500 opacity-5 group-hover:rotate-12 transition-transform" />
                   <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Detection Confidence</p>
                   <p className="text-4xl font-black italic tracking-tighter">98.4%</p>
                   <div className="w-full h-1 bg-white/5 rounded-full mt-6 overflow-hidden">
                     <motion.div 
                       initial={{ width: 0 }}
                       animate={{ width: "98.4%" }}
                       className="h-full bg-cyan-500 shadow-[0_0_10px_rgba(34,211,238,0.5)]"
                     />
                   </div>
                 </div>

                 <div className="glass p-8 rounded-[2.5rem] border-white/5 relative overflow-hidden group hover:border-purple-500/30 transition-all">
                   <Car size={64} className="absolute -bottom-4 -right-4 text-purple-500 opacity-5 group-hover:rotate-12 transition-transform" />
                   <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Vehicle Density</p>
                   <p className="text-4xl font-black italic tracking-tighter"><AnimatedCounter value={vehicleCount} /></p>
                   <p className="text-[10px] font-bold text-slate-500 mt-2 uppercase tracking-widest">Active Units in Grid</p>
                 </div>

                 <div className="glass p-8 rounded-[2.5rem] border-white/5 relative overflow-hidden group hover:border-green-500/30 transition-all">
                   <Clock size={64} className="absolute -bottom-4 -right-4 text-green-500 opacity-5 group-hover:rotate-12 transition-transform" />
                   <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Wait Time Δ</p>
                   <p className="text-4xl font-black italic tracking-tighter text-red-400">+14m</p>
                   <p className="text-[10px] font-bold text-slate-500 mt-2 uppercase tracking-widest text-red-500/50">Increasing Trend</p>
                 </div>
              </div>
            </div>

            {/* Side Panel: AI Vision & Alerts */}
            <div className="space-y-10">
              {/* AI Vision Feed */}
              <div className="glass rounded-[3rem] p-8 border-white/10 relative overflow-hidden">
                <div className="flex items-center justify-between mb-8">
                   <div className="flex items-center gap-3">
                     <Camera size={20} className="text-cyan-400" />
                     <h3 className="text-xl font-bold italic tracking-tight">Vision Feed</h3>
                   </div>
                   <div className="flex items-center gap-2">
                     <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                     <span className="text-[10px] font-black uppercase tracking-widest text-red-500">LIVE</span>
                   </div>
                </div>

                <div className="relative aspect-square rounded-[2rem] overflow-hidden border border-white/5 group">
                   {/* Placeholder Video Simulation */}
                   <div className="absolute inset-0 bg-[#0a0f1d]" />
                   <div className="absolute inset-0 flex items-center justify-center opacity-20">
                     <Activity size={80} className="text-cyan-500 animate-pulse" />
                   </div>
                   
                   {/* AI Bounding Boxes */}
                   <motion.div 
                     animate={{ x: [0, 20, -10, 0], y: [0, -10, 15, 0] }}
                     transition={{ duration: 5, repeat: Infinity }}
                     className="absolute top-1/4 left-1/4 w-32 h-24 border-2 border-cyan-500 rounded-xl shadow-[0_0_20px_rgba(34,211,238,0.3)]"
                   >
                     <div className="absolute top-0 left-0 -translate-y-full bg-cyan-500 text-black text-[8px] font-black px-2 py-1 rounded-t-lg">CAR_ID_9012</div>
                   </motion.div>

                   <motion.div 
                     animate={{ x: [100, 80, 110, 100], y: [150, 160, 140, 150] }}
                     transition={{ duration: 8, repeat: Infinity }}
                     className="absolute top-1/2 left-1/2 w-40 h-32 border-2 border-red-500 rounded-xl shadow-[0_0_20px_rgba(239,68,68,0.3)]"
                   >
                     <div className="absolute top-0 left-0 -translate-y-full bg-red-500 text-white text-[8px] font-black px-2 py-1 rounded-t-lg">BUS_ID_0041</div>
                   </motion.div>

                   <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                   <div className="absolute bottom-6 left-6 text-[10px] font-mono text-slate-400">FPS: 60.2 | LATENCY: 12ms</div>
                </div>
                
                <p className="mt-6 text-xs text-slate-500 font-medium text-center italic">"YOLOv8 Real-time Object Detection Enabled"</p>
              </div>

              {/* Intelligence Alerts */}
              <div className="glass rounded-[3rem] p-8 border-white/10">
                <h3 className="text-xl font-bold italic tracking-tight mb-8">Intelligence Log</h3>
                
                <div className="space-y-6">
                   {reports.length === 0 ? (
                     <div className="text-center py-8 text-slate-600 font-bold italic">No intelligence logs found.</div>
                   ) : (
                     reports.slice(0, 3).map((report) => (
                       <div key={report.id} className={cn(
                         "p-6 rounded-[2rem] border transition-all cursor-pointer group",
                         report.traffic_level === 'high' ? "bg-red-500/10 border-red-500/20 hover:bg-red-500/20" : 
                         report.traffic_level === 'medium' ? "bg-orange-500/10 border-orange-500/20 hover:bg-orange-500/20" :
                         "bg-cyan-500/10 border-cyan-500/20 hover:bg-cyan-500/20"
                       )}>
                          <div className="flex items-center gap-3 mb-2">
                            <AlertCircle size={16} className={report.traffic_level === 'high' ? "text-red-400" : "text-cyan-400"} />
                            <span className={cn(
                              "text-[10px] font-black uppercase tracking-widest",
                              report.traffic_level === 'high' ? "text-red-400" : "text-cyan-400"
                            )}>{report.traffic_level} CONGESTION</span>
                          </div>
                          <p className="text-sm font-bold mb-1">{report.area_name}</p>
                          <p className="text-[10px] text-slate-500 font-bold">{new Date(report.created_at || '').toLocaleTimeString()}</p>
                       </div>
                     ))
                   )}

                   <button className="w-full py-4 text-xs font-black uppercase tracking-[0.3em] text-slate-500 hover:text-white transition-all border-t border-white/5 mt-4">
                     Access Archived Logs
                   </button>
                </div>
              </div>

              {/* Predictions Card */}
              <div className="glass rounded-[3rem] p-8 border-white/10 bg-gradient-to-br from-white/5 to-transparent">
                 <h3 className="text-lg font-bold italic tracking-tight mb-6">Grid Predictions</h3>
                 <div className="flex items-center justify-between p-6 glass rounded-2xl border-white/10 mb-4">
                    <div>
                       <p className="text-xs font-bold text-slate-400">Next 15m</p>
                       <p className="text-lg font-black text-red-400">Inbound Peak</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center">
                       <TrendingUp size={20} className="text-red-400" />
                    </div>
                 </div>
                 <p className="text-[10px] text-slate-500 font-medium italic text-center leading-relaxed">
                   AI Model #TX-9 predicted a 15% increase in transit density for Sector 4.
                 </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
