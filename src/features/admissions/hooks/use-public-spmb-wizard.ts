"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import imageCompression from "browser-image-compression";
import { useEffect, useState, useTransition } from "react";
import { useForm, useWatch, type UseFormReturn } from "react-hook-form";
import { toast } from "sonner";
import { submitPublicApplicationAction } from "@/features/admissions/actions/public-spmb.actions";
import {
  publicSpmbWizardFormSchema,
  type PublicSpmbWizardFormValues,
} from "@/features/admissions/schemas/admission-form.schemas";
import type { PublicSpmbPeriodOption } from "@/features/admissions/types/admission.types";
import { useFormDraftStore } from "@/stores/form-draft-store";

export type WizardStepNumber = 1 | 2 | 3 | 4;

export interface UploadedDocFile {
  type: string;
  fileId: string;
  filename: string;
  size: number;
}

export interface SubmittedRegistrationReceipt {
  registrationNumber: string;
  fullName: string;
  trackName: string;
}

export interface UsePublicSpmbWizardReturn {
  methods: UseFormReturn<PublicSpmbWizardFormValues>;
  step: WizardStepNumber;
  setStep: (step: WizardStepNumber) => void;
  uploadedDocs: Record<string, UploadedDocFile>;
  uploadingDocType: string | null;
  locatingGps: boolean;
  isSubmitting: boolean;
  receipt: SubmittedRegistrationReceipt | null;
  handleUploadFile: (docType: string, file: File) => Promise<void>;
  handleDetectLocation: () => void;
  handleSetCoordinates: (lat: number, lng: number, addressSuggestion?: string) => void;
  handleClearCoordinates: () => void;
  handleNextStep: () => Promise<void>;
  handleSubmitFinal: (values: PublicSpmbWizardFormValues) => void;
}

interface StoredSpmbDraft {
  values: PublicSpmbWizardFormValues;
  uploadedDocs: Record<string, UploadedDocFile>;
}

function buildDefaultWizardValues(period: PublicSpmbPeriodOption): PublicSpmbWizardFormValues {
  return {
    trackId: period.tracks.at(0)?.id ?? "", fullName: "", nik: "", nisn: "", gender: "L",
    birthPlace: "", birthDate: "", previousSchool: "", address: "", latitude: "", longitude: "",
    guardianName: "", guardianRelation: "IBU", guardianPhone: "", guardianEmail: "", guardianOccupation: "", achievementScore: "",
  };
}

function loadStoredDraft(
  draftKey: string,
  period: PublicSpmbPeriodOption
): { values: PublicSpmbWizardFormValues; docs: Record<string, UploadedDocFile>; step: WizardStepNumber } {
  const defaults = buildDefaultWizardValues(period);
  const stored = useFormDraftStore.getState().spmbDrafts[draftKey];
  if (!stored || typeof stored.data !== "object" || stored.data === null) {
    return { values: defaults, docs: {}, step: 1 };
  }
  const raw = stored.data as Partial<StoredSpmbDraft>;
  const values = raw.values && typeof raw.values === "object" ? { ...defaults, ...raw.values } : defaults;
  const docs = raw.uploadedDocs && typeof raw.uploadedDocs === "object" ? raw.uploadedDocs : {};
  const step: WizardStepNumber = stored.step === 2 || stored.step === 3 || stored.step === 4 ? stored.step : 1;
  return { values, docs, step };
}

async function uploadSpmbFileToApi(periodId: string, docType: string, rawFile: File): Promise<UploadedDocFile | null> {
  let fileToUpload: File = rawFile;
  if (rawFile.type.startsWith("image/")) {
    try {
      fileToUpload = await imageCompression(rawFile, { maxSizeMB: 1.5, maxWidthOrHeight: 1800, useWebWorker: true });
    } catch {
      fileToUpload = rawFile;
    }
  }
  const fd = new FormData();
  fd.append("periodId", periodId);
  fd.append("file", fileToUpload);
  const res = await fetch("/api/spmb/upload", { method: "POST", body: fd });
  const payload = (await res.json()) as { id?: string; filename?: string; size?: number; error?: string };
  if (!res.ok || !payload.id) {
    toast.error(payload.error ?? "Gagal mengunggah berkas.");
    return null;
  }
  return { type: docType, fileId: payload.id, filename: payload.filename ?? rawFile.name, size: payload.size ?? fileToUpload.size };
}

function buildSubmitPayload(
  schoolSlug: string,
  periodId: string,
  values: PublicSpmbWizardFormValues,
  documents: { type: string; fileId: string }[]
): Record<string, unknown> {
  const parsedLat = values.latitude ? Number(values.latitude) : null;
  const parsedLon = values.longitude ? Number(values.longitude) : null;
  const parsedAch = values.achievementScore ? Number(values.achievementScore) : null;
  return {
    schoolSlug, periodId, trackId: values.trackId, fullName: values.fullName, nik: values.nik,
    nisn: values.nisn ? values.nisn : undefined, gender: values.gender, birthPlace: values.birthPlace,
    birthDate: values.birthDate, previousSchool: values.previousSchool ? values.previousSchool : undefined,
    address: values.address,
    latitude: parsedLat !== null && Number.isFinite(parsedLat) ? parsedLat : null,
    longitude: parsedLon !== null && Number.isFinite(parsedLon) ? parsedLon : null,
    guardianName: values.guardianName, guardianRelation: values.guardianRelation,
    guardianPhone: values.guardianPhone, guardianEmail: values.guardianEmail ? values.guardianEmail : undefined,
    guardianOccupation: values.guardianOccupation ? values.guardianOccupation : undefined,
    achievementScore: parsedAch !== null && Number.isFinite(parsedAch) ? parsedAch : null,
    documents,
  };
}

