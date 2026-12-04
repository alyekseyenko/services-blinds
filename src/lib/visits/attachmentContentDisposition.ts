const INLINE_SAFE_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

export function attachmentContentDispositionHeader(
  contentType: string,
  filename: string
): string {
  const mime = contentType.split(";")[0]?.trim().toLowerCase() || "application/octet-stream";
  const disposition = INLINE_SAFE_MIME.has(mime) ? "inline" : "attachment";
  return `${disposition}; filename="${encodeURIComponent(filename)}"`;
}