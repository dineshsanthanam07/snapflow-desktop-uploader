import {
  uploadWithRetry,
  isImageFile,
} from "./uploadManager";

class UploadQueue {
  constructor() {
    this.queue = [];
    this.processing = false;
    this.concurrency = 3;
    this.activeUploads = 0;
    this.uploadedPaths = new Set();
  }

  add(filePath, eventId, callbacks) {
    if (!isImageFile(filePath)) {
      return;
    }

    if (this.uploadedPaths.has(filePath)) {
      return;
    }

    this.uploadedPaths.add(filePath);

    this.queue.push({
      filePath,
      eventId,
      callbacks,
    });

    callbacks?.onQueued?.(filePath);

    this.process();
  }

  async process() {
    if (this.processing) {
      return;
    }

    this.processing = true;

    while (this.queue.length > 0) {
      while (
        this.activeUploads < this.concurrency &&
        this.queue.length > 0
      ) {
        const item = this.queue.shift();
        this.upload(item);
      }

      await this.sleep(300);
    }

    this.processing = false;
  }

  async upload(item) {
    this.activeUploads++;

    item.callbacks?.onStart?.(item.filePath);

    const result = await uploadWithRetry(
      item.filePath,
      item.eventId,
      3
    );

    if (result.success) {
      item.callbacks?.onSuccess?.(item.filePath);
    } else {
      item.callbacks?.onFailed?.(
        item.filePath,
        "Upload failed after retries"
      );
    }

    this.activeUploads--;
  }

  sleep(ms) {
    return new Promise((resolve) =>
      setTimeout(resolve, ms)
    );
  }
}

const uploadQueue = new UploadQueue();

export default uploadQueue;