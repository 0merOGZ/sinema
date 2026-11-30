const { contextBridge, ipcRenderer } = require("electron");
const api = {};
["load", "save", "flushed", "backupNow", "listBackups", "restoreBackup", "chooseBackup2", "openFolder", "exportXlsx", "printHtml", "printExcel", "printers",
 "chooseLogo", "removeLogo", "anonsChoose", "anonsUrl", "setTitle", "openExternal", "appInfo", "checkUpdate",
 "sources", "currentSummary", "pickDataDir", "importData", "exportData", "savePdf", "updPick", "updOnline", "updApply", "updList", "updRollback",
 "logError", "errInfo", "errExport", "errClear", "archiveWrite", "archiveList", "archiveRead"].forEach(n => api[n] = (...a) => ipcRenderer.invoke(n, ...a));
// kapanmadan önce ana süreç "flush" gönderir; arayüz bekleyen kayıtları yazıp "flushed" ile yanıtlar
api.onFlush = cb => ipcRenderer.on("flush", () => cb());
contextBridge.exposeInMainWorld("db", api);
