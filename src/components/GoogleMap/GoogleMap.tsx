"use client";
import { useState, useCallback, useRef, useEffect } from "react";
import { 
  GoogleMap as GoogleMapComponent, 
  Marker, 
  InfoWindow,
  DirectionsService,
  DirectionsRenderer,
  Polyline
} from "@react-google-maps/api";
import { useLocation } from "@/context/LocationContext";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Maximize2, 
  Target, 
  Navigation2, 
  Layers, 
  Sun, 
  Moon,
  Loader2,
  AlertTriangle,
  Camera,
  Info,
  ShieldCheck,
  TrafficCone
} from "lucide-react";
import { cn } from "@/lib/utils";
import { darkMapStyle, lightMapStyle } from "./MapStyles";
import SearchBox from "./SearchBox";
import { PotholeReport } from "@/types/database";

const libraries: ("places" | "geometry" | "drawing")[] = ["places", "geometry"];

interface GoogleMapProps {
  center?: { lat: number; lng: number };
  zoom?: number;
  markers?: Array<{
    id: string;
    position: { lat: number; lng: number };
    title?: string;
    description?: string;
    type?: string;
    severity?: string;
    image_url?: string;
  }>;
  onMarkerClick?: (marker: any) => void;
  showSearch?: boolean;
  showDirections?: boolean;
  className?: string;
  routes?: Array<{
    id: string;
    polyline: string;
    isSafe: boolean;
    isActive: boolean;
  }>;
}

