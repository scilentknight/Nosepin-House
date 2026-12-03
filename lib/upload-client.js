/**
 * Client-side upload helpers shared by the "new" and "edit" category pages.
 */

export async function uploadFile(file, folder) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", folder);

  const res = await fetch("/api/admin/upload", {
    method: "POST",
    body: formData, // don't set Content-Type; the browser adds the boundary
  });
  const json = await res.json();

  if (!res.ok) {
    throw new Error(
      typeof json.message === "string" ? json.message : "Upload failed",
    );
  }

  // Works whether ok() returns { data: { url } } or { url }
  const url = json.data?.url ?? json.url;
  if (typeof url !== "string") {
    throw new Error("Upload succeeded but no URL was returned");
  }
  return url;
}

/**
 * - New File       -> upload it, return the URL string
 * - Existing URL   -> return it unchanged
 * - null / empty   -> return null
 */
export async function resolveImage(value, folder) {
  if (value instanceof File) return uploadFile(value, folder);
  return value || null;
}

/**
 * Pulls a readable message out of an API error response.
 */
export function getErrorMessage(json, fallback) {
  if (typeof json?.message === "string") return json.message;
  if (typeof json?.error === "string") return json.error;
  return fallback;
}
