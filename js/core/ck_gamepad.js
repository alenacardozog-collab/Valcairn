'use strict';
/* Mando (gamepad) (07/11; v2 11/11, pedido del dueño: "compatibilidad con mandos, con configuración de Xbox 360").
   (v3, 04/12, pedido del dueño: "optimizá todo el juego para que se pueda jugar con mando de Xbox o PS3: A para el dash, B
   para el bloqueo, Y para el golpe fuerte o disparo y X para el golpe normal; las habilidades con LB, RB y los de arriba")
   (v4, 04/12, pedido del dueño: "usemos la cruceta para las pociones, antorcha y demás, y la palanca es para moverse; el
   Select es para abrir el mapa y las opciones de inventario, y el Start pausa la partida")
   Cualquier mando que el navegador reconozca (Xbox 360 / One / Series, PlayStation —✕ = A, ○ = B, □ = X, △ = Y—, genéricos
   XInput). Cada botón "aprieta" la tecla que corresponde, así respeta las teclas cambiadas en Opciones.
     Palanca izquierda: moverse (a fondo: correr)
     X: golpe normal (J)        Y: golpe fuerte o disparo (K)        B: bloquear / parada (C)
     A: dash (Espacio). Con algo para hacer al lado (el aviso de abajo dice "T · Hablar / Entrar / Comprar…"), A lo hace (T);
        en una charla, A pasa a la siguiente línea.
     LB, RB, LT, RT: las habilidades de las ranuras Q, E, R y F (se mantienen apretados para cargar las que cargan)
     Cruceta (lo que se usa): ◀ poción (Z) · ▶ elixir (X) · ▲ antorcha (L) · ▼ reloj de sol: sacarlo o guardarlo (O)
     Select / Back: el mapa, con sus solapas de objetivos e inventario (M). Con el mapa abierto, Select, LB y RB pasan de
       solapa (Mapa → Objetivos → Inventario); B o Start lo cierran.
     R3 (apretar la palanca derecha): árbol de habilidades (H)     Start: pausa (Esc)
     Select + Start: ver esta tabla de controles
   - Menú principal: la palanca o la cruceta suben y bajan, A elige, cualquier botón abre el menú (eso lo hace ck_portada.js).
   - Ventanas (pausa, opciones, tienda, árbol, mapa, guardado, elecciones, caíste, libro de héroes…): la palanca o la cruceta
     recorren lo que se puede tocar (botones, nodos del árbol, solapas, cartas), A lo toca, B vuelve (Esc); en las barras de
     Opciones, ◀ ▶ cambian el valor.
   - Los avisos de abajo dicen [A] en vez de T mientras se juega con el mando, y la barra del héroe muestra los botones.
   - Vibra al recibir un golpe (en los mandos que lo permiten). Al conectar el mando aparece la tabla unos segundos.
   Borrar la línea de index.html lo saca. */
