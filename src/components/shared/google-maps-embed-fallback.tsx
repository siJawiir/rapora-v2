"use client";

import { Link2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  buildGoogleMapsEmbedUrl,
  parseGoogleMapsCoordinateInput,
  type LatLngPoint,
} from "@/lib/google-maps-url";

interface GoogleMapsEmbedFallbackProps {
  previewPoint: LatLngPoint;
  hasPin: boolean;
  onSelectLocation: (lat: number, lng: number) => void;
}

export function GoogleMapsEmbedFallback({
  previewPoint,
  hasPin,
  onSelectLocation,
}: GoogleMapsEmbedFallbackProps): React.JSX.Element {
  const [mapsLinkInput, setMapsLinkInput] = useState("");

  function handleApplyMapsLink(): void {
    const parsed = parseGoogleMapsCoordinateInput(mapsLinkInput);
    if (!parsed) {
      toast.error(
        "Tautan tidak dikenali. Buka Google Maps, salin link lokasi rumah, lalu tempel di sini."
      );
      return;
    }
    onSelectLocation(parsed.lat, parsed.lng);
    setMapsLinkInput("");
    toast.success("Titik rumah berhasil diterapkan dari Google Maps.");
  }

  return (
    <div className="space-y-2.5">
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Link2 className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={mapsLinkInput}
            onChange={(e) => {
              setMapsLinkInput(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleApplyMapsLink();
              }
            }}
            placeholder="Tempel link Share dari Google Maps..."
            className="h-10 pl-10 text-xs"
          />
        </div>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={handleApplyMapsLink}
          className="h-10 shrink-0 px-4"
        >
          Terapkan Titik
        </Button>
      </div>

      <div className="overflow-hidden rounded-[20px] border border-border bg-muted">
        <iframe
          title={hasPin ? "Pratinjau Lokasi Rumah di Google Maps" : "Peta Lokasi Sekolah di Google Maps"}
          src={buildGoogleMapsEmbedUrl(previewPoint.lat, previewPoint.lng, hasPin ? 17 : 15)}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-56 w-full border-0 sm:h-64"
        />
      </div>
    </div>
  );
}