export function usePublicSpmbWizard(args: {
  schoolSlug: string;
  period: PublicSpmbPeriodOption;
}): UsePublicSpmbWizardReturn {
  const draftKey = `${args.schoolSlug}:${args.period.id}`;
  const saveDraft = useFormDraftStore((s) => s.saveDraft);
  const clearDraft = useFormDraftStore((s) => s.clearDraft);

  const [initial] = useState(() => loadStoredDraft(draftKey, args.period));
  const [step, setStep] = useState<WizardStepNumber>(initial.step);
  const [uploadedDocs, setUploadedDocs] = useState<Record<string, UploadedDocFile>>(initial.docs);
  const [uploadingDocType, setUploadingDocType] = useState<string | null>(null);
  const [locatingGps, setLocatingGps] = useState(false);
  const [isSubmitting, startSubmitTransition] = useTransition();
  const [receipt, setReceipt] = useState<SubmittedRegistrationReceipt | null>(null);

  const methods = useForm<PublicSpmbWizardFormValues>({
    resolver: zodResolver(publicSpmbWizardFormSchema),
    defaultValues: initial.values,
  });

  const watchedValues = useWatch({ control: methods.control });

  useEffect(() => {
    if (receipt) return;
    if (methods.formState.isDirty || Object.keys(uploadedDocs).length > 0) {
      saveDraft("spmbDrafts", draftKey, { values: watchedValues, uploadedDocs }, step);
    }
  }, [watchedValues, uploadedDocs, step, methods.formState.isDirty, receipt, saveDraft, draftKey]);

  function handleSetCoordinates(lat: number, lng: number, addressSuggestion?: string): void {
    methods.setValue("latitude", lat.toFixed(6), { shouldDirty: true });
    methods.setValue("longitude", lng.toFixed(6), { shouldDirty: true });
    const currentAddress = methods.getValues("address").trim();
    if (!currentAddress && addressSuggestion) {
      methods.setValue("address", addressSuggestion, { shouldDirty: true });
    }
  }

  function handleClearCoordinates(): void {
    methods.setValue("latitude", "", { shouldDirty: true });
    methods.setValue("longitude", "", { shouldDirty: true });
  }

  async function handleUploadFile(docType: string, file: File): Promise<void> {
    setUploadingDocType(docType);
    try {
      const uploaded = await uploadSpmbFileToApi(args.period.id, docType, file);
      if (uploaded) {
        setUploadedDocs((prev) => ({ ...prev, [docType]: uploaded }));
        toast.success("Berkas berhasil diunggah.");
      }
    } catch {
      toast.error("Gagal mengunggah berkas ke server.");
    } finally {
      setUploadingDocType(null);
    }
  }

  function handleDetectLocation(): void {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      toast.error("Browser Anda tidak mendukung deteksi lokasi GPS.");
      return;
    }
    setLocatingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        handleSetCoordinates(pos.coords.latitude, pos.coords.longitude);
        setLocatingGps(false);
        toast.success("Titik lokasi rumah berhasil diambil dari GPS.");
      },
      () => {
        setLocatingGps(false);
        toast.error("Izin lokasi ditolak atau tidak tersedia.");
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  }

  async function handleNextStep(): Promise<void> {
    if (step === 1) {
      if (await methods.trigger(["trackId", "fullName", "nik", "gender", "birthPlace", "birthDate"])) setStep(2);
      return;
    }
    if (step === 2) {
      if (await methods.trigger(["address", "guardianName", "guardianRelation", "guardianPhone", "guardianEmail"])) setStep(3);
      return;
    }
    const missing = args.period.requiredDocuments.filter((r) => r.required && !(r.type in uploadedDocs));
    if (missing.length > 0) {
      toast.error(`Mohon unggah dokumen wajib: ${missing.map((m) => m.label).join(", ")}`);
      return;
    }
    setStep(4);
  }

  function handleSubmitFinal(values: PublicSpmbWizardFormValues): void {
    const docsList = Object.values(uploadedDocs).map((d) => ({ type: d.type, fileId: d.fileId }));
    if (docsList.length === 0) {
      toast.error("Unggah minimal satu dokumen wajib terlebih dahulu.");
      return;
    }
    const payload = buildSubmitPayload(args.schoolSlug, args.period.id, values, docsList);
    startSubmitTransition(async () => {
      const res = await submitPublicApplicationAction(payload);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      clearDraft("spmbDrafts", draftKey);
      toast.success("Pendaftaran SPMB berhasil dikirim!");
      setReceipt({ registrationNumber: res.registrationNumber, fullName: res.fullName, trackName: res.trackName });
    });
  }

  return {
    methods, step, setStep, uploadedDocs, uploadingDocType, locatingGps, isSubmitting, receipt,
    handleUploadFile, handleDetectLocation, handleSetCoordinates, handleClearCoordinates, handleNextStep, handleSubmitFinal,
  };
}
