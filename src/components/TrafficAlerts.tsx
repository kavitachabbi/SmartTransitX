"use client";
import { useState, useEffect, useMemo, useRef } from "react";
import { getAllAlerts } from "@/lib/api";
import { insforge } from "@/lib/insforge";
import { motion, AnimatePresence } from "framer-motion";
import { 
  AlertTriangle, 
  MapPin, 
  Clock, 
  ChevronRight, 
  Plus, 
  X, 
  Bell, 
  Shield, 
  Filter, 
  RefreshCcw, 
  Navigation, 
  Activity, 
  CheckCircle2, 
  User, 
  Trash2, 
  Edit3,
  Volume2,
  Zap,
  Radio,
  Eye,
  Camera,
  Layers,
  Compass,
  Map as MapIcon,
  Search
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/Toast";
import dynamic from "next/dynamic";

// Dynamic import for Leaflet (SSR prevention)
const MapContainer = dynamic(() => import("react-leaflet").then(mod => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import("react-leaflet").then(mod => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import("react-leaflet").then(mod => mod.Marker), { ssr: false });
const Popup = dynamic(() => import("react-leaflet").then(mod => mod.Popup), { ssr: false });

import "leaflet/dist/leaflet.css";

// Fix for Leaflet icon issues in Next.js
let L: any;
if (typeof window !== "undefined") {
  L = require("leaflet");
  delete L.Icon.Default.prototype._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
    iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
  });
}

type Severity = "high" | "medium" | "low";
type Status = "active" | "in-progress" | "cleared";
type AlertType = "accident" | "traffic" | "roadblock" | "construction";

interface TrafficAlert {
  id: string;
  type: AlertType;
  description: string;
  lat: number;
  lng: number;
  locationName: string;
  timestamp: number;
  severity: Severity;
  status: Status;
  reportedBy: "user" | "AI" | "authority";
  votes: number;
  imageUrl?: string;
}

const INITIAL_ALERTS: TrafficAlert[] = [
  {
    id: "ALR-001",
    type: "accident",
    description: "Multi-vehicle collision on Main Highway. Blocking two lanes.",
    lat: 40.7128,
    lng: -74.0060,
    locationName: "Main Highway Exit 4",
    timestamp: Date.now() - 600000,
    severity: "high",
    status: "active",
    reportedBy: "AI",
    votes: 45
  },
  {
    id: "ALR-002",
    type: "traffic",
    description: "Heavy congestion due to rush hour peak.",
    lat: 40.7589,
    lng: -73.9851,
    locationName: "Times Square South",
    timestamp: Date.now() - 300000,
    severity: "medium",
    status: "in-progress",
    reportedBy: "user",
    votes: 12
  }
];

export default function TrafficAlerts({ onClose }: { onClose: () => void }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [alerts, setAlerts] = useState<TrafficAlert[]>([]);

  useEffect(() => {
    async function loadAlerts() {
      try {
        const data = await getAllAlerts();
        if (data) setAlerts(data);
      } catch (error) {
        console.error("Failed to load alerts:", error);
      }
    }
    loadAlerts();

    insforge.realtime.connect().then(() => {
      insforge.realtime.subscribe('alerts');
      insforge.realtime.on('INSERT_alert', (payload: any) => {
        setAlerts(prev => [payload.record, ...prev]);
      });
      insforge.realtime.on('UPDATE_alert', (payload: any) => {
        setAlerts(prev => prev.map(a => a.id === payload.id ? payload.record : a));
      });
    });

    return () => {
      insforge.realtime.unsubscribe('alerts');
    };
  }, []);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isReporting, setIsReporting] = useState(false);
  const [filterRadius, setFilterRadius] = useState(5); // 5km
  const [isLive, setIsLive] = useState(true);
  const [selectedAlert, setSelectedAlert] = useState<TrafficAlert | null>(null);

  // AI: Severity Detection Logic
  const detectSeverity = (desc: string): Severity => {
    const text = desc.toLowerCase();
    if (text.includes("accident") || text.includes("crash") || text.includes("fire") || text.includes("medical") || text.includes("emergency")) return "high";
    if (text.includes("traffic") || text.includes("jam") || text.includes("heavy") || text.includes("congestion") || text.includes("slow")) return "medium";
    return "low";
  };

  // Distance Calculation (Haversine)
  const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return (R * c).toFixed(1);
  };

  // Real-Time handling is managed by the first useEffect (lines 111-135)


  // Geolocation
  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      });
    }
  }, []);

  const nearbyAlerts = useMemo(() => {
    if (!userLocation) return alerts;
    return alerts.filter(a => parseFloat(getDistance(userLocation.lat, userLocation.lng, a.lat, a.lng)) <= filterRadius);
  }, [alerts, userLocation, filterRadius]);

  const speakAlert = (text: string) => {
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1.1;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 pb-20 relative">
      {/* HEADER STRIP */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 glass p-8 rounded-[2.5rem] border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5">
           <Radio size={150} className="text-cyan-400" />
        </div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 border border-cyan-500/20">
               <Radio size={24} className="animate-pulse" />
            </div>
            <h2 className="text-3xl font-black italic tracking-tighter uppercase">Real-Time Traffic Alerts</h2>
          </div>
          <p className="text-slate-400 font-medium tracking-wide">AI-orchestrated urban navigation & incident awareness</p>
        </div>

        <div className="flex items-center gap-4 relative z-10">
           <div className="hidden lg:flex items-center gap-2 px-4 py-2 bg-green-500/10 rounded-full border border-green-500/20">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] font-black text-green-400 uppercase tracking-widest">Live Engine Active</span>
           </div>
           <button 
             onClick={() => setIsReporting(true)}
             className="neon-gradient px-6 py-3 rounded-xl text-black font-black text-xs uppercase tracking-widest hover:scale-105 transition-all flex items-center gap-2"
           >
              <Plus size={18} /> Broadcast Alert
           </button>
           <button onClick={onClose} className="p-3 bg-white/5 rounded-xl text-slate-400 hover:text-white transition-all">
              <X size={20} />
           </button>
        </div>
      </div>

      {/* GLOBAL VIDEO BROADCAST SECTION */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass rounded-[3.5rem] border-white/5 overflow-hidden shadow-2xl relative group bg-[#020617]/40"
      >
        <div className="absolute top-6 left-8 z-20 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center text-red-400 border border-red-500/20">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          </div>
          <span className="text-[10px] font-black text-white uppercase tracking-[0.3em]">Live Feed: Satellite Network Alpha</span>
        </div>
        
        <div className="aspect-video w-full relative">
          <video 
            src="/videos/traffic-alert.mp4"
            autoPlay
            muted
            loop
            controls
            playsInline
            preload="auto"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.01]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-transparent to-[#020617]/40 opacity-60 pointer-events-none" />
          <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-[0.05] pointer-events-none mix-blend-overlay" />
        </div>

        <div className="p-8 border-t border-white/5 flex items-center justify-between bg-white/[0.02]">
          <div className="flex items-center gap-4">
             <div className="flex -space-x-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="w-8 h-8 rounded-full border-2 border-[#020617] bg-slate-800 flex items-center justify-center text-[8px] font-bold">
                    {String.fromCharCode(64 + i)}
                  </div>
                ))}
             </div>
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Connected Analysts: 1,248 Active</p>
          </div>
          <div className="flex items-center gap-2">
             <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest">Network Stability: 98.4%</span>
             <div className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
          </div>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* MAP PANEL */}
        <div className="lg:col-span-8 space-y-8">
          <div className="glass rounded-[3.5rem] border-white/5 overflow-hidden h-[600px] relative">
             {typeof window !== "undefined" && (
               <MapContainer 
                 center={[40.7128, -74.0060]} 
                 zoom={13} 
                 style={{ height: '100%', width: '100%' }}
                 className="z-10"
               >
                 <TileLayer
                   url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                   attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                 />
                 {nearbyAlerts.map(alert => (
                   <Marker 
                     key={alert.id} 
                     position={[alert.lat, alert.lng]}
                     icon={L ? L.divIcon({
                       className: 'custom-div-icon',
                       html: `<div class="w-8 h-8 rounded-full border-4 border-white/20 flex items-center justify-center shadow-2xl ${
                         alert.severity === 'high' ? 'bg-red-500' : alert.severity === 'medium' ? 'bg-orange-500' : 'bg-green-500'
                       }"><div class="w-2 h-2 bg-white rounded-full animate-ping"></div></div>`,
                       iconSize: [32, 32]
                     }) : undefined}
                   >
                     <Popup className="custom-popup">
                        <div className="p-4 space-y-2">
                           <p className="text-[10px] font-black uppercase text-slate-500">{alert.id}</p>
                           <p className="font-bold text-sm">{alert.title || alert.type.toUpperCase()}</p>
                           <p className="text-xs text-slate-400 leading-relaxed">{alert.description}</p>
                           <div className="flex justify-between items-center pt-2">
                              <span className={cn(
                                "text-[8px] font-black uppercase px-2 py-1 rounded",
                                alert.severity === 'high' ? "bg-red-500/20 text-red-400" : "bg-cyan-500/20 text-cyan-400"
                              )}>{alert.severity}</span>
                              <button onClick={() => speakAlert(alert.description)} className="text-cyan-400">
                                 <Volume2 size={14} />
                              </button>
                           </div>
                        </div>
                     </Popup>
                   </Marker>
                 ))}
               </MapContainer>
             )}
             
             {/* Map Controls */}
             <div className="absolute top-6 right-6 z-[20] flex flex-col gap-4">
                <button className="w-12 h-12 glass rounded-2xl border-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-all">
                   <Layers size={20} />
                </button>
                <button className="w-12 h-12 glass rounded-2xl border-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-all">
                   <Compass size={20} />
                </button>
             </div>

             <div className="absolute bottom-6 left-6 z-[20] glass px-6 py-3 rounded-2xl border-white/10 flex items-center gap-6">
                <div className="flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]" />
                   <span className="text-[10px] font-bold text-slate-400">Accident</span>
                </div>
                <div className="flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-orange-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]" />
                   <span className="text-[10px] font-bold text-slate-400">Traffic</span>
                </div>
                <div className="flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                   <span className="text-[10px] font-bold text-slate-400">Roadblock</span>
                </div>
             </div>
          </div>

          {/* ROUTE OPTIMIZER PANEL */}
          <div className="glass rounded-[3rem] p-8 border-cyan-500/20 bg-cyan-500/5 relative overflow-hidden group">
             <div className="absolute top-0 right-0 p-10 opacity-5">
                <Navigation size={120} className="text-cyan-400" />
             </div>
             <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 flex items-center justify-center text-cyan-400 border border-cyan-500/20 shadow-[0_0_20px_rgba(34,211,238,0.2)]">
                   <Zap size={24} />
                </div>
                <div>
                   <h3 className="text-xl font-black italic tracking-tighter uppercase leading-none">Smart Route Optimizer</h3>
                   <p className="text-[10px] font-black text-cyan-400 uppercase tracking-widest mt-1">Bypass Engine Active</p>
                </div>
             </div>
             
             <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                   <p className="text-sm text-slate-400 font-medium italic">Detection: Severe congestion at Sector 4 Bypass. AI suggesting alternate path through 8th Avenue.</p>
                   <div className="flex items-center gap-4 pt-4">
                      <div className="px-4 py-2 bg-green-500/10 rounded-xl border border-green-500/20">
                         <p className="text-xl font-black text-green-400 italic">-14:20 <span className="text-xs">MINS</span></p>
                      </div>
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Estimated Time Saving</p>
                   </div>
                </div>
                <div className="flex items-center justify-end">
                   <button className="neon-gradient px-8 py-4 rounded-2xl text-black font-black text-xs uppercase tracking-widest shadow-[0_0_30px_rgba(34,211,238,0.3)] hover:scale-105 transition-all">
                      Deploy Neural Route
                   </button>
                </div>
             </div>
          </div>
        </div>

        {/* ALERTS FEED */}
        <div className="lg:col-span-4 space-y-8">
          {/* ANALYTICS CARD */}
          <div className="glass rounded-[3rem] p-8 border-white/5 relative overflow-hidden">
             <div className="flex items-center justify-between mb-8">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Grid Intel</p>
                <div className="px-3 py-1 bg-red-500/10 rounded-lg border border-red-500/20">
                   <span className="text-[10px] font-black text-red-500 uppercase">Critical Status</span>
                </div>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-6 glass bg-white/5 rounded-3xl border-white/5">
                   <p className="text-4xl font-black italic text-white mb-1">{alerts.length}</p>
                   <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Active Alerts</p>
                </div>
                <div className="text-center p-6 glass bg-white/5 rounded-3xl border-white/5">
                   <p className="text-4xl font-black italic text-cyan-400 mb-1">{alerts.filter(a => a.severity === 'high').length}</p>
                   <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">High Priority</p>
                </div>
             </div>
          </div>

          {/* LIVE FEED */}
          <div className="glass rounded-[3rem] p-8 border-white/5 relative overflow-hidden flex flex-col h-[650px]">
             <div className="flex items-center justify-between mb-8">
                <h3 className="font-black italic tracking-tight uppercase">Live Broadcasts</h3>
                <RefreshCcw size={18} className="text-slate-600 animate-spin-slow" />
             </div>

             <div className="flex-1 overflow-y-auto pr-2 space-y-4 custom-scrollbar">
                <AnimatePresence>
                  {nearbyAlerts.map((alert, i) => (
                    <motion.div
                      key={alert.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: i * 0.1 }}
                      className={cn(
                        "p-6 rounded-[2.5rem] border transition-all cursor-pointer group relative",
                        alert.severity === 'high' ? "bg-red-500/5 border-red-500/20 hover:border-red-500/40" : "bg-white/5 border-white/5 hover:border-cyan-500/40"
                      )}
                      onClick={() => setSelectedAlert(alert)}
                    >
                      {alert.severity === 'high' && (
                        <div className="absolute top-4 right-6 w-2 h-2 bg-red-500 rounded-full animate-ping" />
                      )}
                      
                      <div className="flex items-center gap-3 mb-4">
                         <div className={cn(
                           "w-8 h-8 rounded-lg flex items-center justify-center",
                           alert.severity === 'high' ? "bg-red-500/20 text-red-400" : "bg-cyan-500/20 text-cyan-400"
                         )}>
                            <AlertTriangle size={16} />
                         </div>
                         <div>
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">ID: {alert.id}</p>
                            <p className="text-[8px] font-bold text-slate-600 uppercase italic">{new Date(alert.timestamp).toLocaleTimeString()}</p>
                         </div>
                      </div>

                      <h4 className="text-lg font-black italic tracking-tighter mb-2 group-hover:text-cyan-400 transition-colors uppercase">{alert.type}</h4>
                      <p className="text-xs text-slate-400 font-medium leading-relaxed mb-4">{alert.description}</p>
                      
                      <div className="flex items-center justify-between pt-4 border-t border-white/5">
                         <div className="flex items-center gap-2 text-slate-500">
                            <MapPin size={12} className="text-cyan-500" />
                            <span className="text-[10px] font-black uppercase tracking-widest">{alert.locationName}</span>
                         </div>
                         <div className="text-[10px] font-black text-slate-400 italic">
                            {getDistance(userLocation?.lat || 40.7128, userLocation?.lng || -74.0060, alert.lat, alert.lng)} km away
                         </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
             </div>
          </div>
        </div>
      </div>

      {/* ALERT SUBMISSION MODAL */}
      <AnimatePresence>
        {isReporting && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
             <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => setIsReporting(false)}
               className="absolute inset-0 bg-[#020617]/95 backdrop-blur-xl"
             />
             <motion.div 
               initial={{ opacity: 0, scale: 0.9, y: 20 }}
               animate={{ opacity: 1, scale: 1, y: 0 }}
               exit={{ opacity: 0, scale: 0.9, y: 20 }}
               className="relative w-full max-w-2xl glass rounded-[4rem] border-white/10 p-12 overflow-hidden shadow-2xl"
             >
                <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
                   <Bell size={200} className="text-cyan-400" />
                </div>
                
                <div className="flex justify-between items-center mb-12 relative z-10">
                   <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 border border-cyan-500/20">
                         <Activity size={24} />
                      </div>
                      <h3 className="text-3xl font-black italic tracking-tighter uppercase">Broadcast Traffic Intel</h3>
                   </div>
                   <button onClick={() => setIsReporting(false)} className="p-4 bg-white/5 rounded-2xl text-slate-500 hover:text-white transition-all">
                      <X size={24} />
                   </button>
                </div>

                <div className="space-y-8 relative z-10">
                   <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-3">
                         <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Incident Type</label>
                         <select className="w-full glass bg-white/[0.02] border-white/10 rounded-2xl p-4 text-sm outline-none appearance-none">
                            <option>Accident</option>
                            <option>Heavy Traffic</option>
                            <option>Roadblock</option>
                            <option>Construction</option>
                         </select>
                      </div>
                      <div className="space-y-3">
                         <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Telemetry Origin</label>
                         <div className="w-full glass bg-white/[0.02] border-white/10 rounded-2xl p-4 text-sm flex items-center gap-3">
                            <MapPin size={16} className="text-cyan-500" />
                            <span className="font-bold italic">Auto-Synced</span>
                         </div>
                      </div>
                   </div>

                   <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Contextual Description</label>
                      <textarea 
                        placeholder="Detail the traffic anomaly for neural processing..." 
                        className="w-full glass bg-white/[0.02] border-white/10 rounded-[2.5rem] p-8 text-sm outline-none focus:border-cyan-500/40 h-40 resize-none"
                      />
                   </div>

                   <div className="flex items-center gap-4 p-6 glass bg-cyan-500/5 rounded-3xl border border-cyan-500/20">
                      <AlertTriangle size={24} className="text-cyan-400" />
                      <p className="text-[10px] font-bold text-cyan-400/80 leading-relaxed uppercase tracking-wider">
                         AI Engine will automatically assign priority based on keywords. Duplicate reports will be merged into the current grid cluster.
                      </p>
                   </div>

                   <button className="w-full neon-gradient py-6 rounded-[2rem] text-black font-black text-xs uppercase tracking-[0.3em] shadow-[0_0_40px_rgba(34,211,238,0.3)] hover:scale-[1.02] active:scale-95 transition-all">
                      Transmit to Global Grid
                   </button>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
