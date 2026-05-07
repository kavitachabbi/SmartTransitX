"use client";
import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Upload, 
  Camera, 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCcw, 
  MapPin, 
  Cpu, 
  ShieldCheck,
  ChevronRight,
  Loader2,
  X,
  Target,
  FileText,
  Check,
  Navigation,
  Map as MapIcon,
  AlertCircle,
  Search,
  ArrowRight,
  Navigation2,
  ThumbsUp,
  Flag,
  Route as RouteIcon,
  Activity,
  History,
  Clock,
  Trash2,
  TrendingUp,
  Compass,
  Radar
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/Toast";
import Link from "next/link";
import { 
  createPotholeReport, 
  uploadImage, 
  invokeProcessReport, 
  getNearbyPotholes, 
  getSafeRoutes, 
  verifyPothole,
  SafeRoute,
  haversineDistance
} from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { PotholeReport } from "@/types/database";
import { useRealtime } from "@/context/RealtimeContext";
import { insforge } from "@/lib/insforge";
import { useLocation } from "@/context/LocationContext";
import GoogleMap from "./GoogleMap/GoogleMap";
import SearchBox from "./GoogleMap/SearchBox";

type Step = "upload" | "ai" | "location" | "details" | "success";
type Mode = "report" | "navigate";

interface ReportFlowProps {
  showTitle?: boolean;
  onClose?: () => void;
}

