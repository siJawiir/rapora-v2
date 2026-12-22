export interface PseudonymMap {
  tokenToReal: Map<string, string>;
  realToToken: Map<string, string>;
}

/**
 * Mengganti nama asli siswa/guru/wali menjadi token netral (mis. [SISWA_1])
 * sebelum dikirim ke penyedia AI eksternal untuk meminimalkan PII.
 */
export function pseudonymizeNames(
  text: string,
  entities: { role: "SISWA" | "GURU" | "WALI"; name: string }[]
): { sanitized: string; map: PseudonymMap } {
  const tokenToReal = new Map<string, string>();
  const realToToken = new Map<string, string>();
  const counters: Record<string, number> = {};

  let sanitized = text;
  const sorted = [...entities]
    .filter((e) => e.name.trim().length > 0)
    .sort((a, b) => b.name.length - a.name.length);

  for (const entity of sorted) {
    const normalized = entity.name.trim();
    let token = realToToken.get(normalized);
    if (!token) {
      counters[entity.role] = (counters[entity.role] ?? 0) + 1;
      token = `[${entity.role}_${counters[entity.role]}]`;
      realToToken.set(normalized, token);
      tokenToReal.set(token, normalized);
    }
    const escaped = normalized.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    sanitized = sanitized.replace(new RegExp(escaped, "gi"), token);
  }

  return { sanitized, map: { tokenToReal, realToToken } };
}

export function depseudonymizeText(text: string, map: PseudonymMap): string {
  let restored = text;
  for (const [token, realName] of map.tokenToReal.entries()) {
    const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    restored = restored.replace(new RegExp(escaped, "g"), () => realName);
  }
  return restored;
}

/**
 * Recursively restores pseudonymized tokens inside structured object string leaves
 * without serializing/parsing JSON strings (prevents quote/backslash corruption).
 */
export function depseudonymizeValue<T>(value: T, map: PseudonymMap): T {
  if (map.tokenToReal.size === 0) return value;
  if (typeof value === "string") {
    return depseudonymizeText(value, map) as T;
  }
  if (Array.isArray(value)) {
    return value.map((item: unknown) => depseudonymizeValue(item, map)) as T;
  }
  if (value !== null && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value)) {
      out[key] = depseudonymizeValue(entry, map);
    }
    return out as T;
  }
  return value;
}