(function () {
  if (!navigator.getGamepads) return;
  const MUERTA = 0.35, A_FONDO = 0.92;
  const KB = () => (typeof KeybindsManager !== 'undefined' ? KeybindsManager : null);
  const tecla = id => { const k = KB(); return k ? k.get(id) : null; };
  const codigo = nombre => {
    if (!nombre) return 0;
    if (typeof nombre === 'number') return nombre;
    const u = String(nombre).toUpperCase();
    if (u === 'ESC') return 27; if (u === 'TAB') return 9;
    if (typeof resolvePhaserKeyCode === 'function' && typeof Phaser !== 'undefined') return resolvePhaserKeyCode(nombre);
    return u.charCodeAt(0);
  };
  const KEY = { 32: ' ', 27: 'Escape', 9: 'Tab', 16: 'Shift', 37: 'ArrowLeft', 38: 'ArrowUp', 39: 'ArrowRight', 40: 'ArrowDown' };
  // (v3) también el "code" (KeyM, Space…): algunas ventanas miran ese y no el keyCode
  const CODE = { 32: 'Space', 27: 'Escape', 9: 'Tab', 16: 'ShiftLeft', 13: 'Enter', 37: 'ArrowLeft', 38: 'ArrowUp', 39: 'ArrowRight', 40: 'ArrowDown' };
  const codigoDe = (kc, key) => CODE[kc] || (kc >= 65 && kc <= 90 ? 'Key' + String.fromCharCode(kc) : kc >= 48 && kc <= 57 ? 'Digit' + String.fromCharCode(kc) : '');
  const enviar = (tipo, kc) => {
    if (!kc) return;
    const key = KEY[kc] || String.fromCharCode(kc).toLowerCase();
    const ev = new KeyboardEvent(tipo, { key, code: codigoDe(kc, key), bubbles: true, cancelable: true });
    Object.defineProperty(ev, 'keyCode', { get: () => kc }); Object.defineProperty(ev, 'which', { get: () => kc });
    (document.activeElement && document.activeElement !== document.body ? document.activeElement : document).dispatchEvent(ev);
  };
  const apretado = {};
  const poner = (nombre, on) => {
    const kc = codigo(nombre);
    if (!kc || !!apretado[kc] === !!on) return;
    apretado[kc] = !!on; enviar(on ? 'keydown' : 'keyup', kc);
  };
  const soltarTodo = () => Object.keys(apretado).forEach(k => poner(+k, false));
  const ESCENA = () => window.activeGameScene || (window.game && game.scene && game.scene.scenes.find(s => s.startCampaign));

  // ------------------------------------------------------------------ tabla de controles (Xbox 360)
  const css = `
#ckpad { position: fixed; left: 50%; top: 50%; transform: translate(-50%, -50%); z-index: 99990; display: none; padding: 16px 22px 14px; border-radius: 12px;
  background: rgba(14,10,12,.94); border: 3px solid #5a4a40; box-shadow: 0 10px 30px rgba(0,0,0,.7); color: #f3ead9; font-family: var(--ck2-f, 'CK Grenze', Grenze, serif); }
#ckpad.on { display: block; animation: ckpVa .25s ease-out; }
@keyframes ckpVa { from { opacity: 0; transform: translate(-50%, -46%); } }
#ckpad h3 { margin: 0 0 10px; text-align: center; font-size: 22px; color: #ffd25a; letter-spacing: 1px; }
#ckpad .g { display: grid; grid-template-columns: auto 1fr auto 1fr; gap: 6px 12px; align-items: center; font-size: 16px; }
#ckpad .k { display: inline-flex; align-items: center; justify-content: center; min-width: 30px; height: 30px; padding: 0 6px; border-radius: 15px; font-weight: 700;
  font-family: Arial, sans-serif; font-size: 14px; color: #fff; background: #3a3a3a; border: 2px solid #111; box-sizing: border-box; border-radius: 15px !important; }
#ckpad .k.A, .ckpb.A { background: #3fa53b; } #ckpad .k.B, .ckpb.B { background: #d0342c; } #ckpad .k.X, .ckpb.X { background: #2f6fd8; } #ckpad .k.Y, .ckpb.Y { background: #e3b51c; color: #111; }
#ckpad .k.bump { border-radius: 6px !important; } #ckpad .k.trig { border-radius: 6px 6px 12px 12px !important; }
#ckpad small { display: block; margin-top: 10px; text-align: center; opacity: .65; font-size: 13px; }
#ckh .ran b.pad { font-family: Arial, sans-serif; font-size: 11px !important; color: #fff !important; background-image: none !important; border-radius: 9px; border: 1px solid #111; }
#ckh .ran b.pad.A { background-color: #3fa53b !important; } #ckh .ran b.pad.B { background-color: #d0342c !important; }
#ckh .ran b.pad.X { background-color: #2f6fd8 !important; } #ckh .ran b.pad.Y { background-color: #e3b51c !important; color: #111 !important; }
#ckh .ran b.pad.G { background-color: #3a3a3a !important; border-radius: 4px; }
.ckp-foco { outline: 3px solid #ffd25a !important; outline-offset: 2px; box-shadow: 0 0 12px rgba(255,210,90,.7) !important; }
`;
  const st = document.createElement('style'); st.id = 'ckpad-css'; st.textContent = css; document.head.append(st);
  const tabla = document.createElement('div'); tabla.id = 'ckpad';
  const k = (c, t) => `<span class="k ${c}">${t}</span>`;
  tabla.innerHTML = '<h3>Mando</h3><div class="g">' +
    k('', 'LS') + '<span>Moverse (a fondo: correr)</span>' + k('', 'Start') + '<span>Pausa</span>' +
    k('X', 'X') + '<span>Golpe</span>' + k('Y', 'Y') + '<span>Golpe fuerte · disparo</span>' +
    k('A', 'A') + '<span>Dash · hablar · usar</span>' + k('B', 'B') + '<span>Bloquear</span>' +
    k('bump', 'LB') + '<span>Habilidad Q</span>' + k('bump', 'RB') + '<span>Habilidad E</span>' +
    k('trig', 'LT') + '<span>Habilidad R</span>' + k('trig', 'RT') + '<span>Habilidad F</span>' +
    k('', '◀') + '<span>Poción</span>' + k('', '▶') + '<span>Elixir</span>' +
    k('', '▲') + '<span>Antorcha</span>' + k('', '▼') + '<span>Reloj de sol</span>' +
    k('', 'Select') + '<span>Mapa · objetivos · inventario</span>' + k('', 'R3') + '<span>Árbol de habilidades</span>' +
    '</div><small>En los menús: la palanca o la cruceta recorren, A elige, B vuelve · En el mapa: Select, LB y RB cambian de solapa · Select + Start: esta tabla</small>';
  // dentro del marco del juego (si el juego está en pantalla completa, lo de afuera no se ve)
  const host = () => document.fullscreenElement || document.getElementById('game-wrapper') || document.body;
  const ubicar = () => { const h = host(); if (h && tabla.parentElement !== h) h.appendChild(tabla); };
  document.addEventListener('DOMContentLoaded', ubicar); if (document.body) ubicar();
  let tablaHasta = 0;
  const mostrarTabla = ms => { ubicar(); tablaHasta = performance.now() + ms; tabla.classList.add('on'); };

  // ------------------------------------------------------------------ la barra del héroe con los botones del mando
  const PADB = { Q: ['G', 'LB'], E: ['G', 'RB'], R: ['G', 'LT'], F: ['G', 'RT'], C: ['B', 'B'], Z: ['G', '◀'], X: ['G', '▶'], L: ['G', '▲'], O: ['G', '▼'], J: ['X', 'X'], K: ['Y', 'Y'] };
  let usaMando = false;
  const marcarHud = on => {
    document.querySelectorAll('#ckh .ran b').forEach(b => {
      if (b._orig === undefined) b._orig = b.textContent;
      const p = PADB[b._orig];
      b.classList.remove('pad', 'A', 'B', 'X', 'Y', 'G');
      if (on && p) { b.classList.add('pad', p[0]); b.textContent = p[1]; } else b.textContent = b._orig;
    });
  };

  // ------------------------------------------------------------------ menús: recorrer botones con la cruceta
  const visible = el => { const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return false; const s = getComputedStyle(el); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05; };
  const enPantalla = el => { const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return x >= 0 && y >= 0 && x < innerWidth && y < innerHeight; };
  // lo que se puede tocar: botones y todo lo que tiene la manito (nodos del árbol, solapas, cartas, ranuras…), lo de más afuera
  const BASE = 'button:not([disabled]), .btn:not(.disabled), [role="button"], .ck-opcion, select, input[type="range"], [tabindex]:not([tabindex="-1"]), a[href]';
  const FUERA = '#ckm, #ckh, #ckpad, #ck-recoge, #ck-prompt, #game-canvas-container';
  const arriba = el => { const [x, y] = centro(el), t = document.elementFromPoint(x, y); return !!t && (t === el || el.contains(t)); };
  const botones = () => {
    const L = new Set(document.querySelectorAll(BASE));
    document.querySelectorAll('body *').forEach(el => { if (!L.has(el) && el.children.length < 40 && getComputedStyle(el).cursor === 'pointer') L.add(el); });
    const R = raiz();
    // lo que quedó fuera de la vista adentro de una ventana con barra (Opciones: el volumen y las teclas) también cuenta
    const ok = [...L].filter(el => (!R || R.contains(el)) && !el.closest(FUERA) && visible(el) && (enPantalla(el) ? arriba(el) : !!R));
    const set = new Set(ok);
    return ok.filter(el => { for (let p = el.parentElement; p; p = p.parentElement) if (set.has(p)) return false; return true; });
  };
  const centro = el => { const r = el.getBoundingClientRect(); return [Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2))]; };
  let foco = null;
  const enfocar = el => { if (foco) foco.classList.remove('ckp-foco'); foco = el; if (el) { el.classList.add('ckp-foco'); try { el.focus({ preventScroll: false }); el.scrollIntoView({ block: 'nearest' }); } catch (e) {} } };
  const moverFoco = (dx, dy) => {
    const L = botones(); if (!L.length) return;
    if (!foco || L.indexOf(foco) < 0) { enfocar(L[0]); return; }
    const crudo = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    const [cx, cy] = crudo(foco); let mejor = null, md = 1e9;
    L.forEach(el => {
      if (el === foco) return;
      const [x, y] = crudo(el), vx = x - cx, vy = y - cy;
      if (dx && Math.sign(vx) !== dx) return; if (dy && Math.sign(vy) !== dy) return;
      const d = dx ? Math.abs(vx) + Math.abs(vy) * 2.5 : Math.abs(vy) + Math.abs(vx) * 2.5;
      if (d < md && (dx ? Math.abs(vx) > 4 : Math.abs(vy) > 4)) { md = d; mejor = el; }
    });
    if (mejor) enfocar(mejor);
  };
  const vis = el => !!el && el.offsetParent !== null && getComputedStyle(el).visibility !== 'hidden' && +getComputedStyle(el).opacity > 0.05;
  // la ventana de más arriba: lo que se recorre con la cruceta es sólo lo de adentro (no los botones del HUD ni lo de atrás)
  const RAICES = '.modal-overlay.active, .ck-win, #ck-elige-caja, #ck-reint, .ckr-win, #ck-mapa.on, #ck-totem.on, #ck-lector.on, #ckd-grande.on';
  const zDe = el => { for (let e = el; e && e !== document.body; e = e.parentElement) { const z = parseInt(getComputedStyle(e).zIndex, 10); if (!isNaN(z)) return z; } return 0; };
  const raiz = () => {
    const L = [...document.querySelectorAll(RAICES)].filter(vis);
    if (!L.length) return null;
    let mejor = L[L.length - 1], mz = zDe(mejor);
    L.forEach(el => { const z = zDe(el); if (z > mz) { mz = z; mejor = el; } });
    // si es la ventana de adentro de un fondo que la contiene, el fondo entero (sus botones de cerrar quedan adentro)
    return mejor;
  };
  const ventana = () => !!document.querySelector('.modal-overlay.active') || [...document.querySelectorAll('.ck-win, #ck-elige-caja, #ck-reint, .ckr-win')].some(vis);
  const portada = () => { const o = document.getElementById('start-menu-overlay'); return !!o && !o.classList.contains('hidden') && o.style.display !== 'none' && !document.querySelector('.modal-overlay.active'); };
  const enMenu = () => {
    const S = ESCENA();
    if (!S || S.gameStarted === false || S.isGamePaused || S._overlay || S.isDead) return true;
    if (ventana()) return true;
    const igh = document.querySelector('.in-game-hud');
    return !!(igh && igh.classList.contains('hidden'));
  };
  // los avisos de abajo ("T · Hablar con Ruy") dicen [A] mientras se juega con el mando
  let obsPrompt = null;
  const promptMando = on => {
    const pr = document.getElementById('ck-prompt'); if (!pr) return;
    const cambiar = () => { if (usaMando && /^T\s·/.test(pr.textContent)) pr.textContent = pr.textContent.replace(/^T\s·/, '[A] ·'); };
    if (on && !obsPrompt) { obsPrompt = new MutationObserver(cambiar); obsPrompt.observe(pr, { childList: true, characterData: true, subtree: true }); cambiar(); }
    if (!on && obsPrompt) { obsPrompt.disconnect(); obsPrompt = null; if (/^\[A\]\s·/.test(pr.textContent)) pr.textContent = pr.textContent.replace(/^\[A\]\s·/, 'T ·'); }
  };
  const hayAccion = () => { const pr = document.getElementById('ck-prompt'); return !!(pr && pr.classList.contains('on') && /^(T|\[A\])\s·/.test(pr.textContent || '') && pr.getBoundingClientRect().width > 0); };
  const tocarTecla = (kc, key) => {
    const mk = t => { const ev = new KeyboardEvent(t, { key, code: codigoDe(kc, key), bubbles: true, cancelable: true }); Object.defineProperty(ev, 'keyCode', { get: () => kc }); Object.defineProperty(ev, 'which', { get: () => kc }); return ev; };
    const d = document.activeElement && document.activeElement !== document.body ? document.activeElement : document;
    d.dispatchEvent(mk('keydown')); d.dispatchEvent(mk('keyup'));
  };
  // (v4) las solapas del mapa (Mapa, Objetivos, Inventario, Logros): Select y RB pasan a la siguiente, LB a la anterior
  const mapaAbierto = () => { const m = document.getElementById('ck-mapa'); return !!(m && m.classList.contains('on') && m.querySelector('.ckd-tab')); };
  const solapa = d => {
    try {
      const L = [...document.querySelectorAll('#ck-mapa .ckd-tab')].filter(t => t.getBoundingClientRect().width > 0);
      if (!L.length) return;
      const i = Math.max(0, L.findIndex(t => t.classList.contains('sel')));
      L[(i + d + L.length) % L.length].click();
      if (foco) enfocar(null); antes.tFoco = 0;
    } catch (e) {}
  };
  // (v4) con el mando, lo que se usa dice su botón de la cruceta en el inventario ("Cura 1 corazón · ◀") y en el baúl del tótem
  const LETRA = { Z: '◀', X: '▶', L: '▲', O: '▼' }, VUELTA = { '◀': 'Z', '▶': 'X', '▲': 'L', '▼': 'O' };
  const letras = on => {
    document.querySelectorAll('#ck-mapa em, #ck-totem .ckt-nom span').forEach(el => {
      const t = el.textContent, m = on ? / · ([ZXLO])$/.exec(t) : / · ([◀▶▲▼])$/.exec(t);
      if (m && el.children.length === 0) el.textContent = t.slice(0, m.index) + ' · ' + (on ? LETRA[m[1]] : VUELTA[m[1]]);
    });
  };
  let obsLetras = null, mirados = [];
  const mirarLetras = on => {
    if (on) {
      if (!obsLetras) obsLetras = new MutationObserver(() => { if (usaMando) letras(true); });
      ['ck-mapa', 'ck-totem'].map(id => document.getElementById(id)).filter(r => r && mirados.indexOf(r) < 0)
        .forEach(r => { mirados.push(r); obsLetras.observe(r, { childList: true, subtree: true }); });
    } else if (obsLetras) { obsLetras.disconnect(); obsLetras = null; mirados = []; }
    letras(on);
  };
  const ajustarRango = (el, d) => {
    try {
      const mn = +el.min || 0, mx = el.max === '' ? 100 : +el.max, st = Math.max(+el.step || 1, (mx - mn) / 20);
      el.value = Math.max(mn, Math.min(mx, (+el.value || 0) + d * st));
      el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
    } catch (e) {}
  };

  const avisar = txt => { try { if (window.CK_SIN_CARTELES_API) window.CK_SIN_CARTELES_API.nota(txt); } catch (e) {} };
  let conectado = false;
  window.addEventListener('gamepadconnected', e => { conectado = true; avisar('Mando conectado. Select + Start: ver los controles.'); mostrarTabla(7000); });
  window.addEventListener('gamepaddisconnected', () => { soltarTodo(); avisar('Mando desconectado'); if (usaMando) { usaMando = false; marcarHud(false); promptMando(false); mirarLetras(false); document.body.classList.remove('ck-mando'); } });

  // vibra al recibir un golpe
  const vibrar = (fuerte, ms) => {
    try {
      const g = [...navigator.getGamepads()].filter(Boolean)[0], v = g && g.vibrationActuator;
      if (v && v.playEffect) v.playEffect('dual-rumble', { duration: ms, strongMagnitude: fuerte, weakMagnitude: fuerte * 0.7 }).catch(() => {});
    } catch (e) {}
  };
  if (typeof MainGameScene !== 'undefined' && MainGameScene.prototype.damagePlayer) {
    const dp0 = MainGameScene.prototype.damagePlayer;
    MainGameScene.prototype.damagePlayer = function (n) { const h0 = this.health; const r = dp0.apply(this, arguments); if (usaMando && this.health < h0) vibrar(Math.min(1, 0.45 + 0.2 * (h0 - this.health)), 200); return r; };
  }

  const antes = {};
  // (v4) lo que quedó apretado al cambiar de modo no cuenta en el juego hasta soltarlo: el Start que cierra la pausa no la
  // vuelve a abrir, y la B que cierra una ventana no hace una parada
  const bloq = new Set();
  const flanco = (id, on) => { const f = on && !antes[id]; antes[id] = on; return f; };
  let repetir = 0;
  const usarMando = () => { if (!usaMando) { usaMando = true; marcarHud(true); promptMando(true); mirarLetras(true); document.body.classList.add('ck-mando'); } };
  const cuadro = () => {
    try {
      const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : [];
      const g = pads.find(x => x.connected !== false && x.buttons && x.buttons.length >= 12) || pads[0];
      if (g) {
        const b = i => !!(g.buttons[i] && (g.buttons[i].pressed || g.buttons[i].value > 0.5));
        const ax = g.axes[0] || 0, ay = g.axes[1] || 0, m = Math.hypot(ax, ay);
        const algo = g.buttons.some(x => x && x.pressed) || m > MUERTA;
        if (algo) usarMando();
        // la barra del héroe y el aviso de abajo aparecen con la partida: si se empezó a usar el mando antes, se marcan después
        if (usaMando && (antes.tHud = (antes.tHud || 0) + 1) % 45 === 0) { marcarHud(true); promptMando(true); if (mirados.length < 2) mirarLetras(true); }
        if (tabla.classList.contains('on') && performance.now() > tablaHasta) tabla.classList.remove('on');
        if (b(8) && b(9)) { if (flanco('tabla', true)) mostrarTabla(6000); antes.selPend = false; antes.Sel = antes.St = antes.p9 = true; bloq.add(8); bloq.add(9); poner('M', false); poner('ESC', false); requestAnimationFrame(cuadro); return; }
        flanco('tabla', false);
        // mientras la pantalla de inicio tapa todo, nada
        if (!document.documentElement.classList.contains('ck-lista')) { soltarTodo(); requestAnimationFrame(cuadro); return; }
        const izq = ax < -0.5 || b(14), der = ax > 0.5 || b(15), arr = ay < -0.5 || b(12), aba = ay > 0.5 || b(13);
        const ahora = performance.now(), dir = izq || der || arr || aba;
        const nuevoDir = dir && (!antes.dir || ahora > repetir);
        if (nuevoDir) repetir = ahora + (antes.dir ? 140 : 380);
        const S = ESCENA();
        const modo = enMenu() ? (!ventana() && portada() ? 'portada' : 'ventana') : 'juego';
        if (modo !== antes.modo) {
          // al cambiar de modo, lo que ya estaba apretado no cuenta (si no, el Start que pausa también cerraría la pausa, y la A
          // que abre la tienda compraría lo primero)
          antes.modo = modo; antes.A = b(0); antes.B = b(1); antes.St = b(9); antes.dir = dir; antes.Amodo = null;
          antes.Sel = b(8); antes.LB = b(4); antes.RB = b(5); antes.selPend = false;
          bloq.clear(); g.buttons.forEach((x, i) => { if (b(i)) bloq.add(i); });
          [0, 1, 2, 3, 9].forEach(i => (antes['p' + i] = b(i)));
          if (modo !== 'ventana' && foco) enfocar(null);
        }
        if (modo === 'portada') {
          // ------------------------------------------- la portada y su menú: los maneja ck_portada.js (su propio lazo del mando
          // traduce la cruceta, la palanca, A y Start a las teclas del menú de game.js); acá nada, para no apretar dos veces
          soltarTodo(); if (foco) enfocar(null);
          [0, 1, 2, 3, 9].forEach(i => flanco('p' + i, b(i))); flanco('A', b(0)); flanco('B', b(1)); flanco('St', b(9));
          antes.dir = dir;
        } else if (modo === 'ventana') {
          // ------------------------------------------- ventanas
          soltarTodo();
          [0, 1, 2, 3, 9].forEach(i => flanco('p' + i, b(i)));
          if (foco && (!document.contains(foco) || !visible(foco))) enfocar(null);
          if (foco && ahora > (antes.tRaiz || 0)) { antes.tRaiz = ahora + 250; const R = raiz(); if (R && !R.contains(foco)) { enfocar(null); antes.tFoco = 0; } }
          if (!foco && ahora > (antes.tFoco || 0)) { antes.tFoco = ahora + 450; const L = botones(); if (L.length) enfocar(L[0]); }
          if (nuevoDir) {
            const rg = foco && foco.matches ? (foco.matches('input[type="range"]') ? foco : foco.querySelector('input[type="range"]')) : null;
            if (rg && (izq || der)) ajustarRango(rg, der ? 1 : -1);
            else moverFoco(izq ? -1 : der ? 1 : 0, arr ? -1 : aba ? 1 : 0);
          }
          antes.dir = dir;
          if (flanco('A', b(0))) {
            if (S && S.dialogOpen && !ventana()) tocarTecla(84, 't');
            else if (foco && document.contains(foco) && visible(foco)) foco.click(); else moverFoco(0, 1);
          }
          if (flanco('B', b(1))) tocarTecla(27, 'Escape');
          if (flanco('St', b(9))) tocarTecla(27, 'Escape');
          // Select actúa al soltarlo (así Select + Start, la tabla, no cambia nada)
          if (flanco('Sel', b(8))) antes.selPend = true;
          const sel = !!antes.selPend && !b(8); if (sel) antes.selPend = false;
          const lb = flanco('LB', b(4)), rb = flanco('RB', b(5));
          if (mapaAbierto()) { if (sel || rb) solapa(1); else if (lb) solapa(-1); }
        } else {
          // ------------------------------------------- jugando
          if (foco) enfocar(null);
          bloq.forEach(i => { if (!b(i)) bloq.delete(i); });
          const bj = i => b(i) && !bloq.has(i);
          const dlg = !!(S && S.dialogOpen);
          poner(tecla('moveLeft'), !dlg && ax < -MUERTA); poner(tecla('moveRight'), !dlg && ax > MUERTA);
          poner(tecla('moveUp'), !dlg && ay < -MUERTA); poner(tecla('moveDown'), !dlg && ay > MUERTA);
          poner(tecla('run'), !dlg && m > A_FONDO);
          // A: en una charla pasa; con algo al lado lo hace (T); si no, dash. Se decide al apretar y vale hasta soltar.
          if (bj(0) && !antes.Aj) antes.Amodo = (dlg || hayAccion()) ? 'T' : 'dash';
          poner('T', bj(0) && antes.Amodo === 'T');
          poner(tecla('dash'), !dlg && bj(0) && antes.Amodo === 'dash');
          poner(tecla('attack'), !dlg && bj(2)); poner(tecla('special'), !dlg && bj(3)); poner('C', !dlg && bj(1));
          poner('Q', !dlg && bj(4)); poner('E', !dlg && bj(5)); poner('R', !dlg && bj(6)); poner('F', !dlg && bj(7));
          // la cruceta, lo que se usa (la palanca es la que mueve); el inventario está en el mapa (Select)
          poner('Z', !dlg && bj(14)); poner('X', !dlg && bj(15)); poner('L', !dlg && bj(12)); poner('O', !dlg && bj(13));
          poner('ESC', bj(9)); poner('H', bj(11));
          // Select: el mapa, al soltarlo (si en el medio se apretó Start es la tabla de controles)
          if (bj(8) && !antes.Sel) antes.selPend = true;
          antes.Sel = b(8);
          if (antes.selPend && !b(8)) { antes.selPend = false; tocarTecla(77, 'm'); }
        }
      }
    } catch (e) { if (!window._ckPadAv) { window._ckPadAv = 1; console.warn('[mando]', e); } }
    try { const g = [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(Boolean)[0]; antes.Aj = !!(g && g.buttons[0] && g.buttons[0].pressed); } catch (e) {}
    requestAnimationFrame(cuadro);
  };
  requestAnimationFrame(cuadro);
  // si vuelve a usar el teclado, la barra vuelve a mostrar las teclas
  document.addEventListener('keydown', e => { if (e.isTrusted && usaMando) { usaMando = false; marcarHud(false); promptMando(false); mirarLetras(false); document.body.classList.remove('ck-mando'); } }, true);
  window.CK_GAMEPAD = { apretado, poner, conectado: () => conectado, mostrarTabla, marcarHud, enMenu, ventana, portada, botones, hayAccion, raiz };
})();
