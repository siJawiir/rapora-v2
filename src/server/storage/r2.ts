import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

let cachedClient: S3Client | null = null;
const LOCAL_UPLOAD_ROOT = path.resolve(process.cwd(), ".uploads");

export function isR2Configured(): boolean {
  return Boolean(
    process.env.R2_ACCOUNT_ID &&
      process.env.R2_BUCKET_NAME &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY
  );
}

function resolveLocalUploadPath(key: string): string {
  const normalized = key.replace(/\\/g, "/").replace(/^\/+/, "");
  const target = path.resolve(LOCAL_UPLOAD_ROOT, normalized);
  if (
    target !== LOCAL_UPLOAD_ROOT &&
    !target.startsWith(`${LOCAL_UPLOAD_ROOT}${path.sep}`)
  ) {
    throw new Error("Kunci berkas tidak valid.");
  }
  return target;
}

export function getR2Client(): S3Client {
  if (cachedClient) return cachedClient;
  const accountId = process.env.R2_ACCOUNT_ID;
  if (!accountId) {
    throw new Error("R2_ACCOUNT_ID belum dikonfigurasi.");
  }
  cachedClient = new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID ?? "",
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY ?? "",
    },
  });
  return cachedClient;
}

export async function createSignedReadUrl(
  key: string,
  expiresInSeconds = 300
): Promise<string> {
  const bucket = process.env.R2_BUCKET_NAME;
  if (!bucket) throw new Error("R2_BUCKET_NAME belum dikonfigurasi.");
  const command = new GetObjectCommand({ Bucket: bucket, Key: key });
  return getSignedUrl(getR2Client(), command, { expiresIn: expiresInSeconds });
}

export async function uploadToR2(args: {
  key: string;
  body: Buffer | Uint8Array;
  contentType: string;
}): Promise<{ bucket: string; key: string }> {
  const bucket = process.env.R2_BUCKET_NAME;
  if (!bucket) throw new Error("R2_BUCKET_NAME belum dikonfigurasi.");
  await getR2Client().send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: args.key,
      Body: args.body,
      ContentType: args.contentType,
    })
  );
  return { bucket, key: args.key };
}

export async function uploadPrivateFile(args: {
  key: string;
  body: Buffer | Uint8Array;
  contentType: string;
}): Promise<{ bucket: string; key: string }> {
  if (isR2Configured()) {
    return uploadToR2(args);
  }
  const target = resolveLocalUploadPath(args.key);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, args.body);
  return { bucket: "local", key: args.key };
}

export async function readPrivateFile(args: {
  bucket: string;
  key: string;
}): Promise<{ kind: "buffer"; buffer: Buffer } | { kind: "redirect"; url: string }> {
  if (args.bucket === "local") {
    const target = resolveLocalUploadPath(args.key);
    const buffer = await readFile(target);
    return { kind: "buffer", buffer };
  }
  const url = await createSignedReadUrl(args.key, 300);
  return { kind: "redirect", url };
}

export async function deletePrivateFile(args: {
  bucket: string;
  key: string;
}): Promise<void> {
  if (args.bucket === "local") {
    const target = resolveLocalUploadPath(args.key);
    try {
      await unlink(target);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
        throw error;
      }
    }
    return;
  }
  if (!isR2Configured()) return;
  await getR2Client().send(
    new DeleteObjectCommand({ Bucket: args.bucket, Key: args.key })
  );
}
