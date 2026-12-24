"use client";

import {
  Map,
  Marker,
  useMap,
  useMapsLibrary,
  type MapMouseEvent,
} from "@vis.gl/react-google-maps";
import { MapPin, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import type { LatLngPoint } from "@/lib/google-maps-url";
import { cn } from "@/lib/utils";

interface GoogleMapsCanvasProps {
  value: LatLngPoint | null;
  schoolLocation: (LatLngPoint & { name: string }) | null;
  onChange: (coords: LatLngPoint, formattedAddress?: string) => void;
}

const DEFAULT_CENTER: LatLngPoint = { lat: -7.5561, lng: 110.8317 };

export function GoogleMapsCanvas({
  value,
  schoolLocation,
  onChange,
}: GoogleMapsCanvasProps): React.JSX.Element {
  const map = useMap();
  const placesLib = useMapsLibrary("places");
  const geocodingLib = useMapsLibrary("geocoding");
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [mapType, setMapType] = useState<"roadmap" | "hybrid">("roadmap");

  const center = value ?? schoolLocation ?? DEFAULT_CENTER;

  useEffect(() => {
    if (!map || !placesLib || !searchInputRef.current) return;
    const autocomplete = new placesLib.Autocomplete(searchInputRef.current, {
      componentRestrictions: { country: "id" },
      fields: ["geometry", "formatted_address", "name"],
    });
    const listener = autocomplete.addListener("place_changed", () => {
      const place = autocomplete.getPlace();
      const loc = place.geometry?.location;
      if (!loc) return;
      const next = { lat: loc.lat(), lng: loc.lng() };
      map.panTo(next);
      map.setZoom(17);
      onChange(next, place.formatted_address ?? place.name);
    });
    return () => {
      listener.remove();
    };
  }, [map, placesLib, onChange]);

  useEffect(() => {
    if (!map || !value) return;
    map.panTo(value);
  }, [map, value]);

  function reverseGeocodeAndEmit(coords: LatLngPoint): void {
    if (!geocodingLib) {
      onChange(coords);
      return;
    }
    const geocoder = new geocodingLib.Geocoder();
    void geocoder.geocode({ location: coords }, (results, status) => {
      const address = status === "OK" ? results?.[0]?.formatted_address : undefined;
      onChange(coords, address);
    });
  }

  function handleMapClick(event: MapMouseEvent): void {
    const latLng = event.detail.latLng;
    if (!latLng) return;
    reverseGeocodeAndEmit({ lat: latLng.lat, lng: latLng.lng });
  }

  return (
    <div className="space-y-2.5">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          ref={searchInputRef}
          type="search"
          placeholder="Cari nama jalan, desa, atau perumahan di Google Maps..."
          className="h-10 pl-10 text-xs sm:text-sm"
        />
      </div>

      <div className="relative overflow-hidden rounded-[20px] border border-border bg-muted">
        <div className="absolute top-2.5 right-2.5 z-10 inline-flex rounded-full border border-border/80 bg-card/95 p-0.5 shadow-sm backdrop-blur-xs">
          <button
            type="button"
            onClick={() => {
              setMapType("roadmap");
            }}
            className={cn(
              "cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition-colors",
              mapType === "roadmap"
                ? "bg-primary-solid text-white"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Peta
          </button>
          <button
            type="button"
            onClick={() => {
              setMapType("hybrid");
            }}
            className={cn(
              "cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition-colors",
              mapType === "hybrid"
                ? "bg-primary-solid text-white"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Satelit
          </button>
        </div>

        <Map
          defaultCenter={center}
          defaultZoom={value ? 17 : 14}
          mapTypeId={mapType}
          gestureHandling="greedy"
          streetViewControl={false}
          fullscreenControl={false}
          mapTypeControl={false}
          onClick={handleMapClick}
          className="h-64 w-full sm:h-72"
        >
          {schoolLocation ? (
            <Marker
              position={{ lat: schoolLocation.lat, lng: schoolLocation.lng }}
              title={`Sekolah: ${schoolLocation.name}`}
              label={{ text: "S", color: "#ffffff", fontWeight: "700" }}
            />
          ) : null}
          {value ? (
            <Marker
              position={value}
              draggable
              title="Titik Rumah Calon Murid"
              onDragEnd={(e) => {
                const pos = e.latLng;
                if (!pos) return;
                reverseGeocodeAndEmit({ lat: pos.lat(), lng: pos.lng() });
              }}
            />
          ) : null}
        </Map>

        {!value ? (
          <div className="pointer-events-none absolute inset-x-3 bottom-3 flex justify-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/80 px-3 py-1 text-[11px] font-medium text-white shadow-sm backdrop-blur-xs">
              <MapPin className="size-3.5 text-amber-300" />
              <span>Ketuk peta untuk menaruh pin lokasi rumah</span>
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
