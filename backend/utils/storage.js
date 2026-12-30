import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import cloudinary, { isCloudinaryConfigured } from "../config/cloudinary.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOADS_DIR = path.join(__dirname, "..", "uploads");

// The extension comes from the validated mime type, never from the user's filename.
const EXTENSIONS = {
  "application/pdf": ".pdf",
  "application/msword": ".doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/gif": ".gif",
  "image/webp": ".webp",
};

const publicBaseUrl = () =>
  process.env.PUBLIC_URL || `http://localhost:${process.env.PORT || 8000}`;

/**
 * Store an uploaded file and return its URL.
 * Uses Cloudinary when it is configured, otherwise the local uploads folder.
 */
export const storeFile = async (file, { folder, resourceType = "image" }) => {
  if (isCloudinaryConfigured()) {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder, resource_type: resourceType },
        (error, uploaded) =>
          error
            ? reject(new Error(`Cloudinary upload failed: ${error.message}`))
            : resolve(uploaded)
      );
      stream.end(file.buffer);
    });
    return result.secure_url;
  }

  const extension = EXTENSIONS[file.mimetype];
  if (!extension) {
    const error = new Error("Unsupported file type");
    error.statusCode = 400;
    throw error;
  }
  const name = `${crypto.randomUUID()}${extension}`;
  await fs.mkdir(path.join(UPLOADS_DIR, folder), { recursive: true });
  await fs.writeFile(path.join(UPLOADS_DIR, folder, name), file.buffer);
  return `${publicBaseUrl()}/uploads/${folder}/${name}`;
};

/** Remove a locally stored file. Remote (Cloudinary) URLs are left alone. */
export const removeLocalFile = async (url) => {
  const marker = "/uploads/";
  const isLocal = url?.startsWith(marker) || url?.startsWith(publicBaseUrl() + marker);
  if (!isLocal) return;
  const target = path.resolve(UPLOADS_DIR, url.slice(url.indexOf(marker) + marker.length));
  if (!target.startsWith(UPLOADS_DIR + path.sep)) return;
  await fs.unlink(target).catch(() => {});
};
