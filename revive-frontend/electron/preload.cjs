const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('reviveDesktop', {
  platform: process.platform,
  version: '1.0.0',
  isDesktopShell: true
});
