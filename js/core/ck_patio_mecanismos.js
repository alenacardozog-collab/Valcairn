'use strict';
/* El Patio de la Fortaleza Orca con secciones y mecanismos (15/11, nota 40 del dueño: "en este mapa al llegar acá habrá
   enemigos en las diferentes secciones y rompiendo cosas hay que activar cosas que abren la puerta para la guarida del
   caudillo"). Mientras se busca a Grushak (Capítulo 2, paso 6, antes de la captura). En la práctica (todo abierto) y después
   de la captura, el patio queda como antes.
   (24/11, v2, notas 26 a 30 de notas_para_corregir (7).json) el patio rehecho como lo pidió el dueño (la v1 tenía tres
   mecanismos en cajones, la guardia de élite del cuartel y una llave; eso se saca):
   - (30) "En esta parte habrá orcos custodiando y en el resto del mapa algunos patrullando y otros haciendo sus cosas": dos
     guardias delante de la puerta grande de la fortaleza (arriba a la izquierda) y orcos por secciones: unos hacen la ronda,
     otros están junto a los fuegos. CON EL MEDALLÓN no atacan (te toman por un mensajero); al hablar con los guardias (T) el
     medallón se les resbala, cae y se parte: lo toman como una ofensa, CIERRAN LA PUERTA (la tranca cae) y atacan todos.
     SIN el medallón: al acercarte a la puerta o al empezar la pelea, los guardias gritan y la cierran.
   - (30) A medida que se limpia cada sección, de sus chozas salen más orcos a atacar (una vez por sección).
   - (26) Cerrada la puerta: abajo, delante del cuartel, llega una tropa, ve que la puerta está trancada, "¡Sepárense y
     búsquenlo!", y se va para abajo; desde ahí entran más orcos por el oeste (por donde se entra al mapa, no por abajo de esa
     puerta), cada tanto, buscándote, hasta destrabar la puerta.
   - (27) La palanca está escondida detrás de la cornamenta y la lanza clavadas al pie de la pared del rincón (al medio, a la
     derecha): se rompen a golpes y aparece la palanca; T la baja y se ve cómo la tranca de la puerta se levanta.
   - (28) Al rincón de la palanca se entra rompiendo la valla de púas que lo cierra desde el noreste.
   - (29) El paso angosto entre el noroeste y el noreste (junto a la lanza alta) tiene una barricada que hay que romper.
   - Lo que se rompe deja el piso de la capa de suelo vacío del dueño (ck_patio_mecanismos_arte.js), no un relleno.
   Guardado en story.flags.fo = { alarma, buscan, escondite, abierta, sec: {nombre: 1}, choza: {nombre: 1} }; lo roto, en
   flags.terrenoRoto (como todo lo que se rompe). Borrar la línea de index.html lo saca. */
