// 감자네 본체: 바탕화면 띠 창(overlay) + 감자네 창(house) + 저장
const { app, BrowserWindow, Menu, Tray, screen, ipcMain, globalShortcut, powerMonitor, nativeImage, session, clipboard } = require('electron');
const fs = require('fs'), path = require('path'), Words = require('./shared/words.js');
const STRIP = 470, MOODS = ['happy', 'tired', 'lid', 'sulk', 'wow', 'poke'];
let win, house, tray, over = false, display, status = { code: null, people: [], call: 0, err: '', stage: -1 };
let opt = { name: '', color: '#FF9466', size: .8, practice: true, mode: 2, vol: 100, code: null, babies: true, x: null, relays: [], turn: [] }, bag = [];
const at = n => path.join(app.getPath('userData'), n);
const read = (n, d) => { try { return JSON.parse(fs.readFileSync(at(n), 'utf8')); } catch { return d; } };
function write(n, v) { try { fs.writeFileSync(at(n + '.tmp'), JSON.stringify(v)); fs.renameSync(at(n + '.tmp'), at(n)); } catch (e) { console.error('save', e.message); } }   // 쓰다가 꺼져도 앞의 파일은 남는다
const tell = (w, ch, v) => { if (w && !w.isDestroyed()) w.webContents.send(ch, v); };
const ui = () => Words.UI[Words.lang(app.getLocale())];

if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => openHouse());
app.on('window-all-closed', () => app.quit());

