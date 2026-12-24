"use client";

import {
  CheckCircle2,
  ExternalLink,
  LocateFixed,
  MapPin,
  Trash2,
} from "lucide-react";
import { GoogleMapsEmbedFallback } from "@/components/shared/google-maps-embed-fallback";
import { GoogleMapsInteractive } from "@/components/shared/google-maps-interactive";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  buildGoogleMapsExternalUrl,
  computeHaversineDistanceMeters,
  formatDistanceMeters,
  type LatLngPoint,
} from "@/lib/google-maps-url";

interface GoogleMapsLocationPickerProps {
  latitude: string;
  longitude: string;
  schoolLocation: (LatLngPoint & { name: string }) | null;
  locatingGps: boolean;
  onDetectGps: () => void;
  onSelectLocation: (lat: number, lng: number, formattedAddress?: string) => void;
  onClearLocation: () => void;
}

function parseCurrentCoords(latStr: string, lngStr: string): LatLngPoint | null {
  if (!latStr.trim() || !lngStr.trim()) return null;
  const lat = Number(latStr);
  const lng = Number(lngStr);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { lat, lng };
}

export function GoogleMapsLocationPicker({
  latitude,
  longitude,
  schoolLocation,
  locatingGps,
  onDetectGps,
  onSelectLocation,
  onClearLocation,
}: GoogleMapsLocationPickerProps): React.JSX.Element {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";
  const currentPoint = parseCurrentCoords(latitude, longitude);
  const previewPoint = currentPoint ?? schoolLocation ?? { lat: -7.5561, lng: 110.8317 };
  const distanceMeters =
    currentPoint && schoolLocation
      ? computeHaversineDistanceMeters(
          schoolLocation.lat,
          schoolLocation.lng,
          currentPoint.lat,
          currentPoint.lng
        )
      : null;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant={currentPoint ? "outline" : "default"}
          disabled={locatingGps}
          onClick={onDetectGps}
          className="flex-1 sm:flex-none"
        >
          <LocateFixed />
          <span>{locatingGps ? "Mengambil lokasi..." : "Gunakan Lokasi Saya (GPS)"}</span>
        </Button>

        {!apiKey ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="flex-1 sm:flex-none"
            render={
              <a
                href={buildGoogleMapsExternalUrl(previewPoint.lat, previewPoint.lng)}
                target="_blank"
                rel="noopener noreferrer"
              />
            }
          >
            <ExternalLink />
            <span>Buka Google Maps</span>
          </Button>
        ) : null}
      </div>

      {apiKey ? (
        <GoogleMapsInteractive
          apiKey={apiKey}
          value={currentPoint}
          schoolLocation={schoolLocation}
          onChange={(coords, address) => {
            onSelectLocation(coords.lat, coords.lng, address);
          }}
        />
      ) : (
        <GoogleMapsEmbedFallback
          previewPoint={previewPoint}
          hasPin={Boolean(currentPoint)}
          onSelectLocation={(lat, lng) => {
            onSelectLocation(lat, lng);
          }}
        />
      )}

      {currentPoint ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[18px] border border-emerald-500/30 bg-emerald-500/8 px-3.5 py-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="size-4 shrink-0" />
              <span>Titik rumah tersimpan</span>
            </span>
            {distanceMeters !== null ? (
              <Badge variant="success" className="tabular-nums">
                ± {formatDistanceMeters(distanceMeters)} ke sekolah
              </Badge>
            ) : null}
          </div>

          <div className="flex items-center gap-1.5">
            <a
              href={buildGoogleMapsExternalUrl(currentPoint.lat, currentPoint.lng)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-7 items-center gap-1 rounded-full border border-border bg-card px-2.5 text-[11px] font-medium text-foreground transition-colors hover:bg-muted"
            >
              <ExternalLink className="size-3" />
              <span>Lihat</span>
            </a>
            <Button
              type="button"
              size="icon-xs"
              variant="ghost"
              aria-label="Hapus titik lokasi"
              onClick={onClearLocation}
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="size-3.5" />
            </Button>
          </div>
        </div>
      ) : (
        <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-muted-foreground">
          <MapPin className="mt-0.5 size-3.5 shrink-0 text-primary" />
          <span>
            {apiKey
              ? "Cari nama jalan, ketuk peta, atau tekan Gunakan Lokasi Saya agar jarak domisili ke sekolah terhitung otomatis."
              : "Tekan Gunakan Lokasi Saya (GPS) saat berada di rumah, atau salin link lokasi rumah dari Google Maps lalu tempel di kolom atas."}
          </span>
        </p>
      )}
    </div>
  );
}
