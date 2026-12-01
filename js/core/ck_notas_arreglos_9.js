'use strict';
/* Arreglos de las notas del 24/11, tanda 12c (notas_para_corregir (7).json): la Fortaleza Orca y el Sendero Orco.
   El número de la nota del dueño va entre paréntesis. En su propio archivo (con su comentario): ck_patio_mecanismos.js v2
   (26 a 30: el patio de la fortaleza), ck_coliseo_historia.js v9 (24: los de la captura no cruzan paredes) y
   ck_batalla_orca.js v5 / ck_batalla_sendero.js v3 (48: los soldados se veían 48 px más arriba de donde caminaban, sobre la
   grieta del Sendero; ahora se paran con los pies). Acá va lo nuevo:
   - (25) "Acá llegamos y hay un contingente con orcos montados y lobos, no sólo orcos; los limpiamos, pero por el momento no
     podemos subir hasta donde está el caudillo; luego de eliminar a todos se abre la cinemática": en la Fortaleza (Capítulo 2,
     paso 6, antes de la captura) espera un contingente de jinetes orcos, huargos y orcos en el patio de la entrada, y la
     escalera del trono está cerrada (Grushak: "¡Primero, mis guerreros!") hasta que no queda ninguno. Ahí sigue la escena de
     siempre (Grushak muestra a la princesa y te capturan).
   - (48) Sendero Orco: las flechas y los proyectiles pasan por encima de la grieta (menos en la franja del puente del medio,
     con sus postes y barandas). Los soldados y los orcos ya la cruzaban sólo por el puente y por las escaleras (la grilla de
     caminos la tiene cerrada): lo que se veía era el dibujo de los soldados corrido para arriba (ck_batalla_orca.js v5).
   Va después de ck_notas_arreglos_8.js. Borrar su línea de index.html lo saca. */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;
  const zona = S => (S && S.currentZoneKey && S.currentZoneKey()) || '';
  const area = S => (S && S.currentInterior ? S.currentInterior.area : null);
  const vivo = e => e && e.active && !e.isDead;
  const R = (a, b) => a + Math.random() * (b - a);
  const son = (k, v, o) => { try { return typeof sfx !== 'undefined' && sfx.fx(k, v, o); } catch (e) { return false; } };
  const guardar = S => { try { S.saveStory && S.saveStory(); } catch (e) {} };
  const ZF = 'ed_fortaleza_orca.main', ZS = 'ed_sendero_orco.main';

  // ------------------------------------------------------------------ (25) el contingente de la Fortaleza
  const col = s => { const f = s.flags = s.flags || {}; return (f.col = f.col || { capturado: false, ronda: 0, libre: false }); };
  const enFort = S => {
    const s = S && S._gameMode === 'campaign' && S.story; if (!s || (window.CK_LIBRE && CK_LIBRE())) return false;
    const f = s.flags || {}; return (f.c2 || 0) === 6 && !col(s).capturado && !f.grushak && zona(S) === ZF;
  };
  const CONTINGENTE = [['orc_rider', 286, 352], ['orc_rider', 362, 396], ['orc_rider', 424, 346], ['warg', 304, 402], ['warg', 336, 334],
    ['warg', 402, 374], ['orc', 252, 382], ['orc_armored', 382, 328], ['orc', 440, 402]];
  const ESCALERA = [590, 228, 672, 312];                    // el pie de la escalera al trono: no se sube hasta limpiar
  const quedanFort = S => (S.enemies ? S.enemies.getChildren().filter(e => vivo(e) && !e._c2Jefe && e.zone === ZF).length : 0);
  const traer = (S, a, t, x, y) => {
    const tipo = (typeof ENEMY_TYPES !== 'undefined' && ENEMY_TYPES[t]) ? t : 'orc';
    const ya = S._ckPermitirBestias; S._ckPermitirBestias = true;
    let e = null; try { e = S.spawnEnemy(a.x + x, a.y + y - 12, tipo); } finally { S._ckPermitirBestias = ya; }
    if (e) { e.zone = ZF; e._ck9Cont = true; if (S.placeEnemyClear && !S.placeEnemyClear(e)) { e.destroy(); return null; } }
    return e;
  };
  const cerrarEscalera = (S, a) => {
    if (S._ck9Esc && S._ck9Esc.active) return;
    const q = ESCALERA, zn = S.add.zone(a.x + (q[0] + q[2]) / 2, a.y + (q[1] + q[3]) / 2, q[2] - q[0], q[3] - q[1]);
    S.physics.add.existing(zn, true); S.interiorObstacles && S.interiorObstacles.add(zn); (a.objs = a.objs || []).push(zn);
    S._ck9Esc = zn; S._navGrid = null;
  };
  const abrirEscalera = S => {
    const zn = S._ck9Esc; S._ck9Esc = null; if (!zn) return;
    try { zn.body && (zn.body.enable = false); S.interiorObstacles && S.interiorObstacles.remove(zn); zn.destroy(); } catch (e) {}
    S._navGrid = null;
  };
  const fortaleza = S => {
    const a = area(S); if (!a || !enFort(S)) return;
    const c = col(S.story);
    if (!c.contingente) {
      CONTINGENTE.forEach(([t, x, y], i) => S.time.delayedCall(i * 60, () => { if (zona(S) === ZF) traer(S, a, t, x, y); }));
      S.time.delayedCall(900, () => { if (zona(S) === ZF && S.player) { S.createFloatingText(S.player.x, S.player.y - 60, '¡UN CONTINGENTE DE JINETES Y HUARGOS!', 0xfca5a5); son('ck_cuerno_orco', 0.7) || son('orc_attack', 0.8, { rate: 0.7 }); } });
    }
    S.time.delayedCall(700, () => { if (zona(S) === ZF && quedanFort(S)) cerrarEscalera(S, a); });
  };

  // ------------------------------------------------------------------ (48) el Sendero: lo que vuela pasa sobre la grieta
  // la grieta: la franja del medio (x 425-548), menos la banda del puente del medio (y 250-306)
  const GRIETA = { x0: 425, x1: 548, puente: [250, 306] };
  const marcarGrieta = S => {
    const a = area(S); if (!a || zona(S) !== ZS || !S.interiorObstacles) return;
    S.interiorObstacles.getChildren().forEach(z => {
      const b = z.body; if (!b || z.type !== 'Zone' || z._ck9Visto) return;
      z._ck9Visto = true;
      const x0 = b.x - a.x, x1 = b.right - a.x, cy = b.center.y - a.y;
      if (x0 >= GRIETA.x0 && x1 <= GRIETA.x1 && (cy < GRIETA.puente[0] || cy > GRIETA.puente[1])) z._ck9Bajo = true;
    });
  };
  // a los choques de flechas y hechizos contra las paredes de los mapas se les suma: lo bajo (la grieta) no los para
  const tiros = S => {
    if (S._ck9Tiros || !S.physics || !S.physics.world || !S.interiorObstacles) return;
    const L = S.physics.world.colliders && S.physics.world.colliders.getActive ? S.physics.world.colliders.getActive() : [];
    let n = 0;
    L.forEach(c => {
      if (c.object2 !== S.interiorObstacles || (c.object1 !== S.projectiles && c.object1 !== S.enemyShots) || c._ck9) return;
      const p0 = c.processCallback, ctx = c.callbackContext;
      c.processCallback = function (o, z) { if (z && z._ck9Bajo) return false; return p0 ? p0.call(ctx, o, z) : true; };
      c._ck9 = true; n++;
    });
    if (n) S._ck9Tiros = true;
  };

  // ------------------------------------------------------------------ enganches
  const a0 = P.onAreaShown;
  P.onAreaShown = function () {
    const r = a0 ? a0.apply(this, arguments) : undefined;
    try {
      const S = this; S._ck9Esc = null;
      if (zona(S) === ZF) fortaleza(S);
      if (zona(S) === ZS) { tiros(S); S.time.delayedCall(300, () => marcarGrieta(S)); }
    } catch (e) { console.warn('[notas 9]', e); }
    return r;
  };
  const u0 = P.update;
  P.update = function () {
    const r = u0.apply(this, arguments);
    try {
      const S = this, z = zona(S);
      if (z === ZS && (!S._ck9T || S.time.now > S._ck9T)) { S._ck9T = S.time.now + 1000; tiros(S); marcarGrieta(S); }   // las escaleras cortan choques nuevos
      if (z === ZF && S._ck9Esc && S.player && S.player.body) {
        const a = area(S), b = S.player.body, px = b.center.x - a.x, py = b.bottom - a.y, q = ESCALERA;
        if (!quedanFort(S)) {
          abrirEscalera(S);
          if (S.story && enFort(S)) { col(S.story).contingente = true; guardar(S); }
        } else if (px > q[0] - 12 && px < q[2] + 12 && py > q[1] - 12 && py < q[3] + 14 && S.time.now > (S._ck9Aviso || 0)) {
          S._ck9Aviso = S.time.now + 3000;
          const rey = S._colRey, E = window.CK_ESCENA;
          if (rey && rey.active && E && E.globo) E.globo(S, rey, '¡Primero, mis guerreros! ¡JA!', 1800, 60);
          else S.createFloatingText(S.player.x, S.player.y - 50, '¡Primero, mis guerreros!', 0xfca5a5);
          son('ck_f_orco_grunido', 0.6);
        }
      }
    } catch (e) {}
    return r;
  };
  const od0 = P.onEnemyDefeated;
  P.onEnemyDefeated = function (enemy) {
    const r = od0 ? od0.apply(this, arguments) : undefined;
    try {
      const S = this;
      if (enemy && enemy._ck9Cont && enFort(S) && !S.enemies.getChildren().some(e => vivo(e) && e._ck9Cont)) { col(S.story).contingente = true; guardar(S); }
    } catch (e) {}
    return r;
  };
  window.CK_NOTAS_9 = { CONTINGENTE, ESCALERA, GRIETA, marcarGrieta };
})();
