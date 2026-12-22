"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

export interface SafeActionResult<TData> {
  data?: TData;
  serverError?: string;
  validationErrors?: unknown;
}

export interface RunAnalyticsActionOptions<TData> {
  successMessage?: string | ((data: TData) => string);
  errorFallback?: string;
  refreshAfter?: boolean;
  onSuccess?: (data: TData) => void;
}

export interface UseAnalyticsActionReturn {
  isPending: boolean;
  pendingKey: string | null;
  isKeyPending: (key: string) => boolean;
  run: <TData>(
    key: string,
    action: () => Promise<SafeActionResult<TData> | undefined>,
    options: RunAnalyticsActionOptions<TData>
  ) => void;
}

export function useAnalyticsAction(): UseAnalyticsActionReturn {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [pendingKey, setPendingKey] = useState<string | null>(null);

  function isKeyPending(key: string): boolean {
    return isPending && pendingKey === key;
  }

  function run<TData>(
    key: string,
    action: () => Promise<SafeActionResult<TData> | undefined>,
    options: RunAnalyticsActionOptions<TData>
  ): void {
    setPendingKey(key);
    startTransition(async () => {
      try {
        const res = await action();
        if (!res || res.serverError) {
          toast.error(
            res?.serverError ?? options.errorFallback ?? "Terjadi kesalahan saat memproses."
          );
          return;
        }
        if (res.validationErrors) {
          toast.error("Periksa kembali isian Anda.");
          return;
        }
        if (res.data !== undefined) {
          if (options.successMessage) {
            const message =
              typeof options.successMessage === "function"
                ? options.successMessage(res.data)
                : options.successMessage;
            toast.success(message);
          }
          options.onSuccess?.(res.data);
        }
        if (options.refreshAfter !== false) {
          router.refresh();
        }
      } catch {
        toast.error(options.errorFallback ?? "Gagal menghubungi server.");
      } finally {
        setPendingKey(null);
      }
    });
  }

  return {
    isPending,
    pendingKey,
    isKeyPending,
    run,
  };
}
