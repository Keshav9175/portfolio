// Firebase services used only by the admin panel. Kept apart from src/firebase.js
// so the public portfolio never downloads the auth or storage SDKs.
import { browserSessionPersistence, getAuth, setPersistence } from "firebase/auth";
import { deleteObject, getDownloadURL, getStorage, ref, uploadBytesResumable } from "firebase/storage";
import { app } from "../firebase";
import { stamp } from "./paths";

export const auth = getAuth(app);
export const storage = getStorage(app);

// Sign-in lasts only until the browser tab is closed.
export const ready = setPersistence(auth, browserSessionPersistence);

// Size limits match storage.rules.
const MAX_IMAGE = 25 * 1024 * 1024;
const MAX_PDF = 10 * 1024 * 1024;
const megabytes = (bytes) => (bytes / 1048576).toFixed(1);

/** Returns what is wrong with an image, or nothing when it can be uploaded. */
export function checkImage(file) {
  if (!file.type.startsWith("image/")) return `“${file.name}” isn't an image. Use PNG, JPG, WEBP, GIF or SVG.`;
  if (file.size >= MAX_IMAGE) return `“${file.name}” is ${megabytes(file.size)} MB. Images must be under 25 MB.`;
  return "";
}

/** Returns what is wrong with a PDF, or nothing when it can be uploaded. */
export function checkPdf(file) {
  if (file.type !== "application/pdf") return `“${file.name}” isn't a PDF. Export your resume as a PDF and try again.`;
  if (file.size >= MAX_PDF) return `“${file.name}” is ${megabytes(file.size)} MB. The resume must be under 10 MB.`;
  return "";
}

/**
 * Scales a photo down so its longest side is at most `maxSide` pixels and saves
 * it as WEBP. Phone photos are often 6000 px or more: the site would decode
 * each into hundreds of megabytes of memory, which makes scrolling stutter.
 * SVGs, GIFs and photos already small enough are returned unchanged.
 */
export async function shrinkImage(file, maxSide = 2000) {
  if (!/^image\/(jpeg|png|webp|avif|heic|heif)$/.test(file.type)) return file;
  const bitmap = await createImageBitmap(file);
  const scale = maxSide / Math.max(bitmap.width, bitmap.height);
  if (scale >= 1) {
    bitmap.close();
    return file;
  }
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.82));
  if (!blob) return file;
  return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", { type: "image/webp" });
}

/**
 * With a base name ("cover") the file is saved as cover-20261128-104512.png;
 * without one it keeps its own name after a timestamp. The time in the name
 * gives every upload its own link, so a replaced image is never served stale.
 */
async function upload(file, folder, onProgress, metadata = {}, baseName = "") {
  const clean = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
  const ext = clean.includes(".") ? `.${clean.split(".").pop()}` : "";
  const name = baseName ? `${baseName}-${stamp()}${ext}` : `${Date.now()}-${clean}`;
  const fileRef = ref(storage, `admin-uploads/${folder}/${name}`);
  const task = uploadBytesResumable(fileRef, file, { contentType: file.type, ...metadata });
  await new Promise((resolve, reject) => {
    task.on("state_changed", (s) => onProgress?.(s.bytesTransferred / s.totalBytes), reject, resolve);
  });
  return getDownloadURL(fileRef);
}

/** Uploads one image and returns its public link. baseName names the file, e.g. "cover". */
export async function uploadImage(file, folder, onProgress, baseName = "") {
  const problem = checkImage(file);
  if (problem) throw new Error(problem);
  return upload(file, folder, onProgress, { cacheControl: "public, max-age=31536000" }, baseName);
}

/** Uploads the resume PDF and returns its public link. It opens in the browser rather than downloading. */
export async function uploadResume(file, onProgress) {
  const problem = checkPdf(file);
  if (problem) throw new Error(problem);
  return upload(file, "resume", onProgress, {
    // A short cache, so a replaced resume shows up quickly.
    cacheControl: "public, max-age=300",
    contentDisposition: `inline; filename="${file.name.replace(/["\\]/g, "")}"`,
  });
}

/** Uploads a file to an exact path under admin-uploads (used when tidying older files into it). */
export async function uploadToPath(path, blob, contentType) {
  if (!path.startsWith("admin-uploads/")) throw new Error("Only admin-uploads can be written to.");
  const fileRef = ref(storage, path);
  const task = uploadBytesResumable(fileRef, blob, { contentType, cacheControl: "public, max-age=31536000" });
  await new Promise((resolve, reject) => task.on("state_changed", null, reject, resolve));
  return getDownloadURL(fileRef);
}

/** Removes a file the admin panel uploaded. Older, hand-uploaded files are left alone. */
export async function deleteUploadedFile(url) {
  if (typeof url !== "string" || !url.includes("admin-uploads")) return;
  try {
    await deleteObject(ref(storage, url));
  } catch (error) {
    console.warn("Could not delete old file:", error);
  }
}
