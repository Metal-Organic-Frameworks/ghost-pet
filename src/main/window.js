const { BrowserWindow, screen } = require('electron')
const path = require('path')

let mainWindow = null

function createMainWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize

  mainWindow = new BrowserWindow({
    width: 400,
    height: 300,
    x: width - 440,
    y: height - 350,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    hasShadow: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true
    }
  })

  mainWindow.loadFile(path.join(__dirname, '../../index.html'))

  mainWindow.setIgnoreMouseEvents(false)

  // 窗口关闭时清理
  mainWindow.on('closed', () => {
    mainWindow = null
  })

  return mainWindow
}

function getMainWindow() {
  return mainWindow
}

function setWindowPosition(x, y) {
  if (mainWindow) {
    mainWindow.setPosition(x, y)
  }
}

function setWindowSize(width, height) {
  if (mainWindow) {
    mainWindow.setSize(width, height)
  }
}

function getWindowPosition() {
  if (mainWindow) {
    const bounds = mainWindow.getBounds()
    return { x: bounds.x, y: bounds.y }
  }
  return { x: 0, y: 0 }
}

function getWindowSize() {
  if (mainWindow) {
    const size = mainWindow.getSize()
    return { width: size[0], height: size[1] }
  }
  return { width: 120, height: 150 }
}

function setAlwaysOnTop(value) {
  if (mainWindow) {
    mainWindow.setAlwaysOnTop(value)
  }
}

function setOpacity(value) {
  if (mainWindow) {
    mainWindow.setOpacity(value)
  }
}

function setIgnoreMouseEvents(ignore, options) {
  if (mainWindow) {
    mainWindow.setIgnoreMouseEvents(ignore, options)
  }
}

module.exports = {
  createMainWindow, getMainWindow, setWindowPosition, setWindowSize, getWindowPosition, getWindowSize, setAlwaysOnTop, setOpacity, setIgnoreMouseEvents }
