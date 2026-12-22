import "server-only";
import sharp from "sharp";

export interface ProcessedImageResult {
  buffer: Buffer;
  contentType: string;
  extension: string;
  width: number | undefined;
  height: number | undefined;
}

/**
 * Validates actual image magic bytes via `sharp`, auto-rotates EXIF orientation,
 * resizes oversized photos, and converts to compact WebP to save R2 storage & RAM.
 */
export async function processUploadedImage(
  input: Buffer,
  options?: { maxDimension?: number; quality?: number }
): Promise<ProcessedImageResult> {
  const maxDimension = options?.maxDimension ?? 1600;
  const quality = options?.quality ?? 82;

  const pipeline = sharp(input, { failOn: "error" });
  const metadata = await pipeline.metadata();

  if (!metadata.width || !metadata.height) {
    throw new Error("File bukan gambar yang valid.");
  }

  const transformed = await sharp(input)
    .rotate()
    .resize({
      width: maxDimension,
      height: maxDimension,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality })
    .toBuffer({ resolveWithObject: true });

  return {
    buffer: transformed.data,
    contentType: "image/webp",
    extension: "webp",
    width: transformed.info.width,
    height: transformed.info.height,
  };
}
