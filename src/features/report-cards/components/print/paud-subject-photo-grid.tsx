import type { ReportCardSubjectPhoto } from "@/lib/subject-photo-helpers";

interface PaudSubjectPhotoGridProps {
  photos: ReportCardSubjectPhoto[];
  subjectName: string;
}

export function PaudSubjectPhotoGrid({
  photos,
  subjectName,
}: PaudSubjectPhotoGridProps): React.JSX.Element | null {
  const featured = photos.at(0);
  if (!featured) return null;

  return (
    <figure className="report-print-avoid-break w-full shrink-0 overflow-hidden rounded-xl border-2 border-white bg-white p-1 shadow-xs sm:w-44 print:w-40">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={featured.url}
        alt={featured.caption ?? subjectName}
        className="aspect-[4/3] w-full rounded-lg object-cover"
      />
      {featured.caption ? (
        <figcaption className="mt-1 line-clamp-2 text-center text-[10px] leading-tight text-slate-600">
          {featured.caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
