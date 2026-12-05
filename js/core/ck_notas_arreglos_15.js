'use strict';
/* Arreglos de las notas del 30/11 (notas_para_corregir (11).json), los que no tienen archivo propio (30/11):
   - (7) LO QUE AGARRÁS, SOBRE LA CABEZA (v2, 04/12: el dueño lo quiso otra vez al costado derecho; ver AVISO_CABEZA): "los ítems que tomemos y recojamos o tengamos saldrán sobre nuestra cabeza, no muy
     alejados del sprite": el aviso de lo que se agarra (pociones, monedas, llaves, trofeos…) ya no sale abajo a la derecha de la
     pantalla: sale chiquito justo arriba de la cabeza del héroe y lo sigue. Los textos que otros archivos ponían "arriba del
     héroe" con distancias distintas (de 34 a 86 px, según el archivo) quedan pegados a la cabeza de verdad (la medida de
     ck_flecha_heroe.js), uno arriba del otro si salen dos.
   - (14) EL PATIO DE ARMAS SIN BRUNO: desde la expulsión hasta el final del Capítulo 3 el Capitán Bruno no está en el patio de
     armas (está con sus hombres en el bosque y después llega con refuerzos a la muralla).
   - (12) SIR GASPAR, FUERA DEL GRAN SALÓN: desde la expulsión, el consejero ya no espera a la derecha del trono (sólo aparece en
     la escena de Morvane); el lancero vuelve a su lugar.
   - (11) LA BIBLIOTECA, CERRADA HASTA HABLAR CON EL REY: mientras el castillo está tomado y hasta que el Rey da el cristal en sus
     aposentos, la puerta de la biblioteca del Gran Salón no se abre.
   - (17) EN LA MURALLA LOS ENEMIGOS AL TAMAÑO DE LA GENTE: la gente de la muralla va a 1,75 (como adentro de las casas) y las
     bestias quedaban a 1,2 (se veían chiquitas): ahora la muralla tiene su escala en ck_escala_mapas.js (×1,46), así que el héroe
     sigue igual y las bestias crecen a la par (el pie, igual).
   - (26) EL INVENTARIO CON LA I: abre el mapa (M) directo en la solapa Inventario; otra vez I lo cierra. La solapa dice "I".
   - (28, 43) EL PASO DEL ESTE DE SAN ROQUE, ABIERTO: desde que se puede ir al campamento de Bruno la primera vez (el interludio
     del Capítulo 2, paso 5) ya no están la barricada ni el soldado: se pasa siempre al Bosque de la Frontera.
   - (44) DEL CAMINO A SAN ROQUE POR TODO EL BORDE: la salida de arriba del Camino al Castillo ocupa todo el pasto abierto de
     arriba (de 1040 a 1300; antes, 120 px).
   - (36) LA PIRUETA DE ABY NO ATRAVIESA PAREDES: el salto girando (E) se frena contra lo sólido (paredes, muebles, cercos,
     agua) en vez de pasar del otro lado.
   - (41) LAS BATALLAS MASIVAS DAN 90 % MENOS: los orcos de la batalla de Bruno (y los de cualquier batalla marcada así) dejan
     un décimo de la experiencia y del oro; los jefes, lo de siempre.
   - (42, 40) LA BATALLA DEL SENDERO, CON LLUVIA Y SU MÚSICA: mientras dura la batalla de Bruno llueve; durante sus escenas suena
     la música del modo práctica y al pelear, la de la batalla.
   - (35) LA FORTALEZA ORCA: los orcos no se tiran encima apenas se entra: patrullan, y el primero que te ve grita "¡Una intrusa!"
     (o "¡Un intruso!") y ahí vienen todos. Si les pegás antes, se dan cuenta enseguida.
   - (25) SAN ROQUE CON MÁS MÚSICA: además de la canción del pueblo, dos temas nuevos del mismo estilo (assets/Music/pueblo_1.mp3
     y pueblo_2.mp3, ElevenLabs: laúd, flauta, arpa, violín); cada visita elige uno y cada cuatro minutos cambia a otro.
   Va al final de index.html (después de ck_notas_arreglos_14.js). Borrar su línea saca todo esto. */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;
  const zona = S => (S && S.currentZoneKey && S.currentZoneKey()) || '';
  const st = S => (S && S._gameMode === 'campaign' && S.story) || null;
  const fl = s => (s && (s.flags = s.flags || {})) || {};
  const area = S => S && S.currentInterior && S.currentInterior.area;
  const son = (k, v, o) => { try { return typeof sfx !== 'undefined' && sfx.fx(k, v, o); } catch (e) { return false; } };
  const nota = t => { try { window.CK_SIN_CARTELES_API && CK_SIN_CARTELES_API.nota(t); } catch (e) {} };
  const E = () => window.CK_ESCENA;
  const dama = S => S.playerHero === 'swordsman';
  const pies = S => { const p = S.player; return p.body ? { x: p.body.center.x, y: p.body.bottom } : { x: p.x, y: p.y }; };

  // ================================================================== (7) la cabeza del héroe
  const cabeza = S => {
    const p = S.player, f = pies(S), FH = window.CK_FLECHA_HEROE;
    let y = null, x = f.x;
    try { const fila = FH && FH.cabeza ? FH.cabeza(S) : null; if (fila !== null && fila !== undefined) y = p.y - (p.displayOriginY - fila) * p.scaleY; if (FH && FH.medioX) x = FH.medioX(S, f); } catch (e) {}
    if (y === null) y = f.y - 30 * Math.abs(p.scaleY || 1.2) / 1.2;
    return { x, y };
  };
  window.CK_CABEZA = cabeza;
  // los textos "arriba del héroe": pegados a la cabeza, conservando el orden (el que iba más arriba, más arriba)
  const ft0 = P.createFloatingText;
  P.createFloatingText = function (x, y, msg, color) {
    try {
      const p = this.player;
      if (p && p.active && typeof x === 'number' && typeof y === 'number' && Math.abs(x - p.x) < 3 && y < p.y - 20 && y > p.y - 110) {
        const off = p.y - y, c = cabeza(this);
        arguments[0] = c.x; arguments[1] = c.y - 7 - Math.max(0, off - 46) * 0.6;
      }
    } catch (e) {}
    return ft0.apply(this, arguments);
  };
  // el aviso de lo que se agarra (ck_textos.js, #ck-recoge): arriba de la cabeza, siguiendo al héroe
  const cssCabeza = () => {
    if (document.getElementById('ck15-css')) return;
    const x = document.createElement('style'); x.id = 'ck15-css';
    x.textContent = `#ck-recoge.ck15 { right: auto !important; bottom: auto !important; transform: translate(-50%, -100%) !important; align-items: center !important; gap: 3px !important; }
#ck-recoge.ck15 .it { min-width: 0 !important; padding: 2px 9px 3px 3px !important; gap: 6px !important; font-size: 13px !important; border-right: 0 !important;
  background: rgba(14,10,12,.82) !important; border: 1px solid rgba(0,0,0,.6); border-bottom: 2px solid var(--ckr-c, #e2b04a) !important; border-radius: 3px; }
#ck-recoge.ck15 .it .ic { flex-basis: 20px !important; width: 20px !important; height: 20px !important; }
#ck-recoge.ck15 .it .ic img { inset: 1px !important; width: 16px !important; height: 16px !important; }
#ck-recoge.ck15 .it.va { transform: translateY(-10px) !important; }
@keyframes ck15Sube { from { opacity: 0; transform: translateY(8px) scale(.9); } to { opacity: 1; transform: none; } }
#ck-recoge.ck15 .it { animation: ck15Sube .25s ease-out both !important; }`;
    document.head.append(x);
  };
  // (v2, 04/12, pedido del dueño: "las monedas y la experiencia que ganamos salen encima del personaje; ponelas al costado
  // derecho como estaba antes") el aviso vuelve a su lugar de ck_textos.js (abajo a la derecha). Poner true lo devuelve arriba
  // de la cabeza.
  const AVISO_CABEZA = false;
  const ponerAviso = S => {
    const c = document.getElementById('ck-recoge');
    if (!c || !S.player || !S.cameras) return;
    cssCabeza();
    if (!c.classList.contains('ck15')) c.classList.add('ck15');
    const cam = S.cameras.main, cv = S.game.canvas, r = cv.getBoundingClientRect(), host = c.parentElement;
    if (!host) return;
    const hr = host.getBoundingClientRect(), k = r.width / S.scale.width, h = cabeza(S);
    const sx = r.left - hr.left + (cam.x + (h.x - cam.worldView.x) * cam.zoom) * k;
    const sy = r.top - hr.top + (cam.y + (h.y - cam.worldView.y) * cam.zoom) * k - 10;
    c.style.left = Math.round(sx) + 'px'; c.style.top = Math.round(sy) + 'px';
  };

  // ================================================================== (14) el Capitán Bruno fuera del patio de armas en el Cap. 3
  const enCap3 = s => { const f = fl(s), n = f.c3 || 0; return n >= 1 && n <= 8 && !f.cap3_fin; };
  if (typeof STORY_NPCS !== 'undefined') {
    const CAP = STORY_NPCS.find(n => n.id === 'captain');
    if (CAP) {
      const d = Object.getOwnPropertyDescriptor(CAP, 'zone'), g0 = d && d.get ? d.get : null;
      let zv = d && !d.get ? d.value : undefined;
      Object.defineProperty(CAP, 'zone', { configurable: true, enumerable: true,
        get() { const S = window.activeGameScene, s = S && S.story; if (s && enCap3(s)) return '-'; return g0 ? g0.call(CAP) : zv; },
        set(v) { zv = v; } });
    }
  }
  const sinBrunoArmas = S => {
    if (zona(S) !== 'castle.training' || !enCap3(st(S))) return;
    // su dibujo es una persona del mapa (g_knight, el único caballero del patio de armas): se esconde
    S.children.list.forEach(o => { if (o && o.active && o.visible && o.texture && /^g_knight/.test(o.texture.key) && !o._ckEscenaActor && !o._ck15Deja) o.setVisible(false); });
  };

  // ================================================================== (12) Sir Gaspar fuera del Gran Salón desde la expulsión
  const SALON = 'ed_salon_del_trono_3.main';
  const sinGaspar = S => {
    const s = st(S); if (!s || zona(S) !== SALON) return;
    const f = fl(s); if (!((f.c3 || 0) >= 1 || f.gaspar_fin || f.expulsado)) return;
    const a = area(S), g = S._ckGasparSp;
    if (g) { try { g.destroy(); } catch (e) {} S._ckGasparSp = null; }
    if (a) a.talkers = (a.talkers || []).filter(t => !t.ckG);
    if (a) S.children.list.forEach(o => { if (o && o.active && !o.visible && o.texture && o.texture.key === 'g_templar_idle' && Math.abs(o.x - (a.x + 304)) < 3 && Math.abs(o.y - (a.y + 112)) < 3 && !((f.c3 || 0) >= 4 && (f.c3 || 0) <= 8)) o.setVisible(true); });
  };

  // ================================================================== (11) la biblioteca cerrada hasta hablar con el Rey
  const sw0 = P.switchInteriorArea;
  P.switchInteriorArea = function (nombre) {
    try {
      const s = st(this), f = fl(s), n = f.c3 || 0;
      if (s && nombre === 'library' && zona(this) === SALON && (n === 5 || n === 6) && !f.cap3_fin) {
        if (!this._ck15Biblio || this.time.now > this._ck15Biblio) {
          this._ck15Biblio = this.time.now + 2500;
          this.createFloatingText(this.player.x, this.player.y - 46, 'Trancada. Del otro lado no se oye nada…', 0xfca5a5);
          son('door_locked', 0.5) || son('ui_click', 0.4, { rate: 0.6 });
        }
        return;
      }
    } catch (e) {}
    return sw0.apply(this, arguments);
  };

  // ================================================================== (17) la muralla, con su escala para las bestias
  const ponerEscalaMuro = () => { try { const EM = window.CK_ESCALA_MAPAS; if (EM && EM.MAPA && EM.MAPA['castle.walls'] === undefined) EM.MAPA['castle.walls'] = 1.75 / 1.2; } catch (e) {} };
  ponerEscalaMuro();

  // ================================================================== (26) el inventario con la I
  const tabActual = () => { const t = document.querySelector('#ck-mapa .ckd-tab.sel'); return t ? t.dataset.t : null; };
  addEventListener('keydown', e => {
    if (e.code !== 'KeyI' || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
    const t = e.target && e.target.tagName;
    if (t === 'INPUT' || t === 'TEXTAREA' || (e.target && e.target.isContentEditable)) return;
    const S = window.activeGameScene;
    if (!S || S._gameMode !== 'campaign' || !S.story || S.dialogOpen || S._ckEscena) return;
    const D = window.CK_DIARIO;
    if (S._overlay === 'ck-mapa') {
      e.preventDefault();
      if (tabActual() === 'inventario') { try { S.closeOverlay && S.closeOverlay(); } catch (er) {} }
      else if (D && D.ir) D.ir('inventario');
      return;
    }
    if (S._overlay) return;
    e.preventDefault();
    dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyM', key: 'm', bubbles: true }));
    [60, 140, 260].forEach(ms => setTimeout(() => { if (S._overlay === 'ck-mapa' && D && D.ir && tabActual() !== 'inventario') D.ir('inventario'); }, ms));
  });
  const letraInventario = () => { const b = document.querySelector('#ck-mapa .ckd-tab[data-t="inventario"] b'); if (b && b.textContent !== 'I') b.textContent = 'I'; };

  // ================================================================== (28, 43) San Roque: el paso del este, abierto desde el campamento
  const ZSR = 'ed_san_roque.main';
  const pasoEste = s => { const f = fl(s); return (f.ic || 0) >= 5 || (f.c2 || 0) >= 4 || (f.c3 || 0) >= 1 || !!f.cap3_fin; };
  const abrirSR = S => { try { const N8 = window.CK_NOTAS_8; if (zona(S) === ZSR && pasoEste(st(S)) && N8 && N8.abrirEste) N8.abrirEste(S); } catch (e) {} };

  // ================================================================== (44) del Camino a San Roque por todo el borde de arriba
  const ZCAM = 'ed_camino_al_castillo.main';
  const bordeCamino = S => {
    const a = area(S); if (!a || zona(S) !== ZCAM) return;
    (a.exits || []).forEach(e => { if (e.to === 'sr_roque' && !e._ck15) { e._ck15 = true; const loc = e.x < a.x; e.x = (loc ? 0 : a.x) + 1040; e.w = 260; e.h = Math.max(e.h || 14, 16); } });
  };

  // ================================================================== (36) la pirueta de Aby se frena contra lo sólido
  const solido = (S, x, y, w, h) => {
    let L = [];
    try { L = S.physics.overlapRect(x, y, w, h, false, true) || []; } catch (e) { return false; }
    const G = [S.interiorObstacles, S.obstacles, S.waterObstacles, S.lowObstacles].filter(Boolean);
    return L.some(b => { const go = b && b.gameObject; return go && G.some(g => g.contains && g.contains(go)); });
  };
  const hastaDonde = (S, dx, dy) => {
    const b = S.player.body; if (!b) return 1;
    const N = 16; let k = 0;
    for (let i = 1; i <= N; i++) { const t = i / N; if (solido(S, b.x + dx * t, b.y + dy * t, b.width, b.height)) break; k = t; }
    return k;
  };
  const instalarPirueta = () => {
    const EQ = window.CK_EQUIPO; if (!EQ || !EQ.hacerBase || !EQ.hacerBase.b_pirueta || EQ.hacerBase.b_pirueta._ck15) return;
    const viejo = EQ.hacerBase.b_pirueta;
    EQ.hacerBase.b_pirueta = function (S) {
      try {
        const p = S.player, [dx, dy] = EQ.dir(S), tx = dx * 80, ty = dy * 64, k = hastaDonde(S, tx, ty);
        EQ.anim(S, 'swordsman_attack2'); EQ.son('sword_swing1', 0.7, { rate: 1.2 });
        S.isInvulnerable = true;
        const ya = new Set();
        S.tweens.add({ targets: p, x: p.x + tx * k, y: p.y + ty * k, duration: Math.max(120, 300 * Math.max(k, 0.3)), ease: 'Sine.easeOut',
          onUpdate: () => EQ.cerca(S, p.x, p.y, 40).forEach(e => { if (ya.has(e)) return; ya.add(e); EQ.pegar(S, e, 1, p.x, p.y); }),
          onComplete: () => { S.isInvulnerable = false; S.unstickPlayer && S.unstickPlayer(); } });
        EQ.anilloFx(S, p.x, p.y, 0xff9ab8, 6, 34, 300, 2);
        return 330;
      } catch (e) { return viejo(S); }
    };
    EQ.hacerBase.b_pirueta._ck15 = true;
  };

  // ================================================================== (41) batallas masivas: 90 % menos de experiencia y oro
  const ed0 = P.onEnemyDefeated;
  P.onEnemyDefeated = function (enemy, def) {
    try {
      if (enemy && def && enemy._ckBatalla && !def.boss && !enemy._ck15Masa && st(this)) {
        enemy._ck15Masa = true;
        if (enemy._ckXp0 !== undefined) enemy._ckXp0 *= 0.1;
        arguments[1] = Object.assign({}, def, { xp: (def.xp || 0) * 0.1, coins: (def.coins || 0) * 0.1 });
      }
    } catch (e) {}
    return ed0 ? ed0.apply(this, arguments) : undefined;
  };

  // ================================================================== (42, 40) la batalla de Bruno: lluvia y música
  const enBatalla = S => { try { const B = window.CK_BATALLA_ORCA; return !!(B && st(S) && B.activa(S) && /^ed_(sendero_orco|tierras_orcas|afueras[\w]*)\.main$/.test(zona(S))); } catch (e) { return false; } };
  const pz0 = P.playZoneMusic;
  if (pz0) P.playZoneMusic = function (n) {
    if (this._ck15Cine && n !== 'practica') { this._zoneMusic = 'practica'; return pz0.call(this, 'practica'); }
    return pz0.apply(this, arguments);
  };
  const batalla = S => {
    const on = enBatalla(S), C = window.CK_CLIMA;
    if (on && !S._ck15Lluvia && C && C.poner) { S._ck15Lluvia = true; try { C.poner('lluvia', true); } catch (e) {} }
    else if (!on && S._ck15Lluvia && C && C.poner) { S._ck15Lluvia = false; try { C.poner(null); } catch (e) {} }
    const cine = on && !!S._ckEscena;
    if (cine && !S._ck15Cine) { S._ck15Cine = true; try { S._zoneMusic = 'practica'; S.playZoneMusic('practica'); } catch (e) {} }
    else if (!cine && S._ck15Cine) {
      S._ck15Cine = false;
      try { const n = S.musicForZone ? S.musicForZone(zona(S)) : null; if (n) { S._zoneMusic = n; S.playZoneMusic(n); } } catch (e) {}
    }
  };

  // ================================================================== (35) la Fortaleza Orca: patrullan y gritan al verte
  const ZFORT = 'ed_fortaleza_orca.main';
  const ae0 = P.alertEnemy;
  if (ae0) P.alertEnemy = function (enemy) {
    try {
      const S = this, F = S._ck15Fort;
      if (F && zona(S) === ZFORT && enemy && !enemy._c2Jefe && /^(orc|warg)/.test(enemy.type || '') && st(S)) {
        if (S.time.now < F.sordo && !enemy._ck15Golpe) return;
        if (!F.grito) {
          F.grito = true;
          const t = dama(S) ? '¡Una intrusa!' : '¡Un intruso!';
          if (E() && E().globo) E().globo(S, enemy, t, 1500, 40); else S.createFloatingText(enemy.x, enemy.y - 40, t, 0xfca5a5);
          son('orc_alert', 0.8) || son('ck_grito', 0.6, { rate: 0.7 }) || son('beast_growl', 0.6);
        }
      }
    } catch (e) {}
    return ae0.apply(this, arguments);
  };
  const de0 = P.damageEnemy;
  if (de0) P.damageEnemy = function (enemy) { try { if (enemy) enemy._ck15Golpe = true; } catch (e) {} return de0.apply(this, arguments); };
  const fortaleza = S => {
    S._ck15Fort = null;
    if (zona(S) !== ZFORT || !st(S)) return;
    S._ck15Fort = { sordo: S.time.now + 3200, grito: false };
    S.time.delayedCall(250, () => {
      if (zona(S) !== ZFORT || !S.enemies) return;
      S.enemies.getChildren().forEach(e => {
        if (!e || !e.active || e.isDead || e._c2Jefe || !/^(orc|warg)/.test(e.type || '')) return;
        if (e.state === 'alerting' || e.state === 'chase') { e.state = 'patrol'; e._target = null; e.patrolTimer = S.time.now + 300; }
      });
    });
  };

  // ================================================================== (25) San Roque: la música varía entre temas de pueblo parecidos
  const TEMAS_SR = ['village', 'pueblo_1', 'pueblo_2'];
  const mz0 = P.musicForZone;
  P.musicForZone = function (key) {
    const base = mz0.apply(this, arguments);
    try {
      if (key === ZSR && base === 'village' && st(this)) {
        const now = this.time.now, M = this._ck15SR;
        if (!M || M.fuera || now > M.hasta) {
          const prev = M ? M.n : null, ops = TEMAS_SR.filter(t => t !== prev);
          this._ck15SR = { n: ops[Math.floor(Math.random() * ops.length)], hasta: now + 240000 };
        }
        return this._ck15SR.n;
      }
      if (key !== ZSR && this._ck15SR) this._ck15SR.fuera = true;
    } catch (e) {}
    return base;
  };
  const cambiaTema = S => {
    const M = S._ck15SR; if (!M || zona(S) !== ZSR || M.fuera || S.time.now < M.hasta || S._ckEscena || S.dialogOpen) return;
    try { const n = S.musicForZone(ZSR); if (n && n !== S._zoneMusic) { S._zoneMusic = n; S.playZoneMusic(n); } } catch (e) {}
  };

  // ================================================================== enganches
  const as0 = P.onAreaShown;
  P.onAreaShown = function () {
    const r = as0 ? as0.apply(this, arguments) : undefined;
    try {
      const S = this;
      ponerEscalaMuro();
      instalarPirueta();
      bordeCamino(S);
      fortaleza(S);
      S.time.delayedCall(60, () => sinGaspar(S));
      S.time.delayedCall(500, () => abrirSR(S));
      S.time.delayedCall(1600, () => abrirSR(S));
      S.time.delayedCall(300, () => sinBrunoArmas(S));
    } catch (e) { console.warn('[notas 15]', e); }
    return r;
  };
  const u0 = P.update;
  P.update = function () {
    const r = u0.apply(this, arguments);
    try {
      const S = this;
      if (!S.player || !S.player.active) return r;
      if (AVISO_CABEZA) ponerAviso(S);
      letraInventario();
      batalla(S);
      if ((S._ck15T = (S._ck15T || 0) + 1) % 30 === 0) { sinBrunoArmas(S); bordeCamino(S); cambiaTema(S); }
    } catch (e) { if (!P._ck15Av) { P._ck15Av = 1; console.warn('[notas 15]', e); } }
    return r;
  };
  window.CK_NOTAS_15 = { cabeza, hastaDonde, solido, enBatalla, pasoEste };
})();
