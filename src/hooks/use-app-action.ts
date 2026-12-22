"use client";

import {
  useMutation,
  useQueryClient,
  type UseMutationResult,
} from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

/** Standard response shape returned by `next-safe-action` server actions. */
export interface SafeActionResponse<TData = unknown> {
  data?: TData;
  serverError?: string;
  validationErrors?: unknown;
}

export interface UseAppActionOptions<TInput, TData> {
  action: (input: TInput) => Promise<SafeActionResponse<TData>>;
  invalidateKeys?: readonly (readonly unknown[])[];
  refreshRouter?: boolean;
  successMessage?: string | ((data: TData | undefined, input: TInput) => string);
  errorFallback?: string;
  onSuccess?: (data: TData | undefined, input: TInput) => void;
  onError?: (message: string, input: TInput) => void;
}

/**
 * Unified mutation hook for `next-safe-action` server actions backed by TanStack Query.
 * Replaces duplicated `useTransition` + `toast` + `router.refresh()` wrappers across features.
 */
export function useAppAction<TInput, TData = unknown>({
  action,
  invalidateKeys,
  refreshRouter = false,
  successMessage,
  errorFallback = "Terjadi kendala saat memproses permintaan.",
  onSuccess,
  onError,
}: UseAppActionOptions<TInput, TData>): UseMutationResult<
  TData | undefined,
  Error,
  TInput
> {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation<TData | undefined, Error, TInput>({
    mutationFn: async (input: TInput): Promise<TData | undefined> => {
      const result = await action(input);
      if (result.serverError) {
        throw new Error(result.serverError);
      }
      if (result.validationErrors) {
        throw new Error("Data yang dikirim belum valid. Periksa kembali isian Anda.");
      }
      return result.data;
    },
    onSuccess: (data, input) => {
      if (successMessage) {
        const msg =
          typeof successMessage === "function"
            ? successMessage(data, input)
            : successMessage;
        toast.success(msg);
      }
      if (invalidateKeys) {
        for (const key of invalidateKeys) {
          void queryClient.invalidateQueries({ queryKey: key });
        }
      }
      if (refreshRouter) {
        router.refresh();
      }
      onSuccess?.(data, input);
    },
    onError: (error, input) => {
      const message = error.message || errorFallback;
      toast.error(message);
      onError?.(message, input);
    },
  });
}
