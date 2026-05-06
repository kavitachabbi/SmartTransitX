"use client";
import { useState, useRef, useEffect } from "react";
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
  AlertCircle
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/Toast";
import Link from "next/link";

type Step = "upload" | "ai" | "location" | "details" | "success";

interface ReportFlowProps {
  showTitle?: boolean;
  onClose?: () => void;
}

export default function ReportFlow({ showTitle = false, onClose }: ReportFlowProps) {
  const [currentStep, setCurrentStep] = useState<Step>("upload");
  const [image, setImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [aiResult, setAiResult] = useState<{ detected: boolean; confidence: number } | null>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number; address?: string } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [severity, setSeverity] = useState<"low" | "medium" | "high">("medium");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reportId, setReportId] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { showToast } = useToast();

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        showToast("Invalid file type. Please upload an image.", "error");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
        setCurrentStep("ai");
        simulateAIDetection();
      };
      reader.readAsDataURL(file);
    }
  };

  const simulateAIDetection = () => {
    setIsProcessing(true);
    // Simulate neural network latency
    setTimeout(() => {
      setIsProcessing(false);
      setAiResult({ detected: true, confidence: 92 });
      showToast("AI Analysis Complete: Pothole Detected", "success");
    }, 3000);
  };

  const handleDetectLocation = () => {
    setIsLocating(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: parseFloat(position.coords.latitude.toFixed(6)),
            lng: parseFloat(position.coords.longitude.toFixed(6)),
            address: "Detected via Satellite Grid"
          });
          setIsLocating(false);
          showToast("GPS Synchronization successful", "success");
        },
        (error) => {
          console.error(error);
          setIsLocating(false);
          showToast("GPS Access Denied. Check permissions.", "error");
        }
      );
    } else {
      setIsLocating(false);
      showToast("Geolocation not supported by your device", "error");
    }
  };

  const handleSubmit = () => {
    if (!image) {
      showToast("Image acquisition required", "error");
      return;
    }
    if (!location) {
      showToast("GPS coordinates required", "error");
      return;
    }

    setIsSubmitting(true);
    // Simulate blockchain/db submission
    setTimeout(() => {
      setIsSubmitting(false);
      const newId = `STX-${Math.floor(100000 + Math.random() * 900000)}`;
      setReportId(newId);
      setCurrentStep("success");
      showToast("Incident logged in Smart City Grid", "success");
    }, 2500);
  };

  const reset = () => {
    setCurrentStep("upload");
    setImage(null);
    setAiResult(null);
    setLocation(null);
    setDescription("");
    setSeverity("medium");
  };

  return (
    <div className="w-full max-w-2xl mx-auto relative">
      {showTitle && (
        <div className="flex items-center justify-between mb-10">
          <div className="inline-flex items-center gap-3 px-6 py-2 rounded-full glass border-white/5">
             <span className="text-2xl">🕳️</span>
             <h2 className="text-xl font-black italic tracking-tight uppercase">Report Pothole</h2>
          </div>
          {onClose && (
            <button 
              onClick={onClose}
              className="p-3 bg-white/5 rounded-2xl hover:bg-white/10 transition-all text-slate-400 hover:text-white"
            >
              <X size={24} />
            </button>
          )}
        </div>
      )}

      {!showTitle && onClose && (
        <div className="absolute -top-16 right-0">
          <button 
            onClick={onClose}
            className="p-3 bg-white/5 rounded-2xl hover:bg-white/10 transition-all text-slate-400 hover:text-white"
          >
            <X size={24} />
          </button>
        </div>
      )}

      <AnimatePresence mode="wait">
        {/* STEP 1: UPLOAD */}
        {currentStep === "upload" && (
          <motion.div
            key="upload"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="glass rounded-3xl md:rounded-[3.5rem] p-6 md:p-14 border-white/10 text-center relative overflow-hidden group"
          >
            <div className="absolute inset-0 bg-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
            <div className="relative z-10">
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                className="hidden" 
                accept="image/*"
                capture="environment"
              />

              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-white/10 rounded-[3rem] p-16 mb-10 cursor-pointer hover:border-cyan-500/50 hover:bg-white/[0.02] transition-all group/dropzone relative"
              >
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/dropzone:opacity-100 transition-opacity">
                   <div className="w-full h-full bg-cyan-500/5 blur-3xl rounded-full" />
                </div>
                <div className="flex flex-col items-center gap-6 relative z-10">
                   <div className="w-20 h-20 rounded-[2rem] bg-cyan-500/10 flex items-center justify-center text-cyan-400 group-hover/dropzone:scale-110 group-hover/dropzone:rotate-12 transition-all duration-500 border border-cyan-500/20">
                     <Camera size={36} />
                   </div>
                   <div className="space-y-2">
                     <p className="text-xl font-bold text-slate-200">Upload or Capture Image</p>
                     <p className="text-xs text-slate-500 uppercase tracking-[0.3em] font-black">Support High-Res Camera Input</p>
                   </div>
                </div>
              </div>

              <button 
                onClick={() => fileInputRef.current?.click()}
                className="w-full neon-gradient py-6 rounded-2xl text-black font-black text-sm shadow-[0_0_40px_rgba(34,211,238,0.2)] hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 group"
              >
                <Upload size={20} className="group-hover:-translate-y-1 transition-transform" /> START ACQUISITION
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 2: AI DETECTION */}
        {currentStep === "ai" && (
          <motion.div
            key="ai"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="space-y-8"
          >
            <div className="glass rounded-3xl md:rounded-[3.5rem] p-5 md:p-8 border-white/10 relative overflow-hidden group">
              {isProcessing && (
                <div className="absolute inset-0 z-20 bg-[#020617]/80 backdrop-blur-md flex flex-col items-center justify-center gap-8">
                   <div className="relative w-24 h-24">
                     <motion.div 
                        className="absolute inset-0 border-4 border-cyan-500/20 rounded-full"
                        animate={{ opacity: [0.2, 0.5, 0.2] }}
                        transition={{ duration: 2, repeat: Infinity }}
                     />
                     <motion.div 
                        className="absolute inset-0 border-4 border-cyan-500 rounded-full border-t-transparent shadow-[0_0_20px_rgba(34,211,238,0.4)]"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                     />
                     <Cpu size={40} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-cyan-400 animate-pulse" />
                   </div>
                   <div className="flex flex-col items-center gap-2">
                     <p className="text-sm font-black uppercase tracking-[0.4em] text-cyan-400">Neural Engine Analyzing</p>
                     <p className="text-slate-500 text-xs font-bold italic animate-pulse">Running edge-case structural inference...</p>
                   </div>
                </div>
              )}

              <div className="relative aspect-[4/3] rounded-[2.5rem] overflow-hidden mb-8 border border-white/10 group/img">
                {image && <img src={image} alt="AI Source" className="w-full h-full object-cover grayscale-[20%] group-hover/img:grayscale-0 transition-all duration-700" />}
                
                {!isProcessing && aiResult?.detected && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="absolute inset-0"
                  >
                    {/* Bounding Box Simulation */}
                    <div className="absolute top-[30%] left-[25%] w-[40%] h-[40%] border-4 border-red-500/80 rounded-2xl shadow-[0_0_30px_rgba(239,68,68,0.6)]">
                       <div className="absolute top-0 left-0 -translate-y-full flex items-center gap-2 bg-red-500 text-white text-[10px] font-black px-4 py-2 rounded-t-xl uppercase">
                         <AlertCircle size={12} /> Pothole_Anomaly Detected
                       </div>
                       <div className="absolute inset-0 bg-red-500/10 animate-pulse" />
                    </div>
                  </motion.div>
                )}
              </div>

              {!isProcessing && (
                <div className="grid grid-cols-2 gap-6">
                  <div className={cn(
                    "p-6 rounded-[2rem] border transition-all duration-500",
                    aiResult?.detected ? "bg-red-500/5 border-red-500/20" : "bg-green-500/5 border-green-500/20"
                  )}>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Detection Result</p>
                    <div className="flex items-center gap-3">
                      {aiResult?.detected ? (
                        <>
                          <div className="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center text-red-500">
                             <AlertTriangle size={18} />
                          </div>
                          <p className="text-lg font-black italic text-red-400">Pothole Found</p>
                        </>
                      ) : (
                        <>
                          <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center text-green-500">
                             <CheckCircle2 size={18} />
                          </div>
                          <p className="text-lg font-black italic text-green-400">Surface Normal</p>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="p-6 bg-white/5 rounded-[2rem] border border-white/5">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Confidence Score</p>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-cyan-500/20 flex items-center justify-center text-cyan-400">
                         <Target size={18} />
                      </div>
                      <p className="text-lg font-black italic text-cyan-400">{aiResult?.confidence}% Accuracy</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-4">
               <button 
                 onClick={reset}
                 className="flex-1 glass py-6 rounded-2xl font-black text-xs tracking-widest text-slate-400 hover:text-white transition-all flex items-center justify-center gap-3 uppercase"
               >
                 <RefreshCcw size={18} /> Re-Capture
               </button>
               <button 
                 onClick={() => setCurrentStep("location")}
                 disabled={isProcessing || !aiResult?.detected}
                 className="flex-3 neon-gradient py-6 rounded-2xl text-black font-black text-sm shadow-[0_0_30px_rgba(34,211,238,0.2)] hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-30 disabled:grayscale"
               >
                 SYNC LOCATION <ChevronRight size={20} />
               </button>
            </div>
            
            {!isProcessing && !aiResult?.detected && (
              <p className="text-center text-xs font-bold text-red-400/60 uppercase tracking-widest">
                AI did not detect a valid pothole. Please try another angle.
              </p>
            )}
          </motion.div>
        )}

        {/* STEP 3: LOCATION */}
        {currentStep === "location" && (
          <motion.div
            key="location"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-8"
          >
            <div className="glass rounded-3xl md:rounded-[3.5rem] p-6 md:p-10 border-white/10 text-center relative overflow-hidden">
               <div className="w-20 h-20 rounded-[2rem] bg-purple-500/10 flex items-center justify-center mx-auto mb-10 text-purple-400 border border-purple-500/20">
                 <MapPin size={32} />
               </div>
               <h2 className="text-3xl font-black italic tracking-tight mb-4 uppercase">Spatial Grid Sync</h2>
               <p className="text-slate-400 text-lg mb-12 max-w-sm mx-auto leading-relaxed font-medium">
                 Acquire precise GPS telemetry for infrastructure deployment.
               </p>

               <div className="p-8 bg-[#01040a]/60 rounded-[3rem] border border-white/5 mb-10 text-left relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-10 group-hover:scale-110 transition-all duration-700">
                    <Navigation size={120} className="text-cyan-400" />
                  </div>
                  
                  {location ? (
                    <div className="space-y-6 relative z-10">
                      <div className="flex items-center gap-3">
                         <div className="w-2.5 h-2.5 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.6)] animate-pulse" />
                         <p className="text-[10px] font-black text-green-400 uppercase tracking-[0.3em]">Satellite Link Active</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Detected Address</p>
                        <p className="text-2xl font-black italic text-white tracking-tight">Broadview Tech Corridor</p>
                      </div>
                      <div className="grid grid-cols-2 gap-8 pt-4 border-t border-white/5">
                        <div className="space-y-1">
                           <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Latitude</p>
                           <p className="text-xl font-black font-mono text-cyan-400">{location.lat}° N</p>
                        </div>
                        <div className="space-y-1">
                           <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Longitude</p>
                           <p className="text-xl font-black font-mono text-cyan-400">{location.lng}° W</p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center py-12 gap-8">
                       <div className="flex flex-col items-center gap-3">
                         <div className="flex gap-1">
                           {[1,2,3].map(i => <motion.div key={i} animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1, delay: i*0.2, repeat: Infinity }} className="w-1.5 h-1.5 bg-cyan-400 rounded-full" />)}
                         </div>
                         <p className="text-xs font-bold text-slate-500 italic">Waiting for signal acquisition...</p>
                       </div>
                       <button 
                         onClick={handleDetectLocation}
                         disabled={isLocating}
                         className="glass px-10 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] hover:bg-white/10 transition-all flex items-center gap-3 group"
                       >
                         {isLocating ? <Loader2 size={16} className="animate-spin" /> : <Target size={16} className="group-hover:scale-125 transition-transform" />} 
                         INITIATE SATELLITE SYNC
                       </button>
                    </div>
                  )}
               </div>
            </div>

            <div className="flex gap-4">
               <button 
                 onClick={() => setCurrentStep("ai")}
                 className="flex-1 glass py-6 rounded-2xl font-black text-xs tracking-widest text-slate-400 hover:text-white transition-all uppercase"
               >
                 BACK
               </button>
               <button 
                 onClick={() => setCurrentStep("details")}
                 disabled={!location || isLocating}
                 className="flex-3 neon-gradient py-6 rounded-2xl text-black font-black text-sm shadow-[0_0_30px_rgba(34,211,238,0.2)] hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-30 disabled:grayscale"
               >
                 CONTINUE TO BRIEF <ChevronRight size={20} />
               </button>
            </div>
          </motion.div>
        )}

        {/* STEP 4: DETAILS */}
        {currentStep === "details" && (
          <motion.div
            key="details"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="space-y-8"
          >
            <div className="glass rounded-3xl md:rounded-[3.5rem] p-6 md:p-14 border-white/10">
               <div className="flex items-center gap-5 mb-12">
                 <div className="w-14 h-14 rounded-[1.5rem] bg-cyan-500/10 flex items-center justify-center text-cyan-400 border border-cyan-500/20">
                   <FileText size={28} />
                 </div>
                 <div className="space-y-1">
                   <h2 className="text-2xl font-black italic tracking-tight uppercase">Mission Briefing</h2>
                   <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Incident Contextualization</p>
                 </div>
               </div>

               <div className="space-y-10">
                  <div>
                    <div className="flex justify-between items-end mb-4">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Priority Index</label>
                      <span className={cn(
                        "text-[10px] font-black uppercase px-3 py-1 rounded-md",
                        severity === 'high' ? "bg-red-500/20 text-red-400" : 
                        severity === 'medium' ? "bg-orange-500/20 text-orange-400" :
                        "bg-cyan-500/20 text-cyan-400"
                      )}>Response Level: {severity === 'high' ? 'CRITICAL' : severity === 'medium' ? 'MODERATE' : 'ROUTINE'}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-5">
                      {["low", "medium", "high"].map((level) => (
                        <button
                          key={level}
                          onClick={() => setSeverity(level as any)}
                          className={cn(
                            "py-5 rounded-2xl border text-[10px] font-black uppercase tracking-[0.2em] transition-all",
                            severity === level 
                              ? level === 'high' ? "bg-red-500/10 border-red-500/60 text-red-400 shadow-[0_0_20px_rgba(239,68,68,0.2)]" : 
                                level === 'medium' ? "bg-orange-500/10 border-orange-500/60 text-orange-400 shadow-[0_0_20px_rgba(249,115,22,0.2)]" :
                                "bg-cyan-500/10 border-cyan-500/60 text-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.2)]"
                              : "bg-white/[0.02] border-white/5 text-slate-600 hover:border-white/20 hover:text-slate-400"
                          )}
                        >
                          {level}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Strategic Observations</label>
                    <textarea 
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Input additional telemetry or context for repair operatives..."
                      className="w-full bg-white/[0.02] border border-white/10 rounded-[2.5rem] p-8 text-sm text-white placeholder:text-slate-700 focus:border-cyan-500/40 focus:bg-white/[0.04] outline-none h-48 transition-all resize-none font-medium leading-relaxed"
                    />
                  </div>
               </div>
            </div>

            <div className="flex gap-4">
               <button 
                 onClick={() => setCurrentStep("location")}
                 className="flex-1 glass py-6 rounded-2xl font-black text-xs tracking-widest text-slate-400 hover:text-white transition-all uppercase"
               >
                 BACK
               </button>
               <button 
                 onClick={handleSubmit}
                 disabled={isSubmitting}
                 className="flex-3 neon-gradient py-6 rounded-2xl text-black font-black text-sm shadow-[0_0_40px_rgba(34,211,238,0.2)] hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
               >
                 {isSubmitting ? (
                   <div className="flex items-center gap-3">
                     <Loader2 size={24} className="animate-spin" /> ENCRYPTING & TRANSMITTING...
                   </div>
                 ) : (
                   <div className="flex items-center gap-3">
                     <ShieldCheck size={24} /> 🚧 SUBMIT REPORT
                   </div>
                 )}
               </button>
            </div>
          </motion.div>
        )}

        {/* STEP 5: SUCCESS / CONFIRMATION */}
        {currentStep === "success" && (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass rounded-3xl md:rounded-[4rem] p-6 md:p-16 border-white/10 text-center relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-12 opacity-[0.02] rotate-12">
               <CheckCircle2 size={300} className="text-green-500" />
            </div>
            
            <div className="relative z-10">
              <div className="w-28 h-28 rounded-[2.5rem] bg-green-500/10 border-2 border-green-500/30 flex items-center justify-center mx-auto mb-10 shadow-[0_0_60px_rgba(34,197,94,0.2)]">
                 <Check size={56} className="text-green-400" />
              </div>
              
              <h2 className="text-4xl font-black italic tracking-tighter mb-4 uppercase">Log Sequence Finalized</h2>
              <p className="text-slate-400 text-lg mb-14 max-w-sm mx-auto leading-relaxed font-medium">
                Report successfully transmitted to the Decentralized Grid. Local authorities notified.
              </p>

              <div className="p-10 bg-[#01040a]/60 rounded-[3rem] border border-white/10 text-left space-y-8 mb-14">
                 <div className="flex justify-between items-center pb-6 border-b border-white/5">
                   <div className="space-y-1">
                     <p className="text-[10px] font-black uppercase tracking-widest text-slate-600">Protocol ID</p>
                     <p className="text-2xl font-black text-cyan-400 font-mono tracking-tighter uppercase">{reportId}</p>
                   </div>
                   <div className="px-4 py-2 bg-cyan-500/10 rounded-xl border border-cyan-500/20 text-[10px] font-black text-cyan-400 uppercase tracking-widest">
                     VERIFIED
                   </div>
                 </div>
                 
                 <div className="grid grid-cols-2 gap-10">
                    <div className="space-y-1">
                       <p className="text-[10px] font-black uppercase tracking-widest text-slate-600">Current Status</p>
                       <div className="flex items-center gap-2">
                         <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse shadow-[0_0_10px_rgba(249,115,22,0.5)]" />
                         <span className="text-xs font-black text-orange-400 uppercase tracking-widest">PENDING_GRID_SYNC</span>
                       </div>
                    </div>
                    <div className="space-y-1 text-right">
                       <p className="text-[10px] font-black uppercase tracking-widest text-slate-600">Telemetry Data</p>
                       <p className="text-xs font-bold text-slate-300 font-mono tracking-tight">{location?.lat.toFixed(4)}N, {location?.lng.toFixed(4)}W</p>
                    </div>
                 </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-5">
                 <Link href="/dashboard" className="flex-1 glass py-6 rounded-[2rem] font-black text-xs tracking-[0.3em] text-slate-400 hover:text-white transition-all flex items-center justify-center gap-3 uppercase group">
                   <MapIcon size={20} className="group-hover:rotate-12 transition-transform" /> VIEW ON GRID
                 </Link>
                 <button 
                   onClick={reset}
                   className="flex-1 neon-gradient py-6 rounded-[2rem] text-black font-black text-xs tracking-[0.3em] shadow-[0_0_40px_rgba(34,211,238,0.2)] hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 uppercase group"
                 >
                   <CheckCircle2 size={20} className="group-hover:scale-110 transition-transform" /> INITIATE NEW LOG
                 </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
