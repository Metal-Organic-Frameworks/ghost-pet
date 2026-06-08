const { app, BrowserWindow } = require('electron')

app.whenReady().then(() => {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  })

  win.loadURL('about:blank')
  win.webContents.executeJavaScript(`
    document.body.innerHTML = '<h1>Electron Test</h1><button onclick="require(''electron'').ipcRenderer.send(''close'')">Close</button>'
  `)
})

const { ipcMain } = require('electron')
ipcMain.on('close', () => {
  app.quit()
})