const { contextBridge, ipcRenderer } = require('electron');
const IN = ['cursor', 'sense', 'cmd', 'opt', 'bag', 'status'], OUT = ['over', 'set', 'cmd', 'copy', 'status', 'dug'];
contextBridge.exposeInMainWorld('desk', { hello: () => ipcRenderer.invoke('hello'), send: (ch, v) => { if (OUT.includes(ch)) ipcRenderer.send(ch, v); }, on: (ch, f) => { if (IN.includes(ch)) ipcRenderer.on(ch, (_, v) => f(v)); } });
