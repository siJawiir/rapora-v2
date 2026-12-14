"use client";

import type { ReportCardSubjectPhoto } from "@/lib/subject-photo-helpers";

interface PortalSubjectPhotosProps {
  photos: ReportCardSubjectPhoto[];
  subjectName: string;
}

export function PortalSubjectPhotos({
  photos,
  subjectName,
}: PortalSubjectPhotosProps): React.JSX.Element | null {
  if (photos.length === 0) return null;

  return (
    <div className="grid grid-cols-2 gap-2 pt-1.5 sm:grid-cols-3">
      {photos.map((photo) => (
        <figure
          key={photo.id}
          className="overflow-hidden rounded-lg border border-border bg-muted/20 p-1"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.url}
            alt={photo.caption ?? subjectName}
            className="aspect-[4/3] w-full rounded-md object-cover"
            loading="lazy"
          />
          {photo.caption ? (
            <figcaption className="mt-1 line-clamp-2 text-center text-[11px] text-muted-foreground">
              {photo.caption}
            </figcaption>
          ) : null}
        </figure>
      ))}
    </div>
  );
}