/* (30/11, v3, notas 37 a 39 de notas_para_corregir (11).json):
   - (37) "esto lo podemos romper y pasar por acá; mientras buscamos la palanca siguen llegando orcos": la barricada del paso
     angosto se rompía pero abajo quedaban pedacitos de choque del mapa que no dejaban pasar; ahora, rota, el paso queda libre
     (también en las partidas donde ya estaba rota). Desde la alarma entran orcos por el oeste cada 14 s (hasta 7 tandas)
     mientras no se destraba la puerta, sin esperar a la escena del cuartel.
   - (38) "esta cinemática se activa cuando bajamos cerca de ese lugar": la de los orcos que encuentran trancado el cuartel
     sale recién cuando el héroe baja cerca del cuartel.
   - (39) "los personajes de la cinemática siguen de este mismo tamaño cuando peleamos": los orcos de las escenas van al tamaño
     que tienen de verdad al pelear en este mapa. */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;
  const MAPA = 'patio_fortaleza_orca', Z = 'ed_' + MAPA + '.main';
  const R = (a, b) => a + Math.random() * (b - a);
  const UNO = l => l[Math.floor(Math.random() * l.length)];
  const son = (k, v, o) => { try { return sfx.fx(k, v, o); } catch (e) { return false; } };
  const vivo = e => e && e.active && !e.isDead;
  const fl = s => (s.flags = s.flags || {});
  const fo = s => { const f = fl(s); f.fo = f.fo || {}; f.fo.sec = f.fo.sec || {}; f.fo.choza = f.fo.choza || {}; return f.fo; };
  const zona = S => (S.currentZoneKey ? S.currentZoneKey() : '');
  const area = S => (S.currentInterior ? S.currentInterior.area : null);
  const E = () => window.CK_ESCENA;
  const esperar = ms => new Promise(r => setTimeout(r, ms));
  const guardar = S => { try { S.saveStory && S.saveStory(); } catch (e) {} };
  const activo = S => {
    const s = S && S._gameMode === 'campaign' && S.story;
    if (!s || (window.CK_LIBRE && CK_LIBRE())) return false;
    const f = fl(s), c = f.col || {};
    return (f.c2 || 0) === 6 && !c.capturado && !f.grushak;
  };
  const conMedallon = s => !!(s && s.flags && s.flags.medallon);

  // ------------------------------------------------------------------ dónde (pies, en el mapa)
  const PUERTA = { x: 222, y: 82 };                 // delante de la puerta grande de la fortaleza (nota 30)
  const TRANCA = { x: 222, y: 44 };                 // la tranca, cruzada en la puerta
  const GUARDIAS = [['orc_elite', 198, 86], ['orc_armored', 248, 86]];
  const FUEGOS = { izq: [165, 76], der: [280, 76], abajo: [265, 425], noreste: [830, 118] };
  // [tipo, x, y, qué hace ('fuego' + cuál, 'ronda' + puntos, o nada: quieto)]
  const SECCIONES = {
    puerta: { orcos: [['orc', 150, 112, 'fuego', 'izq'], ['orc', 300, 112, 'fuego', 'der'], ['orc_armored', 360, 210, 'ronda', [[360, 210], [240, 236], [140, 200]]]], chozas: ['c5', 'c6'] },
    oeste: { orcos: [['orc', 70, 250, 'ronda', [[70, 250], [70, 420], [120, 470]]], ['orc', 96, 150]], chozas: ['c7'] },
    abajo: { orcos: [['orc', 232, 412, 'fuego', 'abajo'], ['orc', 300, 446, 'fuego', 'abajo'], ['orc_armored', 440, 470], ['orc', 480, 400, 'ronda', [[480, 400], [520, 300], [500, 460]]]], chozas: ['c6', 'c8'] },
    centro: { orcos: [['orc', 480, 140], ['orc_armored', 560, 214, 'ronda', [[560, 214], [520, 130], [620, 118]]], ['orc', 640, 112]], chozas: ['c1', 'c4'] },
    noreste: { orcos: [['orc', 796, 130, 'fuego', 'noreste'], ['orc_elite', 868, 148, 'fuego', 'noreste'], ['orc', 744, 112]], chozas: ['c2', 'c3'] },
    este: { orcos: [['orc_armored', 862, 272], ['orc', 904, 236]], chozas: ['c3'] }
  };
  const CHOZAS = { c1: [530, 104], c2: [786, 104], c3: [878, 100], c4: [612, 196], c5: [226, 374], c6: [330, 386], c7: [212, 500], c8: [330, 506] };
  const ENTRADAS = [[22, 228], [22, 258], [22, 288]];                      // (nota 26) los que buscan entran por el oeste
  const BUSCAN = [[706, 426], [736, 416], [766, 422], [796, 414], [824, 428]];   // (nota 26) delante del cuartel
  const ARCO = { x: 764, y: 376, r: 34 };                                  // la puerta en arco del cuartel (allá abajo)
  const PALANCA = { x: 672, y: 264 };                                      // (nota 27)
  const BARRICADA = { x: 693, y: 133, choque: [680, 104, 706, 132], corta: [677, 102, 709, 134] };      // (nota 29; corta: v3, nota 37)
  const VALLA = { corta: [741, 186, 778, 209] };                           // (nota 28) los choques de la valla de púas
  const FRASES = ['¿Un mensajero? Andá a la puerta, que te miren el sello.', 'Grrr…', 'Hmpf. Humano raro…', '¿Noticias del Caudillo?', '…', 'Ese medallón… Pasá, pasá.'];
  // la empalizada del sur (v1): una puerta más del terreno rompible, cerrada mientras se busca a Grushak
  const EMPALIZADA = { borrar: [[568, 438, 622, 506]], choque: [[566, 440, 624, 504]], corta: [560, 436, 630, 508], rellena: 'h', vida: 6 };
  const PUERTAS_MEC = ['puerta:' + MAPA + ':1', 'puerta:' + MAPA + ':2'];
  try {
    const TR = window.CK_TERRENO_ROMPIBLE, M = TR && TR.MAPAS && TR.MAPAS[MAPA];
    if (M && M.puertas && M.puertas.length === 2) M.puertas.push(EMPALIZADA);
  } catch (e) {}

  // ------------------------------------------------------------------ dibujos
  const ARTE = window.CK_PATIO_ARTE || {};
  const IMG = {};
  Object.keys(ARTE).forEach(k => ['piso', 'cosa'].forEach(c => { const im = new Image(); im.src = ARTE[k][c]; IMG[k + c] = im; }));
  const texArte = (S, k, c) => {
    const key = 'ckpm_' + k + '_' + c, im = IMG[k + c];
    if (S.textures.exists(key)) return key;
    if (!im || !im.complete || !im.naturalWidth) return null;
    S.textures.addImage(key, im); return key;
  };
  const tex = S => {
    if (!S.textures.exists('ckpm_palanca')) {
      const W = 12, H = 16, cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H;
      const g = cv.getContext('2d'), px = (f, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(f * W + x, y, w || 1, h || 1); };
      [0, 1].forEach(f => {
        px(f, '#3a2a1c', 2, 11, 8, 4); px(f, '#5b4029', 3, 11, 6, 3); px(f, '#2a1d12', 2, 15, 8, 1);        // la base de madera
        px(f, '#6b6f7a', 5, 10, 2, 2);                                                                      // el eje
        if (!f) { px(f, '#8a8f99', 4, 3, 1, 8); px(f, '#8a8f99', 5, 3, 1, 7); px(f, '#c0392b', 3, 1, 4, 3); px(f, '#e8665a', 4, 1, 1, 1); }   // arriba
        else { px(f, '#8a8f99', 6, 7, 5, 1); px(f, '#8a8f99', 7, 8, 4, 1); px(f, '#c0392b', 9, 5, 3, 4); px(f, '#e8665a', 10, 5, 1, 1); }  // bajada
      });
      const t = S.textures.addCanvas('ckpm_palanca', cv); t.add(0, 0, 0, 0, W, H); t.add(1, 0, W, 0, W, H);
    }
    if (!S.textures.exists('ckpm_tranca')) {                 // la tranca: un tirante con dos zunchos de hierro y sus grapas
      const W = 58, H = 14, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const g = cv.getContext('2d'), px = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w || 1, h || 1); };
      px('#140d07', 2, 2, W - 4, 10); px('#5b3d22', 3, 3, W - 6, 8); px('#7c5634', 3, 3, W - 6, 2); px('#3e2a16', 3, 9, W - 6, 2);
      [8, 19, 31, 44].forEach(x => px('#4a311b', x, 6, 5, 1));
      [12, 40].forEach(x => { px('#16171b', x, 1, 6, 12); px('#575b64', x + 1, 2, 4, 10); px('#8a8f99', x + 1, 2, 4, 1); px('#2b2d33', x + 2, 6, 2, 2); });
      [0, W - 4].forEach(x => { px('#16171b', x, 0, 4, 14); px('#3c3f46', x + 1, 1, 2, 12); });
      S.textures.addCanvas('ckpm_tranca', cv);
    }
  };

  // ------------------------------------------------------------------ armar el patio
  const objs = S => (S._ckPM = S._ckPM || { cosas: [], palancas: [], decor: [], romp: [] });
  const limpiar = S => {
    const M = S._ckPM; if (!M) return;
    M.cosas.forEach(o => { try { o && o.active && o.destroy(); } catch (e) {} });
    if (M.olas) try { M.olas.remove(); } catch (e) {}
    S._ckPM = null;
  };
  const poner = (S, o) => { objs(S).cosas.push(o); return o; };
  const ESC = t => ((typeof ENEMY_TYPES !== 'undefined' && ENEMY_TYPES[t] && ENEMY_TYPES[t].scale) || 1.2);
  // (30/11, v3, nota 39 de notas_para_corregir (11).json: "los personajes después de la cinemática siguen de este mismo tamaño
  // cuando peleamos") los orcos de las escenas van al tamaño que tienen de verdad en este mapa (los otros archivos los agrandan
  // al aparecer: un orco de tabla 1,2 pelea a 1,45); se mide una vez por tipo
  const REAL = {};
  const ESCR = (S, t) => {
    if (REAL[t]) return REAL[t];
    try {
      const v = S.enemies && S.enemies.getChildren().find(e => e.active && !e.isDead && e.type === t && e._ckEscVal !== undefined);
      if (v) return (REAL[t] = Math.abs(v.scaleX));
      const a = area(S); if (!a || typeof ENEMY_TYPES === 'undefined' || !ENEMY_TYPES[t]) return ESC(t);
      const ya = S._ckPermitirBestias; S._ckPermitirBestias = true;
      let e = null; try { e = S.spawnEnemy(a.x - 400, a.y - 400, t); } finally { S._ckPermitirBestias = ya; }
      if (e) { REAL[t] = Math.abs(e.scaleX) || ESC(t); e.destroy(); return REAL[t]; }
    } catch (er) {}
    return ESC(t);
  };
  const PIE = 12;                                            // de los pies al medio del dibujo de un orco
  // el lugar libre más cercano (por la grilla de caminos), en el mundo
  const libre = (S, wx, wy) => {
    try {
      if (!S.navGrid || !S.navNearestCell) return [wx, wy];
      const G = S.navGrid(true), c = S.navNearestCell(G, wx, wy, 8);
      return c ? [G.x + c[0] * 8 + 4, G.y + c[1] * 8 + 4] : [wx, wy];
    } catch (e) { return [wx, wy]; }
  };
  const bestia = (S, a, tipo, x, y) => {
    if (typeof ENEMY_TYPES === 'undefined' || !ENEMY_TYPES[tipo]) return null;
    const [wx, wy] = libre(S, a.x + x, a.y + y);
    const ya = S._ckPermitirBestias; S._ckPermitirBestias = true;
    let e = null; try { e = S.spawnEnemy(wx, wy - PIE, tipo); } finally { S._ckPermitirBestias = ya; }
    if (e) { e.zone = Z; if (S.placeEnemyClear && !S.placeEnemyClear(e)) { e.destroy(); return null; } }
    return e;
  };
  // (nota 30, con el medallón) orcos que no atacan: hacen la ronda, miran el fuego o están quietos
  const actor = (S, a, t, x, y) => {
    const k = t + '_idle'; if (!S.textures.exists(k)) return null;
    const [wx, wy] = libre(S, a.x + x, a.y + y);
    const sp = S.add.sprite(wx, wy - PIE, k).setScale(ESCR(S, t)).setDepth(wy);
    if (S.anims.exists(k)) sp.play(k);
    sp._pmT = t;
    return poner(S, sp);
  };
  const andar = (S, sp, quieto) => { const k = sp._pmT + (quieto ? '_idle' : '_walk'); if (S.anims.exists(k) && (!sp.anims.currentAnim || sp.anims.currentAnim.key !== k)) sp.play(k); };
  // que camine por la grilla (no por las paredes) hasta un punto del mundo
  const caminar = (S, sp, gx, gy, vel) => new Promise(listo => {
    if (!sp || !sp.active) { listo(); return; }
    let ruta = null;
    try { ruta = S.navPath ? S.navPath(sp.x, sp.y + PIE, gx, gy, 6000, false) : null; } catch (e) {}
    if (!ruta) ruta = [[gx, gy]];
    andar(S, sp, false);
    const paso = i => {
      if (!sp.active || sp._pmFin) { listo(); return; }
      if (i >= ruta.length) { andar(S, sp, true); listo(); return; }
      const [x, y] = ruta[i], d = Math.hypot(x - sp.x, y - PIE - sp.y);
      if (Math.abs(x - sp.x) > 1) sp.setFlipX(x < sp.x);
      S.tweens.add({ targets: sp, x, y: y - PIE, duration: Math.max(60, d / (vel || 42) * 1000), onUpdate: () => sp.setDepth(sp.y + PIE), onComplete: () => paso(i + 1) });
    };
    paso(0);
  });
  const rondar = (S, sp, a, pts, i) => {
    if (!sp.active || sp._pmFin) return;
    const [x, y] = pts[i % pts.length];
    caminar(S, sp, a.x + x, a.y + y, 38).then(() => { if (sp.active && !sp._pmFin) S.time.delayedCall(R(1200, 2600), () => rondar(S, sp, a, pts, i + 1)); });
  };
  const ponerOrco = (S, a, sec, o, paz) => {
    const [t, x, y, hace, extra] = o;
    if (!paz) { const e = bestia(S, a, t, x, y); if (e) e._pmSec = sec; return; }
    const sp = actor(S, a, t, x, y); if (!sp) return;
    sp._pmSec = sec; objs(S).decor.push(sp);
    if (hace === 'fuego' && FUEGOS[extra]) sp.setFlipX(a.x + FUEGOS[extra][0] < sp.x);
    else if (hace === 'ronda') S.time.delayedCall(R(300, 1500), () => rondar(S, sp, a, extra, 1));
    else sp.setFlipX(Math.random() < 0.5);
  };
  const armar = S => {
    limpiar(S);
    if (zona(S) !== Z || !S.currentInterior) return;
    tex(S);
    const M = objs(S), a = area(S);
    // lo que se rompe para pasar (también fuera de este momento: lo roto queda roto)
    S.time.delayedCall(450, () => { if (S._ckPM === M && zona(S) === Z) { try { rompibles(S, a, M); } catch (e) { console.warn('[patio mecanismos] rompibles', e); } } });
    if (!activo(S)) return;
    const s = S.story, F = fo(s);
    tranca(S, a, F.abierta ? 'abierta' : F.alarma ? 'puesta' : null);
    if (F.escondite) palanca(S, a, !!F.abierta);
    if (F.abierta) return;
    const paz = conMedallon(s) && !F.alarma;
    M.guardias = GUARDIAS.map(([t, x, y]) => {
      if (!paz) { const e = bestia(S, a, t, x, y); if (e) e._pmSec = 'puerta'; return e; }
      const sp = actor(S, a, t, x, y); if (sp) { sp._pmSec = 'puerta'; sp._pmGuardia = true; M.decor.push(sp); }
      return sp;
    }).filter(Boolean);
    Object.keys(SECCIONES).forEach(sec => { if (!F.sec[sec]) SECCIONES[sec].orcos.forEach(o => ponerOrco(S, a, sec, o, paz)); });
    M.paz = paz; M.t0 = S.time.now;
    if (F.alarma) S.time.delayedCall(1500, () => { if (S._ckPM === M) { alertar(S); olas(S); } });
    else if (paz) S.time.delayedCall(900, () => { if (S._ckPM === M && S.player) S.createFloatingText(S.player.x, S.player.y - 60, 'EL MEDALLÓN: LOS ORCOS TE TOMAN POR UN MENSAJERO', 0xfde68a); });
    S.updateObjective && S.updateObjective();
  };
  // la tranca de la puerta grande: puesta (cerrada), abierta (apoyada al costado) o nada
  const tranca = (S, a, estado) => {
    const M = objs(S); if (M.tranca) { try { M.tranca.destroy(); } catch (e) {} M.tranca = null; }
    if (!estado) return null;
    const sp = poner(S, S.add.image(a.x + TRANCA.x, a.y + TRANCA.y, 'ckpm_tranca').setDepth(a.y + 62));
    if (estado === 'abierta') sp.setPosition(a.x + TRANCA.x + 8, a.y + TRANCA.y + 30).setAngle(9).setDepth(a.y + TRANCA.y + 32);   // tirada en el umbral
    M.tranca = sp; return sp;
  };
  const cerrarPuerta = S => new Promise(listo => {
    const a = area(S); if (!a) { listo(); return; }
    const sp = tranca(S, a, 'puesta'); if (!sp) { listo(); return; }
    sp.setY(sp.y - 26).setAlpha(0);
    son('ck_cadenas', 0.6, { rate: 1.2 });
    S.tweens.add({ targets: sp, alpha: 1, duration: 120 });
    S.tweens.add({ targets: sp, y: sp.y + 26, duration: 340, ease: 'Bounce.easeOut', onComplete: () => {
      son('ck_losa', 0.9) || son('door_gate', 0.9, { rate: 0.7 }); S.cameras.main.shake(260, 0.006);
      S.createFloatingText(sp.x, sp.y - 26, '¡TRANCAN LA PUERTA!', 0xfca5a5);
      listo();
    } });
  });
  const palanca = (S, a, bajada) => {
    const M = objs(S); if (M.palancas.length) return;
    const sp = poner(S, S.add.image(a.x + PALANCA.x, a.y + PALANCA.y, 'ckpm_palanca', bajada ? 1 : 0).setOrigin(0.5, 1).setScale(1.5).setDepth(a.y + PALANCA.y));
    M.palancas.push({ sp, x: PALANCA.x, y: PALANCA.y, bajada });
    if (!bajada) S.tweens.add({ targets: sp, y: sp.y - 1, duration: 500, yoyo: true, repeat: -1 });
  };

  // ------------------------------------------------------------------ (27, 28, 29) lo que se rompe para pasar
  const rotoGuardado = (S, uid) => { const f = S.story && S.story.flags, l = f && f.terrenoRoto && f.terrenoRoto[MAPA]; return !!(l && l.indexOf(uid) >= 0); };
  // corta los choques que caen en un rectángulo del mapa (los que lo cruzan quedan partidos)
  const cortar = (S, a, q) => {
    const Q = { x0: a.x + q[0], y0: a.y + q[1], x1: a.x + q[2], y1: a.y + q[3] };
    const zonas = [S.interiorObstacles, S.obstacles].filter(Boolean).reduce((l, g) => l.concat(g.getChildren()), []);
    zonas.forEach(z => {
      const b = z.body; if (!b || z.type !== 'Zone' || !z.active || !b.enable) return;
      if (b.right <= Q.x0 || b.x >= Q.x1 || b.bottom <= Q.y0 || b.y >= Q.y1) return;
      const partes = [];
      if (b.x < Q.x0) partes.push([b.x, b.y, Q.x0, b.bottom]);
      if (b.right > Q.x1) partes.push([Q.x1, b.y, b.right, b.bottom]);
      const mx0 = Math.max(b.x, Q.x0), mx1 = Math.min(b.right, Q.x1);
      if (b.y < Q.y0) partes.push([mx0, b.y, mx1, Q.y0]);
      if (b.bottom > Q.y1) partes.push([mx0, Q.y1, mx1, b.bottom]);
      partes.forEach(([x0, y0, x1, y1]) => {
        if (x1 - x0 < 1 || y1 - y0 < 1) return;
        const zn = S.add.zone((x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0);
        S.physics.add.existing(zn, true); zn._ckNA = z._ckNA; zn._ckCorte = true;
        S.interiorObstacles.add(zn); (a.objs = a.objs || []).push(zn);
      });
      try { b.enable = false; S.interiorObstacles && S.interiorObstacles.remove(z); S.obstacles && S.obstacles.remove(z); z.destroy(); } catch (e) {}
    });
    S._navGrid = null;
  };
  // un pedazo del dibujo del suelo que se rompe: debajo queda el piso de la capa vacía
  const deDibujo = (S, a, M, k, uid, vida, corta, alRomper) => {
    const A = ARTE[k]; if (!A) return;
    const kp = texArte(S, k, 'piso'), kc = texArte(S, k, 'cosa');
    if (!kp || !kc) { S.time.delayedCall(200, () => { if (S._ckPM === M) deDibujo(S, a, M, k, uid, vida, corta, alRomper); }); return; }
    poner(S, S.add.image(a.x + A.x, a.y + A.y, kp).setOrigin(0, 0).setDepth(7.5));
    if (rotoGuardado(S, uid)) { if (corta) cortar(S, a, corta); if (alRomper) alRomper(true); return; }
    const sp = S.add.image(a.x + A.x, a.y + A.y, kc).setOrigin(0, 0).setDepth(a.y + A.y + A.h);
    (a.objs = a.objs || []).push(sp);
    const r = { uid, key: kc, sp, zonas: [], vida, max: vida, peso: 'madera', X: sp.x, puerta: { corta: corta || [0, 0, 0, 0] },
      caja: { x0: sp.x, x1: sp.x + A.w, y0: sp.y, y1: sp.y + A.h }, abre: null, premio: false };
    S._ckTerr = S._ckTerr || []; S._ckTerr.push(r); M.romp.push({ r, alRomper });
  };
  const rompibles = (S, a, M) => {
    // (29) la barricada del paso angosto
    // (30/11, v3, nota 37: "esto lo podemos romper y pasar por acá") debajo de la barricada quedaban pedacitos de choque del
    // mapa que no dejaban pasar aunque estuviera rota: al romperse (o si ya estaba rota) se cortan
    if (rotoGuardado(S, 'ckpm_barricada')) cortar(S, a, BARRICADA.corta);
    else if (S.textures.exists('ed_pfo_objeto_60')) {
      const sp = S.add.image(a.x + BARRICADA.x, a.y + BARRICADA.y, 'ed_pfo_objeto_60').setOrigin(0.5, 1).setScale(0.78).setDepth(a.y + BARRICADA.y);
      (a.objs = a.objs || []).push(sp);
      const q = BARRICADA.choque, zn = S.add.zone(a.x + (q[0] + q[2]) / 2, a.y + (q[1] + q[3]) / 2, q[2] - q[0], q[3] - q[1]);
      S.physics.add.existing(zn, true); S.interiorObstacles && S.interiorObstacles.add(zn); a.objs.push(zn);
      const x0 = sp.x - sp.displayWidth / 2;
      const r = { uid: 'ckpm_barricada', key: 'ed_pfo_objeto_60', sp, zonas: [zn], vida: 5, max: 5, peso: 'madera', X: sp.x, puerta: { corta: BARRICADA.corta },
        caja: { x0, x1: x0 + sp.displayWidth, y0: sp.y - sp.displayHeight, y1: sp.y }, abre: null, premio: false };
      S._ckTerr = S._ckTerr || []; S._ckTerr.push(r); M.romp.push({ r });
      S._navGrid = null;
    }
    // (28) la valla de púas del rincón
    deDibujo(S, a, M, 'n28', 'ckpm_valla', 5, VALLA.corta);
    // (27) la cornamenta y la lanza: detrás, la palanca
    deDibujo(S, a, M, 'n27', 'ckpm_escondite', 3, null, ya => {
      if (!activo(S)) return;
      const F = fo(S.story); if (F.escondite && ya) return;
      F.escondite = true; guardar(S);
      palanca(S, area(S), !!F.abierta);
      if (!ya) S.createFloatingText(area(S).x + PALANCA.x, area(S).y + PALANCA.y - 34, 'Detrás había una palanca escondida', 0xfde68a);
      S.updateObjective && S.updateObjective();
    });
  };

  // ------------------------------------------------------------------ la alarma
  // los que están cerca van por el héroe; los demás siguen en lo suyo hasta verlo (no se le tira encima todo el patio)
  const alertar = S => S.enemies && S.player && S.enemies.getChildren().forEach(e => {
    if (!vivo(e) || e.zone !== Z || !S.alertEnemy || Math.hypot(e.x - S.player.x, e.y - S.player.y) > 300) return;
    S.time.delayedCall(R(100, 900), () => vivo(e) && S.alertEnemy(e));
  });
  // los que no atacaban se vuelven orcos de verdad, donde están
  const despertar = S => {
    const M = objs(S), a = area(S); if (!a) return;
    M.decor.forEach(sp => {
      if (!sp.active) return;
      sp._pmFin = true; S.tweens.killTweensOf(sp);
      const e = bestia(S, a, sp._pmT, sp.x - a.x, sp.y + PIE - a.y);
      if (e) { e._pmSec = sp._pmSec; e.setFlipX(sp.flipX); }
      sp.destroy();
    });
    M.decor = []; M.paz = false;
  };
  const alarma = (S, yaCerrada) => {
    const s = S.story, F = fo(s); if (F.alarma) return;
    F.alarma = true; guardar(S);
    despertar(S);
    const M = objs(S), Es = E();
    const sigue = () => {
      S._pmEscena = false;
      alertar(S);
      S.updateObjective && S.updateObjective();
      // (v3, notas 37 y 38) los orcos siguen llegando mientras se busca la palanca; la escena del cuartel ("¡Trancada!")
      // espera a que el héroe baje cerca del cuartel
      S.time.delayedCall(2400, () => { if (S._ckPM === M && zona(S) === Z) { olas(S); M.buscanPend = true; } });
    };
    if (yaCerrada) { sigue(); return; }
    if (!Es || !Es.correr) { cerrarPuerta(S).then(sigue); return; }
    S._pmEscena = true;
    Es.correr(S, async () => {
      S.player.setVelocity && S.player.setVelocity(0, 0);
      await Es.camara(S, PUERTA.x, PUERTA.y, 650);
      const g = S.enemies.getChildren().find(e => vivo(e) && e.zone === Z && e._pmSec === 'puerta');
      son('ck_f_orco_grito', 0.9) || son('orc_attack', 0.9, { rate: 0.7 });
      if (g && Es.globo) Es.globo(S, g, '¡Un humano en el patio! ¡CIERREN LA PUERTA!', 1800, 50);
      await esperar(800);
      await cerrarPuerta(S);
      await esperar(500);
      Es.seguir(S);
    }).then(sigue).catch(sigue);
  };
  // (30) con el medallón: los guardias quieren ver el sello, se resbala y se parte
  const escenaMedallon = S => {
    const s = S.story, F = fo(s), M = objs(S), Es = E(); if (F.alarma || S._pmEscena || !Es || !Es.correr) { if (!F.alarma) alarma(S); return; }
    S._pmEscena = true;
    const g0 = M.guardias && M.guardias[0], g1 = M.guardias && M.guardias[1];
    const fin = () => { S._pmEscena = false; F.alarma = false; alarma(S, true); };
    Es.correr(S, async () => {
      const p = S.player; p.setVelocity && p.setVelocity(0, 0);
      [g0, g1].forEach(g => g && g.active && g.setFlipX(p.x < g.x));
      await Es.camara(S, PUERTA.x, PUERTA.y + 6, 700);
      await Es.dialogo(S, 'Guardia de la puerta', ['¡Alto ahí! Nadie pasa a ver al Caudillo.', '¿Mensajero, decís? A ver… mostrá ese sello.'], 'orc_elite_idle');
      // el medallón sale de la mano del héroe hacia el guardia… y se le resbala
      const med = S.add.image(p.x, p.y - 30, S.textures.exists('ck_lb_medallon') ? 'ck_lb_medallon' : 'ckpm_palanca').setScale(2.2).setDepth(p.y + 60);
      son('coin', 0.6, { rate: 0.8 });
      const hacia = g0 && g0.active ? g0 : { x: p.x + 30, y: p.y };
      await new Promise(r => S.tweens.add({ targets: med, x: (p.x + hacia.x) / 2, y: Math.min(p.y, hacia.y) - 34, duration: 650, ease: 'Sine.easeOut', onComplete: r }));
      await esperar(450);
      if (g0 && g0.active && Es.globo) Es.globo(S, g0, '¿Eh…?', 900, 50);
      const piso = Math.max(p.y, hacia.y) + 10;
      await new Promise(r => S.tweens.add({ targets: med, y: piso, angle: 220, duration: 420, ease: 'Quad.easeIn', onComplete: r }));
      son('ck_piedra', 0.9, { rate: 1.5 }); son('coin', 0.7, { rate: 0.55 }); S.cameras.main.shake(180, 0.004);
      for (let i = 0; i < 8; i++) {                           // los pedazos del medallón
        const c = S.add.rectangle(med.x, med.y, Math.round(R(2, 4)), 2, i % 3 ? 0xe8c04a : 0x8a6a20).setDepth(piso + 2);
        S.tweens.add({ targets: c, x: c.x + R(-26, 26), y: c.y + R(-6, 8), angle: R(-200, 200), duration: R(260, 480), ease: 'Quad.easeOut' });
        S.tweens.add({ targets: c, alpha: 0, delay: 6000, duration: 1200, onComplete: () => c.destroy() });
      }
      med.destroy();
      S.createFloatingText(p.x, p.y - 50, '¡CRAC! El medallón se partió', 0xfca5a5);
      const f = fl(s); f.medallon = false; f.medallon_roto = true; guardar(S);
      await esperar(700);
      await Es.dialogo(S, 'Guardia de la puerta', ['¡Se partió! El sello del Caudillo no se parte… ¡es falso, o es robado!', 'Un humano con el medallón de un mensajero… ¡Un espía! ¡Esto es una ofensa al clan!'], 'orc_elite_idle');
      son('ck_f_orco_grito', 0.9);
      if (g1 && g1.active && Es.globo) Es.globo(S, g1, '¡CIERREN LA PUERTA!', 1400, 50);
      await esperar(500);
      await cerrarPuerta(S);
      await Es.dialogo(S, 'Guardia de la puerta', ['¡A él! ¡Que no salga vivo del patio!'], 'orc_elite_idle');
      Es.seguir(S);
    }).then(fin).catch(fin);
  };
  // (26) los de abajo ven la puerta trancada y salen a buscar; después entran más por el oeste
  const buscan = S => {
    const F = fo(S.story), Es = E(), M = objs(S), a = area(S);
    if (F.buscan || F.abierta || !Es || !Es.correr || !a) { olas(S); return; }
    if (S._ckEscena || S.dialogOpen || S._pmEscena) { S.time.delayedCall(1500, () => { if (S._ckPM === M && zona(S) === Z) buscan(S); }); return; }
    F.buscan = true; guardar(S);
    const grupo = [];
    const sigue = () => { S._pmEscena = false; grupo.forEach(o => { o._pmFin = true; if (o.active) o.destroy(); }); olas(S); };
    S._pmEscena = true;
    Es.correr(S, async () => {
      S.player.setVelocity && S.player.setVelocity(0, 0);
      await Es.camara(S, 764, 410, 900);
      son('ck_f_orco_grunido', 0.8) || son('orc_attack', 0.7, { rate: 0.8 });
      BUSCAN.forEach(([x, y], i) => {
        const t = i === 2 ? 'orc_elite' : i % 2 ? 'orc_armored' : 'orc';
        const sp = S.add.sprite(a.x + x + R(-8, 8), a.y + 560, t + '_idle').setScale(ESCR(S, t)).setDepth(a.y + 560);
        sp._pmT = t; grupo.push(sp); andar(S, sp, false);
        S.tweens.add({ targets: sp, x: a.x + x, y: a.y + y - PIE, delay: i * 140, duration: 1500, onUpdate: () => sp.setDepth(sp.y + PIE), onComplete: () => andar(S, sp, true) });
      });
      await esperar(1900);
      const jefe = grupo[2];
      if (jefe && jefe.active) {
        andar(S, jefe, false);
        await new Promise(r => S.tweens.add({ targets: jefe, x: a.x + ARCO.x, y: a.y + ARCO.y + 14 - PIE, duration: 520, onUpdate: () => jefe.setDepth(jefe.y + PIE), onComplete: r }));
        andar(S, jefe, true);
        son('door_locked', 0.8) || son('door_gate', 0.6, { rate: 1.3 });
        S.tweens.add({ targets: jefe, y: jefe.y - 3, duration: 80, yoyo: true, repeat: 2 });
        if (Es.globo) Es.globo(S, jefe, '¡Trancada! ¡Cerraron todo!', 1400, 56);
        await esperar(1500);
        son('ck_f_orco_grito', 0.9);
        if (Es.globo) Es.globo(S, jefe, '¡Sepárense y búsquenlo! ¡Está en el patio!', 1900, 56);
        await esperar(1500);
      }
      grupo.forEach((o, i) => {
        if (!o.active) return;
        andar(S, o, false); o.setFlipX(Math.random() < 0.5);
        S.tweens.add({ targets: o, x: o.x + R(-50, 50), y: a.y + 590, delay: i * 90, duration: 1300, onUpdate: () => o.setDepth(o.y + PIE) });
      });
      await esperar(1300);
      Es.seguir(S);
    }).then(sigue).catch(sigue);
  };
  const olas = S => {
    const M = objs(S); if (M.olas) return;
    let n = 0;
    M.olas = S.time.addEvent({ delay: 14000, loop: true, callback: () => {   // (v3) cada 14 s (antes 20)
      const F = S.story && fo(S.story);
      if (S._ckPM !== M || zona(S) !== Z || !F || F.abierta || !activo(S) || n >= 7) { try { M.olas.remove(); } catch (e) {} M.olas = null; return; }
      if (S._ckEscena || S.dialogOpen) return;
      const quedan = S.enemies.getChildren().filter(e => vivo(e) && e.zone === Z).length; if (quedan > 9) return;
      n++;
      const a = area(S);
      ENTRADAS.forEach(([x, y], i) => S.time.delayedCall(i * 260, () => {
        if (zona(S) !== Z) return;
        const e = bestia(S, a, i === 1 && n > 2 ? 'orc_armored' : 'orc', x + 10, y);
        if (e) { e._pmOla = true; S.time.delayedCall(300, () => vivo(e) && S.alertEnemy && S.alertEnemy(e)); }
      }));
      if (S.player) S.createFloatingText(S.player.x, S.player.y - 56, 'Entran más orcos por el oeste, buscándote', 0xfca5a5);
      son('ck_cuerno_orco', 0.45);
    } });
  };
  // (30) de las chozas de la sección limpia salen más
  const deChozas = (S, sec) => {
    if (zona(S) !== Z || !activo(S)) return;
    const a = area(S); let dijo = false;
    (SECCIONES[sec].chozas || []).forEach((c, j) => {
      const [x, y] = CHOZAS[c];
      for (let i = 0; i < 2; i++) S.time.delayedCall(j * 600 + i * 700, () => {
        if (zona(S) !== Z || !activo(S)) return;
        const e = bestia(S, a, i ? 'orc_armored' : 'orc', x + (i ? 10 : -8), y + 4); if (!e) return;
        e._pmChoza = true; e.setAlpha(0); S.tweens.add({ targets: e, alpha: 1, duration: 280 });
        son('door_gate', 0.45, { rate: 1.5 });
        for (let k = 0; k < 5; k++) {
          const d = S.add.circle(e.x + R(-10, 10), e.y + PIE + R(-3, 3), R(3, 6), 0x8a8478, 0.5).setDepth(e.y + PIE + 2);
          S.tweens.add({ targets: d, y: d.y - R(6, 16), scale: 2, alpha: 0, duration: R(500, 800), onComplete: () => d.destroy() });
        }
        if (!dijo && E() && E().globo) { dijo = true; E().globo(S, e, UNO(['¡Ahí está!', '¡Es el humano!', '¡Por acá, rápido!']), 1500, 50); }
        S.time.delayedCall(350, () => vivo(e) && S.alertEnemy && S.alertEnemy(e));
      });
    });
  };
  // bajar la palanca: la tranca se levanta (la cámara a la puerta)
  const bajar = (S, q) => {
    const s = S.story, F = fo(s), a = area(S), Es = E();
    q.bajada = true; S.tweens.killTweensOf(q.sp); q.sp.setFrame(1).setY(a.y + q.y);
    son('ck_cadenas', 0.8) || son('bridge_move', 0.7, { rate: 1.2 }); S.cameras.main.shake(260, 0.004);
    F.abierta = true; guardar(S);
    const M = objs(S); if (M.olas) { try { M.olas.remove(); } catch (e) {} M.olas = null; }
    const fin = () => { S._pmEscena = false; S._navGrid = null; S.updateObjective && S.updateObjective(); };
    const levantar = () => new Promise(listo => {
      const t = M.tranca && M.tranca.active ? M.tranca : tranca(S, a, 'puesta');
      son('ck_cadenas', 0.7, { rate: 0.9 });
      S.tweens.add({ targets: t, y: t.y - 10, duration: 500, ease: 'Sine.easeOut', onComplete: () => {
        S.tweens.add({ targets: t, x: a.x + TRANCA.x + 8, y: a.y + TRANCA.y + 30, angle: 9, duration: 420, ease: 'Quad.easeIn', onComplete: () => {
          t.setDepth(a.y + TRANCA.y + 32); son('ck_losa', 0.7, { rate: 1.1 }) || son('door_gate', 0.7); S.cameras.main.shake(200, 0.005);
          for (let i = 0; i < 6; i++) {                       // el polvo del golpe
            const d = S.add.circle(t.x + R(-26, 26), t.y + R(-2, 4), R(3, 6), 0x8a8478, 0.55).setDepth(t.depth + 1);
            S.tweens.add({ targets: d, y: d.y - R(6, 14), scale: 2, alpha: 0, duration: R(500, 800), onComplete: () => d.destroy() });
          }
          S.createFloatingText(a.x + PUERTA.x, a.y + PUERTA.y - 50, '¡La puerta de la fortaleza se destrabó!', 0xfde68a);
          listo();
        } });
      } });
    });
    if (!Es || !Es.correr) { levantar().then(fin); return; }
    S._pmEscena = true;
    Es.correr(S, async () => {
      await esperar(400);
      await Es.camara(S, PUERTA.x, PUERTA.y - 10, 1000);
      await levantar();
      await esperar(900);
      Es.seguir(S);
    }).then(fin).catch(fin);
  };

  // ------------------------------------------------------------------ al pasar cosas
  const a0 = P.onAreaShown;
  P.onAreaShown = function () {
    const r = a0 ? a0.apply(this, arguments) : undefined;
    try { const S = this; S.time.delayedCall(320, () => { try { armar(S); } catch (e) { console.warn('[patio mecanismos]', e); } }); } catch (e) {}
    return r;
  };
  const od0 = P.onEnemyDefeated;
  P.onEnemyDefeated = function (enemy) {
    const r = od0 ? od0.apply(this, arguments) : undefined;
    try {
      const S = this, s = S.story; if (!s || !enemy || zona(S) !== Z || !activo(S)) return r;
      const F = fo(s);
      if (!F.alarma && !S._pmEscena) alarma(S);
      const sec = enemy._pmSec;
      if (sec && !S.enemies.getChildren().some(e => vivo(e) && e._pmSec === sec)) {
        F.sec[sec] = 1;
        if (!F.choza[sec] && !F.abierta) { F.choza[sec] = 1; S.time.delayedCall(1100, () => deChozas(S, sec)); }
        guardar(S);
      }
    } catch (e) {}
    return r;
  };
  const u0 = P.update;
  P.update = function () {
    const r = u0.apply(this, arguments);
    try {
      const S = this, M = S._ckPM; if (!M || zona(S) !== Z || !S.player || !S.player.body) return r;
      const a = area(S), b = S.player.body, px = b.center.x - a.x, py = b.bottom - a.y;
      // lo que se rompió y avisa (la cornamenta deja la palanca)
      M.romp.forEach(q => { if (q.r.roto && !q.listo) { q.listo = true; if (q.alRomper) q.alRomper(false); } });
      if (!activo(S)) { S._pmCerca = null; return r; }
      const s = S.story, F = fo(s);
      // (v3, nota 38) la escena del cuartel, recién cuando el héroe baja cerca
      if (M.buscanPend && !F.buscan && !S._ckEscena && !S.dialogOpen && !S._pmEscena && Math.hypot(px - 764, (py - 420) * 1.3) < 230) { M.buscanPend = false; buscan(S); }
      // la puerta de abajo y la empalizada no se rompen a golpes mientras se busca a Grushak (la puerta grande es la que va)
      const TR = window.CK_TERRENO_ROMPIBLE;
      (TR ? TR.lista(S) : []).forEach(q => {
        if (PUERTAS_MEC.indexOf(q.uid) < 0 || q.roto) return;
        if (q.max < 900) { q.max = 999; q.vida = 999; }
        if (q.vida < 999) { q.vida = 999; if (!S._pmAviso || S.time.now - S._pmAviso > 2500) { S._pmAviso = S.time.now; S.createFloatingText(S.player.x, S.player.y - 46, 'Está trancada con cadenas', 0xfca5a5); } }
      });
      const dPuerta = Math.hypot(px - PUERTA.x, py - PUERTA.y);
      // sin el medallón: al acercarse a la puerta, o cuando alguno ya lo vio, dan la alarma
      if (!F.alarma && !M.paz && !S._pmEscena && !S._ckEscena && !S.dialogOpen && S.time.now - (M.t0 || 0) > 1500) {
        const visto = S.enemies.getChildren().some(e => vivo(e) && e.zone === Z && (e.state === 'chase' || e.state === 'alerting'));
        if (dPuerta < 170 || visto) alarma(S);
      }
      // con el medallón: decir algo al pasar
      if (M.paz && !S._ckEscena) M.decor.forEach(o => {
        if (!o.active || o._pmGuardia) return;
        const d = Math.hypot(o.x - a.x - px, o.y + PIE - a.y - py);
        if (d < 150 && !o.anims.isPlaying) o.setFlipX(px + a.x < o.x);
        if (d < 80 && S.time.now > (o._pmDijo || 0) && E() && E().globo) { o._pmDijo = S.time.now + 9000; E().globo(S, o, UNO(FRASES), 1700, 46); }
      });
      if (M.paz && dPuerta < 120 && M.guardias) M.guardias.forEach(g => g.active && g.setFlipX(px + a.x < g.x));
      // el cartel para T
      const q = M.palancas.find(p => !p.bajada && Math.hypot(px - p.x, py - p.y) < 30);
      S._pmCerca = q ? { tipo: 'palanca', q } : (!F.alarma && dPuerta < 62) ? { tipo: 'guardias' } : Math.hypot(px - ARCO.x, py - ARCO.y) < ARCO.r ? { tipo: 'arco' } : null;
      if (S._pmCerca && S._pmCerca.tipo === 'guardias' && M.paz && !M.avisoT) { M.avisoT = true; S.createFloatingText(S.player.x, S.player.y - 50, 'T: hablar con los guardias', 0xfde68a); }
    } catch (e) {}
    return r;
  };
  const i0 = P.interact;
  P.interact = function () {
    try {
      const c = this._pmCerca;
      if (c && zona(this) === Z && activo(this) && !this.dialogOpen && !this._overlay && !this._doorTransition && !this._ckEscena) {
        if (c.tipo === 'palanca') { bajar(this, c.q); this._pmCerca = null; return; }
        if (c.tipo === 'guardias') { const M = objs(this); if (M.paz) escenaMedallon(this); else alarma(this); this._pmCerca = null; return; }
        if (c.tipo === 'arco') { this.createFloatingText(this.player.x, this.player.y - 46, 'El cuartel. Trancado desde adentro.', 0xfca5a5); son('door_locked', 0.6); return; }
      }
    } catch (e) {}
    return i0.apply(this, arguments);
  };
  // la puerta grande: no se entra hasta destrabarla con la palanca
  const sw0 = P.switchInteriorArea;
  P.switchInteriorArea = function (nombre) {
    try {
      if (nombre === 'col_fortaleza' && !this._doorTransition && zona(this) === Z && activo(this) && !fo(this.story).abierta) {
        const F = fo(this.story), M = objs(this);
        if (this.player && this.player.body) this.player.body.reset(this.player.x, this.player.y + 16);
        if (!F.alarma && !this._pmEscena) { if (M.paz) escenaMedallon(this); else alarma(this); return; }
        if (!this._pmTranca || this.time.now - this._pmTranca > 2500) {
          this._pmTranca = this.time.now;
          this.createFloatingText(this.player.x, this.player.y - 46, 'Trancada desde adentro. Tiene que haber una palanca…', 0xfca5a5);
          son('door_locked', 0.6);
        }
        return;
      }
    } catch (e) {}
    return sw0.apply(this, arguments);
  };
  // el cartel de objetivo
  const obj0 = P.updateObjective;
  P.updateObjective = function () {
    const r = obj0.apply(this, arguments);
    try {
      if (!activo(this) || zona(this) !== Z) return r;
      const el = document.querySelector('#ck-objective .ck-obj-text'); if (!el) return r;
      const F = fo(this.story), M = this._ckPM;
      el.textContent = F.abierta ? 'Patio de la Fortaleza: la puerta se destrabó. Entrá a la fortaleza de Grushak (arriba a la izquierda)'
        : F.escondite ? 'Patio de la Fortaleza: bajá la palanca (T) para destrabar la puerta'
          : F.alarma ? 'Patio de la Fortaleza: trancaron la puerta. Buscá la palanca que la destraba (rompé lo que cierra el paso)'
            : (M && M.paz) ? 'Patio de la Fortaleza: con el medallón, andá a la puerta grande y hablá con los guardias (T)'
              : 'Patio de la Fortaleza: la puerta grande de la fortaleza está arriba a la izquierda';
    } catch (e) {}
    return r;
  };
  window.CK_PATIO_MECANISMOS = { SECCIONES, CHOZAS, GUARDIAS, PUERTA, PALANCA, BARRICADA, VALLA, activo, armar, alarma, buscan, bajar };
})();
