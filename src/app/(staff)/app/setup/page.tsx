"use client";

import { ArrowRight, CheckCircle2, School, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const LEVELS = [
  { id: "PAUD_TK", label: "PAUD / TK", desc: "Fase Fondasi · Naratif & Observasi" },
  { id: "RA", label: "RA (Madrasah)", desc: "Fase Fondasi · KMA 450/2024 + P5RA" },
  { id: "SD", label: "SD", desc: "Fase A–C · Guru Kelas & Mapel" },
  { id: "MI", label: "MI (Madrasah)", desc: "Fase A–C · 5 Mapel PAI + B. Arab" },
  { id: "SMP", label: "SMP", desc: "Fase D · Guru Mata Pelajaran" },
  { id: "MTS", label: "MTs (Madrasah)", desc: "Fase D · KMA 450/2024 + P5RA" },
  { id: "SMA", label: "SMA", desc: "Fase E–F · Mapel Umum & Pilihan" },
  { id: "MA", label: "MA (Madrasah)", desc: "Fase E–F · PAI + Peminatan + P5RA" },
  { id: "SMK", label: "SMK / MAK", desc: "Fase E–F · Kejuruan & PKL" },
] as const;

const CURRICULA = [
  {
    id: "KURIKULUM_NASIONAL",
    label: "Kurikulum Nasional (Merdeka / Permendikdasmen 13/2025)",
    desc: "Asesmen formatif & sumatif, TP/KKTP, 8 Dimensi Profil Lulusan / P5RA.",
  },
  {
    id: "KURIKULUM_2013",
    label: "Kurikulum 2013 (K-13 Revisi)",
    desc: "Sikap KI-1 & KI-2, Pengetahuan KI-3 & Keterampilan KI-4 terpisah, KKM & KD.",
  },
] as const;

export default function SetupWizardPage() {
  const [schoolName, setSchoolName] = useState("");
  const [selectedLevel, setSelectedLevel] = useState<string>("SD");
  const [selectedCurriculum, setSelectedCurriculum] =
    useState<string>("KURIKULUM_NASIONAL");

  function handleSavePreview(e: React.FormEvent) {
    e.preventDefault();
    toast.success(
      `Preset ${selectedLevel} (${selectedCurriculum}) siap dihubungkan ke database pada Fase 1.`
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Wizard Setup Sekolah"
        description="Siapkan profil sekolah, jenjang pendidikan, dan preset kurikulum dalam hitungan menit."
        badge={<Badge variant="default">Langkah 1 dari 8</Badge>}
      />

      <form onSubmit={handleSavePreview} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <School className="h-4 w-4 text-primary" />
              1. Identitas &amp; Jenjang Satuan Pendidikan
            </CardTitle>
            <CardDescription>
              Pilihan jenjang akan menyiapkan data awal Master Mapel, Fase, dan
              Kebijakan Nilai yang tetap bisa Anda ubah kapan saja.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="schoolName">Nama Sekolah / Madrasah</Label>
                <Input
                  id="schoolName"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="Contoh: SD Negeri 01 Harapan / MI Al-Falah"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="npsn">NPSN (Opsional)</Label>
                <Input id="npsn" placeholder="8 digit NPSN" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Pilih Jenjang Pendidikan</Label>
              <div className="grid gap-2.5 sm:grid-cols-3">
                {LEVELS.map((level) => {
                  const active = selectedLevel === level.id;
                  return (
                    <button
                      type="button"
                      key={level.id}
                      onClick={() => setSelectedLevel(level.id)}
                      className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                        active
                          ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                          : "hover:bg-accent"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold">
                          {level.label}
                        </span>
                        {active && (
                          <CheckCircle2 className="h-4 w-4 text-primary" />
                        )}
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {level.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Kurikulum Tahun Ajaran Aktif</Label>
              <div className="grid gap-3 sm:grid-cols-2">
                {CURRICULA.map((cur) => {
                  const active = selectedCurriculum === cur.id;
                  return (
                    <button
                      type="button"
                      key={cur.id}
                      onClick={() => setSelectedCurriculum(cur.id)}
                      className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                        active
                          ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                          : "hover:bg-accent"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold">{cur.label}</span>
                        {active && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                        )}
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {cur.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit">
                <Sparkles className="h-4 w-4" />
                Terapkan Preset &amp; Lanjut
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
