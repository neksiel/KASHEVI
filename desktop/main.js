const path = require('node:path');
const { app, BrowserWindow, Menu, shell } = require('electron');

const CLOUD_BASE_URL = 'https://kashevi-barbershop.onrender.com';
const CLOUD_ORIGIN = new URL(CLOUD_BASE_URL).origin;

let mainWindow = null;

function createAppMenu(win) {
  const template = [
    {
      label: 'Kashevi',
      submenu: [
        {
          label: 'Sitio Público y Reservas',
          click: () => win.loadURL(CLOUD_BASE_URL),
        },
        {
          label: 'Panel Administrativo',
          click: () => win.loadURL(`${CLOUD_BASE_URL}/admin.html`),
        },
        { type: 'separator' },
        {
          label: 'Recargar',
          accelerator: 'CmdOrCtrl+R',
          click: () => win.reload(),
        },
        {
          label: 'Abrir en Navegador',
          click: () => shell.openExternal(win.webContents.getURL() || CLOUD_BASE_URL),
        },
        { type: 'separator' },
        { role: 'quit', label: 'Salir' },
      ],
    },
    {
      label: 'Vista',
      submenu: [
        { role: 'resetZoom', label: 'Zoom normal' },
        { role: 'zoomIn', label: 'Acercar' },
        { role: 'zoomOut', label: 'Alejar' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: 'Pantalla completa' },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

async function wakeCloudAndLoad(win) {
  await win.loadFile(path.join(__dirname, 'loading.html'));

  const maxAttempts = 6;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      const res = await fetch(`${CLOUD_BASE_URL}/api/health`, {
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (res.ok) {
        await win.loadURL(CLOUD_BASE_URL);
        return;
      }
    } catch {
      // Render puede estar despertando o sin conexión temporal
    }
    await new Promise((resolve) => setTimeout(resolve, 3000));
  }

  // Intento directo final (si falla internet, mostrará pantalla de error con reintento)
  win.loadURL(CLOUD_BASE_URL).catch(() => {});
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 380,
    minHeight: 640,
    title: 'Kashevi Barbershop',
    icon: path.join(__dirname, 'assets', 'icon.png'),
    backgroundColor: '#000000',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  createAppMenu(mainWindow);

  // Enlaces externos (WhatsApp wa.me, etc.) se abren en el navegador o app del sistema
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith(CLOUD_ORIGIN) && !url.startsWith('file://')) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });

  wakeCloudAndLoad(mainWindow);
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
