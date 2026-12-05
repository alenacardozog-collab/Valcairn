'use strict';
/* Arreglos de las notas del 24/11, tanda 12d (notas_para_corregir (7).json): la Fosa, Urso, Garra Negra y el Claro.
   El número de la nota del dueño va entre paréntesis. En su propio archivo (con su comentario): ck_heroe_oso.js v14 (34: la
   charla final más larga y la pregunta; 35: Urso más fuerte; 36: los ojos rojos, el rugido de león y el tema de la pelea) y
   ck_jefes_especiales.js v4 (35: los jefes eligen el ataque según la distancia y no siempre en el mismo orden) y
   ck_lobo_medallon.js v2 (46: en el Claro salen más bestias y los hombres oso son más grandes que los lobos). Acá va lo nuevo:
   - (33) La Fosa: vencido Garra Negra, caen piedras del techo junto a la cama de paja de arriba a la izquierda y se abre un
     haz de luz desde arriba: por ahí se sale directo de la cueva, afuera (el Claro de las Bestias, junto a la boca de la cueva).
   - (34) Urso pregunta si se suma al bando (con dos botones) y el Libro de Héroes se maneja con el Maestre Eloy: al terminar de
     hablar con él en la biblioteca, se puede abrir el libro y cambiar de héroe (uno por vez; la historia sigue igual).
   - (34) Los héroes que se pueden jugar tienen su retrato cuando hablan (Lancent, Horos, Aby y Urso), aunque el diálogo no
     traiga cara.
   - (36) El tema nuevo de la pelea con Garra Negra (assets/Music/jefe_garra.mp3).
   - (32) El Claro (y la cueva y las Tierras): si la pantalla queda fundida a negro sin una escena, un diálogo ni un cambio
     de mapa en curso, a los 3 s se vuelve a ver (en la nube no se repitió: es un seguro).
   - (46) El Claro: los orcos, una vez vencidos, no vuelven a salir (ck_claro_orcos.js deja de traerlos).
   - (45) El Claro: después de la escena de la manada salen más hombres bestia (lobos, osos y huargos, de a dos o tres cada
     15 s desde los bordes del bosque, hasta siete a la vez) y van por el héroe.
   Va después de ck_notas_arreglos_9.js. Borrar su línea de index.html lo saca.
   (26/11, v2, visto en el video de las cinemáticas) La elección del juicio del Rey (ck_final.js) pasa las opciones como
   textos sueltos y los botones decían "undefined": ahora acepta textos o { t, d }.
   (29/11, v3, nota 10 de notas_para_corregir (9).json) El Libro de Héroes pasó al atril de la Biblioteca (ck_libro_heroes.js): Eloy
   ya no lo ofrece al terminar de hablar; la primera vez avisa que está en el atril. Sin ck_libro_heroes.js, como antes.
   (03/12, v4, pedido del dueño: "mejorá el cartel de toma de decisiones, cuando desterramos o eliminamos a Gaspar y el Rey,
   hacelo más acorde a la estética del juego"): la elección es ahora una ventana como las del juego (marco de piedra y madera
   con pergamino, la cinta "✦ DECISIÓN ✦" arriba, la pregunta en tinta), abajo al medio para que la escena se siga viendo,
   con las opciones en botones de piedra (lo que va entre paréntesis o en d, abajo y más chico) y su número en una teclita.
   La elegida brilla en dorado. Sin los emojis del texto (no van con el píxel). La de Gaspar (ck_capitulo3_castillo.js v6)
   usa esta misma. */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;
  const zona = S => (S && S.currentZoneKey && S.currentZoneKey()) || '';
  const area = S => (S && S.currentInterior ? S.currentInterior.area : null);
  const R = (a, b) => a + Math.random() * (b - a);
  const son = (k, v, o) => { try { return typeof sfx !== 'undefined' && sfx.fx(k, v, o); } catch (e) { return false; } };
  const guardar = S => { try { S.saveStory && S.saveStory(); } catch (e) {} };
  const fl = S => { const s = S && S.story; if (!s) return null; return (s.flags = s.flags || {}); };
  const E = () => window.CK_ESCENA;
  const esperar = ms => new Promise(r => setTimeout(r, ms));
  const ZFOSA = 'ed_cueva_fosa.main', CLARO = 'claro_de_las_bestias';

  // ------------------------------------------------------------------ una elección con botones (la del Rey, la de Gaspar, el Libro)
  // (v4) una ventana como las del juego: marco de piedra con pergamino, la cinta arriba y botones de piedra
  const arte = n => (window.CK_UI2_ARTE && window.CK_UI2_ARTE[n] ? 'url("' + window.CK_UI2_ARTE[n] + '")' : 'none');
  const CSS = () => `
#ck-elige-caja{position:absolute;left:50%;bottom:max(14px,7%);transform:translateX(-50%);z-index:9000;width:min(760px,calc(100% - 32px));box-sizing:border-box;
  padding:10px 26px 12px !important;text-align:center;font-family:var(--ck2-f,'CK Grenze'),Grenze,Georgia,serif;animation:ckeVa .35s cubic-bezier(.2,.9,.3,1.15)}
@keyframes ckeVa{from{opacity:0;transform:translate(-50%,24px) scale(.97)}to{opacity:1;transform:translate(-50%,0)}}
#ck-elige-caja .cke-cinta{display:inline-block;margin:0 0 2px;font:700 13px var(--ck2-f,'CK Grenze'),Grenze,serif;letter-spacing:2px;color:#2e1d14;line-height:1;
  border-style:solid;border-color:transparent;border-width:8px 40px 8px 16px;border-image:${arte('cinta')} 4 20 4 8 fill / 8px 40px 8px 16px stretch;image-rendering:pixelated;padding:0 6px}
body #ck-elige-caja h3#ck-elige-tit{position:static;transform:none;white-space:normal;margin:2px 0 10px !important;font-size:26px !important;letter-spacing:.3px !important;
  text-transform:none;color:#2e1d14 !important;text-shadow:0 1px 0 rgba(255,240,210,.6) !important}
body #ck-elige-caja #ck-elige{position:static;transform:none;display:flex;gap:14px;justify-content:center;flex-wrap:wrap}
body #ck-elige-caja #ck-elige button{position:relative;flex:1 1 230px;max-width:340px;min-width:0;min-height:58px;padding:2px 6px 4px !important;font-size:19px !important;line-height:1.15;cursor:pointer}
body #ck-elige-caja #ck-elige button .t{display:block}
body #ck-elige-caja #ck-elige button small{display:block;margin-top:2px;font:600 13px var(--ck2-f,'CK Grenze'),Grenze,serif;letter-spacing:.06em;color:#d9c39a;-webkit-text-fill-color:#d9c39a;text-shadow:0 1px 0 #1b1517}
body #ck-elige-caja #ck-elige button .n{position:absolute;left:-2px;top:-11px;min-width:22px;height:21px;line-height:16px;padding:0 4px;font:700 13px var(--ck2-f,'CK Grenze'),Georgia,serif;color:#ffe6a6;-webkit-text-fill-color:#ffe6a6;
  text-shadow:0 1px 0 #000;background:#2b1d16;border:2px solid #7a5434;box-shadow:inset 0 -2px 0 #120b08,0 1px 0 rgba(0,0,0,.4);border-radius:2px;box-sizing:border-box}
body #ck-elige-caja #ck-elige button.sel{filter:brightness(1.2) drop-shadow(0 3px 0 rgba(0,0,0,.45)) drop-shadow(0 0 9px rgba(255,214,130,.75)) !important;color:#ffe6a6 !important;-webkit-text-fill-color:#ffe6a6}
#ck-elige-caja .cke-ayuda{margin-top:8px;font:600 13px var(--ck2-f,'CK Grenze'),Grenze,serif;color:#6b4a1c;letter-spacing:.04em}
#ck-elige-caja .cke-ayuda b{display:inline-block;min-width:22px;padding:0 6px 1px;margin:0 2px;font-family:var(--ck2-f,'CK Grenze'),Georgia,serif;color:#ffe6a6;text-shadow:0 1px 0 #000;background:#2b1d16;border:2px solid #7a5434;box-shadow:inset 0 -2px 0 #120b08,0 1px 0 rgba(0,0,0,.4);border-radius:2px;box-sizing:border-box}
body:not(.ck-ui2) #ck-elige-caja{background:linear-gradient(180deg,#e2c596,#cfab74);border:4px solid #4a3324}
body:not(.ck-ui2) #ck-elige-caja #ck-elige button{background:#2e2522;color:#f3ead9;border:2px solid #8a7a6a}`;
  // sin emojis ni símbolos sueltos al principio (no van con el píxel); "texto (aclaración)" → la aclaración va abajo
  const limpiar = s => String(s == null ? '' : s).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '').trim();
  const partes = o => {
    if (typeof o !== 'string') return { t: limpiar(o.t), d: limpiar(o.d || '') };
    const m = /^(.*?)\s*\(([^)]+)\)\s*$/.exec(limpiar(o));
    return m ? { t: m[1], d: m[2] } : { t: limpiar(o), d: '' };
  };
  const escH = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const elegir = (S, titulo, ops) => new Promise(r => {
    let st = document.getElementById('ck-elige-css4');
    if (!st) { st = document.createElement('style'); st.id = 'ck-elige-css4'; document.head.appendChild(st); }
    st.textContent = CSS();
    ['ck-elige-caja', 'ck-elige', 'ck-elige-tit'].forEach(id => { const o = document.getElementById(id); if (o) o.remove(); });
    const host = document.fullscreenElement || document.getElementById('game-wrapper') || document.body;
    const caja = document.createElement('div'); caja.id = 'ck-elige-caja'; caja.className = 'ck-win';
    caja.innerHTML = '<div class="cke-cinta">✦ DECISIÓN ✦</div><h3 id="ck-elige-tit"></h3><div id="ck-elige"></div>' +
      '<div class="cke-ayuda"><b>←</b><b>→</b> elegir · <b>Enter</b> confirmar</div>';
    caja.querySelector('h3').textContent = limpiar(titulo);
    const box = caja.querySelector('#ck-elige');
    let sel = 0, listo = false;
    const bs = ops.map((o, i) => {
      const q = partes(o), b = document.createElement('button');
      b.type = 'button'; b.className = 'ck2-piedra';
      b.innerHTML = '<span class="n">' + (i + 1) + '</span><span class="t">' + escH(q.t) + '</span>' + (q.d ? '<small>' + escH(q.d) + '</small>' : '');
      b.onclick = () => fin(i); b.onmouseenter = () => { sel = i; pintar(); };
      box.appendChild(b); return b;
    });
    const pintar = () => bs.forEach((b, i) => b.classList.toggle('sel', i === sel));
    const tecla = ev => {
      if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') { sel = Math.max(0, sel - 1); pintar(); son('ui_hover', 0.4) || son('ui_click', 0.3); }
      else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') { sel = Math.min(ops.length - 1, sel + 1); pintar(); son('ui_hover', 0.4) || son('ui_click', 0.3); }
      else if (/^[1-9]$/.test(ev.key) && +ev.key <= ops.length) fin(+ev.key - 1);
      else if (ev.key === 'Enter' || ev.key === 't' || ev.key === 'T' || ev.key === ' ') fin(sel);
      else return;
      ev.preventDefault(); ev.stopPropagation();
    };
    const fin = i => { if (listo) return; listo = true; window.removeEventListener('keydown', tecla, true); caja.remove(); S._overlay = null; son('ui_click', 0.8); r(i); };
    host.appendChild(caja); pintar();
    S._overlay = 'ck_elige';
    if (S.player && S.player.setVelocity) S.player.setVelocity(0, 0);
    setTimeout(() => window.addEventListener('keydown', tecla, true), 250);
    window.CK_ELEGIR_ACTUAL = fin;           // (para las pruebas)
  });
  // (v4) con la elección abierta, Escape no hace nada (antes el juego buscaba una ventana "ck_elige" que no existe y fallaba)
  try {
    const co0 = P.closeOverlay;
    if (co0 && !co0._ckElige) { P.closeOverlay = function () { if (this._overlay === 'ck_elige') return; return co0.apply(this, arguments); }; P.closeOverlay._ckElige = true; }
  } catch (e) {}

  // ------------------------------------------------------------------ (33) la luz de la Fosa
  const LUZ = { x: 283, y: 242, salida: [262, 226, 306, 258] };
  const LLEGA_CLARO = { x: 344, y: 262 };
  const texRoca = S => {
    if (S.textures.exists('ck10_roca')) return;
    const W = 12, H = 10, cv = document.createElement('canvas'); cv.width = W * 3; cv.height = H;
    const g = cv.getContext('2d'), px = (f, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(f * W + x, y, w || 1, h || 1); };
    [[2, 1, 8, 8], [1, 2, 10, 6], [3, 2, 7, 7]].forEach(([x, y, w, h], f) => {
      px(f, '#1e1a18', x - 1, y, w + 2, h); px(f, '#1e1a18', x, y - 1, w, h + 2);
      px(f, '#6c6258', x, y, w, h); px(f, '#8a7e70', x, y, w - 2, Math.ceil(h / 2)); px(f, '#4a423c', x + 1, y + h - 2, w - 1, 2); px(f, '#a89a88', x + 1, y, 2, 1);
    });
    const t = S.textures.addCanvas('ck10_roca', cv); [0, 1, 2].forEach(f => t.add(f, 0, f * W, 0, W, H));
  };
  const texHaz = S => {
    if (S.textures.exists('ck10_haz')) return;
    const W = 64, H = 200, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    for (let y = 0; y < H; y++) {
      const k = y / H, ancho = 14 + k * 46, a = 0.05 + 0.3 * Math.pow(k, 1.4);
      const gr = g.createLinearGradient(W / 2 - ancho / 2, 0, W / 2 + ancho / 2, 0);
      gr.addColorStop(0, 'rgba(255,236,190,0)'); gr.addColorStop(0.5, `rgba(255,240,205,${a})`); gr.addColorStop(1, 'rgba(255,236,190,0)');
      g.fillStyle = gr; g.fillRect(W / 2 - ancho / 2, y, ancho, 1);
    }
    S.textures.addCanvas('ck10_haz', cv);
  };
  // el haz, el círculo de luz en el piso y las motas de polvo (anim: se abre de a poco)
  // la luz de verdad (el motor de luz de la cueva: si no, la penumbra la tapa): crece mientras se abre
  const LZ = window.CK_LUZ;
  if (LZ && LZ.fuente) LZ.fuente((S, out) => {
    const H = S._ck10Haz, a = area(S); if (!H || !a || zona(S) !== ZFOSA) return;
    const k = Math.min(1, (S.time.now - H.t0) / (H.anim ? 1600 : 1));
    out.push({ x: a.x + LUZ.x, y: a.y + LUZ.y - 10, c: [255, 236, 196], r: 40 + 95 * k, f: 0.95 * k });
  });
  const haz = (S, anim) => {
    const a = area(S); if (!a) return;
    texHaz(S);
    S._ck10Haz = { t0: S.time.now, anim: !!anim };
    const x = a.x + LUZ.x, y = a.y + LUZ.y;
    const h = S.add.image(x, y + 6, 'ck10_haz').setOrigin(0.5, 1).setBlendMode(Phaser.BlendModes.ADD).setDepth(y + 60).setScale(1.1, 1.25);
    const piso = S.add.ellipse(x, y, 74, 24, 0xffe6b0, 0.32).setBlendMode(Phaser.BlendModes.ADD).setDepth(7.7);
    const objs = [h, piso];
    if (anim) { h.setAlpha(0); piso.setAlpha(0); S.tweens.add({ targets: [h, piso], alpha: 1, duration: 1600, ease: 'Sine.easeIn' }); }
    S.tweens.add({ targets: h, alpha: { from: 1, to: 0.78 }, duration: 1800, yoyo: true, repeat: -1, delay: anim ? 1700 : 0 });
    const ev = S.time.addEvent({ delay: 260, loop: true, callback: () => {
      if (zona(S) !== ZFOSA) { ev.remove(); return; }
      const m = S.add.circle(x + R(-20, 20), y - R(20, 150), R(0.7, 1.4), 0xfff4d8, R(0.4, 0.8)).setBlendMode(Phaser.BlendModes.ADD).setDepth(y + 61);
      S.tweens.add({ targets: m, y: m.y + R(14, 40), x: m.x + R(-8, 8), alpha: 0, duration: R(1800, 3000), onComplete: () => m.destroy() });
    } });
    (a.objs = a.objs || []).push(...objs);
    // la salida: por la luz, afuera
    a.exits = a.exits || [];
    if (!a.exits.some(q => q.to === 'ck10_fosa_luz')) {
      const q = LUZ.salida;
      a.exits.push({ x: a.x + q[0], y: a.y + q[1], w: q[2] - q[0], h: q[3] - q[1], key: 'walk', to: 'ck10_fosa_luz', hint: '▲ Salir por la luz (afuera de la cueva)' });
    }
  };
  // (espera a que no haya otra escena: el lobo que devuelve el medallón, el cartel de un logro…)
  const abrirLuz = (S, intento) => {
    const f = fl(S); if (!f || f.fosa_luz || zona(S) !== ZFOSA || S._ck10Luz) return Promise.resolve();
    if (S._ckEscena || S.dialogOpen || S._overlay || S._lbEsc) {
      if ((intento || 0) < 80) S.time.delayedCall(600, () => abrirLuz(S, (intento || 0) + 1));
      return Promise.resolve();
    }
    S._ck10Luz = true; f.fosa_luz = 1; guardar(S);
    const a = area(S), Es = E();
    const caer = () => {
      texRoca(S);
      son('ck_derrumbe', 0.9) || son('ck_rocas_rodar', 0.8); S.cameras.main.shake(900, 0.008);
      for (let i = 0; i < 9; i++) S.time.delayedCall(i * 110, () => {
        const x = a.x + LUZ.x + R(-26, 26), y = a.y + LUZ.y + R(-6, 10);
        const r = S.add.image(x + R(-10, 10), y - 170, 'ck10_roca', i % 3).setScale(R(1.2, 2)).setDepth(y + 40).setAngle(R(0, 360));
        S.tweens.add({ targets: r, x, y, angle: r.angle + R(-200, 200), duration: R(420, 620), ease: 'Quad.easeIn', onComplete: () => {
          son('ck_piedra', 0.5, { rate: R(0.8, 1.2), minGap: 60 });
          for (let k = 0; k < 4; k++) {
            const d = S.add.circle(x + R(-8, 8), y + R(-2, 3), R(3, 6), 0x9a8a78, 0.5).setDepth(y + 41);
            S.tweens.add({ targets: d, y: d.y - R(6, 16), scale: 2.2, alpha: 0, duration: R(500, 900), onComplete: () => d.destroy() });
          }
          S.tweens.add({ targets: r, y: y - 4, duration: 110, yoyo: true, ease: 'Quad.easeOut' });
          S.tweens.add({ targets: r, alpha: 0, delay: 9000, duration: 1500, onComplete: () => r.destroy() });
        } });
      });
    };
    if (!Es || !Es.correr) { caer(); haz(S, true); return Promise.resolve(); }
    return Es.correr(S, async () => {
      S.player.setVelocity && S.player.setVelocity(0, 0);
      await Es.camara(S, LUZ.x, LUZ.y - 30, 900);
      son('ck_f_rugido_lejos', 0.5, { rate: 1.3 });
      await esperar(400);
      caer();
      await esperar(1500);
      son('ck_portal_abre', 0.35, { rate: 0.6 }) || son('magic', 0.3);
      haz(S, true);
      await esperar(1800);
      if (Es.globo) await Es.globo(S, S.player, 'Luz… ¡Por ahí se sale!', 1800, 44);
      Es.seguir(S);
    }).then(ok => { S._ck10Luz = false; if (ok === false && zona(S) === ZFOSA && !(area(S).exits || []).some(q => q.to === 'ck10_fosa_luz')) haz(S, false); })
      .catch(() => { S._ck10Luz = false; });
  };
  // al entrar a la Fosa con la luz ya abierta
  const a0 = P.onAreaShown;
  P.onAreaShown = function () {
    const r = a0 ? a0.apply(this, arguments) : undefined;
    try {
      const S = this, f = fl(S);
      if (zona(S) === ZFOSA && f && f.fosa_luz) S.time.delayedCall(200, () => { if (zona(S) === ZFOSA) haz(S, false); });
      // vencido Garra Negra antes de esto (o cortada la escena): la luz se abre al volver
      else if (zona(S) === ZFOSA && f && f.oso_garra && !f.fosa_luz) S.time.delayedCall(1500, () => abrirLuz(S));
      if (zona(S) === ZFOSA) precargar();
    } catch (e) { console.warn('[notas 10]', e); }
    return r;
  };
  const sw0 = P.switchInteriorArea;
  P.switchInteriorArea = function (nombre) {
    if (nombre === 'ck10_fosa_luz' && !this._doorTransition && this.ckEntrar) { son('ck_paso', 0.5); this.ckEntrar(CLARO, LLEGA_CLARO); return; }
    return sw0.apply(this, arguments);
  };

  // ------------------------------------------------------------------ (36) el tema de Garra Negra
  const precargar = () => {
    try {
      if (typeof music === 'undefined' || !music.audioElements || music.audioElements.jefe_garra !== undefined) return;
      const a = new Audio('assets/Music/jefe_garra.mp3');
      a.loop = true; a.preload = 'auto'; a.volume = music.enabled ? music.volume : 0;
      a.addEventListener('error', () => { if (music.audioElements.jefe_garra === a) music.audioElements.jefe_garra = null; });
      music.audioElements.jefe_garra = a;
    } catch (e) {}
  };
  const u0 = P.update;
  P.update = function () {
    const r = u0.apply(this, arguments);
    try {
      if (zona(this) === ZFOSA && this.enemies && (!this._ck10T || this.time.now > this._ck10T)) {
        this._ck10T = this.time.now + 500;
        this.enemies.getChildren().forEach(e => { if (e.active && e._ckGarraFinal && !e._ckTema) { precargar(); e._ckTema = 'jefe_garra'; } });
      }
    } catch (e) {}
    return r;
  };

  // ------------------------------------------------------------------ (34) los héroes con su retrato al hablar
  const CARAS = [[/^(lancent|sir lancent)\b/i, 'soldier'], [/^horos\b/i, 'wizard'], [/^aby\b/i, 'swordsman'], [/^urso\b/i, 'bear']];
  const od0 = P.openDialog;
  P.openDialog = function (name, lines, onEnd, face) {
    try {
      if (!face && typeof name === 'string') {
        const n = name.trim(), c = CARAS.find(q => q[0].test(n));
        let h = c ? c[1] : null;
        // el héroe que se juega, por su nombre (como lo dicen las escenas)
        if (!h && typeof HEROES !== 'undefined' && HEROES[this.playerHero] && n.toUpperCase().indexOf(HEROES[this.playerHero].name) === 0) h = this.playerHero;
        if (h && this.textures.exists(h + '_idle')) face = h + '_idle';
      }
    } catch (e) {}
    return od0.call(this, name, lines, onEnd, face);
  };

  // ------------------------------------------------------------------ (34) el Libro de Héroes, con el Maestre Eloy
  const esEloy = n => /^maestre eloy$|^eloy$/i.test(String(n || '').trim());
  const od1 = P.openDialog;
  P.openDialog = function (name, lines, onEnd, face) {
    try {
      const S = this;
      if (esEloy(name) && S._gameMode === 'campaign' && !S._ckEscena && /biblio|library/.test(zona(S)) && !(window.CK_LIBRE && CK_LIBRE())) {
        const fin0 = onEnd;
        onEnd = function () {
          const r = fin0 ? fin0.apply(this, arguments) : undefined;
          // (29/11, v3) el libro está en el atril (ck_libro_heroes.js): Eloy sólo lo recuerda, una vez
          if (window.CK_LIBRO_HEROES) {
            const f = (S.story.flags = S.story.flags || {});
            if (!f.libro_atril) { f.libro_atril = 1; S.time.delayedCall(300, () => { try { window.CK_SIN_CARTELES_API && CK_SIN_CARTELES_API.nota('El Libro de Héroes está en el atril de la Biblioteca: ahí se cambia de héroe.'); } catch (e) {} }); }
            return r;
          }
          S.time.delayedCall(250, () => {
            if (S.dialogOpen || S._ckEscena || S._overlay) return;
            elegir(S, 'El Libro de Héroes', [{ t: 'Abrir el libro', d: 'cambiar de héroe' }, { t: 'Ahora no', d: 'seguir' }]).then(i => { if (i === 0) abrirLibro(S); });
          });
          return r;
        };
      }
    } catch (e) {}
    return od1.call(this, name, lines, onEnd, face);
  };
  const abrirLibro = S => {
    if (!S.openHeroSelectionModal) return;
    S._ck10Eloy = true; S._overlay = 'ck_libro';
    if (S.player && S.player.setVelocity) S.player.setVelocity(0, 0);
    S.openHeroSelectionModal('eloy');
    try { if (S.selectHeroInModal) S.selectHeroInModal(S.playerHero); } catch (e) {}
    textosLibro(S);
  };
  // los carteles del libro, para este uso
  const textosLibro = S => {
    if (S.heroSelectionTargetMode !== 'eloy') return;
    const t = document.getElementById('hero-modal-title'), sub = document.getElementById('hero-modal-subtitle'), b = document.getElementById('hero-btn-confirm-text');
    if (t) t.textContent = 'EL LIBRO DE HÉROES';
    if (sub) sub.textContent = 'Maestre Eloy — elegí quién sigue la historia (uno por vez)';
    if (b) b.textContent = 'ELEGIR ESTE HÉROE';
  };
  const rn0 = P.refreshNewGameButton;
  if (rn0) P.refreshNewGameButton = function () { const r = rn0.apply(this, arguments); try { textosLibro(this); } catch (e) {} return r; };
  const cambiar = (S, h) => {
    if (!h || h === S.playerHero) return;
    const m = S._gameMode; S._gameMode = 'ck_eloy';
    try { S.switchHero(h); } finally { S._gameMode = m; }
    try { S.updateHUD && S.updateHUD(); } catch (e) {}
    try { if (window.CK_EQUIPO && CK_EQUIPO.pintar) CK_EQUIPO.pintar(S); } catch (e) {}
    guardar(S);
    const N = (typeof HEROES !== 'undefined' && HEROES[h] && HEROES[h].name) || h;
    const E2 = E(); if (E2 && E2.globo) E2.globo(S, S.player, h === 'bear' ? '¡GRRR! Acá estoy.' : '¡A la orden!', 1500, 44);
    S.createFloatingText(S.player.x, S.player.y - 64, '📖 ' + String(N).toUpperCase() + ' SE SUMA A LA HISTORIA', 0xfde68a);
  };
  const fin0 = P.finishHeroSelection;
  if (fin0) P.finishHeroSelection = function (hero) {
    if (this.heroSelectionTargetMode === 'eloy' || this._ck10Eloy) {
      this._ck10Eloy = false; if (this._overlay === 'ck_libro') this._overlay = null;
      const modal = document.getElementById('hero-selection-modal'); if (modal) modal.classList.remove('active');
      this.heroSelectionTargetMode = 'practice';
      cambiar(this, hero);
      return;
    }
    return fin0.apply(this, arguments);
  };
  const cerrar0 = P.closeHeroSelectionModal;
  if (cerrar0) P.closeHeroSelectionModal = function () { const r = cerrar0.apply(this, arguments); if (this._ck10Eloy) { this._ck10Eloy = false; this.heroSelectionTargetMode = 'practice'; if (this._overlay === 'ck_libro') this._overlay = null; } return r; };

  // ------------------------------------------------------------------ (45, 46) el Claro: los orcos no vuelven, las bestias sí
  const ZCLARO = 'ed_claro_de_las_bestias.main';
  const SALEN_B = [[160, 500], [420, 330], [700, 250], [1000, 300], [1300, 440], [560, 620]];
  const TIPOS_B = [['werewolf', 45], ['werebear', 25], ['warg', 30]];
  const vivo = e => e && e.active && !e.isDead;
  const esOrco = e => /^orc/.test((e && e.type) || '');
  const tipoB = () => { let r = Math.random() * 100; for (const [t, w] of TIPOS_B) { if ((r -= w) <= 0 && typeof ENEMY_TYPES !== 'undefined' && ENEMY_TYPES[t]) return t; } return 'werewolf'; };
  const odC = P.onEnemyDefeated;
  P.onEnemyDefeated = function (enemy) {
    try {
      const S = this, f = fl(S);
      if (f && zona(S) === ZCLARO && esOrco(enemy) && S._gameMode === 'campaign') {
        // (46) los orcos del Claro, vencidos, no vuelven a salir
        const quedan = S.enemies.getChildren().some(e => vivo(e) && e !== enemy && esOrco(e) && e.zone === ZCLARO);
        if (!quedan && !f.claro_sin_orcos) { f.claro_sin_orcos = 1; guardar(S); }
      }
    } catch (e) {}
    return odC ? odC.apply(this, arguments) : undefined;
  };
  const uC = P.update;
  P.update = function () {
    const r = uC.apply(this, arguments);
    try {
      const S = this;
      if (zona(S) !== ZCLARO || S._gameMode !== 'campaign' || !S.enemies || !S.player || S.isDead || (window.CK_LIBRE && CK_LIBRE())) return r;
      const f = fl(S); if (!f) return r;
      if (f.claro_sin_orcos && S._ckClaro) S._ckClaro.prox = 1e15;          // (ck_claro_orcos.js ya no trae más)
      // (45) después, más hombres bestia: cada tanto salen dos o tres de los bordes del bosque y van por el héroe
      const now = S.time.now;
      if (S._ck10C && S._ck10C.z !== S.currentInterior) S._ck10C = null;
      const C = S._ck10C || (S._ck10C = { z: S.currentInterior, prox: now + 12000 });
      if (now < C.prox || S._ckEscena || S.dialogOpen || S._lbEsc || S._lbManada || S._lbVolviendo) return r;
      C.prox = now + 15000;
      const bestias = S.enemies.getChildren().filter(e => vivo(e) && (!e.zone || e.zone === ZCLARO) && !esOrco(e));
      if (bestias.length >= 7) return r;
      const a = area(S), cam = S.cameras.main.worldView;
      const lugares = SALEN_B.map(([x, y]) => [a.x + x, a.y + y]).filter(([x, y]) => Math.hypot(x - S.player.x, y - S.player.y) > 260);
      const fuera = lugares.filter(([x, y]) => !Phaser.Geom.Rectangle.Contains(cam, x, y));
      const L = fuera.length ? fuera : lugares; if (!L.length) return r;
      const [sx, sy] = L[Math.floor(Math.random() * L.length)], n = 2 + (Math.random() < 0.5 ? 1 : 0);
      for (let i = 0; i < n; i++) {
        let wx = sx + R(-24, 24), wy = sy + R(-16, 16);
        try { const G = S.navGrid(true), c = S.navNearestCell(G, wx, wy, 8); if (c) { wx = G.x + c[0] * 8 + 4; wy = G.y + c[1] * 8 + 4; } } catch (e) {}
        const ya = S._ckPermitirBestias; S._ckPermitirBestias = true;
        let e = null; try { e = S.spawnEnemy(wx, wy - 26, tipoB()); } finally { S._ckPermitirBestias = ya; }
        if (!e) continue;
        if (S.placeEnemyClear && !S.placeEnemyClear(e)) { e.destroy(); continue; }
        e.zone = ZCLARO; e._ck10Manada = true;
        S.time.delayedCall(400 + i * 150, () => vivo(e) && S.alertEnemy && S.alertEnemy(e));
      }
      son('warg_howl', 0.45, { rate: R(0.8, 1.1) }) || son('beast_growl', 0.5);
    } catch (e) {}
    return r;
  };

  // ------------------------------------------------------------------ (32) el Claro (y la cueva): que no quede en negro
  // si la pantalla queda fundida a negro (la cámara o el cartel negro de las escenas del lobo) sin una escena, un diálogo ni
  // un cambio de mapa en curso, a los 3 s se vuelve a ver
  const NEGRO_Z = /^ed_(claro_de_las_bestias|cueva_galerias|cueva_grutas|cueva_fosa|tierras_orcas)\./;
  const uN = P.update;
  P.update = function () {
    const r = uN.apply(this, arguments);
    try {
      const S = this;
      if (S._gameMode !== 'campaign' || !NEGRO_Z.test(zona(S))) { S._ck10Negro = 0; return r; }
      const cam = S.cameras && S.cameras.main, fe = cam && cam.fadeEffect;
      const ng = document.getElementById('ck-lb-negro');
      const negroCam = !!(fe && fe.direction && fe.isComplete && fe.alpha > 0.95) || !!(fe && fe.direction && fe.isRunning && fe.progress >= 1);
      const negroDom = !!(ng && ng.isConnected && parseFloat(ng.style.opacity || '0') > 0.9);
      const ocupado = S._ckEscena || S.dialogOpen || S._doorTransition || S._overlay || S.isDead || document.querySelector('.ck-carga.on, #ck-carga.on, #ck-loading.on');
      if ((negroCam || negroDom) && !ocupado) {
        S._ck10Negro = S._ck10Negro || S.time.now;
        if (S.time.now - S._ck10Negro > 3000) {
          S._ck10Negro = 0;
          if (negroCam) cam.fadeIn(400, 0, 0, 0);
          if (negroDom) ng.style.opacity = '0';
          console.warn('[notas 10] la pantalla había quedado en negro en ' + zona(S));
        }
      } else S._ck10Negro = 0;
    } catch (e) {}
    return r;
  };

  window.CK_NOTAS_10 = { elegir, abrirLuz, haz, LUZ, cambiar, abrirLibro };
})();
