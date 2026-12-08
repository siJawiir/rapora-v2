import type { PrintableReportCardData } from "@/features/report-cards/types/report-card.types";

interface FormalReportActivitiesProps {
  extracurriculars: PrintableReportCardData["reportCard"]["extracurriculars"];
  sickDays: number | null;
  permitDays: number | null;
  absentDays: number | null;
  hasCocurricular: boolean;
}

export function FormalReportActivities({
  extracurriculars,
  sickDays,
  permitDays,
  absentDays,
  hasCocurricular,
}: FormalReportActivitiesProps): React.JSX.Element {
  return (
    <section className="report-print-avoid-break grid grid-cols-1 gap-4 sm:grid-cols-12">
      <table className="w-full border-collapse border border-slate-300 text-xs sm:col-span-7">
        <caption className="mb-1.5 caption-top text-left text-xs font-extrabold tracking-wide text-slate-800 uppercase">
          {hasCocurricular ? "C." : "B."} Ekstrakurikuler
        </caption>
        <thead>
          <tr className="bg-slate-100 text-slate-800">
            <th className="w-8 border border-slate-300 px-2 py-1.5 text-center font-semibold">
              No
            </th>
            <th className="border border-slate-300 px-2.5 py-1.5 text-left font-semibold">
              Kegiatan
            </th>
            <th className="w-20 border border-slate-300 px-2 py-1.5 text-center font-semibold">
              Predikat
            </th>
            <th className="border border-slate-300 px-2.5 py-1.5 text-left font-semibold">
              Keterangan
            </th>
          </tr>
        </thead>
        <tbody>
          {extracurriculars.length === 0 ? (
            <tr>
              <td
                colSpan={4}
                className="border border-slate-300 px-3 py-2 text-center text-slate-500"
              >
                Tidak ada data ekstrakurikuler.
              </td>
            </tr>
          ) : (
            extracurriculars.map((ex, idx) => (
              <tr key={ex.id}>
                <td className="border border-slate-300 px-2 py-1.5 text-center tabular-nums">
                  {idx + 1}
                </td>
                <td className="border border-slate-300 px-2.5 py-1.5 font-semibold text-slate-800">
                  {ex.name}
                </td>
                <td className="border border-slate-300 px-2 py-1.5 text-center font-bold text-slate-800">
                  {ex.predicate}
                </td>
                <td className="border border-slate-300 px-2.5 py-1.5 text-slate-700">
                  {ex.description ?? "—"}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <table className="h-fit w-full border-collapse border border-slate-300 text-xs sm:col-span-5">
        <caption className="mb-1.5 caption-top text-left text-xs font-extrabold tracking-wide text-slate-800 uppercase">
          {hasCocurricular ? "D." : "C."} Ketidakhadiran
        </caption>
        <tbody>
          <tr>
            <td className="border border-slate-300 bg-slate-50/70 px-3 py-1.5 font-medium text-slate-700">
              Sakit
            </td>
            <td className="border border-slate-300 px-3 py-1.5 text-right font-bold text-slate-900 tabular-nums">
              {sickDays ?? 0} hari
            </td>
          </tr>
          <tr>
            <td className="border border-slate-300 bg-slate-50/70 px-3 py-1.5 font-medium text-slate-700">
              Izin
            </td>
            <td className="border border-slate-300 px-3 py-1.5 text-right font-bold text-slate-900 tabular-nums">
              {permitDays ?? 0} hari
            </td>
          </tr>
          <tr>
            <td className="border border-slate-300 bg-slate-50/70 px-3 py-1.5 font-medium text-slate-700">
              Tanpa Keterangan
            </td>
            <td className="border border-slate-300 px-3 py-1.5 text-right font-bold text-slate-900 tabular-nums">
              {absentDays ?? 0} hari
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  );
}
