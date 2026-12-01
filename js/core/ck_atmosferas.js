'use strict';
/* Atmósferas sonoras por momento (30/11, pedido del dueño con notas_para_corregir (12).json: "generá atmósferas sonoras
   acordes al momento, evento y demás cosas; por ejemplo las peleas en el castillo ya te las anoté, pero usalas de ejemplo
   para lo que se requiera; sé muy minucioso").
   Encima del ambiente de cada lugar (ck_ambiente_mapas.js, ck_sonido.js, ck_sonidos_hab.js…) se suma una CAPA según lo que
   está pasando, con sonidos sueltos de lejos que van y vienen. Mientras dura, se apagan los pájaros (no cantan en medio de
   una guerra). Los bucles nuevos son de 12 s (tres tomas de ElevenLabs cosidas con fundidos, así no se nota la vuelta) y
   los sueltos empiezan con at_ (todo en assets/audio/sfx).
   - EL CASTILLO EN GUERRA (patio, jardín, muralla y patio de armas, mientras se pelea, c3 = 5): batalla de cerca
     (amb_batalla_castillo), incendio (amb_incendio); de lejos gritos, espadas, la campana de alarma, vigas que se caen y
     rugidos. En la muralla, además, el cielo corrompido (amb_cielo_corrupto, truenos sueltos). Cuando el héroe dice "Son…
     demasiados" se hace silencio (sólo queda el cielo); con Bruno vuelve todo.
   - DESPUÉS DE LA PELEA (el mismo lugar ya libre, hasta el final del Capítulo 3): tensión (amb_tras_batalla: el fuego, el
     viento, la pelea que sigue lejos), quejidos de heridos, algún grito o choque de espadas lejos, la campana, vigas, meteoros.
   - ADENTRO DEL CASTILLO SITIADO (Gran Salón, aposentos, biblioteca, cocina, herrería; c3 5 a 8): la batalla apagada a
     través de los muros (amb_castillo_asediado), golpes sordos lejanos; en el Gran Salón con Morvane, el incendio y el
     infierno.
   - EL REINO EN LLAMAS (ck_capitulo3.js): el pueblo que arde (amb_pueblo_en_llamas, incendio), gritos, llantos, vigas,
     meteoros; ya limpio, sólo el fuego y algún llanto.
   - EL RITUAL DEL MONOLITO (atados, mirando): cánticos graves (amb_ritual).
   - LA BATALLA CONTRA LOS ORCOS (Sendero y Afueras, c2 = 4): el campo de batalla (amb_batalla_campo) y gritos de lejos.
   - LA MAZMORRA DEL SELLO: goteo, cadenas y gemidos (amb_mazmorra); EL ABISMO de Azrath: lava y almas (amb_abismo).
   - EL CAMPAMENTO del Bosque de la Frontera (desde que Bruno arma el campamento): el fogón, la tropa que charla bajo, el
     metal, algún caballo (amb_campamento), más fuerte cuanto más cerca de las carpas.
   - EL JUICIO DEL REY: el gentío que murmura en el salón (amb_juicio).
   - LA FIESTA DEL ARRANQUE: la gente festejando (amb_fiesta); y DESPUÉS DEL FIN, en la aldea de día, un poco de fiesta y
     campanas: el reino en paz.
   - LA MÚSICA DEL REINO EN LLAMAS: mientras San Roque, el Camino, la Aldea o los Campos arden sonaba el tema de siempre del
     lugar (el del pueblo en paz); ahora, con demonios, la de la guerra (guerra_castillo) y, ya limpio pero ardiendo, la tensa
     (castillo_tension). Las peleas con jefe y las escenas siguen con la suya.
   No cambia lo que piden los otros archivos: envuelve ambience.set y les suma la capa. Borrar su línea de index.html
   vuelve a los ambientes de antes. CK_ATMOSFERAS.momento(escena) dice cuál suena. */
