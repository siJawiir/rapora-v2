import type { ReportCardSubjectPhoto } from "@/lib/subject-photo-helpers";
import { MAX_REPORT_PHOTOS_PER_STUDENT_SUBJECT } from "@/lib/subject-photo-helpers";

interface PaudSubjectPhotoGridProps {
  photos: ReportCardSubjectPhoto[];
  subjectName: string;
}

export function PaudSubjectPhotoGrid({
  photos,
  subjectName,
}: PaudSubjectPhotoGridProps): React.JSX.Element | null {
  const displayPhotos = photos.slice(0, MAX_REPORT_PHOTOS_PER_STUDENT_SUBJECT);
  if (displayPhotos.length === 0) return null;

  const gridColsClass = displayPhotos.length === 3 ? "grid-cols-3" : "grid-cols-2";

  return (
    <div className={`relative z-10 mt-3 grid gap-2.5 pl-8 ${gridColsClass}`}>
      {displayPhotos.map((photo) => (
        <figure
          key={photo.id}
          className="report-print-avoid-break overflow-hidden rounded-xl border-2 border-white bg-white p-1 shadow-xs"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.url}
            alt={photo.caption ?? subjectName}
            className="aspect-[4/3] w-full rounded-lg object-cover"
          />
          {photo.caption ? (
            <figcaption className="mt-1 line-clamp-2 text-center text-[10px] leading-tight text-slate-600">
              {photo.caption}
            </figcaption>
          ) : null}
        </figure>
      ))}
    </div>
  );
}
