"use client";

import imageCompression from "browser-image-compression";
import { useCallback, useState } from "react";

export interface FileUploadResult<T = unknown> {
  success: boolean;
  status: number;
  message: string;
  data?: T;
}

const COMPRESS_THRESHOLD_BYTES = 1.2 * 1024 * 1024;

async function prepareFileForUpload(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.size <= COMPRESS_THRESHOLD_BYTES) {
    return file;
  }

  try {
    const compressed = await imageCompression(file, {
      maxSizeMB: 1.2,
      maxWidthOrHeight: 1600,
      useWebWorker: true,
    });
    return new File([compressed], file.name, {
      type: compressed.type || file.type,
      lastModified: Date.now(),
    });
  } catch {
    return file;
  }
}

function sendXhrFormData<T>(
  endpoint: string,
  formData: FormData,
  onProgress: (pct: number) => void
): Promise<FileUploadResult<T>> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", endpoint);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        const pct = Math.min(99, Math.round((event.loaded / event.total) * 100));
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      onProgress(100);
      let parsed: Record<string, unknown> = {};
      try {
        parsed = JSON.parse(xhr.responseText || "{}") as Record<string, unknown>;
      } catch {
        parsed = {};
      }

      const ok = xhr.status >= 200 && xhr.status < 300;
      let msg = `Upload gagal (status ${xhr.status}).`;
      if (typeof parsed.message === "string") {
        msg = parsed.message;
      } else if (typeof parsed.error === "string") {
        msg = parsed.error;
      } else if (ok) {
        msg = "Berhasil mengunggah file.";
      }

      resolve({
        success: ok,
        status: xhr.status,
        message: msg,
        data: (parsed.data ?? parsed) as T | undefined,
      });
    };

    xhr.onerror = () => {
      resolve({
        success: false,
        status: 0,
        message: "Koneksi gagal saat mengunggah file.",
      });
    };

    xhr.send(formData);
  });
}

export function useFileUpload<T = unknown>(): {
  isUploading: boolean;
  progress: number;
  upload: (
    endpoint: string,
    fields: Record<string, string | null | undefined>,
    file: File
  ) => Promise<FileUploadResult<T>>;
} {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const upload = useCallback(
    async (
      endpoint: string,
      fields: Record<string, string | null | undefined>,
      file: File
    ): Promise<FileUploadResult<T>> => {
      setIsUploading(true);
      setProgress(5);

      try {
        const preparedFile = await prepareFileForUpload(file);
        const formData = new FormData();
        for (const [key, val] of Object.entries(fields)) {
          if (val !== undefined && val !== null && val !== "") {
            formData.append(key, val);
          }
        }
        formData.append("file", preparedFile);

        return await sendXhrFormData<T>(endpoint, formData, setProgress);
      } finally {
        setIsUploading(false);
      }
    },
    []
  );

  return { isUploading, progress, upload };
}
