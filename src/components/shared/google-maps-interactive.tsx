"use client";

import { APIProvider } from "@vis.gl/react-google-maps";
import { GoogleMapsCanvas } from "@/components/shared/google-maps-canvas";
import type { LatLngPoint } from "@/lib/google-maps-url";

interface GoogleMapsInteractiveProps {
  apiKey: string;
  value: LatLngPoint | null;
  schoolLocation: (LatLngPoint & { name: string }) | null;
  onChange: (coords: LatLngPoint, formattedAddress?: string) => void;
}

export function GoogleMapsInteractive({
  apiKey,
  value,
  schoolLocation,
  onChange,
}: GoogleMapsInteractiveProps): React.JSX.Element {
  return (
    <APIProvider apiKey={apiKey} language="id" region="ID">
      <GoogleMapsCanvas
        value={value}
        schoolLocation={schoolLocation}
        onChange={onChange}
      />
    </APIProvider>
  );
}
