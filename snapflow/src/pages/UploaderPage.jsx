import { useEffect, useState } from "react";

import uploadQueue from "../services/uploadQueue";
import { isImageFile } from "../services/uploadManager";

function UploaderPage() {
  const [folder, setFolder] = useState("");
  const [watching, setWatching] = useState(false);

  const [photos, setPhotos] = useState([]);
  const [failedPhotos, setFailedPhotos] = useState([]);

  const [uploadedCount, setUploadedCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);

  const selectedEvent = JSON.parse(
    localStorage.getItem("snapflow_selected_event")
  );

  useEffect(() => {
    const saved = localStorage.getItem("snapflow_folder");

    if (saved) {
      setFolder(saved);
    }
    if (saved && selectedEvent?.id) {
  window.electronAPI
    .startWatcher(saved)
    .then(() => {
      setWatching(true);

      window.electronAPI.notify(
        "SnapFlow Uploader",
        "Folder watcher resumed automatically"
      );
    })
    .catch((error) => {
      console.error(error);
    });
}

    window.electronAPI.onPhotoDetected((photoPath) => {
      if (!isImageFile(photoPath)) {
        return;
      }

      if (!selectedEvent?.id) {
        setFailedPhotos((prev) => [
          {
            path: photoPath,
            reason: "No event selected",
          },
          ...prev,
        ]);
        return;
      }

      uploadQueue.add(photoPath, selectedEvent.id, {
        onQueued: (path) => {
          setPendingCount((prev) => prev + 1);

          setPhotos((prev) => [
            {
              path,
              status: "QUEUED",
            },
            ...prev,
          ]);
        },

        onStart: (path) => {
          setPhotos((prev) =>
            prev.map((item) =>
              item.path === path
                ? {
                    ...item,
                    status: "UPLOADING",
                  }
                : item
            )
          );
        },

        onSuccess: (path) => {
          setUploadedCount((prev) => prev + 1);
          setPendingCount((prev) => Math.max(prev - 1, 0));

          setPhotos((prev) =>
            prev.map((item) =>
              item.path === path
                ? {
                    ...item,
                    status: "UPLOADED",
                  }
                : item
            )
          );
        },

        onFailed: (path, reason) => {
          setPendingCount((prev) => Math.max(prev - 1, 0));

          setFailedPhotos((prev) => [
            {
              path,
              reason,
            },
            ...prev,
          ]);

          setPhotos((prev) =>
            prev.map((item) =>
              item.path === path
                ? {
                    ...item,
                    status: "FAILED",
                  }
                : item
            )
          );
          window.electronAPI.notify(
  "Upload failed",
  path.split("\\").pop()
);
        },
      });
    });
  }, [selectedEvent?.id]);

  const chooseFolder = async () => {
    const selected = await window.electronAPI.selectFolder();

    if (!selected) {
      return;
    }

    setFolder(selected);

    localStorage.setItem(
      "snapflow_folder",
      selected
    );
  };

  const startWatcher = async () => {
    if (!selectedEvent) {
      alert("Select Event First");
      return;
    }

    if (!folder) {
      alert("Select Folder First");
      return;
    }

    await window.electronAPI.startWatcher(folder);

    setWatching(true);
  };

  const stopWatcher = async () => {
    await window.electronAPI.stopWatcher();

    setWatching(false);
  };

  return (
    <div>
      <h1 className="page-title">Uploader</h1>

      <p className="page-subtitle">
        Live desktop upload engine with parallel queue and retry support
      </p>

      <div className="stat-grid">
        <div className="glass-card stat-card">
          <p className="stat-label">Event</p>

          <h2 className="stat-value">
            {selectedEvent ? selectedEvent.name : "None"}
          </h2>
        </div>

        <div className="glass-card stat-card">
          <p className="stat-label">Uploaded</p>

          <h2 className="stat-value">
            {uploadedCount}
          </h2>
        </div>

        <div className="glass-card stat-card">
          <p className="stat-label">Queue</p>

          <h2 className="stat-value">
            {pendingCount}
          </h2>
        </div>
      </div>

      <div className="glass-card stat-card" style={{ marginTop: 25 }}>
        <p className="stat-label">Selected Folder</p>

        <h3 style={{ wordBreak: "break-all" }}>
          {folder || "Not Selected"}
        </h3>

        <div style={{ display: "flex", gap: 15, marginTop: 20 }}>
          <button className="secondary-btn" onClick={chooseFolder}>
            Browse
          </button>

          {!watching ? (
            <button className="primary-btn" onClick={startWatcher}>
              Start Uploading
            </button>
          ) : (
            <button className="primary-btn" onClick={stopWatcher}>
              Stop
            </button>
          )}
        </div>
      </div>

      <div className="glass-card stat-card" style={{ marginTop: 25 }}>
        <p className="stat-label">Recent Upload Activity</p>

        <div
          style={{
            marginTop: 20,
            maxHeight: 260,
            overflowY: "auto",
          }}
        >
          {photos.slice(0, 20).map((photo) => (
            <div
              key={photo.path}
              style={{
                padding: 12,
                borderBottom: "1px solid rgba(255,255,255,0.08)",
                display: "flex",
                justifyContent: "space-between",
                gap: 20,
              }}
            >
              <span style={{ wordBreak: "break-all" }}>
                {photo.path}
              </span>

              <strong
                style={{
                  color:
                    photo.status === "UPLOADED"
                      ? "#22c55e"
                      : photo.status === "FAILED"
                      ? "#ef4444"
                      : photo.status === "UPLOADING"
                      ? "#38bdf8"
                      : "#facc15",
                }}
              >
                {photo.status}
              </strong>
            </div>
          ))}

          {photos.length === 0 && (
            <p style={{ color: "#94a3b8" }}>
              No photos detected yet.
            </p>
          )}
        </div>
      </div>

      {failedPhotos.length > 0 && (
        <div className="glass-card stat-card" style={{ marginTop: 25 }}>
          <p className="stat-label">Failed Uploads</p>

          <div style={{ marginTop: 20 }}>
            {failedPhotos.slice(0, 10).map((photo) => (
              <div
                key={photo.path}
                style={{
                  padding: 12,
                  borderBottom: "1px solid rgba(255,255,255,0.08)",
                }}
              >
                <p style={{ color: "#ef4444", fontWeight: 700 }}>
                  Failed
                </p>

                <p style={{ wordBreak: "break-all", color: "#cbd5e1" }}>
                  {photo.path}
                </p>

                <p style={{ color: "#94a3b8", fontSize: 13 }}>
                  {photo.reason}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default UploaderPage;