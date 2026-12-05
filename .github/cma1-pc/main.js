/* Caio Murder Adventure 1 para Windows (Electron), montado a partir do repositório público purcelld70-dev/O-reeis.
   A pasta dist do jogo vai dentro do programa (como "jogo") e roda offline. Um mini-servidor só deste PC
   (127.0.0.1, porta fixa para o save ficar sempre no mesmo lugar) entrega os arquivos, porque o jogo usa
   módulos JavaScript que não abrem direto do disco. F11 ou Alt+Enter: tela cheia. */
const { app, BrowserWindow, shell, Menu, dialog } = require('electron');
const path = require('path'), fs = require('fs'), http = require('http');

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
const PASTA = path.join(__dirname, 'jogo'), PORTA = 47923, NOME = 'Caio Murder Adventure 1';
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.ttf': 'font/ttf', '.otf': 'font/otf', '.woff': 'font/woff', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.mp4': 'video/mp4', '.webm': 'video/webm', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream', '.zip': 'application/zip', '.wasm': 'application/wasm', '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json' };

if (!app.requestSingleInstanceLock()) app.quit();
let janela = null;

function servidor() {
  return new Promise((ok, falha) => {
    const srv = http.createServer((req, res) => {
      let rel; try { rel = decodeURIComponent((req.url || '/').split('?')[0]); } catch (e) { res.writeHead(400); res.end(); return; }
      if (rel === '/' || rel === '') rel = '/index.html';
      const arquivo = path.normalize(path.join(PASTA, rel));
      if (!arquivo.startsWith(PASTA + path.sep)) { res.writeHead(403); res.end(); return; }
      fs.stat(arquivo, (erro, st) => {
        if (erro || !st.isFile()) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('não encontrado'); return; }
        const tipo = TIPOS[path.extname(arquivo).toLowerCase()] || 'application/octet-stream', faixa = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
        if (faixa) { const ini = faixa[1] ? +faixa[1] : 0, fim = Math.min(faixa[2] ? +faixa[2] : st.size - 1, st.size - 1);
          res.writeHead(206, { 'Content-Type': tipo, 'Content-Range': `bytes ${ini}-${fim}/${st.size}`, 'Accept-Ranges': 'bytes', 'Content-Length': fim - ini + 1 }); fs.createReadStream(arquivo, { start: ini, end: fim }).pipe(res); return; }
        res.writeHead(200, { 'Content-Type': tipo, 'Content-Length': st.size, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' }); fs.createReadStream(arquivo).pipe(res);
      });
    });
    srv.on('error', falha); srv.listen(PORTA, '127.0.0.1', () => ok(srv));
  });
}

function criarJanela() {
  janela = new BrowserWindow({
    width: 1280, height: 760, minWidth: 960, minHeight: 540, show: false,
    backgroundColor: '#070a0b', title: NOME, autoHideMenuBar: true,
    icon: path.join(__dirname, 'icone.png'),
    webPreferences: { contextIsolation: true, sandbox: true, backgroundThrottling: false, spellcheck: false }
  });
  Menu.setApplicationMenu(null);
  janela.once('ready-to-show', () => janela.show());
  const casa = `http://127.0.0.1:${PORTA}/`;
  janela.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith(casa)) return { action: 'allow' }; if (/^https?:/i.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  janela.webContents.on('will-navigate', (e, url) => { if (!url.startsWith(casa)) { e.preventDefault(); if (/^https?:/i.test(url)) shell.openExternal(url); } });
  janela.webContents.on('before-input-event', (e, tecla) => {
    if (tecla.type !== 'keyDown') return;
    if (tecla.key === 'F11' || (tecla.alt && tecla.key === 'Enter')) { janela.setFullScreen(!janela.isFullScreen()); e.preventDefault(); }
  });
  janela.webContents.setVisualZoomLevelLimits(1, 1);
  janela.loadURL(casa + 'index.html');
}

app.whenReady().then(async () => {
  try { await servidor(); } catch (e) { dialog.showErrorBox(NOME, 'Não consegui abrir o jogo: a porta ' + PORTA + ' já está em uso por outro programa.'); app.quit(); return; }
  criarJanela();
  app.on('second-instance', () => { if (janela) { if (janela.isMinimized()) janela.restore(); janela.focus(); } });
});
app.on('window-all-closed', () => app.quit());
