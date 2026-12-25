export type PhotoType = { contentType: "image/jpeg" | "image/png" | "image/webp"; ext: "jpg" | "png" | "webp" };

/** Keep in step with the bucket limit in the products migration and `bodySizeLimit` in next.config.mjs. */
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

/** Identifies a photo from its first bytes, so a renamed file can't pass as an image. */
export function detectPhotoType(bytes: Uint8Array): PhotoType | null {
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.slice(from, to));
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { contentType: "image/jpeg", ext: "jpg" };
  if (bytes[0] === 0x89 && ascii(1, 8) === "PNG\r\n\x1a\n") return { contentType: "image/png", ext: "png" };
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return { contentType: "image/webp", ext: "webp" };
  return null;
}
