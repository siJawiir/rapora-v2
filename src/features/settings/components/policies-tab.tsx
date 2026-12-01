"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { InputNumber } from "@/components/ui/input-number";
import { updatePolicyKktpAction } from "@/features/settings/actions/curriculum.actions";

export interface PolicyRowItem {
  id: string;
  name: string;
  curriculumType: string;
  scaleType: string;
  defaultKktp: number | null;
}

interface PoliciesTabProps {
  policies: PolicyRowItem[];
}

export function PoliciesTab({
  policies,
}: PoliciesTabProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [kktpDrafts, setKktpDrafts] = useState<Record<string, number | null>>(
    () =>
      Object.fromEntries(policies.map((p) => [p.id, p.defaultKktp]))
  );

  function savePolicy(id: string): void {
    const val = kktpDrafts[id] ?? null;
    startTransition(async () => {
      const res = await updatePolicyKktpAction({ id, defaultKktp: val });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success("KKTP kebijakan penilaian diperbarui.");
      router.refresh();
    });
  }

  return (
    <div className="grid gap-3">
      {policies.map((p) => (
        <Card key={p.id}>
          <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
            <div className="space-y-1">
              <p className="font-semibold text-foreground">{p.name}</p>
              <div className="flex flex-wrap gap-1.5">
                <Badge variant="outline">{p.curriculumType}</Badge>
                <Badge variant="secondary">{p.scaleType}</Badge>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-28">
                <InputNumber
                  min={0}
                  max={100}
                  value={kktpDrafts[p.id] ?? null}
                  onValueChange={(nextVal) => { setKktpDrafts((prev) => ({ ...prev, [p.id]: nextVal })); }
                  }
                  placeholder="KKTP"
                />
              </div>
              <Button
                size="sm"
                variant="outline"
                disabled={isPending}
                onClick={() => { savePolicy(p.id); }}
              >
                Simpan KKTP
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
