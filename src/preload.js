const { contextBridge, ipcRenderer } = require("electron");
const api = {};
["load", "save", "flushed", "backupNow", "listBackups", "restoreBackup", "chooseBackup2", "openFolder", "exportXlsx", "printHtml", "printExcel", "printers",
 "chooseLogo", "removeLogo", "anonsChoose", "anonsUrl", "setTitle", "openExternal", "appInfo", "checkUpdate",
 "sources", "currentSummary", "pickDataDir", "importData", "exportData", "savePdf", "updPick", "updOnline", "updApply", "updList", "updRollback",
 "logError", "errInfo", "errExport", "errClear", "archiveWrite", "archiveList", "archiveRead", "archiveDrop",
 "backupInfo", "inspectBackup", "verifyBackups", "exportCsv", "supportPack", "boardOpen", "boardUpdate", "boardClose", "boardIsOpen",
 "mediaChoose", "mediaRemove", "mediaInfo", "mediaOpen", "outDir", "outWrite", "revealFile", "signPdf", "signImage", "signDocx", "progExport", "progImport", "pkgExport", "pkgImport",
 "setZoom", "dataInventory", "safetyCopy", "pcBackupInfo", "pcBackupSet", "pcBackupOpen", "pcBackupRestore", "liveOpen", "liveUpdate", "liveClose", "liveIsOpen"].forEach(n => api[n] = (...a) => ipcRenderer.invoke(n, ...a));
// kapanmadan önce ana süreç "flush" gönderir; arayüz bekleyen kayıtları yazıp "flushed" ile yanıtlar
api.onFlush = cb => ipcRenderer.on("flush", () => cb());
contextBridge.exposeInMainWorld("db", api);