(function () {
  if (typeof MainGameScene === 'undefined' || typeof ambience === 'undefined' || !ambience || !ambience.set) return;
  const P = MainGameScene.prototype;
  const R = (a, b) => a + Math.random() * (b - a);
  const UNO = l => l[Math.floor(Math.random() * l.length)];
  const zona = S => (S && S.currentZoneKey && S.currentZoneKey()) || '';
  const st = S => (S && S._gameMode === 'campaign' && S.story) || null;
  const fl = s => (s && s.flags) || {};
  const son = (k, v, o) => { try { return typeof sfx !== 'undefined' && sfx.fx(k, v, o); } catch (e) { return false; } };

  const MURO = 'castle.walls';
  const AFUERA_CASTILLO = new Set(['castle.courtyard', 'ed_jardin_real.main', MURO, 'castle.training']);
  const ADENTRO_CASTILLO = new Set(['ed_salon_del_trono_3.main', 'ed_aposentos_del_rey.main', 'ed_biblioteca.main', 'ed_cocina_real.main', 'ed_herreria.main',
    'castle.throne', 'castle.kitchen', 'castle.armory', 'castle.kingroom', 'castle.library']);
  const SALON = 'ed_salon_del_trono_3.main', MAZMORRA = 'ed_mazmorra_sello.main';
  const PAJAROS = /^(amb_courtyard|amb_forest|amb_aldea_dia|amb_campo|amb_bosque_frontera)$/;
  const GRITOS = ['at_grito_lejano_1', 'at_grito_lejano_2'];

  // ------------------------------------------------------------------ las capas: l = [[bucle, volumen]], ev = [[sueltos, cada min s, cada max s, volumen]]
  const CAPAS = {
    guerra: { l: [['amb_batalla_castillo', 0.34], ['amb_incendio', 0.26]], callar: PAJAROS,
      ev: [[GRITOS, 5, 11, 0.32], ['at_espadas_lejos', 4, 9, 0.3], ['at_campana_alarma', 18, 34, 0.2], ['at_derrumbe_madera', 12, 24, 0.3], ['ck_f_rugido_lejos', 14, 26, 0.22]] },
    trepa: { l: [['amb_batalla_castillo', 0.14], ['amb_incendio', 0.2]], callar: PAJAROS, ev: [] },
    silencio: { l: [], callar: /./, bajar: 0, ev: [] },
    tras: { l: [['amb_tras_batalla', 0.36], ['amb_incendio', 0.2]], callar: PAJAROS,
      ev: [['at_gemido_herido', 9, 18, 0.3], [GRITOS, 14, 28, 0.18], ['at_espadas_lejos', 12, 24, 0.15], ['at_campana_alarma', 30, 60, 0.13],
        ['at_derrumbe_madera', 16, 30, 0.22], ['at_meteoro_lejos', 22, 40, 0.18]] },
    asedio: { l: [['amb_castillo_asediado', 0.3]], callar: PAJAROS,
      ev: [['at_impacto_lejano', 10, 22, 0.3], [GRITOS, 20, 40, 0.08]] },
    salon_morvane: { l: [['amb_castillo_asediado', 0.22], ['amb_incendio', 0.2], ['amb_infierno', 0.1]], callar: PAJAROS,
      ev: [['at_impacto_lejano', 12, 24, 0.26]] },
    llamas: { l: [['amb_pueblo_en_llamas', 0.32], ['amb_incendio', 0.16]], callar: PAJAROS,
      ev: [[GRITOS, 7, 15, 0.22], ['at_llanto', 25, 50, 0.16], ['at_derrumbe_madera', 12, 26, 0.26], ['at_meteoro_lejos', 14, 30, 0.2]] },
    llamas_limpia: { l: [['amb_incendio', 0.16]], callar: PAJAROS, ev: [['at_llanto', 35, 70, 0.1], ['at_derrumbe_madera', 25, 50, 0.16]] },
    llamas_espera: { l: [['amb_pueblo_en_llamas', 0.16]], callar: PAJAROS, ev: [[GRITOS, 16, 32, 0.12]] },
    ritual: { l: [['amb_ritual', 0.36]], callar: PAJAROS, ev: [['at_trueno_corrupto', 18, 34, 0.18]] },
    batalla_campo: { l: [['amb_batalla_campo', 0.3]], callar: PAJAROS, ev: [['at_espadas_lejos', 6, 12, 0.22], [GRITOS, 10, 20, 0.14]] },
    mazmorra: { l: [['amb_mazmorra', 0.32]], ev: [['ck_cadenas', 16, 32, 0.18], ['ck_f_rugido_lejos', 22, 44, 0.14]] },
    abismo: { l: [['amb_abismo', 0.3]], ev: [['at_trueno_corrupto', 14, 28, 0.2]] },
    juicio: { l: [['amb_juicio', 0.26]], ev: [] },
    fiesta: { l: [['amb_fiesta', 0.3]], ev: [] },
    paz: { l: [['amb_fiesta', 0.1]], ev: [['ck_campana_lejos', 45, 90, 0.26]] },
    campamento: { l: [['amb_campamento', 0.3]], cerca: { p: [[430, 392], [884, 352], [650, 370]], r: 380, min: 0.04 }, ev: [] }
  };
  const BOSQUE = 'ed_bosque_de_la_frontera.main';
  // (como en ck_ambiente_mapas.js) más fuerte cerca de esos puntos del mapa
  const cerca = (S, c) => {
    const a = S.currentInterior && S.currentInterior.area, b = S.player && S.player.body; if (!a || !b) return 1;
    const px = b.center.x - a.x, py = b.bottom - a.y; let m = 0;
    c.p.forEach(([x, y]) => { m = Math.max(m, 1 - Math.hypot(px - x, py - y) / c.r); });
    return Math.max(c.min || 0, Math.min(1, m));
  };

  // ------------------------------------------------------------------ qué momento es
  const CG = () => window.CK_CASTILLO_GUERRA, C3 = () => window.CK_CAPITULO3, BO = () => window.CK_BATALLA_ORCA;
  const momento = S => {
    const s = st(S); if (!s || !S.player || !S.gameStarted) return null;
    const f = fl(s), n = f.c3 || 0, z = zona(S), sitiado = n >= 5 && n <= 8 && !f.cap3_fin;
    // la fiesta del arranque
    if (S._ckFiestaMusica) return 'fiesta';
    // el castillo en guerra, afuera
    if (AFUERA_CASTILLO.has(z)) {
      const G = CG(), M = S._cgMuro;
      if (z === MURO && S._cgSilencio) return 'silencio';
      if (z === MURO && M && M.fase === 'B' && !M.t1) return 'trepa';
      if (G && ((G.activa && G.activa(S, z)) || (z === MURO && M && M.fase))) return 'guerra';
      if (G && G.tras && G.tras(S, z)) return 'tras';
    }
    // adentro del castillo sitiado
    if (sitiado && ADENTRO_CASTILLO.has(z)) {
      if (z === SALON && n === 5 && !f.gaspar_fin) return 'salon_morvane';
      return 'asedio';
    }
    // la mazmorra y el abismo
    if (z === MAZMORRA) return S._ckml ? 'abismo' : 'mazmorra';
    // el juicio del Rey
    if (z === SALON && S._ckFinJuicio) return 'juicio';
    // el reino en llamas (y el claro del monolito)
    if (S._c3Ritual && S._c3Sogas) return 'ritual';
    try {
      const C = C3(), e = C && C.estado && C.estado(S);
      if (e === 'caos') return C.enCaos && !C.enCaos(S) ? 'llamas_limpia' : 'llamas';
      if (e === 'limpia') return 'llamas_limpia';
      if (e === 'espera') return 'llamas_espera';
    } catch (er) {}
    // la batalla contra los orcos
    try { const B = BO(); if (B && B.activa && B.activa(S) && /^ed_(sendero_orco|afueras_orcas)\.main$/.test(z)) return 'batalla_campo'; } catch (er) {}
    // el campamento de Bruno (y del Rey) en el Bosque de la Frontera
    if (z === BOSQUE && ((f.ic || 0) >= 5 || (f.c2 || 0) >= 1 || n >= 1)) return 'campamento';
    // el reino en paz: la aldea de día, después del FIN
    if (f.cap3_fin && z === 'village' && !(S.isNight && S.isNight())) return 'paz';
    return null;
  };

  // ------------------------------------------------------------------ la mezcla: lo que piden los demás + la capa
  const set0 = ambience.set.bind(ambience);
  let base = [], capa = null, clave = '', kCerca = 1;
  const mezclar = () => {
    const vol = {};
    base.forEach(([nm, v]) => {
      let q = v;
      if (capa && capa.callar && capa.callar.test(nm)) q *= capa.bajar !== undefined ? capa.bajar : 0;
      if (q > 0.004) vol[nm] = Math.max(vol[nm] || 0, q);
    });
    const k = capa && capa.cerca ? kCerca : 1;
    if (capa) capa.l.forEach(([nm, v]) => { const q = Math.round(v * k * 50) / 50; if (q > 0.004) vol[nm] = Math.max(vol[nm] || 0, q); });
    set0(Object.keys(vol).map(nm => [nm, vol[nm]]));
  };
  ambience.set = function (list) { base = (list || []).map(x => [x[0], x[1]]); mezclar(); };

  // ------------------------------------------------------------------ cada cuadro (cada medio segundo alcanza)
  let prox = {}, tCheq = 0;
  const u0 = P.update;
  P.update = function (time, delta) {
    const r = u0.apply(this, arguments);
    try {
      const S = this, now = performance.now();
      if (now < tCheq) return r;
      tCheq = now + 450;
      const m = momento(S) || '';
      const k2 = m && CAPAS[m] && CAPAS[m].cerca ? Math.round(cerca(S, CAPAS[m].cerca) * 25) / 25 : 1;
      if (m === clave && k2 !== kCerca) { kCerca = k2; mezclar(); }
      if (m !== clave) {
        const antes = clave;
        clave = m; capa = m ? CAPAS[m] : null; kCerca = k2; mezclar();
        // (el lugar en llamas quedó limpio, o al revés: la música acompaña)
        if (/^llamas/.test(antes) && /^llamas/.test(m) && !S._ckEscena && S.musicForZone && S.playZoneMusic) {
          try { const n = S.musicForZone(zona(S)); if (n && n !== S._zoneMusic) { S._zoneMusic = n; S.playZoneMusic(n); } } catch (er) {}
        }
        prox = {};
        if (capa) capa.ev.forEach((e, i) => { prox[i] = now + R(e[1] * 0.3, e[2] * 0.8) * 1000; });
      }
      if (!capa || !capa.ev.length || S.isGamePaused || S._doorTransition || S.isDead) return r;
      capa.ev.forEach((e, i) => {
        if (now < (prox[i] || 0)) return;
        prox[i] = now + R(e[1], e[2]) * 1000;
        const clip = Array.isArray(e[0]) ? UNO(e[0]) : e[0];
        son(clip, e[3] * R(0.7, 1.05) * (S.dialogOpen ? 0.55 : 1), { rate: R(0.92, 1.06) });
      });
    } catch (e) { if (!P._atAv) { P._atAv = 1; console.warn('[atmósferas]', e); } }
    return r;
  };
  // ------------------------------------------------------------------ la música del reino en llamas
  const PROPIA = /^(boss|practica|creditos|creditos_valcairn|fiesta|coliseo|cine_|refuerzos|guerra_castillo|castillo_tension)/;
  const mz0 = P.musicForZone;
  if (mz0) P.musicForZone = function (key) {
    const base = mz0.apply(this, arguments);
    try {
      if (PROPIA.test(base || '') || key !== zona(this)) return base;
      const C = C3(), e = C && C.estado ? C.estado(this) : null;
      if (e === 'caos') return C.enCaos && !C.enCaos(this) ? 'castillo_tension' : 'guerra_castillo';   // (el claro rojo, ya peleado: tenso)
      if (e === 'limpia' || e === 'espera') return 'castillo_tension';
    } catch (er) {}
    return base;
  };
  window.CK_ATMOSFERAS = { CAPAS, momento, actual: () => clave, mezclar };
})();
