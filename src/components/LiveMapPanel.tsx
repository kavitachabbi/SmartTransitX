"use client";
import dynamic from 'next/dynamic';
import { useState, useEffect } from "react";
import { getAllAlerts, getAllComplaints } from "@/lib/api";
import { motion } from "framer-motion";
import { 
  MapPin, 
  AlertTriangle, 
  Activity, 
  Navigation, 
  Layers, 
  Maximize2,
  RefreshCcw,
  Zap,
  Info
} from "lucide-react";
import { cn } from "@/lib/utils";

// Dynamically import Leaflet components to avoid SSR issues
const MapContainer = dynamic(() => import('react-leaflet').then(mod => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import('react-leaflet').then(mod => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import('react-leaflet').then(mod => mod.Marker), { ssr: false });
const Popup = dynamic(() => import('react-leaflet').then(mod => mod.Popup), { ssr: false });
const Circle = dynamic(() => import('react-leaflet').then(mod => mod.Circle), { ssr: false });

const MOCK_MARKERS = [
  { id: 1, type: "pothole", pos: [40.7128, -74.0060], severity: "high", desc: "Major structural gap detected" },
  { id: 2, type: "traffic", pos: [40.7306, -73.9352], severity: "medium", desc: "Congestion rising near grid 04" },
  { id: 3, type: "alert", pos: [40.7589, -73.9851], severity: "low", desc: "Utility maintenance in progress" },
  { id: 4, type: "pothole", pos: [40.7829, -73.9654], severity: "medium", desc: "Surface erosion identified" },
];

export default function LiveMapPanel() {
  const [L, setL] = useState<any>(null);
  const [activeMarkers, setActiveMarkers] = useState<any[]>([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    import('leaflet').then(mod => {
      setL(mod);
    });

    async function loadMarkers() {
      try {
        const [alerts, complaints] = await Promise.all([
          getAllAlerts(),
          getAllComplaints()
        ]);
        
        const mappedAlerts = (alerts || []).map((a: any) => ({
          id: a.id,
          type: a.type,
          pos: [a.lat, a.lng],
          severity: a.severity,
          desc: a.description
        }));

        const mappedComplaints = (complaints || []).filter((c: any) => c.lat && c.lng).map((c: any) => ({
          id: c.id,
          type: "pothole",
          pos: [c.lat, c.lng],
          severity: c.priority,
          desc: c.description
        }));

        setActiveMarkers([...mappedAlerts, ...mappedComplaints]);
      } catch (err) {
        console.error("Failed to load map markers", err);
      }
    }
    loadMarkers();
  }, []);

  if (!L) return (
    <div className="w-full h-[700px] glass rounded-[3rem] flex items-center justify-center">
       <div className="text-center space-y-4">
          <RefreshCcw className="w-12 h-12 text-cyan-500 animate-spin mx-auto" />
          <p className="text-xs font-black uppercase tracking-widest text-slate-500">Synchronizing Global Coordinates...</p>
       </div>
    </div>
  );

  const getIcon = (type: string, severity: string) => {
    const color = severity === 'high' ? '#ef4444' : severity === 'medium' ? '#f59e0b' : '#22d3ee';
    return L.divIcon({
      className: 'custom-div-icon',
      html: `<div style="background-color: ${color}; width: 24px; height: 24px; border-radius: 50%; border: 4px solid rgba(255,255,255,0.3); box-shadow: 0 0 15px ${color};"></div>`,
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });
  };

  const filteredMarkers = activeMarkers.filter(m => filter === "all" || m.type === filter);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 glass p-8 rounded-[2.5rem] border-white/5">
         <div>
            <div className="flex items-center gap-3 mb-2">
               <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
               <span className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-400">Tactical Map View</span>
            </div>
            <h2 className="text-3xl font-black italic tracking-tighter uppercase">Global Infrastructure Grid</h2>
         </div>

         <div className="flex flex-wrap gap-4">
            {["all", "pothole", "traffic", "alert"].map(f => (
               <button 
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all",
                  filter === f ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/30" : "glass border-white/5 text-slate-500 hover:text-white"
                )}
               >
                  {f === 'pothole' ? '🔴 ' : f === 'traffic' ? '🟡 ' : f === 'alert' ? '🔵 ' : ''} {f}
               </button>
            ))}
         </div>
      </div>

      <div className="glass rounded-[3.5rem] border-white/5 overflow-hidden h-[650px] relative">
         <MapContainer 
           center={[40.7128, -74.0060]} 
           zoom={12} 
           className="w-full h-full z-0"
           zoomControl={false}
         >
           <TileLayer
             url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
             attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
           />
           
           {filteredMarkers.map(marker => (
             <Marker 
               key={marker.id} 
               position={marker.pos as any} 
               icon={getIcon(marker.type, marker.severity)}
             >
               <Popup className="custom-popup">
                 <div className="p-4 bg-[#020617] text-white border border-white/10 rounded-2xl">
                    <p className="text-[10px] font-black uppercase tracking-widest text-cyan-400 mb-2">{marker.type}</p>
                    <p className="text-sm font-bold mb-3">{marker.desc}</p>
                    <div className="flex items-center gap-4 pt-3 border-t border-white/5">
                       <div className="flex items-center gap-2">
                          <AlertTriangle size={12} className={marker.severity === 'high' ? 'text-red-400' : 'text-orange-400'} />
                          <span className="text-[10px] font-bold uppercase">{marker.severity}</span>
                       </div>
                       <button className="text-[10px] font-black text-cyan-400 uppercase tracking-widest ml-auto">Deploy Team</button>
                    </div>
                 </div>
               </Popup>
             </Marker>
           ))}

           <Circle 
             center={[40.7128, -74.0060]} 
             pathOptions={{ fillColor: '#22d3ee', color: '#22d3ee', fillOpacity: 0.1, weight: 1 }} 
             radius={2000} 
           />
         </MapContainer>

         {/* Map Interface Overlays */}
         <div className="absolute top-8 left-8 z-10 flex flex-col gap-4">
            <div className="glass p-6 rounded-[2rem] border-white/5 space-y-4">
               <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center text-green-400 border border-green-500/20">
                     <Zap size={16} />
                  </div>
                  <div>
                     <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Signal Health</p>
                     <p className="text-xs font-bold">STABLE</p>
                  </div>
               </div>
               <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-cyan-500/20 flex items-center justify-center text-cyan-400 border border-cyan-500/20">
                     <Navigation size={16} />
                  </div>
                  <div>
                     <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Active Units</p>
                     <p className="text-xs font-bold">14 FLEET</p>
                  </div>
               </div>
            </div>
         </div>

         <div className="absolute top-8 right-8 z-10 flex flex-col gap-4">
            <button className="w-12 h-12 glass rounded-xl border-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-all shadow-2xl">
               <Maximize2 size={20} />
            </button>
            <button className="w-12 h-12 glass rounded-xl border-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-all shadow-2xl">
               <Layers size={20} />
            </button>
         </div>

         <div className="absolute bottom-8 left-8 right-8 z-10">
            <div className="glass p-4 rounded-2xl border-white/10 flex items-center justify-between">
               <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                     <div className="w-2 h-2 bg-red-500 rounded-full" />
                     <span className="text-[10px] font-black uppercase text-slate-400 tracking-tighter">Major Incident</span>
                  </div>
                  <div className="flex items-center gap-2">
                     <div className="w-2 h-2 bg-orange-500 rounded-full" />
                     <span className="text-[10px] font-black uppercase text-slate-400 tracking-tighter">Surface Defect</span>
                  </div>
                  <div className="flex items-center gap-2">
                     <div className="w-2 h-2 bg-cyan-500 rounded-full" />
                     <span className="text-[10px] font-black uppercase text-slate-400 tracking-tighter">Maintenance</span>
                  </div>
               </div>
               <div className="flex items-center gap-2 text-slate-500">
                  <Info size={14} />
                  <span className="text-[9px] font-bold uppercase tracking-widest italic">Zoom to inspect coordinates</span>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}
