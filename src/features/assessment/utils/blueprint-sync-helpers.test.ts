import { describe, expect, it } from "vitest";
import {
  filterWritableParallelAssignments,
  findMissingTemplateIds,
  type ParallelCandidateRecord,
} from "./blueprint-sync-helpers";

const SAMPLE_PARALLEL: ParallelCandidateRecord[] = [
  {
    id: "ta-5b",
    classGroupId: "cls-5b",
    classGroupName: "Kelas 5B",
    staffName: "Bu Ani",
    isMine: true,
  },
  {
    id: "ta-5c",
    classGroupId: "cls-5c",
    classGroupName: "Kelas 5C",
    staffName: "Pak Budi",
    isMine: false,
  },
];

describe("blueprint-sync-helpers", () => {
  it("menyaring rombel paralel berdasarkan izin penulisan guru vs admin", () => {
    expect(
      filterWritableParallelAssignments(SAMPLE_PARALLEL, null).map((x) => x.id)
    ).toEqual(["ta-5b", "ta-5c"]);

    expect(
      filterWritableParallelAssignments(SAMPLE_PARALLEL, ["ta-5b"]).map(
        (x) => x.id
      )
    ).toEqual(["ta-5b"]);

    expect(filterWritableParallelAssignments(SAMPLE_PARALLEL, [])).toEqual([]);
  });

  it("mendeteksi template blueprint tingkat yang belum ditarik ke rombel", () => {
    const templates = [{ id: "tpl-1" }, { id: "tpl-2" }, { id: "tpl-3" }];
    const existing = [
      { templateId: "tpl-1" },
      { templateId: null },
      { templateId: "tpl-3" },
    ];

    expect(findMissingTemplateIds(templates, existing)).toEqual(["tpl-2"]);
  });
});
