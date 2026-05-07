"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  AlertTriangle, 
  Navigation, 
  MapPin, 
  Zap, 
  ShieldCheck, 
  TrafficCone,
  Info,
  ChevronRight,
  Route
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";

import { getActiveAlerts, getAllPotholeReports } from "@/lib/api";
import { PotholeReport, Alert } from "@/types/database";
import { useRealtime } from "@/context/RealtimeContext";
import GoogleMap from "@/components/GoogleMap/GoogleMap";
import { insforge } from "@/lib/insforge";

export default function LiveMap() {
  const [hazards, setHazards] = useState<any[]>([]);
  const [activeHazard, setActiveHazard] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { isConnected, subscribeToChannel } = useRealtime();
  const { showToast } = useToast();

  useEffect(() => {
    async function loadHazards() {
      try {
        const [alertsData, potholesData] = await Promise.all([
          getActiveAlerts(),
          getAllPotholeReports()
        ]);
        
        const combinedHazards = [
          ...alertsData.map(a => ({ ...a, type: 'alert' })),
          ...potholesData.map(p => ({ ...p, type: 'pothole' }))
        ];
        
        setHazards(combinedHazards);
      } catch (error) {
        console.error("Failed to load hazards:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadHazards();

    if (isConnected) {
      subscribeToChannel('alerts');
      subscribeToChannel('potholes');
      
      const handleAlert = (payload: any) => {
        setHazards(prev => [{ ...payload, type: 'alert' }, ...prev]);
        showToast("Grid Alert: " + payload.title, "warning");
      };

      const handlePothole = (payload: any) => {
        if (payload.operation === 'INSERT') {
          setHazards(prev => [{ ...payload, type: 'pothole' }, ...prev]);
          showToast("AI Detection: New Pothole Logged", "warning");
        } else {
          setHazards(prev => prev.map(h => h.id === payload.id ? { ...h, ...payload } : h));
        }
      };
      
      insforge.realtime.on('emergency_alert', handleAlert);
      insforge.realtime.on('pothole_created', handlePothole);
      insforge.realtime.on('pothole_updated', handlePothole);

      return () => {
        insforge.realtime.off('emergency_alert', handleAlert);
        insforge.realtime.off('pothole_created', handlePothole);
        insforge.realtime.off('pothole_updated', handlePothole);
      };
    }
  }, [isConnected, subscribeToChannel, showToast]);

  const mapMarkers = hazards.map(h => ({
    id: h.id,
    position: { lat: Number(h.latitude), lng: Number(h.longitude) },
    title: h.title || (h.type === 'pothole' ? 'Pothole Detected' : 'Infrastructure Alert'),
    description: h.description || h.location_name,
    type: h.type
  }));

  const handleMarkerClick = (marker: any) => {
    const hazard = hazards.find(h => h.id === marker.id);
    setActiveHazard(hazard);
    if (hazard?.severity === "high") {
      showToast("Critical hazard warning on this route!", "warning");
    }
  };

  return (
    <section className="py-32 px-6 bg-[#020617] relative">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row items-end justify-between gap-12 mb-16">
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3 mb-6"
            >
              <div className="w-2 h-2 rounded-full bg-cyan-500 animate-ping" />
              <span className="text-xs font-black uppercase tracking-[0.3em] text-cyan-400">Live Infrastructure Radar</span>
            </motion.div>
            <h2 className="text-4xl md:text-6xl font-bold mb-8">Intelligent <span className="neon-text">Urban Routing</span></h2>
            <p className="text-slate-400 text-lg leading-relaxed font-medium">
              Real-time monitoring of road conditions powered by thousands of community sensors. 
              Our AI calculates the safest path for your vehicle instantly.
            </p>
          </div>
          
          <div className="flex gap-4 p-2 glass rounded-3xl border-white/5">
            <div className="flex items-center gap-2 px-4 py-2 bg-green-500/10 rounded-2xl">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <span className="text-xs font-bold text-green-400">SAFE</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-orange-500/10 rounded-2xl">
              <div className="w-2 h-2 rounded-full bg-orange-500" />
              <span className="text-xs font-bold text-orange-400">WARN</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-red-500/10 rounded-2xl">
              <div className="w-2 h-2 rounded-full bg-red-500" />
              <span className="text-xs font-bold text-red-400">CRIT</span>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-12">
          {/* Map Section */}
          <div className="lg:col-span-3">
            <div className="relative aspect-video glass rounded-[3rem] border-white/5 overflow-hidden group shadow-2xl">
              {isLoading ? (
                <div className="absolute inset-0 flex items-center justify-center">
                  <Skeleton className="w-full h-full" />
                  <div className="absolute flex flex-col items-center gap-4">
                    <Zap size={48} className="text-cyan-500 animate-bounce" />
                    <span className="text-xs font-bold tracking-widest text-slate-500 animate-pulse">BOOTING NEURAL GRID...</span>
                  </div>
                </div>
              ) : (
                <GoogleMap 
                  markers={mapMarkers}
                  onMarkerClick={handleMarkerClick}
                  zoom={13}
                  className="w-full h-full"
                />
              )}

              {/* Overlay Insight Badges */}
              {!isLoading && (
                <>
                  <div className="absolute top-12 left-12 glass p-6 rounded-[2rem] border-white/10 flex items-center gap-6 shadow-2xl backdrop-blur-3xl pointer-events-none z-20">
                    <div className="w-14 h-14 bg-red-500/20 rounded-2xl flex items-center justify-center">
                      <TrafficCone size={28} className="text-red-400" />
                    </div>
                    <div>
                      <p className="text-red-400 font-black text-xs uppercase tracking-[0.2em] mb-1">Route Insight</p>
                      <p className="font-bold text-lg">Severe potholes detected ahead</p>
                    </div>
                  </div>

                  <div className="absolute bottom-12 right-24 glass p-6 rounded-[2rem] border-white/10 flex items-center gap-6 shadow-2xl backdrop-blur-3xl animate-bounce pointer-events-none z-20">
                    <div className="w-14 h-14 bg-green-500/20 rounded-2xl flex items-center justify-center">
                      <Route size={28} className="text-green-400" />
                    </div>
                    <div>
                      <p className="text-green-400 font-black text-xs uppercase tracking-[0.2em] mb-1">AI Recommendation</p>
                      <p className="font-bold text-lg">Switching to safer corridor</p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Map Info Sidebar */}
          <div className="space-y-8">
            <div className="glass rounded-[3rem] p-10 border-white/5 h-full flex flex-col">
              <h3 className="text-2xl font-bold mb-10 flex items-center gap-3">
                <Navigation size={24} className="text-cyan-400" /> Active Intel
              </h3>
              
              <div className="space-y-6 flex-1">
                <AnimatePresence mode="wait">
                  {activeHazard ? (
                    <motion.div
                      key="active"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-8"
                    >
                      <div className="p-8 bg-white/5 rounded-[2.5rem] border border-white/10">
                          <div className={cn(
                          "w-12 h-12 rounded-2xl flex items-center justify-center mb-6",
                          activeHazard.priority === 'high' || activeHazard.severity === 'high' ? 'bg-red-500/20 text-red-400' : 'bg-cyan-500/20 text-cyan-400'
                        )}>
                          {activeHazard.type === 'pothole' ? <MapPin size={24} /> : <AlertTriangle size={24} />}
                        </div>
                        <p className="text-slate-400 font-black text-xs uppercase tracking-widest mb-2">Category</p>
                        <h4 className="text-2xl font-bold capitalize mb-6">{activeHazard.title || activeHazard.type}</h4>
                        
                        <div className="space-y-4">
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-slate-500 font-bold">Location</span>
                            <span className="font-bold text-xs">{activeHazard.location_name || activeHazard.area || 'Unknown'}</span>
                          </div>
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-slate-500 font-bold">Severity</span>
                            <span className={cn(
                              "font-black uppercase tracking-tighter",
                              activeHazard.priority === 'high' || activeHazard.severity === 'high' ? 'text-red-400' : 'text-cyan-400'
                            )}>{activeHazard.priority || activeHazard.severity}</span>
                          </div>
                        </div>
                      </div>

                      <button 
                        onClick={() => setActiveHazard(null)}
                        className="w-full py-4 glass rounded-2xl font-bold text-slate-400 hover:text-white transition-all flex items-center justify-center gap-2"
                      >
                        Clear Selection <ChevronRight size={16} />
                      </button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="none"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex flex-col items-center justify-center h-full text-center py-20"
                    >
                      <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6 text-slate-600">
                        <Info size={32} />
                      </div>
                      <p className="text-slate-400 font-bold max-w-[180px]">Select a marker on the map for details</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="mt-auto pt-10 border-t border-white/5">
                <div className="flex items-center gap-4 p-5 bg-cyan-500/10 rounded-3xl border border-cyan-500/20">
                  <ShieldCheck size={24} className="text-cyan-400" />
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-400">Grid Status</p>
                    <p className="text-xs font-bold">100% Operational</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
