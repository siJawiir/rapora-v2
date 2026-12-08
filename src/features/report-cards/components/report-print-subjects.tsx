import type { ReportCardSubjectItem } from "@/features/report-cards/types/report-card.types";

interface ReportPrintSubjectsProps {
  subjects: ReportCardSubjectItem[];
  isK13: boolean;
}

function formatScorePair(
  score: number | null,
  predicate: string | null
): string {
  if (score === null && !predicate) return "—";
  if (score === null) return predicate ?? "—";
  return predicate ? `${score} (${predicate})` : String(score);
}

export function ReportPrintSubjects({
  subjects,
  isK13,
}: ReportPrintSubjectsProps): React.JSX.Element {
  if (subjects.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50/70 p-4 text-center text-xs text-slate-500">
        Belum ada nilai mata pelajaran yang dikompilasi pada rapor ini.
      </p>
    );
  }

  if (isK13) {
    return (
      <table className="w-full border-collapse border border-slate-300 text-xs">
        <thead>
          <tr className="bg-slate-800 text-white">
            <th className="w-9 border border-slate-700 px-2.5 py-2 text-center font-semibold">
              No
            </th>
            <th className="w-44 border border-slate-700 px-3 py-2 text-left font-semibold">
              Mata Pelajaran
            </th>
            <th className="w-20 border border-slate-700 px-2 py-2 text-center font-semibold">
              KI-3
            </th>
            <th className="w-20 border border-slate-700 px-2 py-2 text-center font-semibold">
              KI-4
            </th>
            <th className="border border-slate-700 px-3 py-2 text-left font-semibold">
              Deskripsi Capaian Kompetensi
            </th>
          </tr>
        </thead>
        <tbody>
          {subjects.map((sub, idx) => (
            <tr key={sub.id} className="align-top odd:bg-white even:bg-slate-50/70">
              <td className="border border-slate-300 px-2.5 py-2 text-center font-medium text-slate-600 tabular-nums">
                {idx + 1}
              </td>
              <td className="border border-slate-300 px-3 py-2 font-semibold text-slate-900">
                <p>{sub.subjectName}</p>
                {sub.kkm !== null ? (
                  <p className="text-[10px] font-normal text-slate-500 tabular-nums">
                    KKM: {sub.kkm}
                  </p>
                ) : null}
              </td>
              <td className="border border-slate-300 px-2 py-2 text-center font-bold text-slate-900 tabular-nums">
                {formatScorePair(sub.knowledgeScore, sub.knowledgePredicate)}
              </td>
              <td className="border border-slate-300 px-2 py-2 text-center font-bold text-slate-900 tabular-nums">
                {formatScorePair(sub.skillScore, sub.skillPredicate)}
              </td>
              <td className="border border-slate-300 px-3 py-2 leading-relaxed text-slate-700">
                {[sub.knowledgeDescription, sub.skillDescription, sub.description]
                  .filter(Boolean)
                  .join(" ") || "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  return (
    <table className="w-full border-collapse border border-slate-300 text-xs">
      <thead>
        <tr className="bg-slate-800 text-white">
          <th className="w-9 border border-slate-700 px-2.5 py-2 text-center font-semibold">
            No
          </th>
          <th className="w-48 border border-slate-700 px-3 py-2 text-left font-semibold">
            Mata Pelajaran
          </th>
          <th className="w-24 border border-slate-700 px-2.5 py-2 text-center font-semibold">
            Nilai Akhir
          </th>
          <th className="border border-slate-700 px-3 py-2 text-left font-semibold">
            Capaian Kompetensi
          </th>
        </tr>
      </thead>
      <tbody>
        {subjects.map((sub, idx) => (
          <tr key={sub.id} className="align-top odd:bg-white even:bg-slate-50/70">
            <td className="border border-slate-300 px-2.5 py-2 text-center font-medium text-slate-600 tabular-nums">
              {idx + 1}
            </td>
            <td className="border border-slate-300 px-3 py-2 font-semibold text-slate-900">
              <p>{sub.subjectName}</p>
              {sub.kkm !== null ? (
                <p className="text-[10px] font-normal text-slate-500 tabular-nums">
                  KKTP: {sub.kkm}
                </p>
              ) : null}
            </td>
            <td className="border border-slate-300 px-2.5 py-2 text-center tabular-nums">
              <span className="text-sm font-bold text-slate-900">
                {sub.finalScore ?? "—"}
              </span>
              {sub.predicate ? (
                <span className="mt-0.5 block text-[10px] font-semibold text-slate-600">
                  Predikat {sub.predicate}
                </span>
              ) : null}
            </td>
            <td className="border border-slate-300 px-3 py-2 leading-relaxed text-slate-700">
              {sub.description?.trim() ?? "—"}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
