const Store = require('electron-store')

const defaultSettings = {
  opacity: 0.9,
  size: 1,
  quietMode: false,
  soundEnabled: false,
  position: { x: 0, y: 0 }
}

const settingsStore = new Store({
  defaults: defaultSettings
})

function getSettings() {
  return settingsStore.store
}

function setSetting(key, value) {
  settingsStore.set(key, value)
}

function getSetting(key) {
  return settingsStore.get(key)
}

module.exports = { getSettings, setSetting, getSetting }
