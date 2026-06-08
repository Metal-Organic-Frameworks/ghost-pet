const { screen, ipcMain } = require('electron')
const { getMainWindow } = require('./window')

let isFullscreen = false

function checkFullscreen() {
  const displays = screen.getAllDisplays()
  const fullscreenApp = displays.some(display => {
    const { width, height } = display.workAreaSize
    const bounds = display.bounds
    return bounds.width === width && bounds.height === height
  })

  if (fullscreenApp !== isFullscreen) {
    isFullscreen = fullscreenApp
    const mainWindow = getMainWindow()
    if (mainWindow) {
      mainWindow.webContents.send('fullscreen-change', isFullscreen)
    }
  }
}

function startFullscreenMonitor() {
  setInterval(checkFullscreen, 1000)
}

function setupSystemIPC() {
  ipcMain.on('set-window-position', (event, x, y) => {
    const { setWindowPosition } = require('./window')
    setWindowPosition(x, y)
  })

  ipcMain.on('get-window-position', (event) => {
    const { getWindowPosition } = require('./window')
    event.returnValue = getWindowPosition()
  })

  ipcMain.on('set-window-size', (event, width, height) => {
    const { setWindowSize } = require('./window')
    setWindowSize(width, height)
  })

  ipcMain.on('get-window-size', (event) => {
    const { getWindowSize } = require('./window')
    event.returnValue = getWindowSize()
  })

  ipcMain.on('set-always-on-top', (event, value) => {
    const { setAlwaysOnTop } = require('./window')
    setAlwaysOnTop(value)
  })

  ipcMain.on('set-transparency', (event, value) => {
    const { setOpacity } = require('./window')
    setOpacity(value)
  })

  ipcMain.on('set-ignore-mouse-events', (event, ignore, options) => {
    const { setIgnoreMouseEvents } = require('./window')
    setIgnoreMouseEvents(ignore, options)
  })

  ipcMain.on('close-app', (event) => {
    console.log('Close app requested from renderer')
    event.sender.destroy()
    const { app } = require('electron')
    app.quit()
  })
}

module.exports = { startFullscreenMonitor, setupSystemIPC }