export default function GoogleMap({ 
  center: providedCenter,
  zoom = 12,
  markers = [],
  onMarkerClick,
  showSearch = true,
  showDirections = false,
  className,
  routes = []
}: GoogleMapProps) {
  const { isMapLoaded, loadError, coords } = useLocation();
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [activeMarker, setActiveMarker] = useState<any>(null);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  
  const center = providedCenter || coords || { lat: 12.9716, lng: 77.5946 };
  const [directions, setDirections] = useState<google.maps.DirectionsResult | null>(null);
  const [origin, setOrigin] = useState<google.maps.places.PlaceResult | null>(null);
  const [destination, setDestination] = useState<google.maps.places.PlaceResult | null>(null);

  const containerStyle = {
    width: '100%',
    height: '100%',
  };

  const onLoad = useCallback((mapInstance: google.maps.Map) => {
    setMap(mapInstance);
  }, []);

  const onUnmount = useCallback(() => {
    setMap(null);
  }, []);

  const handleCenterUser = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        const pos = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setUserLocation(pos);
        map?.panTo(pos);
        map?.setZoom(15);
      });
    }
  };

  const handlePlaceSelected = (place: google.maps.places.PlaceResult, type: 'origin' | 'destination' | 'general') => {
    if (!place.geometry || !place.geometry.location) return;

    if (type === 'origin') setOrigin(place);
    else if (type === 'destination') setDestination(place);
    
    map?.panTo({
      lat: place.geometry.location.lat(),
      lng: place.geometry.location.lng(),
    });
    map?.setZoom(15);
  };

  const directionsCallback = (
    result: google.maps.DirectionsResult | null,
    status: google.maps.DirectionsStatus
  ) => {
    if (result !== null && status === "OK") {
      setDirections(result);
    }
  };

  if (loadError) {
    return (
      <div className="w-full h-full glass rounded-3xl flex flex-col items-center justify-center gap-4 text-red-400 p-8 border-red-500/20">
        <AlertTriangle size={48} />
        <p className="font-black italic uppercase tracking-widest text-center">Satellite Grid Error</p>
        <p className="text-xs text-slate-500 font-bold max-w-[200px] text-center uppercase tracking-tight">Failed to initialize orbital mapping systems.</p>
      </div>
    );
  }

  if (!isMapLoaded) {
    return (
      <div className="w-full h-full glass rounded-3xl flex flex-col items-center justify-center gap-6 p-8 border-white/10">
        <div className="relative">
          <Loader2 size={48} className="text-cyan-400 animate-spin" />
          <div className="absolute inset-0 bg-cyan-400/20 blur-xl animate-pulse rounded-full" />
        </div>
        <div className="flex flex-col items-center gap-1">
          <p className="font-black italic uppercase tracking-[0.3em] text-cyan-400">Syncing Grid</p>
          <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest animate-pulse">Establishing Satellite Uplink...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("relative w-full h-full group overflow-hidden rounded-[2.5rem] border border-white/10 shadow-2xl", className)}>
      {/* Controls Overlay */}
      <div className="absolute top-6 left-6 right-6 z-10 flex flex-col gap-4 pointer-events-none">
        <div className="flex justify-between items-start gap-4">
          {showSearch && (
            <div className="flex-1 max-w-md pointer-events-auto">
              <SearchBox onPlaceSelected={(p) => handlePlaceSelected(p, 'general')} />
            </div>
          )}
          
          <div className="flex gap-2 pointer-events-auto">
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-4 glass rounded-2xl hover:bg-white/10 transition-all text-white border-white/5"
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button 
              onClick={handleCenterUser}
              className="p-4 glass rounded-2xl hover:bg-white/10 transition-all text-cyan-400 border-white/5"
            >
              <Target size={20} />
            </button>
          </div>
        </div>

        {showDirections && (
          <div className="flex flex-col gap-2 max-w-md pointer-events-auto glass p-4 rounded-3xl border-white/10 backdrop-blur-3xl shadow-2xl">
             <div className="relative">
                <SearchBox onPlaceSelected={(p) => handlePlaceSelected(p, 'origin')} placeholder="Start Position..." />
             </div>
             <div className="relative">
                <SearchBox onPlaceSelected={(p) => handlePlaceSelected(p, 'destination')} placeholder="Target Destination..." />
             </div>
          </div>
        )}
      </div>

      <GoogleMapComponent
        mapContainerStyle={containerStyle}
        center={center}
        zoom={zoom}
        onLoad={onLoad}
        onUnmount={onUnmount}
        options={{
          styles: isDarkMode ? darkMapStyle : lightMapStyle,
          disableDefaultUI: true,
          zoomControl: true,
          streetViewControl: false,
          mapTypeControl: false,
          fullscreenControl: false,
        }}
      >
        {/* User Location Marker */}
        {userLocation && (
          <Marker 
            position={userLocation}
            icon={{
              path: google.maps.SymbolPath.CIRCLE,
              scale: 10,
              fillColor: "#22d3ee",
              fillOpacity: 1,
              strokeColor: "#ffffff",
              strokeWeight: 3,
            }}
          />
        )}

        {/* Data Markers */}
        {markers.map((marker) => (
          <Marker
            key={marker.id}
            position={marker.position}
            onClick={() => {
              setActiveMarker(marker);
              onMarkerClick?.(marker);
            }}
            icon={{
              url: marker.severity === 'high' ? '/icons/danger-pin.png' : '/icons/hazard-pin.png',
              scaledSize: new google.maps.Size(48, 48),
            }}
          />
        ))}

        {/* Info Window / Hazard Popup */}
        {activeMarker && (
          <InfoWindow
            position={activeMarker.position}
            onCloseClick={() => setActiveMarker(null)}
          >
            <div className="p-0 min-w-[280px] bg-[#020617] rounded-2xl overflow-hidden border border-white/10">
              {activeMarker.image_url ? (
                <div className="relative h-40 w-full">
                  <img src={activeMarker.image_url} alt="Hazard" className="w-full h-full object-cover" />
                  <div className="absolute top-4 left-4 glass px-3 py-1 rounded-full border-white/10 flex items-center gap-2">
                    <TrafficCone size={12} className={cn(activeMarker.severity === 'high' ? "text-red-400" : "text-orange-400")} />
                    <span className="text-[10px] font-black uppercase text-white">{activeMarker.severity} IMPACT</span>
                  </div>
                </div>
              ) : (
                <div className="h-20 bg-white/5 flex items-center justify-center">
                  <Camera size={32} className="text-slate-700" />
                </div>
              )}
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="font-black text-xl italic uppercase tracking-tighter text-white">{activeMarker.title || "Hazard Detected"}</h4>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{activeMarker.type || "Infrastructure Alert"}</p>
                  </div>
                  <div className={cn(
                    "px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest",
                    activeMarker.severity === 'high' ? "bg-red-500/20 text-red-400" : "bg-orange-500/20 text-orange-400"
                  )}>
                    {activeMarker.status || "UNVERIFIED"}
                  </div>
                </div>
                
                <p className="text-sm text-slate-400 font-medium leading-relaxed mb-6">
                  {activeMarker.description || "Critical road hazard detected at this grid coordinate. Tactical caution advised."}
                </p>

                <div className="flex gap-2">
                  <button className="flex-1 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-[10px] font-black uppercase text-slate-400 transition-all">Report Verified</button>
                  <button className="flex-1 py-3 bg-red-500/20 text-red-400 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-500/30 transition-all flex items-center justify-center gap-2">
                    <ShieldCheck size={12} /> Mark Safe
                  </button>
                </div>
              </div>
            </div>
          </InfoWindow>
        )}

        {/* Tactical Polylines */}
        {routes.map((route) => (
          <Polyline
            key={route.id}
            path={google.maps.geometry.encoding.decodePath(route.polyline)}
            options={{
              strokeColor: route.isSafe ? "#22d3ee" : "#ef4444",
              strokeWeight: route.isActive ? 8 : 4,
              strokeOpacity: route.isActive ? 0.9 : 0.3,
              zIndex: route.isActive ? 100 : 50,
            }}
          />
        ))}

        {/* Standard Directions */}
        {origin && destination && (
          <DirectionsService
            options={{
              origin: { lat: origin.geometry?.location?.lat() || 0, lng: origin.geometry?.location?.lng() || 0 },
              destination: { lat: destination.geometry?.location?.lat() || 0, lng: destination.geometry?.location?.lng() || 0 },
              travelMode: google.maps.TravelMode.DRIVING,
            }}
            callback={directionsCallback}
          />
        )}

        {directions && !routes.length && (
          <DirectionsRenderer
            options={{
              directions: directions,
              polylineOptions: {
                strokeColor: "#22d3ee",
                strokeWeight: 8,
                strokeOpacity: 0.8,
              },
              markerOptions: { visible: false }
            }}
          />
        )}
      </GoogleMapComponent>

      {/* Stats/Legend Overlay */}
      <div className="absolute bottom-6 left-6 pointer-events-none z-10">
        <div className="glass p-6 rounded-[2rem] border-white/5 flex flex-col gap-6 shadow-2xl backdrop-blur-3xl min-w-[200px]">
           <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                <span className="text-xs font-black text-white uppercase tracking-[0.2em]">Telemetry Uplink</span>
              </div>
              <ShieldCheck size={16} className="text-green-400" />
           </div>

           <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-red-500 animate-hazard-blink shadow-[0_0_10px_#ef4444]" />
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">High-Impact Hazard</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-orange-500 shadow-[0_0_10px_#f97316]" />
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Moderate Alert</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-1 bg-cyan-400 rounded-full" />
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Optimized Corridor</span>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
