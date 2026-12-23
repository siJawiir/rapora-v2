import { PaudSubjectPhotoGrid } from "@/features/report-cards/components/print/paud-subject-photo-grid";
import type { ReportCardSubjectItem } from "@/features/report-cards/types/report-card.types";

interface PaudSubjectCardsProps {
  subjects: ReportCardSubjectItem[];
}

const CARD_PALETTES = [
  {
    card: "border-sky-200 bg-gradient-to-br from-sky-50/90 to-cyan-50/40",
    num: "bg-sky-500 text-white",
    blob: "#38bdf8",
    title: "text-sky-950",
  },
  {
    card: "border-amber-200 bg-gradient-to-br from-amber-50/90 to-orange-50/40",
    num: "bg-amber-500 text-white",
    blob: "#fbbf24",
    title: "text-amber-950",
  },
  {
    card: "border-emerald-200 bg-gradient-to-br from-emerald-50/90 to-teal-50/40",
    num: "bg-emerald-500 text-white",
    blob: "#34d399",
    title: "text-emerald-950",
  },
  {
    card: "border-rose-200 bg-gradient-to-br from-rose-50/90 to-pink-50/40",
    num: "bg-rose-500 text-white",
    blob: "#fb7185",
    title: "text-rose-950",
  },
  {
    card: "border-violet-200 bg-gradient-to-br from-violet-50/90 to-fuchsia-50/40",
    num: "bg-violet-500 text-white",
    blob: "#a78bfa",
    title: "text-violet-950",
  },
] as const;

export function PaudSubjectCards({
  subjects,
}: PaudSubjectCardsProps): React.JSX.Element {
  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="inline-block h-5 w-1.5 rounded-full bg-gradient-to-b from-sky-500 via-amber-400 to-rose-500" />
        <h2 className="text-xs font-extrabold tracking-wide text-slate-800 uppercase">
          A. Capaian Elemen &amp; Perkembangan Anak
        </h2>
      </div>

      {subjects.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-sky-200 bg-sky-50/40 p-4 text-center text-xs text-slate-600">
          Catatan capaian elemen perkembangan belum diisi.
        </p>
      ) : (
        <div className="space-y-3">
          {subjects.map((sub, idx) => {
            const theme = CARD_PALETTES[idx % CARD_PALETTES.length];
            const hasPhoto = Boolean(sub.photos && sub.photos.length > 0);
            const narrative =
              sub.description?.trim() ??
              "Ananda mengikuti kegiatan belajar dan bermain bersama teman dengan baik.";

            return (
              <article
                key={sub.id}
                className={`report-print-avoid-break relative overflow-hidden rounded-2xl border-2 p-4 ${theme.card}`}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 120 120"
                  className="pointer-events-none absolute -top-6 -right-6 size-24 opacity-20"
                >
                  <path
                    d="M68,8 C94,14 114,38 110,66 C106,94 78,116 48,108 C18,100 6,72 14,44 C22,16 42,2 68,8 Z"
                    fill={theme.blob}
                  />
                </svg>

                <div className="relative z-10 flex min-w-0 items-center gap-2.5">
                  <span
                    className={`flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold shadow-2xs ${theme.num}`}
                  >
                    {idx + 1}
                  </span>
                  <h3 className={`text-sm font-extrabold ${theme.title}`}>
                    {sub.subjectName}
                  </h3>
                </div>

                {hasPhoto ? (
                  <div className="relative z-10 mt-3 flex flex-col gap-3.5 sm:flex-row sm:items-start print:flex-row print:items-start">
                    <PaudSubjectPhotoGrid
                      photos={sub.photos ?? []}
                      subjectName={sub.subjectName}
                    />
                    <p className="min-w-0 flex-1 text-justify text-xs leading-relaxed text-slate-700">
                      {narrative}
                    </p>
                  </div>
                ) : (
                  <p className="relative z-10 mt-2 pl-8 text-justify text-xs leading-relaxed text-slate-700">
                    {narrative}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
