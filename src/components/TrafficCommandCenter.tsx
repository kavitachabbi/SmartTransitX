"use client";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Activity, 
  AlertCircle, 
  ArrowUpRight, 
  Camera, 
  ChevronRight, 
  Cpu, 
  Eye, 
  Layers, 
  Map as MapIcon, 
  Navigation, 
  RefreshCcw, 
  Search, 
  Settings, 
  ShieldCheck, 
  TrendingUp, 
  X,
  Clock,
  Zap,
  Gauge,
  BarChart3,
  AlertTriangle,
  Compass
} from "lucide-react";
import { cn } from "@/lib/utils";

interface TrafficCommandCenterProps {
  onClose: () => void;
}

export default function TrafficCommandCenter({ onClose }: TrafficCommandCenterProps) {
  const [activeArea, setActiveArea] = useState("Downtown Grid");
  const [vehicleCount, setVehicleCount] = useState(1248);
  const [density, setDensity] = useState<"Low" | "Medium" | "High" | "Critical">("High");
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [showRoutes, setShowRoutes] = useState(true);
  const [alerts, setAlerts] = useState<string[]>([]);
  const [lastUpdated, setLastUpdated] = useState("just now");
  
  // New Intelligent State
  const [userPos, setUserPos] = useState({ x: 200, y: 100 });
  const [currentWaitTime, setCurrentWaitTime] = useState(12);
  const [prediction, setPrediction] = useState("Traffic expected to increase by 35%");
  const [detectedIssue, setDetectedIssue] = useState<{type: string, confidence: number} | null>(null);
  const [signalAlert, setSignalAlert] = useState<{active: boolean, message: string, severity: 'RED' | 'ORANGE' | 'GREEN'} | null>(null);
  const [avgSpeed, setAvgSpeed] = useState(24);

  // Simulation for live updates and AI logic
  useEffect(() => {
    const interval = setInterval(() => {
      // Move user marker (simulate GPS)
      setUserPos(prev => {
        let newX = prev.x + (Math.random() * 2 - 0.5);
        let newY = prev.y + (Math.random() * 4 + 2);
        if (newY > 600) newY = 0; // Loop
        return { x: newX, y: newY };
      });

      // AI Congestion Detection Logic
      setVehicleCount(prev => {
        const delta = Math.floor(Math.random() * 10) - 4;
        const newCount = prev + delta;
        if (newCount > 1500) setDensity("Critical");
        else if (newCount > 1000) setDensity("High");
        else if (newCount > 500) setDensity("Medium");
        else setDensity("Low");
        return newCount;
      });

      // Signal Proximity Logic (Simulate signal at Y=300)
      const distToSignal = Math.abs(userPos.y - 300);
      if (distToSignal < 50) {
        if (density === "High" || density === "Critical") {
          setSignalAlert({ 
            active: true, 
            message: "Critical Congestion: Red Signal Warning", 
            severity: "RED" 
          });
          setAvgSpeed(8);
        } else {
          setSignalAlert({ 
            active: true, 
            message: "Moderate Flow: Approach with Caution", 
            severity: "ORANGE" 
          });
          setAvgSpeed(22);
        }
      } else {
        setSignalAlert(null);
        setAvgSpeed(density === "Low" ? 45 : 32);
      }

      // Random AI Issue Detection
      if (Math.random() > 0.92) {
        const issues = ["Accident Detected", "Road Blockage", "Vehicle Breakdown", "Illegal Parking"];
        const type = issues[Math.floor(Math.random() * issues.length)];
        setDetectedIssue({ type, confidence: 0.85 + Math.random() * 0.12 });
        setAlerts(prev => [`🚨 ${type} detected in ${activeArea}`, ...prev.slice(0, 2)]);
      }

      // Wait time prediction engine
      setCurrentWaitTime(Math.floor((vehicleCount / 100) * (density === "Critical" ? 2.5 : density === "High" ? 1.5 : 0.8)));

    }, 2000);
    
    return () => clearInterval(interval);
  }, [userPos.y, density, vehicleCount, activeArea]);

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 relative pb-20">
      {/* HEADER CONTROLS */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 glass p-8 rounded-[2.5rem] border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
           <Zap size={150} className="text-cyan-400" />
        </div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-orange-500/20 flex items-center justify-center text-orange-400 border border-orange-500/20">
              <Activity size={24} className="animate-pulse" />
            </div>
            <h2 className="text-3xl md:text-4xl font-black italic tracking-tighter uppercase">Live Traffic Intelligence</h2>
          </div>
          <p className="text-slate-400 font-medium tracking-wide">Real-time AI-powered traffic monitoring & prediction system</p>
        </div>

        <div className="flex flex-wrap items-center gap-4 relative z-10">
           <div className="flex p-1.5 bg-white/5 rounded-2xl border border-white/5">
              <button 
                onClick={() => setShowHeatmap(!showHeatmap)}
                className={cn(
                  "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                  showHeatmap ? "bg-cyan-500/20 text-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.3)]" : "text-slate-500 hover:text-slate-300"
                )}
              >
                Heatmap {showHeatmap ? 'ON' : 'OFF'}
              </button>
              <button 
                onClick={() => setShowRoutes(!showRoutes)}
                className={cn(
                  "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                  showRoutes ? "bg-purple-500/20 text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.3)]" : "text-slate-500 hover:text-slate-300"
                )}
              >
                Routes {showRoutes ? 'ON' : 'OFF'}
              </button>
           </div>
           
           <button 
             onClick={onClose}
             className="p-4 bg-white/5 rounded-2xl hover:bg-white/10 transition-all text-slate-400 hover:text-white"
           >
             <X size={24} />
           </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* MAIN MAP AREA */}
        <div className="lg:col-span-8 space-y-8">
          <div className="glass rounded-[3.5rem] border-white/5 overflow-hidden relative aspect-video md:aspect-[16/9] lg:aspect-auto lg:h-[600px] group">
            {/* Simulated Map Background */}
            <div className="absolute inset-0 bg-[#010409]">
              {/* Grid Lines */}
              <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px]" />
              
              {/* Roads Simulation */}
              <svg className="w-full h-full opacity-40">
                {/* Green Roads */}
                <motion.path 
                  d="M0,100 L800,100 M200,0 L200,600 M600,0 L600,600" 
                  stroke="#10b981" 
                  strokeWidth="8" 
                  fill="none" 
                  strokeDasharray="10 20"
                  animate={{ strokeDashoffset: -100 }}
                  transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                />
                {/* Yellow Roads */}
                <motion.path 
                  d="M400,0 L400,600" 
                  stroke="#f59e0b" 
                  strokeWidth="8" 
                  fill="none" 
                  strokeDasharray="15 15"
                  animate={{ strokeDashoffset: -100, opacity: [0.4, 0.8, 0.4] }}
                  transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                />
                {/* Red Roads */}
                <motion.path 
                  d="M0,300 L800,300" 
                  stroke="#ef4444" 
                  strokeWidth="12" 
                  fill="none" 
                  className="drop-shadow-[0_0_10px_rgba(239,68,68,0.5)]"
                  animate={{ opacity: [0.6, 1, 0.6] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              </svg>

                {/* Congestion Hotspots */}
                <div className={cn(
                  "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 blur-[60px] rounded-full animate-pulse",
                  density === 'Critical' ? "bg-red-600/30" : density === 'High' ? "bg-red-500/20" : "bg-orange-500/10"
                )} />
                
                {/* LIVE USER MARKER */}
                <motion.div 
                  className="absolute z-30"
                  animate={{ left: userPos.x, top: userPos.y }}
                  transition={{ duration: 2, ease: "linear" }}
                >
                   <div className="relative">
                      <div className="w-8 h-8 bg-cyan-500 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(34,211,238,0.8)] border-4 border-white/20">
                         <Navigation size={14} className="text-black rotate-45" />
                      </div>
                      <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 glass px-2 py-1 rounded-md border-white/10 whitespace-nowrap">
                         <p className="text-[8px] font-black uppercase text-cyan-400">Live GPS</p>
                      </div>
                   </div>
                </motion.div>

                {/* SIGNAL ALERT OVERLAY */}
                <AnimatePresence>
                  {signalAlert && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.9, y: 20 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="absolute top-[250px] left-1/2 -translate-x-1/2 z-40"
                    >
                       <div className={cn(
                         "glass p-6 rounded-[2.5rem] border-2 flex items-center gap-4 shadow-2xl backdrop-blur-2xl",
                         signalAlert.severity === 'RED' ? "border-red-500/50 bg-red-500/10" : "border-orange-500/50 bg-orange-500/10"
                       )}>
                          <div className={cn(
                            "w-12 h-12 rounded-2xl flex items-center justify-center",
                            signalAlert.severity === 'RED' ? "bg-red-500 text-white" : "bg-orange-500 text-white"
                          )}>
                             <AlertTriangle size={24} />
                          </div>
                          <div>
                             <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">Signal Alert</p>
                             <p className="font-black italic text-xl leading-none">{signalAlert.message}</p>
                             <div className="flex gap-4 mt-2">
                                <p className="text-[10px] font-bold"><span className="opacity-50">Wait:</span> {currentWaitTime}m</p>
                                <p className="text-[10px] font-bold text-cyan-400">Alt Route Saves 9m</p>
                             </div>
                          </div>
                       </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Map Interaction Elements */}
                <div className="absolute top-[280px] left-[350px] group/marker cursor-pointer">
                   <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(239,68,68,0.8)] border-4 border-white/20 animate-bounce">
                      <div className="w-1.5 h-1.5 bg-white rounded-full" />
                   </div>
                   <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 opacity-0 group-hover/marker:opacity-100 transition-all scale-95 group-hover/marker:scale-100">
                      <div className="glass p-4 rounded-2xl border-white/10 w-48 shadow-2xl">
                         <p className="text-xs font-black uppercase tracking-widest text-red-400 mb-1">Heavy Congestion</p>
                         <p className="font-bold text-sm mb-2">Central Tech Corridor</p>
                         <div className="flex justify-between items-center text-[10px] text-slate-400">
                            <span>Density: 94%</span>
                            <span className="text-red-400">+{currentWaitTime} mins delay</span>
                         </div>
                      </div>
                   </div>
                </div>

                {showHeatmap && (
                  <div className="absolute inset-0 pointer-events-none">
                    {/* Primary Dynamic Hotspot */}
                    <motion.div 
                      className={cn(
                        "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[100px] transition-colors duration-1000",
                        density === 'Critical' ? "bg-red-950 w-96 h-96 opacity-60" :
                        density === 'High' ? "bg-red-600 w-80 h-80 opacity-40" :
                        density === 'Medium' ? "bg-yellow-500 w-64 h-64 opacity-20" :
                        "bg-green-500 w-48 h-48 opacity-10"
                      )}
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 4, repeat: Infinity }}
                    />
                    {/* Secondary Hotspots */}
                    <div className="absolute top-[20%] left-[20%] w-64 h-64 bg-cyan-500/5 blur-[80px] rounded-full" />
                    <div className="absolute bottom-[30%] right-[10%] w-80 h-80 bg-purple-500/5 blur-[100px] rounded-full" />
                  </div>
                )}

              {showRoutes && (
                <svg className="absolute inset-0 w-full h-full pointer-events-none">
                  <motion.path 
                    d="M100,500 C200,450 400,550 700,400" 
                    stroke="#22d3ee" 
                    strokeWidth="4" 
                    fill="none" 
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 2, ease: "easeInOut" }}
                    className="drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]"
                  />
                </svg>
              )}
            </div>

            {/* Map Overlay Controls */}
            <div className="absolute bottom-10 left-10 flex gap-4">
                <div className="glass p-4 rounded-[2rem] border-white/5 flex items-center gap-6">
                   <div className="flex items-center gap-2">
                     <div className="w-3 h-3 bg-green-500 rounded-full" />
                     <span className="text-[10px] font-bold text-slate-400">Smooth</span>
                   </div>
                   <div className="flex items-center gap-2">
                     <div className="w-3 h-3 bg-yellow-500 rounded-full" />
                     <span className="text-[10px] font-bold text-slate-400">Moderate</span>
                   </div>
                   <div className="flex items-center gap-2">
                     <div className="w-3 h-3 bg-red-500 rounded-full" />
                     <span className="text-[10px] font-bold text-slate-400">Heavy</span>
                   </div>
                   <div className="flex items-center gap-2">
                     <div className="w-3 h-3 bg-red-950 rounded-full animate-pulse shadow-[0_0_10px_rgba(69,10,10,1)]" />
                     <span className="text-[10px] font-bold text-slate-400">Critical</span>
                   </div>
                </div>
            </div>

            <div className="absolute top-10 right-10 flex flex-col gap-4">
               <button className="w-12 h-12 glass rounded-2xl border-white/5 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-all">
                 <Search size={20} />
               </button>
               <button className="w-12 h-12 glass rounded-2xl border-white/5 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-all">
                 <Layers size={20} />
               </button>
               <button className="w-12 h-12 glass rounded-2xl border-white/5 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-all">
                 <Compass size={20} />
               </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* LIVE CAMERA PANEL */}
            <div className="glass rounded-[3rem] p-8 border-white/5 relative overflow-hidden group">
               <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <Camera size={20} className="text-cyan-400" />
                    <h3 className="font-black italic tracking-tight uppercase">Live Neural Feed</h3>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1 bg-red-500/10 rounded-lg border border-red-500/20">
                     <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-ping" />
                     <span className="text-[9px] font-black text-red-500 uppercase tracking-widest">Live</span>
                  </div>
               </div>
               
               <div className="relative aspect-video rounded-[2rem] overflow-hidden border border-white/10 bg-slate-900">
                  <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1545147418-4f1e65496f9b?auto=format&fit=crop&q=80&w=800')] bg-cover bg-center opacity-60 grayscale-[40%]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#020617] to-transparent opacity-60" />
                  
                  {/* Scan line effect */}
                  <div className="absolute inset-0 pointer-events-none overflow-hidden">
                    <motion.div 
                      className="w-full h-1 bg-cyan-500/20 blur-[2px]"
                      animate={{ top: ['0%', '100%'] }}
                      transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                    />
                  </div>

                  {/* AI Bounding Boxes */}
                  <div className="absolute inset-0 p-4">
                     {detectedIssue ? (
                       <motion.div 
                         initial={{ opacity: 0, scale: 0.8 }}
                         animate={{ opacity: 1, scale: 1 }}
                         className={cn(
                           "absolute top-[30%] left-[40%] px-4 py-2 rounded-xl border-2 backdrop-blur-md",
                           detectedIssue.type.includes('Accident') ? "border-red-500 bg-red-500/20" : "border-orange-500 bg-orange-500/20"
                         )}
                       >
                          <div className="flex items-center gap-2">
                             <div className="w-2 h-2 rounded-full bg-white animate-ping" />
                             <p className="text-[10px] font-black uppercase text-white tracking-widest">{detectedIssue.type}</p>
                          </div>
                          <p className="text-[8px] font-bold text-white/70">Confidence: {(detectedIssue.confidence * 100).toFixed(1)}%</p>
                       </motion.div>
                     ) : (
                       <>
                         <motion.div 
                           className="absolute top-[20%] left-[30%] w-24 h-16 border-2 border-cyan-400 rounded-lg"
                           animate={{ scale: [1, 1.05, 1] }}
                           transition={{ duration: 3, repeat: Infinity }}
                         >
                            <span className="absolute -top-6 left-0 bg-cyan-400 text-black text-[8px] font-black px-2 py-1 rounded">CAR_082</span>
                         </motion.div>
                         <motion.div 
                           className="absolute top-[50%] left-[60%] w-32 h-20 border-2 border-purple-400 rounded-lg"
                           animate={{ scale: [1, 1.02, 1] }}
                           transition={{ duration: 4, repeat: Infinity }}
                         >
                            <span className="absolute -top-6 left-0 bg-purple-400 text-white text-[8px] font-black px-2 py-1 rounded">TRUCK_014</span>
                         </motion.div>
                       </>
                     )}
                  </div>
               </div>
               
               <div className="mt-6 flex justify-between items-center">
                  <div className="flex gap-2">
                     <span className="px-3 py-1.5 bg-white/5 rounded-lg text-[9px] font-bold text-slate-500 uppercase border border-white/5">CAM_041</span>
                     <span className="px-3 py-1.5 bg-white/5 rounded-lg text-[9px] font-bold text-slate-500 uppercase border border-white/5">SOUTH_INTERSECT</span>
                  </div>
                  <button className="text-[10px] font-black text-cyan-400 hover:text-white transition-colors uppercase tracking-widest flex items-center gap-2">
                    Switch Angle <ChevronRight size={12} />
                  </button>
               </div>
            </div>

            {/* PREDICTIVE INTELLIGENCE */}
            <div className="glass rounded-[3rem] p-8 border-white/5 relative overflow-hidden flex flex-col justify-between">
               <div className="absolute top-0 right-0 p-8 opacity-5">
                  <BarChart3 size={100} className="text-purple-400" />
               </div>
               <div className="flex items-center gap-3 mb-8">
                 <Cpu size={20} className="text-purple-400" />
                 <h3 className="font-black italic tracking-tight uppercase">AI Prediction Engine</h3>
               </div>
               
               <div className="space-y-8">
                  <div className="p-6 bg-white/5 rounded-[2rem] border border-white/5">
                     <div className="flex justify-between items-start mb-4">
                        <div className="space-y-1">
                           <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">15-30 Min Forecast</p>
                           <p className="text-xl font-black italic">{density === 'Critical' ? 'Imminent Gridlock' : density === 'High' ? 'Peak Saturation' : 'Stabilizing Flow'}</p>
                        </div>
                        <div className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center border",
                          density === 'Critical' ? "bg-red-500/10 text-red-400 border-red-500/20" : "bg-purple-500/10 text-purple-400 border-purple-500/20"
                        )}>
                           <TrendingUp size={20} />
                        </div>
                     </div>
                     <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                        <motion.div 
                          className={cn(
                            "h-full bg-gradient-to-r",
                            density === 'Critical' ? "from-red-600 to-black" : "from-orange-500 to-red-500"
                          )}
                          initial={{ width: "30%" }}
                          animate={{ width: density === 'Critical' ? "98%" : density === 'High' ? "85%" : "45%" }}
                          transition={{ duration: 2, ease: "easeOut" }}
                        />
                     </div>
                     <p className="mt-4 text-[10px] font-bold text-slate-500 italic">{prediction}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                     <div className="p-5 bg-white/5 rounded-2xl border border-white/5">
                        <p className="text-[9px] font-black text-slate-600 uppercase mb-2">Avg Speed</p>
                        <p className="text-lg font-black text-white">{avgSpeed} <span className="text-[10px] text-slate-500">KM/H</span></p>
                     </div>
                     <div className="p-5 bg-white/5 rounded-2xl border border-white/5">
                        <p className="text-[9px] font-black text-slate-600 uppercase mb-2">Wait Time</p>
                        <p className="text-lg font-black text-white">{currentWaitTime} <span className="text-[10px] text-slate-500">MINS</span></p>
                     </div>
                  </div>
               </div>

               <button className="mt-8 w-full py-4 rounded-2xl glass border-white/10 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white transition-all">
                  Generate Full Report
               </button>
            </div>
          </div>
        </div>

        {/* SIDEBAR ANALYTICS */}
        <div className="lg:col-span-4 space-y-8">
          {/* AI STATUS PANEL */}
          <div className="glass rounded-[3rem] p-8 border-white/5 relative overflow-hidden">
             <div className="absolute -right-4 -top-4 w-32 h-32 bg-cyan-500/5 blur-3xl rounded-full" />
             
             <div className="flex items-center justify-between mb-8">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">AI Intelligence Engine</p>
                <div className="flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.6)] animate-pulse" />
                   <span className="text-[10px] font-black text-green-400 uppercase tracking-widest">Active</span>
                </div>
             </div>

             <div className="space-y-8">
                <div className="text-center">
                   <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] mb-2">Live Vehicle Density</p>
                   <motion.div 
                     key={vehicleCount}
                     initial={{ opacity: 0, scale: 0.9 }}
                     animate={{ opacity: 1, scale: 1 }}
                     className="text-6xl font-black italic tracking-tighter text-white"
                   >
                     {vehicleCount}
                   </motion.div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-8 border-t border-white/5">
                   <div className="text-center">
                      <p className="text-[9px] font-black text-slate-600 uppercase mb-1">Status</p>
                      <p className={cn(
                        "text-sm font-black italic",
                        density === 'Critical' || density === 'High' ? "text-red-400" : "text-green-400"
                      )}>{density}</p>
                   </div>
                   <div className="text-center">
                      <p className="text-[9px] font-black text-slate-600 uppercase mb-1">Confidence</p>
                      <p className="text-sm font-black italic text-cyan-400">98.2%</p>
                   </div>
                </div>
             </div>

             {/* GAUGE SIMULATION */}
             <div className="mt-10 relative flex justify-center">
                <div className="w-40 h-20 overflow-hidden relative">
                   <div className="w-40 h-40 border-[12px] border-white/5 rounded-full absolute top-0" />
                   <motion.div 
                     className={cn(
                       "w-40 h-40 border-[12px] border-t-cyan-500 border-r-cyan-500 border-transparent rounded-full absolute top-0",
                       density === 'Critical' ? "border-t-red-500 border-r-red-500" : ""
                     )}
                     initial={{ rotate: -45 }}
                     animate={{ rotate: density === 'Critical' ? 120 : density === 'High' ? 45 : -20 }}
                     transition={{ duration: 1 }}
                   />
                   <div className="absolute inset-0 flex flex-col items-center justify-end pb-2">
                      <p className="text-[8px] font-black text-slate-500 uppercase">Load</p>
                      <p className="text-lg font-black italic">{density === 'Critical' ? '98%' : density === 'High' ? '82%' : '44%'}</p>
                   </div>
                </div>
             </div>
          </div>

          {/* SMART ALERT ENGINE */}
          <div className="glass rounded-[3rem] p-8 border-white/5 relative overflow-hidden">
             <div className="flex items-center justify-between mb-8">
                <h3 className="font-black italic tracking-tight uppercase">Critical Alerts</h3>
                <div className="relative">
                   <div className="absolute inset-0 bg-red-500 blur-lg opacity-20 animate-pulse" />
                   <div className="relative w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center text-red-400 border border-red-500/20">
                      <AlertTriangle size={18} />
                   </div>
                </div>
             </div>

             <div className="space-y-4">
                <AnimatePresence>
                  {alerts.map((alert, i) => (
                    <motion.div
                      key={alert}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="p-5 bg-white/5 rounded-2xl border border-white/5 hover:border-red-500/30 transition-all group cursor-pointer"
                    >
                      <div className="flex gap-4">
                        <div className="w-1.5 h-auto bg-red-500 rounded-full" />
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-white leading-relaxed">{alert}</p>
                          <p className="text-[10px] text-slate-500">{i === 0 ? 'Just now' : `${i * 2} mins ago`}</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                
                {alerts.length === 0 && (
                  <div className="py-12 text-center">
                     <p className="text-xs font-bold text-slate-600 italic">No active critical alerts</p>
                  </div>
                )}
             </div>

             <button className="mt-8 w-full py-4 flex items-center justify-center gap-3 glass border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white transition-all">
                Clear Grid Logs
             </button>
          </div>

          {/* SMART ROUTE OPTIMIZER */}
          <div className="glass rounded-[3rem] p-8 border-cyan-500/20 bg-cyan-500/5 relative overflow-hidden group">
             <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-10 transition-all">
                <Navigation size={100} className="text-cyan-400" />
             </div>
             
             <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 rounded-xl bg-cyan-400 text-black flex items-center justify-center shadow-[0_0_20px_rgba(34,211,238,0.4)]">
                   <Zap size={24} />
                </div>
                <div className="space-y-1">
                   <h3 className="font-black italic tracking-tight uppercase leading-none">Route Optimizer</h3>
                   <p className="text-[8px] font-black text-cyan-400 uppercase tracking-widest">Active Bypass Found</p>
                </div>
             </div>

             <div className="p-6 glass bg-[#010409]/60 rounded-2xl border-white/10 mb-8">
                <div className="flex justify-between items-center mb-4">
                   <p className="text-[9px] font-black text-slate-500 uppercase">Est. Saving</p>
                   <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-md text-[9px] font-black uppercase">Faster</span>
                </div>
                <p className="text-3xl font-black text-white italic tracking-tighter">-{Math.max(2, currentWaitTime - 3)}:{(Math.random() * 60).toFixed(0).padStart(2, '0')} <span className="text-xs text-slate-500">MINS</span></p>
             </div>

             <button className="w-full neon-gradient py-5 rounded-2xl text-black font-black text-xs uppercase tracking-widest shadow-[0_0_30px_rgba(34,211,238,0.2)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3">
                <Navigation size={16} /> Deploy Alternate Route
             </button>
          </div>
        </div>
      </div>

      {/* FOOTER STATS */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 glass p-8 rounded-[2.5rem] border-white/5">
         <div className="flex items-center gap-8">
            <div className="space-y-1">
               <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Global Status</p>
               <p className="text-xs font-bold text-green-400 flex items-center gap-2">
                 <div className="w-1.5 h-1.5 bg-green-500 rounded-full" /> Operational
               </p>
            </div>
            <div className="h-8 w-px bg-white/5" />
            <div className="space-y-1">
               <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">API Latency</p>
               <p className="text-xs font-bold text-white">24ms</p>
            </div>
         </div>
         
         <div className="flex items-center gap-4">
            <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">System Time: {new Date().toLocaleTimeString()}</p>
            <button className="p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-all text-slate-400 hover:text-white">
               <RefreshCcw size={16} />
            </button>
         </div>
      </div>
    </div>
  );
}
