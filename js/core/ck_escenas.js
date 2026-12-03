'use strict';
/* Escenas cortas (02/11): lo que usan la intro de la posada, los eventos de la aldea y las charlas.
   - CK_ESCENA.correr(S, async () => {...}): franjas negras arriba y abajo, el HUD se esconde, el héroe no se mueve ni pelea.
   - actor / caminar / globo / dialogo / camara / esperar: piezas para armar la escena.
   - globo(): un globito chico sobre la cabeza (no los carteles grandes que el dueño sacó en ck_sin_carteles.js).
   No cambia nada por sí solo: lo usan ck_intro.js, ck_gente.js y ck_heroes_npc.js. Borrar su línea apaga esos tres.
   (23/11, v4) El seguro de los 90 s ya no cuenta el tiempo con un diálogo abierto (las escenas largas no se cortan si se lee
   despacio).
   (25/11, v5, notas 34 y 10 del dueño: "cuidado con los NPC que atraviesan partes que no deberían, ten mucho cuidado en las
   cinemáticas" y "el Capitán Bruno atraviesa objetos en esta animación"): los actores de las escenas se paraban con el borde
   de abajo del cuadro en el punto pedido, pero los dibujos de 100×100 (soldados, caballeros, Bruno, el Rey…) tienen los pies
   a la mitad del cuadro: quedaban dibujados unos 55 px más arriba de donde estaban (Bruno y los soldados caminaban por el
   foso, sobre las paredes…). Ahora cada actor se para con SUS PIES en el punto (se mide el primer cuadro del dibujo) y el
   globito sale sobre su cabeza. Y al caminar, si la línea recta pasa por algo que choca (un pozo, un carro, una pared), van
   por el camino libre del mapa (el mismo que usan los guardias y las bestias), siempre que el rodeo no sea mucho más largo.
   (01/12, v6, pedido del dueño: "cuando estoy en medio de la cinemática y le doy salir al juego me manda al menú principal
   pero el juego sigue andando"): al salir al menú la escena seguía detrás (la cámara entraba a la taberna, sonaban el fuego
   y los globitos). Ahora salir al menú CORTA las escenas: las piezas que estaban esperando (esperar, caminar, globo,
   diálogo, cámara) no vuelven nunca y las que se llamen estando en el menú no hacen nada; los personajes y globitos de la
   escena se borran y los temporizadores que se armaron durante la escena se cancelan. Al empezar o continuar una partida
   todo vuelve a andar. */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;

  // ------------------------------------------------------------------ franjas y HUD
  const css = () => {
    if (document.getElementById('ck-escena-css')) return;
    const st = document.createElement('style');
    st.id = 'ck-escena-css';
    st.textContent = `
.ck-franja { position: absolute; left: 0; right: 0; height: 0; background: #000; z-index: 8000; pointer-events: none; transition: height .45s ease; }
.ck-franja.arriba { top: 0; } .ck-franja.abajo { bottom: 0; }
.ck-franja.on { height: min(7vh, 60px); }
/* el cuadro de diálogo queda arriba de la franja de abajo, entero (antes la franja le tapaba el último renglón) */
body.ck-escena #ck-dialog { bottom: calc(min(7vh, 60px) + 8px) !important; z-index: 8001 !important; transition: bottom .45s ease, opacity .2s; }
body.ck-escena .ck2-hud, body.ck-escena #ck-minimapa, body.ck-escena #ck-objective, body.ck-escena .in-game-hud,
body.ck-escena #ck-prompt, body.ck-escena #ck-ayuda, body.ck-escena #ck-nota { opacity: 0 !important; transition: opacity .3s; }`;
    document.head.appendChild(st);
  };
  const anfitrion = () => document.fullscreenElement || document.getElementById('game-wrapper') || document.body;
  const franjas = on => {
    css();
    ['arriba', 'abajo'].forEach(k => {
      let f = document.querySelector('.ck-franja.' + k);
      if (!f) { f = document.createElement('div'); f.className = 'ck-franja ' + k; }
      if (f.parentElement !== anfitrion()) anfitrion().appendChild(f);
      requestAnimationFrame(() => f.classList.toggle('on', on));
    });
  };

  // mientras corre una escena el héroe se queda quieto y no pelea
  const mov0 = P.handlePlayerMovement;
  P.handlePlayerMovement = function () {
    if (this._ckEscena && this.player) {
      this.player.setVelocity(0, 0);
      if (!this._ckEscenaAnim) {
        const k = this.playerHero + '_idle';
        if (this.anims.exists(k)) this.player.play(k, true);
      }
      return;
    }
    return mov0.apply(this, arguments);
  };
  const lock0 = P.combatLocked;
  P.combatLocked = function () { return !!this._ckEscena || lock0.apply(this, arguments); };

  // ------------------------------------------------------------------ (v6) salir al menú corta las escenas
  let VUELTA = 0, MENU = false;
  const ACT = new Set(), EVS = new Set(), CORTES = new Set();
  const nunca = () => new Promise(() => {});
  const vale = g => g === VUELTA && !MENU;
  const enMenu = S => { if (MENU && S && S.gameStarted) MENU = false; return MENU; };
  // los temporizadores de Phaser que se arman mientras corre una escena quedan anotados (para cancelarlos al salir)
  const anotar = S => {
    const T = S && S.time; if (!T || T._ckAnota) return;
    const ae = T.addEvent;
    T.addEvent = function () {
      const ev = ae.apply(this, arguments);
      try {
        if (S._ckEscena && ev) {
          EVS.add(ev);
          if (EVS.size > 400) EVS.forEach(e => { if (!e.loop && e.hasDispatched) EVS.delete(e); });
        }
      } catch (e) {}
      return ev;
    };
    T._ckAnota = true;
  };
  const cortar = S => {
    VUELTA++; MENU = true;
    CORTES.forEach(f => { try { f(); } catch (e) {} }); CORTES.clear();
    EVS.forEach(ev => { try { ev.remove(false); } catch (e) {} }); EVS.clear();
    ACT.forEach(o => { try { if (o && o.active !== false && o.scene) { if (S && S.tweens) S.tweens.killTweensOf(o); o.destroy(); } } catch (e) {} });
    ACT.clear();
    try { const cam = S.cameras.main; if (cam.panEffect) cam.panEffect.reset(); if (cam.zoomEffect) cam.zoomEffect.reset(); } catch (e) {}
    if (S) { S._ckEscena = false; S._ckEscenaAnim = false; }
  };

  // ------------------------------------------------------------------ piezas
  const esperar = ms => { if (MENU) return nunca(); const g = VUELTA; return new Promise(r => setTimeout(() => { if (vale(g)) r(); }, ms)); };
  const area = S => (S.currentInterior ? S.currentInterior.area : { x: 0, y: 0 });
  /** Animaciones idle/walk para una textura recoloreada a partir de las de otra (mismos cuadros). */
  const animsDe = (S, tex, base) => {
    ['idle', 'walk'].forEach(q => {
      const k = tex + '_' + q, b = S.anims.get(base + '_' + q);
      if (S.anims.exists(k) || !b) return;
      S.anims.create({ key: k, frames: b.frames.map(f => ({ key: tex, frame: f.frame.name })), frameRate: b.frameRate, repeat: -1 });
    });
  };
  /** Copia una hoja de 32×32 cambiando colores (fn(r,g,b) -> [r,g,b] o null). */
  const recolor = (S, de, a, fn) => {
    if (S.textures.exists(a) || !S.textures.exists(de)) return;
    const img = S.textures.get(de).getSourceImage();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height), px = d.data;
    for (let i = 0; i < px.length; i += 4) if (px[i + 3]) { const o = fn(px[i], px[i + 1], px[i + 2]); if (o) { px[i] = o[0]; px[i + 1] = o[1]; px[i + 2] = o[2]; } }
    g.putImageData(d, 0, 0);
    S.textures.addSpriteSheet(a, c, { frameWidth: 32, frameHeight: 32 });
  };
  // (v5) dónde tiene los pies y la cabeza un dibujo (fila más baja y más alta con color del primer cuadro, de 0 a 1)
  const medidas = {};
  const medir = f => {
    try {
      const k = f.texture.key + '#' + f.name; if (medidas[k] !== undefined) return medidas[k];
      const img = f.source && f.source.image, w = f.cutWidth, h = f.cutHeight; if (!img || !w || !h) return (medidas[k] = null);
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, f.cutX, f.cutY, w, h, 0, 0, w, h);
      const d = g.getImageData(0, 0, w, h).data; let top = -1, bot = -1;
      for (let y = 0; y < h && top < 0; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { top = y; break; }
      for (let y = h - 1; y >= 0 && bot < 0; y--) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { bot = y; break; }
      return (medidas[k] = top < 0 ? null : { pie: Math.min(1, (bot + 1) / h), cab: top / h });
    } catch (e) { return null; }
  };
  /** Un personaje de la aldea (hoja npcN de 32×32) parado con los pies en (x, y) del área actual. */
  const actor = (S, tex, x, y, o = {}) => {
    const a = o.mundo ? { x: 0, y: 0 } : area(S);
    const sp = S.add.sprite(a.x + x, a.y + y, tex).setOrigin(0.5, 1).setScale(o.escala || (S.currentInterior ? 1.5 : 1.3)).setDepth(a.y + y);
    ACT.add(sp); sp.once('destroy', () => ACT.delete(sp));        // (v6) si se sale al menú en medio, se borra
    const m = medir(sp.frame);                                     // (v5) con los pies en el punto, no el borde del cuadro
    if (m && m.pie < 0.97) { sp.setOrigin(0.5, m.pie); sp._ckCab = m.cab; }
    const base = o.anim || tex.replace(/_villager$/, '');
    sp._ckAnim = base;
    if (S.anims.exists(base + '_idle')) sp.play(base + '_idle');
    if (o.flip) sp.setFlipX(true);
    return sp;
  };
  // (v5) el camino libre de (x0, y0) a (x1, y1), en el mundo: null si la recta está libre (o si el rodeo no conviene)
  const rodeo = (S, x0, y0, x1, y1) => {
    try {
      if (!S.navLineFree || !S.navPath || S._ckSinRodeo) return null;
      const d = Math.hypot(x1 - x0, y1 - y0); if (d < 40) return null;
      const k0 = 12 / d, k1 = 1 - 12 / d;
      if (S.navLineFree(x0 + (x1 - x0) * k0, y0 + (y1 - y0) * k0, x0 + (x1 - x0) * k1, y0 + (y1 - y0) * k1)) return null;
      const P = S.navPath(x0, y0, x1, y1, 6000); if (!P || P.length < 2) return null;
      const pts = P.map(q => (Array.isArray(q) ? q : [q.x, q.y]));
      let L = 0, px = x0, py = y0; pts.forEach(([qx, qy]) => { L += Math.hypot(qx - px, qy - py); px = qx; py = qy; });
      if (L > d * 2.2 + 60) return null;
      pts[pts.length - 1] = [x1, y1];
      return pts;
    } catch (e) { return null; }
  };
  /** Camina hasta (x, y) del área (o del mundo con o.mundo). */
  const caminar = (S, sp, x, y, vel = 42, o = {}) => enMenu(S) ? nunca() : new Promise(r0 => {
    const g = VUELTA, r = () => { if (vale(g)) r0(); };
    if (!sp || !sp.active) return r();
    const a = o.mundo ? { x: 0, y: 0 } : area(S), tx = a.x + x, ty = a.y + y;
    // (v5) por el camino libre, de a tramos
    const ruta = o.recto ? null : rodeo(S, sp.x, sp.y, tx, ty);
    if (ruta) {
      const b0 = sp._ckAnim;
      if (b0 && S.anims.exists(b0 + '_walk')) sp.play(b0 + '_walk', true);
      const tramo = i => {
        if (!sp.active) return r();
        if (i >= ruta.length) { if (b0 && S.anims.exists(b0 + '_idle')) sp.play(b0 + '_idle', true); return r(); }
        const [qx, qy] = ruta[i], dd = Phaser.Math.Distance.Between(sp.x, sp.y, qx, qy);
        if (Math.abs(qx - sp.x) > 1) sp.setFlipX(qx < sp.x);
        S.tweens.add({ targets: sp, x: qx, y: qy, duration: Math.max(30, (dd / vel) * 1000), onUpdate: () => sp.setDepth(sp.y), onComplete: () => tramo(i + 1) });
      };
      return tramo(0);
    }
    const d = Phaser.Math.Distance.Between(sp.x, sp.y, tx, ty);
    if (Math.abs(tx - sp.x) > 1) sp.setFlipX(tx < sp.x);
    const b = sp._ckAnim;
    if (b && S.anims.exists(b + '_walk')) sp.play(b + '_walk', true);
    S.tweens.add({
      targets: sp, x: tx, y: ty, duration: Math.max(60, (d / vel) * 1000),
      onUpdate: () => sp.setDepth(sp.y),
      onComplete: () => { if (b && S.anims.exists(b + '_idle')) sp.play(b + '_idle', true); r(); }
    });
  });
  /** Globito chico arriba de alguien (sprite con los pies en su y). Se va solo. */
  const globo = (S, sp, texto, ms = 2600, alto) => enMenu(S) ? nunca() : new Promise(r0 => {
    const g = VUELTA, r = () => { if (vale(g)) r0(); };
    if (!sp || !sp.active) return r();
    const t = S.add.text(0, 0, texto, {
      fontFamily: "'CK Grenze', Georgia, serif", fontSize: '10px', fontStyle: '600', color: '#2b1a0e',
      backgroundColor: 'rgba(243,230,200,0.93)', padding: { x: 4, y: 2 }, wordWrap: { width: 130 }, align: 'center'
    }).setOrigin(0.5, 1).setDepth(29400).setResolution(4).setAlpha(0);
    ACT.add(t); t.once('destroy', () => ACT.delete(t));
    const h = alto || (sp._ckCab !== undefined ? (sp.originY - sp._ckCab) * sp.displayHeight + 6 : sp.displayHeight ? sp.displayHeight * 0.92 : 40);   // (v5) sobre la cabeza
    const pos = () => { if (sp.active) t.setPosition(Math.round(sp.x), Math.round(sp.y - h)); };
    pos();
    const ev = S.time.addEvent({ delay: 30, loop: true, callback: pos });
    EVS.add(ev);
    S.tweens.add({ targets: t, alpha: 1, duration: 140 });
    S.time.delayedCall(ms, () => {
      S.tweens.add({ targets: t, alpha: 0, duration: 200, onComplete: () => { ev.remove(); EVS.delete(ev); t.destroy(); r(); } });
    });
  });
  /** Diálogo de la historia: termina cuando el jugador lo cierra. */
  const dialogo = (S, nombre, lineas, cara) => enMenu(S) ? nunca() : new Promise(r0 => {
    const g = VUELTA, r = () => { if (vale(g)) r0(); };
    let listo = false;
    const fin = () => { if (!listo) { listo = true; clearInterval(iv); r(); } };
    S.openDialog(nombre, lineas, fin, cara);
    // si el diálogo se cierra sin terminar (cambio de zona, menú), la escena sigue igual
    const iv = setInterval(() => { if (!S.dialogOpen || !S._dlg) fin(); }, 300);
  });
  /** Lleva la cámara a (x, y) del área; seguir(S) la devuelve al héroe. */
  const camara = (S, x, y, ms = 900) => enMenu(S) ? nunca() : new Promise(r0 => {
    const g = VUELTA, r = () => { if (vale(g)) r0(); };
    const a = area(S), cam = S.cameras.main;
    cam.stopFollow();
    let listo = false;
    const fin = () => { if (!listo) { listo = true; r(); } };
    cam.pan(a.x + x, a.y + y, ms, 'Sine.easeInOut', false, (c, p) => { if (p >= 1) fin(); });
    setTimeout(fin, ms + 400);
  });
  const seguir = S => { if (S.player) S.cameras.main.startFollow(S.player, true, 0.09, 0.09); };

  const correr = async (S, fn) => {
    if (!S || S._ckEscena || enMenu(S)) return false;
    anotar(S);
    const g = VUELTA;
    S._ckEscena = true;
    css();
    document.body.classList.add('ck-escena');
    franjas(true);
    // seguro: si algo de la escena se cuelga (se cambió de zona a la mitad, por ejemplo), a los 90 s se suelta sola
    // y si el héroe cambia de zona en el medio, la escena se corta ahí (no queda congelado en otro mapa)
    const z0 = S.currentZoneKey ? S.currentZoneKey() : '';
    let iv;
    const cambio = new Promise(r => { iv = setInterval(() => { if (S.currentZoneKey && S.currentZoneKey() !== z0) r(); }, 250); });
    let completa = false;
    // (23/11, v4) los 90 s cuentan sólo mientras no hay un diálogo abierto: una escena larga que alguien lee despacio (el
    // ritual del monolito del Capítulo 3) ya no se corta en la mitad
    let iv2, quieto = 0;
    const seguro = new Promise(r => { iv2 = setInterval(() => { if (!(S.dialogOpen && S._dlg)) quieto += 250; if (quieto >= 90000) r(); }, 250); });
    let corte; const cortada = new Promise(r => { corte = r; CORTES.add(r); });
    try { await Promise.race([fn().then(() => { completa = true; }), cambio, seguro, cortada]); } catch (e) { console.warn('[escena]', e); }
    clearInterval(iv); clearInterval(iv2); CORTES.delete(corte);
    if (g !== VUELTA) return nunca();          // (v6) se salió al menú: quien la llamó tampoco sigue
    franjas(false);
    document.body.classList.remove('ck-escena');
    if (S.dialogOpen && S._dlg) { /* el diálogo se cierra solo */ }
    seguir(S);
    S._ckEscena = false;
    S._ckEscenaAnim = false;
    return completa;
  };

  // (v6) salir al menú corta las escenas; empezar o continuar vuelve a dejarlas andar
  const menu0 = P.returnToStartMenu;
  // y mientras se está en el menú el mundo de atrás queda quieto (lo que iba volando, como un cohete de la fiesta, no
  // explota en el menú)
  if (menu0) P.returnToStartMenu = function () {
    try { cortar(this); } catch (e) {}
    const r = menu0.apply(this, arguments);
    try { this.time.paused = true; this.tweens.pauseAll(); this._ckMenuPausa = true; } catch (e) {}
    return r;
  };
  ['startCampaign', 'startPractice'].forEach(k => {
    const f0 = P[k];
    if (f0) P[k] = function () {
      MENU = false;
      if (this._ckMenuPausa) { this._ckMenuPausa = false; try { this.time.paused = false; this.tweens.resumeAll(); } catch (e) {} }
      return f0.apply(this, arguments);
    };
  });

  // si la escena se corta por cambiar de zona o salir al menú, no queda trabada
  const fin0 = P.endStory;
  P.endStory = function () { this._ckEscena = false; document.body.classList.remove('ck-escena'); franjas(false); return fin0 ? fin0.apply(this, arguments) : undefined; };

  // sin cara (un cartel, un objeto): el retrato del diálogo queda vacío en vez de mostrar la cara del anterior
  const VACIA = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGBgAAAABQABpfZFQAAAAABJRU5ErkJggg==';
  const abrir0 = P.openDialog;
  P.openDialog = function (name, lines, onEnd, face) {
    const r = abrir0.apply(this, arguments);
    if (!face) { const im = document.querySelector('#ck-dialog .ck-dlg-portrait'); if (im) im.src = VACIA; }
    return r;
  };

  window.CK_ESCENA = { correr, esperar, actor, caminar, globo, dialogo, camara, seguir, recolor, animsDe, franjas, area, medir,
    enMenu: () => MENU, vuelta: () => VUELTA };
})();