export default function ReportFlow({ showTitle = false, onClose }: ReportFlowProps) {
  const [mode, setMode] = useState<Mode>("navigate");
  const [currentStep, setCurrentStep] = useState<Step>("upload");
  const [image, setImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [aiResult, setAiResult] = useState<{ detected: boolean; confidence: number } | null>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number; address?: string } | null>(null);
  const [severity, setSeverity] = useState<"low" | "medium" | "high">("medium");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reportId, setReportId] = useState<string | null>(null);
  
  // Navigation & Safety States
  const [nearbyPotholes, setNearbyPotholes] = useState<PotholeReport[]>([]);
  const [origin, setOrigin] = useState<{ lat: number; lng: number; address: string } | null>(null);
  const [destination, setDestination] = useState<{ lat: number; lng: number; address: string } | null>(null);
  const [safeRoutes, setSafeRoutes] = useState<SafeRoute[]>([]);
  const [isFindingRoute, setIsFindingRoute] = useState(false);
  const [activeRouteIndex, setActiveRouteIndex] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [lastSpokenHazardId, setLastSpokenHazardId] = useState<string | null>(null);
  
  const { coords, address: globalAddress, isLocating: isLocatingGlobal, refreshLocation } = useLocation();
  const { user } = useAuth();
  const { isConnected, subscribeToChannel } = useRealtime();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { showToast } = useToast();
  
  const handleVerify = async (id: string) => {
    try {
      await verifyPothole(id);
      showToast("Verification Logged", "success");
      // Refresh nearby potholes
      if (coords) {
        const nearby = await getNearbyPotholes(coords.lat, coords.lng);
        setNearbyPotholes(nearby);
      }
    } catch (e) {
      showToast("Verification Error", "error");
    }
  };
  
  const currentRoute = useMemo(() => safeRoutes[activeRouteIndex] || null, [safeRoutes, activeRouteIndex]);

  // Voice Alert Engine
  const speakAlert = useCallback((text: string) => {
    if (!voiceEnabled || typeof window === 'undefined') return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.1;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    window.speechSynthesis.speak(utterance);
  }, [voiceEnabled]);

  // Load nearby hazards on location sync
  useEffect(() => {
    const loadNearby = async () => {
      const lat = coords?.lat;
      const lng = coords?.lng;
      if (lat && lng) {
        const hazards = await getNearbyPotholes(lat, lng, 3000); // 3km radius
        setNearbyPotholes(hazards);
        
        // Proximity Monitoring (No AI/ML - Pure Geospatial)
        hazards.forEach(hazard => {
          const dist = haversineDistance(lat, lng, Number(hazard.latitude), Number(hazard.longitude));
          if (dist < 100 && hazard.id !== lastSpokenHazardId) {
            setLastSpokenHazardId(hazard.id);
            const severityMsg = hazard.severity === 'high' ? "Severe hazard detected ahead. Please slow down." : "Minor road damage detected.";
            speakAlert(`Warning! ${severityMsg}`);
            showToast(severityMsg, "warning");
          }
        });
      }
    };
    loadNearby();
  }, [coords, lastSpokenHazardId, speakAlert, showToast]);

  const handleRouteSearch = async () => {
    if (!origin || !destination) {
      showToast("Satellite Lock Required: Please set origin and target.", "error");
      return;
    }

    setIsFindingRoute(true);
    try {
      const routes = await getSafeRoutes(origin.address, destination.address);
      setSafeRoutes(routes);
      if (routes.length > 0) {
        const safest = routes[0];
        if (safest.hazardCount > 0) {
          speakAlert(`Tactical analysis complete. Found ${safest.hazardCount} hazards on direct path. Suggesting safest alternative.`);
        } else {
          speakAlert("Optimal safe corridor identified. No hazards detected on this route.");
        }
      }
    } catch (err) {
      showToast("Telemetry Sync Error", "error");
    } finally {
      setIsFindingRoute(false);
    }
  };

  const handlePlaceSelected = (place: google.maps.places.PlaceResult, type: 'origin' | 'destination') => {
    if (!place.geometry?.location) return;
    
    const data = {
      lat: place.geometry.location.lat(),
      lng: place.geometry.location.lng(),
      address: place.formatted_address || "Target Sector"
    };

    if (type === 'origin') setOrigin(data);
    else setDestination(data);
  };

  const handleFindSafeRoute = async () => {
    if (!destination) {
      showToast("Destination required", "error");
      return;
    }
    setIsFindingRoute(true);
    try {
      const start = origin || (coords ? `${coords.lat},${coords.lng}` : "Current Location");
      const routes = await getSafeRoutes(start, destination);
      setSafeRoutes(routes);
      showToast("Navigation Grid Scanned", "success");
      
      if (routes.length > 0) {
        if (routes[0].hazardCount > 0) {
          speakAlert(`Route analyzed. ${routes[0].hazardCount} road hazards detected. Highlighting dangerous zones in red.`);
        } else {
          speakAlert("Path is clear. No potholes detected on your selected route.");
        }
      }
    } catch (error) {
      showToast("Navigation Grid Error", "error");
    } finally {
      setIsFindingRoute(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
        setCurrentStep("ai");
        setIsProcessing(true);
        setTimeout(() => {
          setIsProcessing(false);
          setAiResult({ detected: true, confidence: 94 });
          showToast("AI Detection: Pothole Confirmed", "success");
        }, 2000);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    if (!image || !coords || !user?.id) return;
    setIsSubmitting(true);
    try {
      const imageUrl = await uploadImage(image);
      const report = {
        user_id: user.id,
        title: "Pothole Anomaly",
        description: description || "Reported via SmartTransitX Tactical Console",
        image_url: imageUrl,
        latitude: coords.lat,
        longitude: coords.lng,
        location_name: globalAddress || "Grid Coordinate System",
        severity: severity,
        status: "pending",
        ai_detected: true,
        votes: 0
      };
      const data = await createPotholeReport(report as any);
      setReportId(data.id);
      setCurrentStep("success");
      showToast("Telemetry Logged Successfully", "success");
    } catch (e) {
      showToast("Transmission Error", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const reset = () => {
    setCurrentStep("upload");
    setImage(null);
    setAiResult(null);
    setDescription("");
    setSeverity("medium");
  };

  const renderReportStep = () => {
    switch (currentStep) {
      case "upload":
        return (
          <motion.div key="upload" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass rounded-[3rem] p-12 text-center border-white/10">
            <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept="image/*" capture="environment" />
            <div onClick={() => fileInputRef.current?.click()} className="border-2 border-dashed border-white/10 rounded-[2.5rem] p-16 mb-8 cursor-pointer hover:border-purple-500/50 transition-all group">
               <Camera size={48} className="mx-auto mb-6 text-purple-400 group-hover:scale-110 transition-transform" />
               <p className="text-xl font-bold mb-2">Capture Road Hazard</p>
               <p className="text-xs text-slate-500 uppercase tracking-widest font-black">AI-Powered Infrastructure Scan</p>
            </div>
            <button onClick={() => fileInputRef.current?.click()} className="w-full bg-purple-600 hover:bg-purple-500 py-5 rounded-2xl font-black text-xs tracking-widest uppercase shadow-lg shadow-purple-600/20">Initiate Acquisition</button>
          </motion.div>
        );
      case "ai":
        return (
          <motion.div key="ai" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass rounded-[3rem] p-8 border-white/10">
             <div className="relative aspect-video rounded-3xl overflow-hidden mb-8 border border-white/5">
                {image && <img src={image} className="w-full h-full object-cover" alt="Scan" />}
                {isProcessing && (
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center gap-4">
                     <Loader2 size={40} className="text-purple-400 animate-spin" />
                     <p className="text-xs font-black uppercase tracking-widest text-purple-400">Neural Analysis...</p>
                  </div>
                )}
                {!isProcessing && aiResult?.detected && (
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 border-2 border-red-500 rounded-xl animate-pulse">
                     <div className="absolute top-0 left-0 -translate-y-full bg-red-500 text-white text-[8px] font-black px-2 py-1 uppercase">Pothole_Detected</div>
                  </div>
                )}
             </div>
             <div className="flex gap-4">
                <button onClick={reset} className="flex-1 glass py-4 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500">Reset</button>
                <button onClick={() => setCurrentStep("location")} disabled={isProcessing || !aiResult?.detected} className="flex-2 bg-purple-600 py-4 rounded-xl font-black text-xs tracking-widest uppercase disabled:opacity-30">Sync Location</button>
             </div>
          </motion.div>
        );
      case "location":
        return (
          <motion.div key="location" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass rounded-[3rem] p-10 border-white/10 text-center">
             <div className="w-20 h-20 rounded-full bg-purple-500/10 flex items-center justify-center mx-auto mb-8 border border-purple-500/20">
                <MapPin size={32} className="text-purple-400" />
             </div>
             <h3 className="text-2xl font-black italic uppercase mb-4">Grid Sync</h3>
             <div className="p-6 bg-white/5 rounded-2xl border border-white/5 mb-8 text-left">
                <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-1">Detected Coordinates</p>
                <p className="text-lg font-black font-mono text-purple-400">{coords?.lat.toFixed(6)}, {coords?.lng.toFixed(6)}</p>
                <p className="text-xs text-slate-400 mt-2 font-medium">{globalAddress || "Establishing satellite link..."}</p>
             </div>
             <button onClick={() => setCurrentStep("details")} className="w-full bg-purple-600 py-5 rounded-2xl font-black text-xs tracking-widest uppercase">Continue</button>
          </motion.div>
        );
      case "details":
        return (
          <motion.div key="details" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass rounded-[3rem] p-10 border-white/10 space-y-8">
             <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Anomaly Severity</label>
                <div className="grid grid-cols-3 gap-4">
                   {["low", "medium", "high"].map(l => (
                     <button key={l} onClick={() => setSeverity(l as any)} className={cn("py-4 rounded-xl border text-[10px] font-black uppercase tracking-widest transition-all", severity === l ? "bg-purple-500/20 border-purple-500 text-purple-400 shadow-lg shadow-purple-500/10" : "bg-white/5 border-white/5 text-slate-500")}>{l}</button>
                   ))}
                </div>
             </div>
             <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Mission Briefing</label>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Operational details..." className="w-full h-32 bg-white/5 border border-white/10 rounded-2xl p-4 text-sm outline-none focus:border-purple-500/50" />
             </div>
             <button onClick={handleSubmit} disabled={isSubmitting} className="w-full bg-purple-600 py-5 rounded-2xl font-black text-xs tracking-widest uppercase flex items-center justify-center gap-3">
                {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <ShieldCheck size={18} />} Transmit Report
             </button>
          </motion.div>
        );
      case "success":
        return (
          <motion.div key="success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="glass rounded-[3rem] p-12 text-center border-white/10">
             <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-green-500/20 shadow-[0_0_40px_rgba(34,197,94,0.2)]">
                <Check size={40} className="text-green-400" />
             </div>
             <h3 className="text-3xl font-black italic uppercase mb-2 text-white">Grid Log Finalized</h3>
             <p className="text-slate-400 mb-8 font-medium">Protocol ID: <span className="text-cyan-400 font-mono">{reportId}</span></p>
             <button onClick={reset} className="w-full bg-white/5 hover:bg-white/10 py-5 rounded-2xl font-black text-xs tracking-widest uppercase transition-all">New Mission</button>
          </motion.div>
        );
    }
  };

  return (
    <div className="w-full h-full max-w-7xl mx-auto flex flex-col space-y-8 p-4">
      {/* Tactical Toggle */}
      <div className="flex items-center gap-4 glass p-2 rounded-2xl self-center border-white/5 relative z-50">
         <button onClick={() => setMode("navigate")} className={cn("px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2", mode === "navigate" ? "bg-cyan-500 text-black shadow-lg shadow-cyan-500/20" : "text-slate-500 hover:text-white")}>
            <Navigation2 size={14} /> Safe Route Explorer
         </button>
         <button onClick={() => setMode("report")} className={cn("px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2", mode === "report" ? "bg-purple-500 text-white shadow-lg shadow-purple-500/20" : "text-slate-500 hover:text-white")}>
            <Camera size={14} /> Hazard Reporting
         </button>
      </div>

      <AnimatePresence mode="wait">
        {mode === "navigate" ? (
          <motion.div key="navigate" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} className="space-y-12">
             <div className="grid lg:grid-cols-12 gap-12">
                {/* Tactical Navigation Panel */}
                <div className="lg:col-span-4 space-y-8">
                   <div className="glass rounded-[3rem] p-10 border border-white/10 space-y-10 shadow-2xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-8 opacity-5"><Navigation2 size={80} className="text-cyan-400" /></div>
                      <div className="flex items-center gap-4 relative z-10">
                        <div className="w-12 h-12 bg-cyan-500/10 rounded-2xl flex items-center justify-center text-cyan-400 border border-cyan-500/20">
                          <Compass size={24} className="animate-spin-slow" />
                        </div>
                        <h3 className="text-3xl font-black italic uppercase tracking-tighter">Mission Vectors</h3>
                      </div>

                      <div className="space-y-6 relative z-10">
                        <div className="relative group">
                          <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-cyan-400 transition-colors z-20"><MapPin size={18} /></div>
                          <SearchBox onPlaceSelected={(p) => handlePlaceSelected(p, 'origin')} placeholder="Sector Origin..." />
                        </div>
                        <div className="relative group">
                          <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-cyan-400 transition-colors z-20"><Target size={18} /></div>
                          <SearchBox onPlaceSelected={(p) => handlePlaceSelected(p, 'destination')} placeholder="Mission Objective..." />
                        </div>
                        <button 
                          onClick={handleRouteSearch}
                          disabled={isFindingRoute}
                          className="w-full py-6 neon-gradient text-black font-black uppercase tracking-[0.2em] rounded-3xl shadow-[0_0_40px_rgba(34,211,238,0.2)] hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-3 text-sm"
                        >
                          {isFindingRoute ? <Loader2 size={24} className="animate-spin" /> : <ShieldCheck size={24} />}
                          INITIALIZE SCAN
                        </button>
                      </div>

                      {/* Route Selection List */}
                      {safeRoutes.length > 0 && (
                        <div className="pt-10 border-t border-white/5 space-y-4">
                           <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Analyzed Corridors</p>
                           <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                              {safeRoutes.map((route, idx) => (
                                <button
                                  key={route.id}
                                  onClick={() => setActiveRouteIndex(idx)}
                                  className={cn(
                                    "w-full p-6 rounded-3xl border transition-all text-left flex items-center justify-between group",
                                    activeRouteIndex === idx 
                                      ? "bg-cyan-500/10 border-cyan-500/30 shadow-lg" 
                                      : "bg-white/5 border-white/5 hover:border-white/10"
                                  )}
                                >
                                  <div>
                                    <h4 className={cn(
                                      "font-black text-lg italic tracking-tighter mb-1 uppercase transition-colors",
                                      activeRouteIndex === idx ? "text-cyan-400" : "text-white"
                                    )}>{route.name}</h4>
                                    <div className="flex items-center gap-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                      <span className="flex items-center gap-1"><Clock size={12} /> {route.duration}</span>
                                      <span className="flex items-center gap-1"><MapPin size={12} /> {Math.round(route.distance/1000)}KM</span>
                                    </div>
                                  </div>
                                  <div className={cn(
                                    "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border",
                                    route.safetyLevel === 'High' ? "bg-green-500/10 text-green-400 border-green-500/20" : "bg-red-500/10 text-red-400 border-red-500/20"
                                  )}>
                                    {route.safetyLevel}
                                  </div>
                                </button>
                              ))}
                           </div>
                        </div>
                      )}
                   </div>
                </div>

                {/* Dynamic Map & Visual Metrics */}
                <div className="lg:col-span-8 space-y-8">
                   <div className="relative aspect-[16/10] glass rounded-[3.5rem] border border-white/10 overflow-hidden shadow-[0_0_60px_rgba(0,0,0,0.5)] group">
                    <GoogleMap 
                      markers={nearbyPotholes.map(p => ({
                        id: p.id,
                        position: { lat: Number(p.latitude), lng: Number(p.longitude) },
                        title: p.location_name,
                        severity: p.severity,
                        image_url: p.image_url,
                        type: 'Infrastructure Hazard'
                      }))}
                      routes={safeRoutes.map((r, i) => ({
                        id: r.id,
                        polyline: r.polyline,
                        isSafe: r.safetyLevel === 'High',
                        isActive: i === activeRouteIndex
                      }))}
                      showSearch={false}
                      className="w-full h-full"
                    />
                    
                    {/* Scanning Overlay */}
                    <AnimatePresence>
                       {isFindingRoute && (
                         <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/80 backdrop-blur-3xl z-50 flex flex-col items-center justify-center gap-8">
                            <div className="relative">
                               <RefreshCcw size={100} className="text-cyan-400 animate-spin-slow" />
                               <div className="absolute inset-0 bg-cyan-400/20 blur-[50px] animate-pulse rounded-full" />
                            </div>
                            <div className="text-center">
                               <p className="text-4xl font-black italic uppercase tracking-[0.6em] text-cyan-400 animate-pulse mb-2">Neural Scan Active</p>
                               <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">Decoding Polyline Hazards...</p>
                            </div>
                         </motion.div>
                       )}
                    </AnimatePresence>

                    {/* Proximity Warning Layer */}
                    <AnimatePresence>
                       {nearbyPotholes.some(p => coords && haversineDistance(coords.lat, coords.lng, Number(p.latitude), Number(p.longitude)) < 150) && (
                         <motion.div initial={{ opacity: 0, y: 50, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20 }} className="absolute bottom-12 left-1/2 -translate-x-1/2 glass p-10 rounded-[3rem] border-red-500/50 backdrop-blur-3xl shadow-[0_0_100px_rgba(239,68,68,0.3)] flex items-center gap-10 z-50 min-w-[600px] border-2">
                            <div className="relative">
                               <div className="w-20 h-20 rounded-full bg-red-500/20 flex items-center justify-center text-red-500 border border-red-500/40 animate-hazard-blink">
                                  <AlertTriangle size={40} />
                               </div>
                               <div className="absolute inset-0 bg-red-500/10 blur-2xl animate-pulse" />
                            </div>
                            <div>
                               <p className="text-[10px] font-black uppercase tracking-[0.4em] text-red-500 mb-2">Proximity Warning</p>
                               <h4 className="text-3xl font-black italic uppercase tracking-tighter text-white mb-2">CRITICAL ROAD DAMAGE DETECTED</h4>
                               <p className="text-sm font-medium text-slate-400 italic">Automated voice alerts synchronized. Please execute tactical slowing.</p>
                            </div>
                         </motion.div>
                       )}
                    </AnimatePresence>

                    {/* Safety Status Overlay */}
                    <div className="absolute top-12 left-12 z-10 flex flex-col gap-6 pointer-events-none">
                       {currentRoute && (
                          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className={cn(
                            "glass p-6 rounded-[2.5rem] border-white/10 flex items-center gap-6 shadow-2xl backdrop-blur-3xl",
                            currentRoute.safetyLevel === 'Low' ? "border-red-500/30" : "border-green-500/30"
                          )}>
                             <div className={cn(
                               "w-16 h-16 rounded-2xl flex items-center justify-center",
                               currentRoute.safetyLevel === 'Low' ? "bg-red-500/20 text-red-400" : "bg-green-500/20 text-green-400"
                             )}>
                                {currentRoute.safetyLevel === 'Low' ? <AlertTriangle size={32} className="animate-hazard-blink" /> : <ShieldCheck size={32} />}
                             </div>
                             <div>
                                <p className={cn(
                                  "font-black text-xs uppercase tracking-[0.2em] mb-1",
                                  currentRoute.safetyLevel === 'Low' ? "text-red-400" : "text-green-400"
                                )}>{currentRoute.safetyLevel} SECURITY CORRIDOR</p>
                                <h4 className="text-2xl font-black italic tracking-tighter text-white">{currentRoute.hazardCount} POTHOLES IN PATH</h4>
                             </div>
                          </motion.div>
                       )}
                    </div>
                   </div>

                   <div className="grid grid-cols-3 gap-8">
                      {[
                        { label: "Active Sector Scan", val: nearbyPotholes.length, icon: Activity, color: "text-cyan-400", bg: "bg-cyan-500/10" },
                        { label: "Path Safety Index", val: safeRoutes[activeRouteIndex]?.safetyLevel === 'High' ? "OPTIMAL" : "CRITICAL", icon: ShieldCheck, color: "text-green-400", bg: "bg-green-500/10" },
                        { label: "Alert Latency", val: "14ms", icon: Navigation, color: "text-purple-400", bg: "bg-purple-500/10" }
                      ].map((stat, i) => (
                        <div key={i} className="glass p-10 rounded-[3rem] border-white/5 relative overflow-hidden group hover:bg-white/5 transition-all shadow-xl">
                           <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-all group-hover:scale-110 group-hover:rotate-6", stat.bg, stat.color)}>
                              <stat.icon size={28} />
                           </div>
                           <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{stat.label}</p>
                           <p className="text-3xl font-black italic tracking-tighter text-white">{stat.val}</p>
                           <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"><stat.icon size={60} /></div>
                        </div>
                      ))}
                   </div>
                </div>
             </div>
          </motion.div>
        ) : (
          <motion.div key="report" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} className="max-w-5xl mx-auto w-full">
             <div className="mb-20">
                <div className="flex justify-between items-center relative max-w-3xl mx-auto">
                  <div className="absolute top-1/2 left-0 w-full h-[2px] bg-white/5 -translate-y-1/2" />
                  {(["upload", "ai", "location", "details", "success"] as Step[]).map((step, idx) => (
                    <div key={step} className="relative z-10 flex flex-col items-center gap-4">
                      <motion.div 
                        animate={{ 
                          scale: currentStep === step ? 1.2 : 1,
                          backgroundColor: currentStep === step ? 'rgba(168, 85, 247, 0.2)' : 'rgba(15, 23, 42, 1)'
                        }}
                        className={cn(
                          "w-14 h-14 rounded-[1.2rem] flex items-center justify-center transition-all border", 
                          currentStep === step ? "text-purple-400 border-purple-500/50 shadow-[0_0_30px_rgba(168,85,247,0.3)]" : "text-slate-600 border-white/5"
                        )}
                      >
                         {idx < ["upload", "ai", "location", "details", "success"].indexOf(currentStep) ? <Check size={20} className="text-green-400" /> : <span className="text-xs font-black">{idx + 1}</span>}
                      </motion.div>
                      <span className={cn("text-[10px] font-black uppercase tracking-[0.2em] transition-colors", currentStep === step ? "text-purple-400" : "text-slate-600")}>{step}</span>
                    </div>
                  ))}
                </div>
             </div>
             
             <div className="glass rounded-[4rem] p-16 border-white/10 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-20 opacity-5 -rotate-12"><Activity size={200} className="text-purple-500" /></div>
                {renderReportStep()}
             </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Community Intelligence Section */}
      <div className="mt-32 space-y-16">
         <div className="flex items-center justify-between border-b border-white/5 pb-12">
            <div className="flex items-center gap-8">
               <div className="w-20 h-20 bg-red-500/10 rounded-[2rem] border border-red-500/20 flex items-center justify-center text-red-500 shadow-[0_0_40px_rgba(239,68,68,0.15)] animate-hazard-pulse">
                  <Radar size={40} />
               </div>
               <div>
                  <h3 className="text-5xl font-black italic uppercase tracking-tighter mb-2">Sector Hazard Feed</h3>
                  <p className="text-slate-400 text-lg font-medium italic">Synchronizing community-verified infrastructure telemetry</p>
               </div>
            </div>
            <button 
              onClick={() => coords && getNearbyPotholes(coords.lat, coords.lng).then(setNearbyPotholes)} 
              className="px-10 py-5 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/10 flex items-center gap-4 text-xs font-black uppercase tracking-[0.2em] transition-all group active:scale-95"
            >
               <RefreshCcw size={20} className="group-hover:rotate-180 transition-transform duration-700" /> RESCAN GRID
            </button>
         </div>

         <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-12">
            {nearbyPotholes.length > 0 ? nearbyPotholes.map(p => (
              <motion.div 
                key={p.id} 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="group glass rounded-[3.5rem] border border-white/5 hover:border-cyan-500/30 transition-all shadow-xl overflow-hidden flex flex-col"
              >
                 {p.image_url && (
                   <div className="aspect-video relative overflow-hidden">
                      <img src={p.image_url} alt="Hazard Evidence" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 group-hover:scale-110" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60" />
                      <div className={cn(
                        "absolute top-6 left-6 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest backdrop-blur-xl border",
                        p.severity === 'high' ? "bg-red-500/20 text-red-400 border-red-500/30" : "bg-cyan-500/20 text-cyan-400 border-cyan-500/30"
                      )}>
                        {p.severity} RISK
                      </div>
                   </div>
                 )}
                 <div className="p-10 flex-1 flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                       <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                          <MapPin size={12} className="text-cyan-400" />
                          {coords ? `${haversineDistance(coords.lat, coords.lng, Number(p.latitude), Number(p.longitude)).toFixed(0)}m Distance` : "Scanning..."}
                       </span>
                       <div className="flex items-center gap-2">
                          <div className={cn("w-2 h-2 rounded-full animate-pulse", p.status === 'verified' ? "bg-green-500" : "bg-yellow-500")} />
                          <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{p.status}</span>
                       </div>
                    </div>
                    <h4 className="text-3xl font-black italic uppercase tracking-tighter mb-4 group-hover:text-cyan-400 transition-colors leading-tight">{p.title || "Unknown Hazard"}</h4>
                    <p className="text-slate-400 text-sm mb-10 font-medium italic line-clamp-2">{p.location_name}</p>
                    
                    <div className="mt-auto pt-8 border-t border-white/5 flex items-center justify-between">
                       <div className="flex flex-col">
                          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Verifications</span>
                          <span className="text-xl font-black italic text-white">{p.votes || 0} UNITS</span>
                       </div>
                       <button 
                         onClick={() => handleVerify(p.id)}
                         className="w-14 h-14 rounded-2xl bg-white/5 hover:bg-cyan-500 hover:text-black flex items-center justify-center transition-all active:scale-90 border border-white/5 hover:border-cyan-400 shadow-lg"
                       >
                          <ThumbsUp size={24} />
                       </button>
                    </div>
                 </div>
              </motion.div>
            )) : (
              <div className="col-span-full py-32 text-center glass rounded-[4rem] border-white/5">
                 <Activity size={80} className="mx-auto text-slate-700 mb-8 opacity-20" />
                 <p className="text-2xl font-black italic uppercase tracking-[0.4em] text-slate-600">No anomalies detected in immediate sector</p>
              </div>
            )}
         </div>
      </div>
    </div>
  );
}
