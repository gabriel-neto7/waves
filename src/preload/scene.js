const { contextBridge, ipcRenderer } = require('electron');

const call = (name) => (value) => ipcRenderer.invoke(`waves:${name}`, value);

contextBridge.exposeInMainWorld('waves', {
  search: call('search'),
  play: call('play'),
  toggle: call('toggle'),
  next: call('next'),
  prev: call('prev'),
  setVolume: call('volume'),
  logout: call('logout'),
  onState: (fn) => ipcRenderer.on('waves:state', (_event, state) => fn(state)),
});
