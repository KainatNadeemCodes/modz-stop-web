import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { del, put } from "@vercel/blob";

export interface StoredFileResult {
  url: string;
  key: string;
}

export interface MediaStorageAdapter {
  saveImage(file: File): Promise<StoredFileResult>;
  deleteImage(urlOrKey: string): Promise<void>;
}

export const ALLOWED_IMAGE_MIMES = new Map<string, string>([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
  ["image/avif", ".avif"],
]);

export const EXT_TO_MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
};

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export function getLocalUploadsDir(): string {
  if (process.env.VERCEL === "1") {
    return "/tmp/modz-uploads";
  }
  return path.join(process.cwd(), "data", "uploads");
}

function validateFile(file: File): string {
  const ext = ALLOWED_IMAGE_MIMES.get(file.type);
  if (!ext) {
    throw new Error(
      "Unsupported image format. Please upload JPG, PNG, WebP, or AVIF."
    );
  }
  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Image must be between 1 byte and 10 MB.");
  }
  return ext;
}

class VercelBlobStorage implements MediaStorageAdapter {
  async saveImage(file: File): Promise<StoredFileResult> {
    const ext = validateFile(file);
    const filename = `gallery/${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
    const blob = await put(filename, file, {
      access: "public",
      contentType: file.type,
    });
    return { url: blob.url, key: blob.pathname };
  }

  async deleteImage(urlOrKey: string): Promise<void> {
    if (!urlOrKey.startsWith("https://")) return;
    try {
      await del(urlOrKey);
    } catch {
      // Safe to ignore missing blob
    }
  }
}

class LocalMediaStorage implements MediaStorageAdapter {
  private readonly uploadsDir = getLocalUploadsDir();

  async saveImage(file: File): Promise<StoredFileResult> {
    const ext = validateFile(file);
    await mkdir(this.uploadsDir, { recursive: true });
    const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
    const fullPath = path.join(this.uploadsDir, filename);
    const bytes = Buffer.from(await file.arrayBuffer());
    await writeFile(fullPath, bytes);

    return {
      url: `/api/uploads/${filename}`,
      key: filename,
    };
  }

  async deleteImage(urlOrKey: string): Promise<void> {
    if (!urlOrKey.startsWith("/api/uploads/")) return;
    const filename = path.basename(urlOrKey);
    const fullPath = path.join(this.uploadsDir, filename);
    try {
      await unlink(fullPath);
    } catch {
      // Safe to ignore missing file
    }
  }
}

export async function readLocalUpload(
  filename: string
): Promise<{ bytes: Buffer; mime: string } | null> {
  const safeName = path.basename(filename);
  if (safeName !== filename || !/^[a-zA-Z0-9._-]+$/.test(safeName)) {
    return null;
  }
  const ext = path.extname(safeName).toLowerCase();
  const mime = EXT_TO_MIME[ext];
  if (!mime) return null;

  try {
    const bytes = await readFile(path.join(getLocalUploadsDir(), safeName));
    return { bytes, mime };
  } catch {
    return null;
  }
}

export function getMediaStorage(): MediaStorageAdapter {
  if (process.env.BLOB_READ_WRITE_TOKEN?.trim()) {
    return new VercelBlobStorage();
  }
  return new LocalMediaStorage();
}
