"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { InputNumber } from "@/components/ui/input-number";
import { updatePolicyKktpAction } from "@/features/settings/actions/curriculum.actions";
import { useAppAction } from "@/hooks/use-app-action";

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
  const [kktpDrafts, setKktpDrafts] = useState<Record<string, number | null>>(
    () => Object.fromEntries(policies.map((p) => [p.id, p.defaultKktp]))
  );

  const savePolicy = useAppAction({
    action: updatePolicyKktpAction,
    refreshRouter: true,
    successMessage: "KKTP kebijakan penilaian diperbarui.",
  });

  return (
    <div className="grid gap-3">
      {policies.map((p) => {
        const isSavingThis =
          savePolicy.isPending && savePolicy.variables?.id === p.id;
        return (
          <Card key={p.id} padding="none">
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
                    onValueChange={(nextVal) => {
                      setKktpDrafts((prev) => ({ ...prev, [p.id]: nextVal }));
                    }}
                    placeholder="KKTP"
                  />
                </div>
                <Button
                  size="default"
                  variant="outline"
                  disabled={savePolicy.isPending}
                  onClick={() => {
                    savePolicy.mutate({
                      id: p.id,
                      defaultKktp: kktpDrafts[p.id] ?? null,
                    });
                  }}
                >
                  {isSavingThis ? "Menyimpan..." : "Simpan KKTP"}
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
