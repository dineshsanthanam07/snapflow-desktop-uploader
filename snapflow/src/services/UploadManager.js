import api from "./api";

const IMAGE_EXTENSIONS = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".cr2",
  ".cr3",
  ".nef",
  ".arw",
];

export function isImageFile(filePath) {
  if (!filePath) return false;

  const lower = filePath.toLowerCase();

  return IMAGE_EXTENSIONS.some((ext) =>
    lower.endsWith(ext)
  );
}

function sleep(ms) {
  return new Promise((resolve) =>
    setTimeout(resolve, ms)
  );
}

export async function uploadPhoto(filePath, eventId) {
  if (!filePath) {
    throw new Error("File path is missing");
  }

  if (!eventId) {
    throw new Error("Event ID is missing");
  }

  const result =
    await window.electronAPI.readFile(filePath);

  const blob =
    new Blob([result.buffer], {
      type: "application/octet-stream",
    });

  const formData =
    new FormData();

  formData.append(
    "eventId",
    eventId
  );

  formData.append(
    "file",
    blob,
    result.fileName
  );

  return api.post(
    "/photos/upload",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );
}

export async function uploadWithRetry(
  filePath,
  eventId,
  retries = 3
) {
  let lastError = null;

  for (
    let attempt = 1;
    attempt <= retries;
    attempt++
  ) {
    try {
      await uploadPhoto(
        filePath,
        eventId
      );

      return {
        success: true,
        filePath,
        attempts: attempt,
        error: null,
      };

    } catch (error) {
      lastError = error;

      console.error(
        `Upload failed attempt ${attempt}:`,
        filePath,
        error
      );

      if (attempt < retries) {
        await sleep(attempt * 1500);
      }
    }
  }

  return {
    success: false,
    filePath,
    attempts: retries,
    error: lastError,
  };
}