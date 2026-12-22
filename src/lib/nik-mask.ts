/** Produces a non-sensitive masked NIK preview (e.g. `3273********0001`). */
export function maskNikValue(rawNik: string | null | undefined): string | null {
  const digits = rawNik?.replace(/\D/g, "") ?? "";
  if (digits.length === 0) return null;
  if (digits.length <= 4) return "*".repeat(digits.length);
  if (digits.length <= 8) {
    return `${digits.slice(0, 2)}${"*".repeat(digits.length - 4)}${digits.slice(-2)}`;
  }
  return `${digits.slice(0, 4)}${"*".repeat(digits.length - 8)}${digits.slice(-4)}`;
}

/**
 * Returns the cached `nikMasked` preview when available to avoid synchronous AES
 * decryption across list views; falls back to decrypting only when missing.
 */
export function resolveNikPreview(
  nikMasked: string | null | undefined,
  nikEncrypted: string | null | undefined,
  decryptFn?: (cipherText: string) => string
): string | null {
  if (nikMasked && nikMasked.trim().length > 0) {
    return nikMasked;
  }
  if (!nikEncrypted || !decryptFn) {
    return null;
  }
  try {
    return maskNikValue(decryptFn(nikEncrypted));
  } catch {
    return null;
  }
}
