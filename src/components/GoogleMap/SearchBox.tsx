"use client";
import { useState, useRef } from "react";
import { Autocomplete } from "@react-google-maps/api";
import { Search, MapPin } from "lucide-react";

interface SearchBoxProps {
  onPlaceSelected: (place: google.maps.places.PlaceResult) => void;
  placeholder?: string;
}

export default function SearchBox({ onPlaceSelected, placeholder = "Search location..." }: SearchBoxProps) {
  const [autocomplete, setAutocomplete] = useState<google.maps.places.Autocomplete | null>(null);

  const onLoad = (autocompleteInstance: google.maps.places.Autocomplete) => {
    setAutocomplete(autocompleteInstance);
  };

  const onPlaceChanged = () => {
    if (autocomplete !== null) {
      const place = autocomplete.getPlace();
      onPlaceSelected(place);
    }
  };

  return (
    <div className="relative w-full">
      <Autocomplete onLoad={onLoad} onPlaceChanged={onPlaceChanged}>
        <div className="relative group">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-cyan-400 transition-colors">
            <Search size={18} />
          </div>
          <input
            type="text"
            placeholder={placeholder}
            className="w-full bg-slate-900/50 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/50 focus:bg-slate-900/80 transition-all backdrop-blur-md"
          />
        </div>
      </Autocomplete>
    </div>
  );
}
