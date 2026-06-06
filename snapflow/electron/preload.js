const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  selectFolder: () => ipcRenderer.invoke("select-folder"),

  startWatcher: (folder) =>
    ipcRenderer.invoke("start-watcher", folder),

  stopWatcher: () =>
    ipcRenderer.invoke("stop-watcher"),

  readFile: (filePath) =>
    ipcRenderer.invoke("read-file", filePath),

  notify: (title, body) =>
    ipcRenderer.invoke("notify", title, body),

  onPhotoDetected: (callback) =>
    ipcRenderer.on("photo-detected", (event, path) =>
      callback(path)
    ),
});