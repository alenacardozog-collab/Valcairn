'use strict';
/* Arreglos de notas_para_corregir (13).json (01/12, práctica, paso 8, con Lancent):
   - (1) "pasé por el norte de la Aldea del Roble y aparecí en este mapa (las ruinas); hasta que no limpie la zona no puedo
     pasar entre los mapas, los caminos quedan cerrados… corregilo en las instancias del Capítulo 3": en el reino en llamas, el
     sendero del oeste de la Aldea lleva a los Campos sólo cuando les toca. Si todavía no les tocaba, el camino a los Campos
     se negaba y el juego caía en lo viejo (entrar a Brumavieja), donde todas las salidas estaban cerradas (la niebla del
     Bosque Embrujado y el norte cortado por el fuego). Ahora el sendero dice "todavía no" y el héroe se queda en la Aldea.
     Y si una partida quedó en Brumavieja en esta parte del capítulo, vuelve sola a la Aldea.
   - (4) "el NPC aldeano acá no estaría" (el Jardín Real, con el castillo en guerra): el jardinero, que es un dibujo fijo del
     jardín, no se escondía con el resto de la gente; ahora se esconde (y se calla) mientras dura (Capítulo 3, c3 4 a 8).
   - (5) "en esta parte poné más enemigos" (el Jardín Real, a la derecha de la fuente): cuatro bichos más, que ya están
     peleando ahí contra un templario que los aguanta en ese lugar (y cuentan para dejar el jardín libre).
   - (6) "en la defensa del castillo las torres son lo último que visitamos y limpiamos: primero debemos limpiar lo otro y
     después el acceso a la torre de la muralla nos dejará": las puertas de las torres del patio (las que suben a la muralla)
     quedan trancadas hasta que el patio, el jardín y el patio de armas estén libres. El objetivo lo dice: primero esos tres,
     la muralla al final.
   (Las notas 2 y 3, la entrada de los jefes del reino, van en ck_reino_criaturas.js v4; la 7, 8 y 9, la muralla, en
   ck_castillo_guerra.js v3.)
   Va al final de index.html. Borrar su línea deja todo como antes. */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;
  const st = S => (S && S._gameMode === 'campaign' && S.story) || null;
  const fl = s => (s && (s.flags = s.flags || {})) || {};
  const c3 = s => (s && s.flags && s.flags.c3) || 0;
  const libre = () => !!(window.CK_LIBRE && window.CK_LIBRE());
  const zona = S => (S && S.currentZoneKey && S.currentZoneKey()) || '';
  const son = (k, v, o) => { try { return typeof sfx !== 'undefined' && sfx.fx(k, v, o); } catch (e) { return false; } };
  const aviso = (S, t, k) => {
    const now = S.time.now; if (now < (S[k] || 0)) return;
    S[k] = now + 2600;
    S.createFloatingText(S.player.x, S.player.y - 46, t, 0xfca5a5);
    son('ui_bloqueo', 0.4) || son('door_locked', 0.4);
  };

  // ================================================================== (1) el sendero del oeste de la Aldea, en el Capítulo 3
  const CAMPOS = 'ed_campos_del_roble.main', RUINAS = 'ruins.village';
  const camposEsperan = s => {
    const C = window.CK_CAPITULO3; if (!C || c3(s) !== 3 || fl(s).cap3_fin || !C.limpia || !C.turno) return false;
    return !C.limpia(s, CAMPOS) && C.turno(s) !== CAMPOS;
  };
  const er0 = P.enterRuins;
  if (er0) P.enterRuins = function () {
    try {
      const s = st(this);
      if (s && !this.currentInterior && !this._doorTransition && !libre() && camposEsperan(s)) {
        const C = window.CK_CAPITULO3, Z = C.ZONAS || {}, t = C.turno(s);
        aviso(this, 'Campos del Roble: todavía no. Primero ' + ((Z[t] && Z[t].n) || 'lo que falta') + '.', '_ck17Campos');
        if (this.player && this.player.body) this.player.body.reset(this.player.x + 14, this.player.y);
        return;
      }
    } catch (e) {}
    return er0.apply(this, arguments);
  };
  // si una partida quedó en Brumavieja con el norte cortado por el fuego (c3 ≥ 2), se vuelve a la Aldea
  const enRuinasSinSalida = S => { const s = st(S); return !!s && zona(S) === RUINAS && c3(s) >= 2 && !fl(s).cap3_fin && !libre(); };
  const volver = S => {
    if (!enRuinasSinSalida(S) || S._doorTransition || S._ckEscena || S.dialogOpen) return;
    S.createFloatingText(S.player.x, S.player.y - 46, 'El humo tapa los caminos. Volvés a la Aldea.', 0xfca5a5);
    S.time.delayedCall(1300, () => {
      if (!enRuinasSinSalida(S) || S._doorTransition) return;
      try {
        const R = typeof RUINS_ROAD_EXIT !== 'undefined' ? RUINS_ROAD_EXIT : null;
        if (R) S._interiorReturn = { x: R.retX, y: (R.y0 + R.y1) / 2, zoom: S._interiorReturn && S._interiorReturn.zoom || S.cameras.main.zoom };
        // (la salida del sur de Brumavieja está cerrada por la niebla desde el Capítulo 1: esta vuelta pasa como en la prueba
        // con todo abierto, sólo en este llamado, y sin desviarse al Bosque Embrujado ni a los Campos)
        const L0 = window.CK_LIBRE; window.CK_LIBRE = () => true;
        S._ck17Vuelve = true;
        try { S.exitInterior(); } finally { window.CK_LIBRE = L0; S._ck17Vuelve = false; }
      } catch (e) {}
    });
  };
  // (al volver así, no se pasa por los Campos aunque ck_campos.js lo intente)
  const ce0 = P.ckEntrar;
  if (ce0) P.ckEntrar = function () { if (this._ck17Vuelve) return false; return ce0.apply(this, arguments); };

  // ================================================================== (4) y (5) el Jardín Real con el castillo en guerra
  const JARDIN = 'ed_jardin_real.main';
  const JARDINERO = { x: 300, y: 252 };                       // (JARDIN.jardinero de ck_salas_castillo.js)
  const enGuerra = s => { const n = c3(s); return n >= 4 && n <= 8 && !fl(s).cap3_fin; };
  const sinJardinero = S => {
    const a = S.currentInterior && S.currentInterior.area; if (!a) return;
    const x = a.x + JARDINERO.x, y = a.y + JARDINERO.y;
    S.children.list.forEach(o => {
      if (o && o.active && o.visible && o.texture && o.texture.key === 'npc3_villager' && Math.abs(o.x - x) < 14 && Math.abs(o.y - y) < 40) { o.setVisible(false); o._ck17Oculto = true; }
    });
    a.talkers = (a.talkers || []).filter(t => !(t && Math.abs(t.x - JARDINERO.x) < 2 && Math.abs(t.y - (JARDINERO.y - 4)) < 2));
    try {
      (S.interiorObstacles ? S.interiorObstacles.getChildren() : []).forEach(z => {
        if (z && z.body && z.width === 16 && z.height === 8 && Math.abs(z.x - x) < 2 && Math.abs(z.y - (y - 4)) < 2) S.physics.world.disable(z);
      });
    } catch (e) {}
  };
  // más bichos a la derecha de la fuente (la caja de la nota: 560–637 × 243–277)
  const MAS = ['demonio_garra', 'demonio_bruja', 'demonio_menor', 'demonio_coagulo'];
  const AHI = [[574, 252], [622, 256], [596, 272], [606, 238]];
  let masDesde = -1;
  const sumarJardin = () => {
    const C = window.CK_CASTILLO_C3, L = C && C.LUGARES && C.LUGARES[JARDIN];
    if (!L || masDesde >= 0) return;
    masDesde = L.bichos.length;
    L.bichos = L.bichos.concat(MAS.filter(t => typeof ENEMY_TYPES !== 'undefined' && ENEMY_TYPES[t]));
  };
  // un templario que pelea con ellos ahí mismo (si no, se iban a buscar a los soldados de más abajo y el lugar quedaba vacío)
  const DEFENSOR = [604, 258];
  const defensor = S => {
    const G = window.CK_CASTILLO_GUERRA; if (!G || !G.soldado || !G.activa || !G.activa(S, JARDIN) || S._ck17Def) return;
    const esc = (G.LUG && G.LUG[JARDIN] && G.LUG[JARDIN].esc) || 1.2;
    S._ck17Def = G.soldado(S, 'templar', DEFENSOR[0], DEFENSOR[1], esc, true);
    if (S._ck17Def) S._ck17Def.hp = S._ck17Def.maxHp = 40;
  };
  const acomodar = S => {
    if (masDesde < 0 || zona(S) !== JARDIN) return;
    const a = S.currentInterior && S.currentInterior.area; if (!a || !S.enemies) return;
    const d = S._ck17Def && !S._ck17Def.down && S._ck17Def.sprite && S._ck17Def.sprite.active ? S._ck17Def : null;
    S.enemies.getChildren().forEach(e => {
      if (!e || !e.active || e.isDead || e._ck17Puesto || e._ccZ !== JARDIN || typeof e._ccSlot !== 'string') return;
      const i = parseInt(e._ccSlot.slice(1), 10) - masDesde; if (!(i >= 0 && i < AHI.length)) return;
      e._ck17Puesto = true;
      const [x, y] = AHI[i];
      try { if (e.body) e.body.reset(a.x + x, a.y + y - (e.body.bottom - e.y)); else e.setPosition(a.x + x, a.y + y); } catch (er) {}
      e.home = { x: e.x, y: e.y };
      if (d) { e._target = d; if (!d.fight) d.fight = { enemy: e }; e.state = 'chase'; }
    });
  };

  // ================================================================== (6) la muralla, al final
  const PATIO = 'castle.courtyard', MURO = 'castle.walls';
  const otrosLibres = s => {
    const C = window.CK_CASTILLO_C3; if (!C || !C.est || !C.ORDEN) return 3;
    return C.ORDEN.filter(z => z !== MURO && C.est(s, z).ok).length;
  };
  const muroEspera = s => { const C = window.CK_CASTILLO_C3; return !!C && c3(s) === 5 && !fl(s).cap3_fin && !libre() && !C.est(s, MURO).ok && otrosLibres(s) < 3; };
  const sw0 = P.switchInteriorArea;
  P.switchInteriorArea = function (nombre) {
    try {
      const s = st(this);
      if (nombre === 'walls' && s && zona(this) === PATIO && muroEspera(s) && !this._doorTransition) {
        aviso(this, 'La puerta de la torre está trancada desde arriba. Primero, el resto del castillo (' + otrosLibres(s) + '/3).', '_ck17Torre');
        try { if (this.player && this.player.body) this.player.body.reset(this.player.x, this.player.y + 10); } catch (e) {}
        return;
      }
    } catch (e) {}
    return sw0.apply(this, arguments);
  };
  const ob0 = P.updateObjective;
  P.updateObjective = function () {
    const r = ob0.apply(this, arguments);
    try {
      const s = st(this), C = window.CK_CASTILLO_C3; if (!s || !C || c3(s) !== 5 || fl(s).cap3_fin) return r;
      const t = document.querySelector('#ck-objective .ck-obj-text'); if (!t) return r;
      const k = otrosLibres(s), muro = C.est(s, MURO).ok;
      if (k < 3) t.textContent = 'Limpiá el castillo de demonios: el patio, el jardín y el patio de armas (' + k + '/3). La muralla, al final';
      else if (!muro) t.textContent = 'Subí a la muralla por una de las torres del patio y limpiala (3/4)';
    } catch (e) {}
    return r;
  };

  // ================================================================== enganches
  const as0 = P.onAreaShown;
  P.onAreaShown = function () {
    const r = as0 ? as0.apply(this, arguments) : undefined;
    try {
      const S = this, s = st(S), z = zona(S);
      S._ck17Def = null;
      if (s && z === JARDIN) {
        if (c3(s) === 5) { sumarJardin(); defensor(S); }
        if (enGuerra(s)) { sinJardinero(S); S.time.delayedCall(400, () => { if (zona(S) === JARDIN) sinJardinero(S); }); }
      }
      if (s && z === RUINAS) S.time.delayedCall(900, () => volver(S));
      if (s && c3(s) === 5) S.time.delayedCall(800, () => { try { S.updateObjective && S.updateObjective(); } catch (e) {} });
    } catch (e) { console.warn('[arreglos 17]', e); }
    return r;
  };
  const u0 = P.update;
  P.update = function () {
    const r = u0.apply(this, arguments);
    try {
      if ((this._ck17T || 0) < this.time.now && this.player && st(this)) {
        this._ck17T = this.time.now + 300;
        if (zona(this) === JARDIN) acomodar(this);
      }
    } catch (e) {}
    return r;
  };
  window.CK_ARREGLOS_17 = { camposEsperan, muroEspera, otrosLibres, sinJardinero };
})();
