export function formatBytes(bytes: number, decimals: number = 2): string {
  if (bytes === 0 || isNaN(bytes)) return "0 B";

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["B", "KB", "MB", "GB", "TB", "PB"];

  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const validIndex = Math.min(i, sizes.length - 1);

  return `${parseFloat((bytes / Math.pow(k, validIndex)).toFixed(dm))} ${sizes[validIndex]}`;
}

export function formatDate(dateString: string): string {
  if (!dateString) return "-";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "-";

    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  } catch {
    return "-";
  }
}

export type FileCategory =
  | "image"
  | "pdf"
  | "document"
  | "code"
  | "archive"
  | "audio"
  | "video"
  | "generic";

export function getFileCategory(filename: string): FileCategory {
  const ext = filename.split(".").pop()?.toLowerCase() || "";

  if (["jpg", "jpeg", "png", "gif", "webp", "svg", "avif", "ico", "bmp", "tiff"].includes(ext)) {
    return "image";
  }
  if (ext === "pdf") {
    return "pdf";
  }
  if (["doc", "docx", "txt", "rtf", "odt", "md", "csv", "xls", "xlsx", "ppt", "pptx"].includes(ext)) {
    return "document";
  }
  if (["js", "ts", "jsx", "tsx", "html", "css", "json", "yml", "yaml", "py", "go", "rs", "c", "cpp", "php", "sql", "sh"].includes(ext)) {
    return "code";
  }
  if (["zip", "rar", "7z", "tar", "gz", "bz2", "xz"].includes(ext)) {
    return "archive";
  }
  if (["mp3", "wav", "ogg", "flac", "aac", "m4a"].includes(ext)) {
    return "audio";
  }
  if (["mp4", "mkv", "mov", "avi", "webm", "flv"].includes(ext)) {
    return "video";
  }

  return "generic";
}
