'use strict';
/* El menú de OPCIONES completo (24/11, pedido del dueño: "optimizá el menú de opciones del juego con los sonidos y demás
   ítems necesarios para poder jugar el juego y que se vea completo y que todo sea funcional"). Es el mismo cuadro de
   OPCIONES del menú principal y de la pausa (OPCIONES Y TECLAS); se guarda en el navegador (ck_opciones_v1) y vale para
   todas las partidas. Lo que suma:
   - SONIDO: un cuarto volumen, AMBIENTE (el fondo de cada lugar: viento, fuego, río, taberna…), y "Silenciar cuando el juego
     queda de fondo" (al cambiar de pestaña o minimizar, todo calla; al volver, vuelve).
   - PANTALLA: BRILLO (60 a 140 %), SACUDIDA de la cámara (normal, suave o nada), DESTELLOS (los fogonazos de la pantalla),
     NÚMEROS DE DAÑO (los -1, -2 sobre las bestias) y el MINIMAPA.
   - JUEGO: VELOCIDAD DEL TEXTO de los diálogos (lento, normal, rápido o de una) y AYUDAS en pantalla (los carteles de
     "Moverse…", "¡Una bestia!…"); y "Volver a lo de fábrica".
   - Arreglos del cuadro: dice "AJUSTES DE VALCAIRN"; la dificultad elegida se ve marcada; desde la pausa, OPCIONES Y TECLAS
     se abría DETRÁS del cuadro de la pausa (no se veía): ahora queda adelante; en la pausa, "CONTINUAR" y "PAUSA" (antes
     "CONTINUAR BATALLA" y "PAUSA DE BATALLA").
   Va después de ck_dificultad.js y ck_ayudas.js. Borrar su línea de index.html lo saca.
   (01/12, v2, pedido del dueño: "ponle opción de autoguardado, y que ésta pueda ser desactivada si el jugador desea hacerlo
   manual"): JUEGO · AUTOGUARDADO (SÍ de fábrica). Lo usa ck_partidas.js v3 (CK_OPCIONES.O.autoguardado). */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;
  const CLAVE = 'ck_opciones_v1';
  const FABRICA = { amb: 1, fondo: true, brillo: 100, sacudida: 'normal', destellos: true, numeros: true, minimapa: true, texto: 'normal', ayudas: true, autoguardado: true };
  const O = Object.assign({}, FABRICA);
  try { const g = JSON.parse(localStorage.getItem(CLAVE) || 'null'); if (g && typeof g === 'object') Object.keys(FABRICA).forEach(k => { if (typeof g[k] === typeof FABRICA[k]) O[k] = g[k]; }); } catch (e) {}
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(O)); } catch (e) {} };
  const escena = () => window.activeGameScene || (window.game && game.scene && game.scene.scenes.find(s => s.startCampaign));
  const VS = () => (typeof VolumeSettings !== 'undefined' ? VolumeSettings : null);

  // ================================================================== lo que hace cada opción
  // ---- ambiente: su propio volumen (por encima del general)
  const vs = VS();
  if (vs && typeof ambience !== 'undefined') {
    const ap0 = vs.apply;
    vs.apply = function () { const r = ap0.apply(this, arguments); try { ambience.refresh(this.values.master * O.amb); } catch (e) {} return r; };
    try { vs.apply(); } catch (e) {}
  }
  // ---- silenciar de fondo
  let callado = false;
  const callar = si => {
    if (si === callado) return; callado = si;
    try {
      if (si) { music.setVolume(0); sfx.setLevel(0); ambience.refresh(0); }
      else if (VS()) VS().apply();
    } catch (e) {}
  };
  document.addEventListener('visibilitychange', () => callar(O.fondo && document.hidden));
  // ---- brillo
  const brillo = () => { try { const c = window.game && game.canvas; if (c) c.style.filter = O.brillo === 100 ? '' : `brightness(${O.brillo / 100})`; } catch (e) {} };
  // ---- sacudida y destellos de la cámara
  if (typeof Phaser !== 'undefined' && Phaser.Cameras && Phaser.Cameras.Scene2D) {
    const C = Phaser.Cameras.Scene2D.Camera.prototype;
    const sh0 = C.shake;
    C.shake = function (dur, intensity) {
      if (O.sacudida === 'no') return this;
      if (O.sacudida === 'suave') { const a = [...arguments]; if (typeof intensity === 'number') a[1] = intensity * 0.35; else if (intensity && intensity.x !== undefined) a[1] = { x: intensity.x * 0.35, y: intensity.y * 0.35 }; return sh0.apply(this, a); }
      return sh0.apply(this, arguments);
    };
    const fl0 = C.flash;
    C.flash = function () { if (!O.destellos) { const a = [...arguments]; a[0] = 1; return fl0.apply(this, a); } return fl0.apply(this, arguments); };
  }
  // ---- números de daño
  const ft0 = P.createFloatingText;
  P.createFloatingText = function (x, y, t) {
    if (!O.numeros && typeof t === 'string' && /^[-+]\s?\d+([.,]\d+)?$/.test(t.trim())) return null;
    return ft0.apply(this, arguments);
  };
  // ---- velocidad del texto (la máquina de escribir de los diálogos va de a una letra cada 22 ms)
  const us0 = P.updateStory;
  if (us0) P.updateStory = function (dt) {
    try {
      const d = this._dlg;
      if (d && d.lines && d.shown < d.lines[d.i].length) {
        if (O.texto === 'ya') { d.shown = d.lines[d.i].length; this.renderDialog && this.renderDialog(); }
        else if (O.texto === 'rapido') d.acc = (d.acc || 0) + dt * 1.5;
        else if (O.texto === 'lento') d.acc = (d.acc || 0) - dt * 0.5;
      }
    } catch (e) {}
    return us0.apply(this, arguments);
  };
  // ---- minimapa y ayudas (por clase en el body)
  const clases = () => { document.body.classList.toggle('ck-op-sin-minimapa', !O.minimapa); document.body.classList.toggle('ck-op-sin-ayudas', !O.ayudas); };
  const aplicar = () => { brillo(); clases(); callar(O.fondo && document.hidden); };

  // ================================================================== el cuadro de OPCIONES
  const css = document.createElement('style');
  css.textContent = `
/* desde la pausa, OPCIONES Y TECLAS quedaba detrás del cuadro de la pausa (los dos con el mismo z-index) */
#options-modal.active { z-index: 340 !important; }
body:has(#options-modal.active) #ck-ayuda, body:has(#pause-modal.active) #ck-ayuda { opacity: 0 !important; }
body.ck-op-sin-minimapa #ck-minimapa { display: none !important; }
body.ck-op-sin-ayudas #ck-ayuda { display: none !important; }
#options-modal .ck-op-elegir { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
#options-modal .ck-op-elegir .ck-op-chip { all: unset; box-sizing: border-box; cursor: pointer; padding: 5px 12px; border-radius: 5px;
  font: 700 13px var(--ck2-f, 'CK Grenze', Georgia, serif); letter-spacing: .5px; color: #5a3a1c; background: linear-gradient(180deg, #f3e6c6, #d9c39a);
  border: 2px solid #8a6a3c; box-shadow: inset 0 -2px 0 rgba(0, 0, 0, .15); line-height: 1.2; }
#options-modal .ck-op-elegir .ck-op-chip:hover { filter: brightness(1.06); }
#options-modal .ck-op-elegir .ck-op-chip:focus-visible { outline: 2px solid #d9a441; outline-offset: 2px; }
#options-modal .ck-op-elegir .ck-op-chip.on { color: #fff3d8; background: linear-gradient(180deg, #a8382a, #7a2418); border-color: #4a140c; box-shadow: 0 0 0 2px #d9a441; }
body.ck-ui2 #options-modal .ck-dif button.on { outline: 3px solid #d9a441 !important; outline-offset: 1px; filter: brightness(1.18) saturate(1.2);
  box-shadow: 0 0 0 5px rgba(122, 36, 24, 0.35) !important; }
#options-modal .ck-op-fila { cursor: default; }
#options-modal .ck-op-fila .vol-val { min-height: 1em; }
#options-modal .ck-op-pie { display: flex; justify-content: center; margin: 4px 0 10px; }
body.ck-ui2 #options-modal .ck-dif button:not(.on) { opacity: 0.72; }`;
  document.head.appendChild(css);

  const ICO = n => `<img src="assets/UI/pix/${n}.png" class="px-ico" alt="">`;
  const divisor = t => { const d = document.createElement('div'); d.className = 'options-section-divider'; d.innerHTML = `<span>✦ ${t} ✦</span>`; return d; };
  const fila = (ico, nombre, sub, html, id) => {
    const f = document.createElement('div'); f.className = 'vol-row ck-op-fila'; if (id) f.id = id;
    f.innerHTML = `${ICO(ico)}<span class="vol-name">${nombre}<small>${sub}</small></span><div class="ck-op-ctl">${html}</div><span class="vol-val"></span>`;
    return f;
  };
  const elegir = (k, ops) => `<div class="ck-op-elegir" data-k="${k}">${ops.map(([v, t]) => `<button type="button" class="ck-op-chip" data-v="${v}">${t}</button>`).join('')}</div>`;
  const SINO = [['si', 'SÍ'], ['no', 'NO']];
  const pintar = () => {
    document.querySelectorAll('#options-modal .ck-op-elegir').forEach(g => {
      const k = g.dataset.k, v = typeof O[k] === 'boolean' ? (O[k] ? 'si' : 'no') : String(O[k]);
      g.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
    });
    const amb = document.getElementById('vol-amb'), ambv = document.getElementById('vol-amb-val');
    if (amb) { amb.value = Math.round(O.amb * 100); amb.style.setProperty('--fill', amb.value + '%'); if (ambv) ambv.textContent = amb.value + '%'; }
    const br = document.getElementById('ck-op-brillo'), brv = document.getElementById('ck-op-brillo-val');
    if (br) { br.value = O.brillo; br.style.setProperty('--fill', ((O.brillo - 60) / 80 * 100) + '%'); if (brv) brv.textContent = O.brillo + '%'; }
  };
  const armar = () => {
    const modal = document.getElementById('options-modal'); if (!modal || modal.querySelector('.ck-op-armado')) return;
    const card = modal.querySelector('.modal-card'); if (!card) return;
    const marca = document.createElement('i'); marca.className = 'ck-op-armado'; marca.hidden = true; card.appendChild(marca);
    // el nombre del juego y la explicación
    const cab = card.querySelector('.epitaph-header'); if (cab) cab.textContent = '✦ AJUSTES DE VALCAIRN ✦';
    const sub = card.querySelector('.modal-subtitle'); if (sub && !sub.classList.contains('keybind-instruction')) sub.textContent = 'Sonido, pantalla, juego y teclas, a tu gusto. Se guarda solo.';
    // SONIDO: el volumen del ambiente y el silencio de fondo
    const panel = card.querySelector('.volume-panel');
    if (panel) {
      const amb = document.createElement('label'); amb.className = 'vol-row'; amb.setAttribute('for', 'vol-amb');
      amb.innerHTML = `${ICO('fire')}<span class="vol-name">AMBIENTE<small>Viento, fuego, río, gente</small></span><input type="range" id="vol-amb" class="vol-slider" min="0" max="100" step="1" value="100"><span class="vol-val" id="vol-amb-val">100%</span>`;
      panel.appendChild(amb);
      panel.appendChild(fila('sound_off', 'DE FONDO', 'Callar al cambiar de pestaña', elegir('fondo', SINO)));
      const r = amb.querySelector('input');
      r.oninput = () => { O.amb = Number(r.value) / 100; guardar(); try { VS() && VS().apply(); } catch (e) {} pintar(); };
    }
    // PANTALLA y JUEGO, antes de las teclas
    const teclas = [...card.querySelectorAll('.options-section-divider')].find(d => /TECLAS/.test(d.textContent));
    const ancla = teclas || card.querySelector('.options-actions');
    const pan = document.createElement('div'); pan.className = 'volume-panel ck-op-panel';
    const br = document.createElement('label'); br.className = 'vol-row'; br.setAttribute('for', 'ck-op-brillo');
    br.innerHTML = `${ICO('bulb')}<span class="vol-name">BRILLO<small>Más claro o más oscuro</small></span><input type="range" id="ck-op-brillo" class="vol-slider" min="60" max="140" step="5" value="100"><span class="vol-val" id="ck-op-brillo-val">100%</span>`;
    pan.appendChild(br);
    pan.appendChild(fila('bolt', 'SACUDIDA', 'Golpes, jefes y derrumbes', elegir('sacudida', [['normal', 'NORMAL'], ['suave', 'SUAVE'], ['no', 'NADA']])));
    pan.appendChild(fila('dot', 'DESTELLOS', 'Fogonazos de la pantalla', elegir('destellos', SINO)));
    pan.appendChild(fila('sword', 'NÚMEROS DE DAÑO', 'Los -1, -2 sobre las bestias', elegir('numeros', SINO)));
    pan.appendChild(fila('target', 'MINIMAPA', 'El mapa redondo de arriba', elegir('minimapa', SINO)));
    const jue = document.createElement('div'); jue.className = 'volume-panel ck-op-panel';
    jue.appendChild(fila('copy', 'TEXTO', 'Velocidad de los diálogos', elegir('texto', [['lento', 'LENTO'], ['normal', 'NORMAL'], ['rapido', 'RÁPIDO'], ['ya', 'DE UNA']])));
    jue.appendChild(fila('bulb', 'AYUDAS', 'Carteles de cómo se juega', elegir('ayudas', SINO)));
    jue.appendChild(fila('save', 'AUTOGUARDADO', 'Guarda solo al avanzar y al cambiar de lugar', elegir('autoguardado', SINO)));
    const pie = document.createElement('div'); pie.className = 'ck-op-pie';
    pie.innerHTML = '<button type="button" class="dev-btn" id="ck-op-fabrica">VOLVER A LO DE FÁBRICA</button>';
    ancla.parentNode.insertBefore(divisor('PANTALLA'), ancla);
    ancla.parentNode.insertBefore(pan, ancla);
    ancla.parentNode.insertBefore(divisor('JUEGO'), ancla);
    ancla.parentNode.insertBefore(jue, ancla);
    ancla.parentNode.insertBefore(pie, ancla);
    const rb = br.querySelector('input');
    rb.oninput = () => { O.brillo = Number(rb.value); guardar(); brillo(); pintar(); };
    card.querySelectorAll('.ck-op-elegir').forEach(g => g.querySelectorAll('button').forEach(b => b.onclick = e => {
      e.preventDefault();
      const k = g.dataset.k; O[k] = typeof FABRICA[k] === 'boolean' ? b.dataset.v === 'si' : b.dataset.v;
      guardar(); aplicar(); pintar();
      try { sfx.fx('ui_click', 0.6); } catch (er) {}
    }));
    pie.querySelector('button').onclick = e => {
      e.preventDefault();
      Object.assign(O, FABRICA); guardar(); aplicar();
      try { VS() && VS().apply(); } catch (er) {}
      pintar();
    };
    pintar();
  };
  // en la pausa, "CONTINUAR" (no siempre hay batalla)
  const pausa = () => {
    const b = document.getElementById('btn-pause-resume'); if (!b) return;
    const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) if (/CONTINUAR BATALLA/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace('CONTINUAR BATALLA', 'CONTINUAR');
    const c = document.querySelector('#pause-modal .epitaph-header'); if (c && /PAUSA DE BATALLA/.test(c.textContent)) c.textContent = '✦ PAUSA ✦';
  };
  const todo = () => { try { armar(); pausa(); aplicar(); } catch (e) { console.warn('[opciones]', e); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', todo); else todo();
  window.addEventListener('load', () => { todo(); setTimeout(todo, 1500); });
  // cada vez que se abre el cuadro, al día (y la flecha enganchada a la escena nueva)
  const modal = document.getElementById('options-modal');
  if (modal) new MutationObserver(() => { if (modal.classList.contains('active')) { armar(); pintar(); } }).observe(modal, { attributes: true, attributeFilter: ['class'] });
  const ar0 = P.onAreaShown;
  P.onAreaShown = function () { const r = ar0 ? ar0.apply(this, arguments) : undefined; try { aplicar(); } catch (e) {} return r; };

  window.CK_OPCIONES = { O, FABRICA, aplicar };
})();
