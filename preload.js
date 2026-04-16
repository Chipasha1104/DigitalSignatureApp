const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  sendToApi: (data) => ipcRenderer.invoke('send-to-api', data)
});

