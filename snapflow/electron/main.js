import {
  app,
  BrowserWindow,
  ipcMain,
  dialog,
  Tray,
  Menu,
  Notification
} from "electron";

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import chokidar from "chokidar";

let watcher = null;
let mainWindow = null;
let tray = null;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isDev = !app.isPackaged;

function getIconPath() {
  const possiblePaths = [
    path.join(__dirname, "../public/icon.png"),
    path.join(app.getAppPath(), "public/icon.png"),
    path.join(app.getAppPath(), "dist/icon.png"),
    path.join(app.getAppPath(), "icon.png")
  ];

  for (const iconPath of possiblePaths) {
    if (fs.existsSync(iconPath)) {
      return iconPath;
    }
  }

  return null;
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1100,
    minHeight: 700,
    show: false,
    title: "SnapFlow Uploader",
    icon: getIconPath(),
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  if (isDev) {
    mainWindow.loadURL("http://localhost:5173");
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  }

  mainWindow.once("ready-to-show", () => {
    mainWindow.show();
    mainWindow.focus();
  });

  mainWindow.webContents.on("did-fail-load", (event, errorCode, errorDescription) => {
    console.error("Page failed to load:", errorCode, errorDescription);

    if (mainWindow) {
      mainWindow.show();
    }
  });

  mainWindow.webContents.on("render-process-gone", (event, details) => {
    console.error("Renderer process gone:", details);
  });

  mainWindow.on("minimize", (event) => {
    event.preventDefault();
    mainWindow.hide();

    if (Notification.isSupported()) {
      new Notification({
        title: "SnapFlow Uploader",
        body: "App is still running in the background."
      }).show();
    }
  });

  mainWindow.on("close", (event) => {
    if (!app.isQuiting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });
}

function createTray() {
  const iconPath = getIconPath();

  if (!iconPath) {
    console.warn("Tray icon not found. Tray will not be created.");
    return;
  }

  tray = new Tray(iconPath);

  const contextMenu = Menu.buildFromTemplate([
    {
      label: "Open SnapFlow",
      click: () => {
        showMainWindow();
      }
    },
    {
      label: "Quit",
      click: () => {
        app.isQuiting = true;

        if (watcher) {
          watcher.close();
          watcher = null;
        }

        app.quit();
      }
    }
  ]);

  tray.setToolTip("SnapFlow Uploader is running");
  tray.setContextMenu(contextMenu);

  tray.on("double-click", () => {
    showMainWindow();
  });
}

function showMainWindow() {
  if (!mainWindow) {
    createWindow();
    return;
  }

  if (mainWindow.isMinimized()) {
    mainWindow.restore();
  }

  mainWindow.show();
  mainWindow.focus();
}

function isImageFile(filePath) {
  const allowedExtensions = [".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif"];
  const ext = path.extname(filePath).toLowerCase();

  return allowedExtensions.includes(ext);
}

function registerIpcHandlers() {
  ipcMain.handle("select-folder", async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ["openDirectory"]
    });

    if (result.canceled || result.filePaths.length === 0) {
      return null;
    }

    return result.filePaths[0];
  });

  ipcMain.handle("start-watcher", async (event, folder) => {
    if (!folder || !fs.existsSync(folder)) {
      throw new Error("Selected folder does not exist.");
    }

    if (watcher) {
      await watcher.close();
      watcher = null;
    }

    watcher = chokidar.watch(folder, {
      ignored: /(^|[\/\\])\../,
      persistent: true,
      ignoreInitial: false,
      awaitWriteFinish: {
        stabilityThreshold: 2000,
        pollInterval: 100
      }
    });

    watcher.on("add", (filePath) => {
      if (!isImageFile(filePath)) {
        return;
      }

      console.log("PHOTO DETECTED:", filePath);

      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send("photo-detected", filePath);
      }
    });

    watcher.on("error", (error) => {
      console.error("Watcher error:", error);

      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send("watcher-error", error.message);
      }
    });

    return true;
  });

  ipcMain.handle("stop-watcher", async () => {
    if (watcher) {
      await watcher.close();
      watcher = null;
    }

    return true;
  });

  ipcMain.handle("read-file", async (event, filePath) => {
    if (!filePath || !fs.existsSync(filePath)) {
      throw new Error("File does not exist.");
    }

    const buffer = fs.readFileSync(filePath);

    return {
      buffer,
      fileName: path.basename(filePath),
      mimeType: getMimeType(filePath)
    };
  });

  ipcMain.handle("notify", async (event, title, body) => {
    if (Notification.isSupported()) {
      new Notification({
        title,
        body
      }).show();
    }

    return true;
  });
}

function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();

  switch (ext) {
    case ".jpg":
    case ".jpeg":
      return "image/jpeg";
    case ".png":
      return "image/png";
    case ".webp":
      return "image/webp";
    case ".heic":
      return "image/heic";
    case ".heif":
      return "image/heif";
    default:
      return "application/octet-stream";
  }
}

app.whenReady().then(() => {
  app.setAppUserModelId("com.snapflow.uploader");

  createWindow();
  createTray();
  registerIpcHandlers();
});

app.on("activate", () => {
  showMainWindow();
});

app.on("window-all-closed", (event) => {
  event.preventDefault();
});

app.on("before-quit", async () => {
  app.isQuiting = true;

  if (watcher) {
    await watcher.close();
    watcher = null;
  }
});