'use strict';
/* Valcairn para Windows (Electron): abre el juego (juego/Valcairn.html, la versión para publicar) en su propia ventana,
   a pantalla completa, sin barra de menú. F11 o Alt+Enter: pantalla completa / ventana. La música suena sin tener que
   tocar una tecla antes (en el navegador esperaba el primer clic). La partida se guarda en la carpeta del juego del
   usuario (%APPDATA%\Valcairn), aparte de la del navegador. */
const { app, BrowserWindow, Menu, shell } = require('electron');
const path = require('path');

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
if (!app.requestSingleInstanceLock()) app.quit();

let ventana = null;
const DEV = process.argv.includes('--dev');

function abrir() {
  ventana = new BrowserWindow({
    width: 1280, height: 800, minWidth: 960, minHeight: 600,
    fullscreen: !DEV, backgroundColor: '#000000', title: 'Valcairn',
    icon: path.join(__dirname, 'icono.ico'), show: false, autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true, backgroundThrottling: false, devTools: DEV, spellcheck: false }
  });
  Menu.setApplicationMenu(null);
  ventana.once('ready-to-show', () => ventana.show());
  ventana.on('page-title-updated', e => e.preventDefault());
  ventana.webContents.on('before-input-event', (e, k) => {
    if (k.type !== 'keyDown') return;
    if (k.key === 'F11' || (k.alt && k.key === 'Enter')) { ventana.setFullScreen(!ventana.isFullScreen()); e.preventDefault(); }
  });
  // los enlaces a páginas (créditos, itch.io...) se abren en el navegador, no adentro del juego
  ventana.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/i.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  ventana.webContents.on('will-navigate', (e, url) => { if (/^https?:/i.test(url)) { e.preventDefault(); shell.openExternal(url); } });
  ventana.loadFile(path.join(__dirname, 'juego', 'Valcairn.html'));
  ventana.on('closed', () => { ventana = null; });
}

app.on('second-instance', () => { if (ventana) { if (ventana.isMinimized()) ventana.restore(); ventana.focus(); } });
app.whenReady().then(abrir);
app.on('window-all-closed', () => app.quit());