function place() {
  const all = screen.getAllDisplays(); display = all.find(d => d.id === display?.id) || screen.getPrimaryDisplay();
  const a = display.workArea, h = Math.min(STRIP, a.height); win.setBounds({ x: a.x, y: a.y + a.height - h, width: a.width, height: h });
}
const guard = w => { w.webContents.on('will-navigate', e => e.preventDefault()); w.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); };
const prefs = { preload: path.join(__dirname, 'preload.js'), sandbox: true, contextIsolation: true, nodeIntegration: false };
function openHouse() {
  if (house && !house.isDestroyed()) { house.show(); house.focus(); return; }
  house = new BrowserWindow({ width: 460, height: 720, minWidth: 360, minHeight: 480, title: '감자네', autoHideMenuBar: true, backgroundColor: '#8FD3C8', icon: path.join(__dirname, '../assets/icon.png'), webPreferences: prefs });
  house.removeMenu(); guard(house); house.loadFile(path.join(__dirname, 'house/index.html'));
}
function menu() {
  const u = ui(), sub = [['small', .6], ['mid', .8], ['big', 1.1]].map(([k, v]) => ({ label: u[k], type: 'radio', checked: opt.size === v, click: () => set({ size: v }) }));
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: u.house, click: openHouse }, ...(status.code ? [{ label: status.call ? u.hang : u.call, click: () => tell(win, 'cmd', { call: !status.call }) }] : []), { type: 'separator' },
    ...MOODS.map((k, i) => ({ label: u[k], accelerator: `Ctrl+Alt+${i + 1}`, registerAccelerator: false, click: () => tell(win, 'cmd', { mood: k }) })), { type: 'separator' },
    { label: u.size, submenu: sub }, { label: u.practice, type: 'checkbox', checked: opt.practice, click: m => set({ practice: m.checked }) },
    ...(screen.getAllDisplays().length > 1 ? [{ label: u.monitor, click: () => { const all = screen.getAllDisplays(); display = all[(all.findIndex(d => d.id === display.id) + 1) % all.length]; place(); } }] : []),
    { label: u.login, type: 'checkbox', checked: app.getLoginItemSettings().openAtLogin, click: m => app.setLoginItemSettings({ openAtLogin: m.checked }) }, { type: 'separator' }, { label: u.quit, click: quit }]));
}
let leaving = false;
function quit() { if (leaving) return app.exit(0); leaving = true; tell(win, 'cmd', { bye: true }); setTimeout(() => app.quit(), 700); }   // 끄기 전에 키우던 것을 캐고 친구에게 인사한다
const OK = { name: v => typeof v === 'string' && v.length <= 8, color: v => /^#[0-9a-f]{6}$/i.test(v), size: v => [.6, .8, 1.1].includes(v), practice: v => typeof v === 'boolean', babies: v => typeof v === 'boolean', mode: v => v === 1 || v === 2, vol: v => v >= 0 && v <= 100, code: v => v === null || /^[0-9A-Z]{5}-[0-9A-Z]{5}$/.test(v), x: Number.isFinite };
function set(p) { const c = {}; for (const k in p) if (OK[k]?.(p[k])) c[k] = p[k]; opt = { ...opt, ...c }; write('settings.json', opt); tell(win, 'opt', opt); tell(house, 'opt', opt); if (tray) menu(); }

app.whenReady().then(() => {
  const saved = read('settings.json', {}); for (const k in OK) if (k in saved && OK[k](saved[k])) opt[k] = saved[k];
  for (const k of ['relays', 'turn']) if (Array.isArray(saved[k])) opt[k] = saved[k]; if (process.env.GAMJANE_RELAYS) opt.relays = process.env.GAMJANE_RELAYS.split(',');
  if (!OK.color(saved.color)) opt.color = ['#FF9466', '#78B8FF', '#A9E06F', '#F5A3D7', '#FFC93C', '#C6A6F2'][Math.floor(Math.random() * 6)];   // 처음엔 색을 골라 준다
  const b = read('potatoes.json', []); if (Array.isArray(b)) bag = b;
  const mine = wc => !!wc && !!win && wc.id === win.webContents.id;
  session.defaultSession.setPermissionRequestHandler((wc, p, done, d) => done(mine(wc) && p === 'media' && !(d.mediaTypes || []).includes('video')));   // 마이크만, 감자 창에만
  session.defaultSession.setPermissionCheckHandler((wc, p) => p === 'media');

  win = new BrowserWindow({ width: 800, height: STRIP, show: false, frame: false, transparent: true, resizable: false, movable: false, minimizable: false, maximizable: false, fullscreenable: false, skipTaskbar: true, focusable: false, hasShadow: false, alwaysOnTop: true, title: '감자', webPreferences: { ...prefs, backgroundThrottling: false, autoplayPolicy: 'no-user-gesture-required' } });
  win.setAlwaysOnTop(true, 'screen-saver'); win.setIgnoreMouseEvents(true); place(); guard(win);
  win.loadFile(path.join(__dirname, 'overlay/index.html')); win.once('ready-to-show', () => win.showInactive());
  for (const ev of ['display-metrics-changed', 'display-added', 'display-removed']) screen.on(ev, () => { place(); menu(); });

  ipcMain.handle('hello', () => ({ opt, bag, status, locale: app.getLocale(), version: app.getVersion(), speed: app.isPackaged ? 1 : +process.env.GAMJANE_SPEED || 1 }));
  ipcMain.on('over', (e, v) => { if (mine(e.sender) && v !== over) { over = v; win.setIgnoreMouseEvents(!v); } });   // 감자 위에서만 마우스를 받고, 나머지는 아래 창으로 통과
  ipcMain.on('set', (_, p) => set(p || {}));
  ipcMain.on('cmd', (_, c) => { if (c?.quit) quit(); else if (c?.house) openHouse(); else tell(win, 'cmd', c); });
  ipcMain.on('copy', (_, t) => clipboard.writeText(String(t).slice(0, 40)));
  ipcMain.on('status', (e, s) => { if (!mine(e.sender)) return; const re = s.call !== status.call || s.code !== status.code; status = s; tell(house, 'status', s); if (re) menu(); });
  ipcMain.on('dug', (e, p) => { if (!mine(e.sender) || !p?.id) return; const i = bag.findIndex(x => x.id === p.id); if (i < 0) bag.push(p); else if (p.min >= bag[i].min) bag[i] = p; write('potatoes.json', bag); tell(house, 'bag', bag); tell(win, 'bag', bag); });

  tray = new Tray(nativeImage.createFromPath(path.join(__dirname, '../assets/icon.png')).resize({ width: 32, height: 32 })); tray.setToolTip(ui().tip); tray.on('click', openHouse); menu();
  MOODS.forEach((k, i) => globalShortcut.register(`Ctrl+Alt+${i + 1}`, () => tell(win, 'cmd', { mood: k })));

  // 느끼는 것은 두 가지뿐: 마우스 위치, 마지막 입력 뒤 지난 시간. 어떤 글자를 쳤는지는 알 수 없다.
  let px = 0, py = 0, moved = 0, n = 0;
  setInterval(() => {
    if (win.isDestroyed()) return; const p = screen.getCursorScreenPoint(), b = win.getBounds(), t = Date.now(); if (p.x !== px || p.y !== py) { px = p.x; py = p.y; moved = t; tell(win, 'cursor', { x: p.x - b.x, y: p.y - b.y }); }
    if (++n % 8 === 0) { const idle = powerMonitor.getSystemIdleTime(); tell(win, 'sense', { idle, typing: idle < 1 && t - moved > 1200 }); if (n % 150 < 8) win.setAlwaysOnTop(true, 'screen-saver'); }
  }, 33);
  if (process.env.GAMJANE_SMOKE) setTimeout(async () => { fs.writeFileSync(process.env.GAMJANE_SMOKE, (await win.webContents.capturePage()).toPNG()); app.exit(0); }, 6000);   // 자동 시험: 그림 한 장 남기고 끈다
});
app.on('will-quit', () => globalShortcut.unregisterAll());
