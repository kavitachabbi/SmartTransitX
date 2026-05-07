"use client";
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useJsApiLoader } from "@react-google-maps/api";

const libraries: ("places" | "geometry" | "drawing")[] = ["places", "geometry"];

interface LocationContextType {
  coords: { lat: number; lng: number } | null;
  address: string | null;
  isLocating: boolean;
  gpsError: string | null;
  isMapLoaded: boolean;
  loadError: any;
  refreshLocation: () => void;
  geocodeLatLng: (lat: number, lng: number) => Promise<string>;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export function LocationProvider({ children }: { children: React.ReactNode }) {
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  const { isLoaded: isMapLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY || "",
    libraries: libraries,
  });

  const geocodeLatLng = useCallback(async (lat: number, lng: number): Promise<string> => {
    if (!isMapLoaded || !window.google) return "Satellite Grid Coordinates";
    
    const geocoder = new google.maps.Geocoder();
    try {
      const response = await geocoder.geocode({ location: { lat, lng } });
      if (response.results[0]) {
        return response.results[0].formatted_address;
      }
      return "Unknown Sector";
    } catch (error) {
      console.error("Geocoding failed:", error);
      return "Satellite Grid Coordinates";
    }
  }, [isMapLoaded]);

  const refreshLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setGpsError("Geolocation is not supported by this browser.");
      return;
    }

    setIsLocating(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setCoords({ lat, lng });
        
        const addr = await geocodeLatLng(lat, lng);
        setAddress(addr);
        setIsLocating(false);
      },
      (error) => {
        setGpsError(error.message);
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, [geocodeLatLng]);

  useEffect(() => {
    refreshLocation();
  }, [refreshLocation]);

  return (
    <LocationContext.Provider value={{ 
      coords, 
      address, 
      isLocating, 
      gpsError, 
      isMapLoaded, 
      loadError,
      refreshLocation,
      geocodeLatLng 
    }}>
      {children}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  const context = useContext(LocationContext);
  if (context === undefined) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
}
