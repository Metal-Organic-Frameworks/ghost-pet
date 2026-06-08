const { app } = require('electron')
const { createMainWindow } = require('./window')
const { startFullscreenMonitor, setupSystemIPC } = require('./system')

let mainWindow = null

app.whenReady().then(() => {
  mainWindow = createMainWindow()
  setupSystemIPC()
  startFullscreenMonitor()

  app.on('activate', function () {
    if (mainWindow === null) {
      mainWindow = createMainWindow()
    }
  })
})

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit()
})
