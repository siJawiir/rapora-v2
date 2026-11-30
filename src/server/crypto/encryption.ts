import crypto from "node:crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;

function getEncryptionKey(): Buffer {
  const hex = process.env.DATA_ENCRYPTION_KEY;
  if (hex && /^[0-9a-fA-F]{64}$/.test(hex)) {
    return Buffer.from(hex, "hex");
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "DATA_ENCRYPTION_KEY (64 hex chars / 32 bytes) wajib diatur di production."
    );
  }
  return crypto
    .createHash("sha256")
    .update("raport-v2-dev-encryption-key")
    .digest();
}

function getHashPepper(): string {
  const pepper = process.env.DATA_HASH_PEPPER;
  if (pepper && pepper.length >= 16) return pepper;
  if (process.env.NODE_ENV === "production") {
    throw new Error("DATA_HASH_PEPPER (>= 16 chars) wajib diatur di production.");
  }
  return "raport-v2-dev-pepper";
}

export function encryptSensitive(plaintext: string): string {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString("base64")}.${authTag.toString("base64")}.${encrypted.toString("base64")}`;
}

export function decryptSensitive(ciphertext: string): string {
  const parts = ciphertext.split(".");
  if (parts.length !== 3) {
    throw new Error("Format ciphertext tidak valid.");
  }
  const [ivB64, tagB64, dataB64] = parts;
  const key = getEncryptionKey();
  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    key,
    Buffer.from(ivB64, "base64")
  );
  decipher.setAuthTag(Buffer.from(tagB64, "base64"));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataB64, "base64")),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}

export function hashBlindIndex(value: string): string {
  const normalized = value.trim().toLowerCase();
  return crypto
    .createHmac("sha256", getHashPepper())
    .update(normalized)
    .digest("hex");
}

export function maskNik(nik: string | null | undefined): string {
  if (!nik) return "-";
  const cleaned = nik.replace(/\s+/g, "");
  if (cleaned.length <= 6) return "******";
  return `${cleaned.slice(0, 4)}${"*".repeat(cleaned.length - 8)}${cleaned.slice(-4)}`;
}
