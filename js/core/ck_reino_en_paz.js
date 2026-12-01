'use strict';
/* El reino en paz, después del FIN (24/11, pedido del dueño: "al volver todo el reino estará en paz y vemos al rey vestido de
   indigente vagando por los pueblos; la frontera orca y el bosque embrujado estarán cerrados, pero aún spamearán criaturas
   normales en los senderos para luchar").
   Con story.flags.cap3_fin (el juicio terminado, ck_final.js):
   - EL VIEJO REY, de mendigo: una copia del dibujo del Rey Aldric con la capa remendada y sin corona (colores pardos y
     grises), que camina despacio por el lugar, se para, mira, y a veces dice algo. Se le habla con T.
     · Si se eligió "que se quede, vagando por el reino" (flags.rey_destino = 'humillado'): anda por la Aldea, los Campos del
       Roble y San Roque, pidiendo pan.
     · Si se lo desterró: está en el Bosque de la Frontera, sentado junto al camino, porque en la frontera no lo dejan pasar.
   - CERRADOS: los pasos a la frontera orca (el Sendero Orco y lo que sigue) y al Bosque Embrujado tienen una barrera de
     madera con dos guardias del reino; al acercarse: "Paso cerrado por orden de la Reina Elia".
   - CRIATURAS EN LOS SENDEROS: en el Camino al Castillo, los Campos del Roble, el Bosque de la Frontera, el Norte del Roble y
     el camino de Brumavieja salen criaturas comunes (limos, murciélagos, huargos; de noche, esqueletos) de a tres o cuatro,
     lejos del héroe, y vuelven a salir de a poco mientras se esté ahí (nunca más de seis).
   Va después de ck_final.js. Borrar su línea de index.html deja el reino como estaba después del final. */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;
  const R = (a, b) => a + Math.random() * (b - a);
  const zona = S => (S && S.currentZoneKey && S.currentZoneKey()) || '';
  const area = S => (S && S.currentInterior ? S.currentInterior.area : null);
  const st = S => (S && S._gameMode === 'campaign' && S.story) || null;
  const fin = s => !!(s && s.flags && s.flags.cap3_fin);
  const vivo = e => e && e.active && !e.isDead;
  const son = (k, v, o) => { try { return typeof sfx !== 'undefined' && sfx.fx(k, v, o); } catch (e) { return false; } };
  const libre = () => !!(window.CK_LIBRE && window.CK_LIBRE());

  // ================================================================== el viejo rey, de mendigo
  const PUEBLOS = ['village', 'ed_campos_del_roble.main', 'ed_san_roque.main'];
  const FRONTERA = 'ed_bosque_de_la_frontera.main';
  // los colores: el oro de la corona y los bordados pasan a gris de trapo; los rojos y violetas de la capa, a pardo
  const trapo = (r, g, b) => {
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 510, s = mx === mn ? 0 : (mx - mn) / (255 - Math.abs(mx + mn - 255));
    let h = 0; if (mx !== mn) { if (mx === r) h = ((g - b) / (mx - mn)) % 6; else if (mx === g) h = (b - r) / (mx - mn) + 2; else h = (r - g) / (mx - mn) + 4; h *= 60; if (h < 0) h += 360; }
    const gris = k => [Math.round(k * 0.92 + 6), Math.round(k * 0.86 + 4), Math.round(k * 0.76)];
    if (s > 0.42 && h >= 38 && h <= 66 && l > 0.38) return gris(80 + l * 70);                  // oro → gris de trapo
    if (s > 0.3 && (h < 14 || h > 270)) return [Math.round(70 + l * 90), Math.round(52 + l * 70), Math.round(36 + l * 50)];   // rojo/violeta → pardo
    if (s > 0.3 && h > 180 && h <= 270) return [Math.round(60 + l * 70), Math.round(62 + l * 66), Math.round(44 + l * 46)];   // azul → oliva gastado
    if (l > 0.82 && s < 0.2) return [Math.round(170 * l + 20), Math.round(160 * l + 16), Math.round(130 * l + 10)];         // el armiño blanco, sucio
    return null;
  };
  const texMendigo = S => {
    // (25/11, v2, nota 38 del dueño: "haz el diseño del rey Aldric indigente, con PixelLab"): su dibujo nuevo de
    // ck_arte_14.js (encapuchado, la barba blanca, el bastón; camina arrastrando los pies); si no está, el de antes
    const A14 = window.CK_ARTE_14, im = A14 && A14.mendigoImg;
    if (im && im.complete && im.naturalWidth) {
      const nk = 'ckpaz_mend14';
      if (S.anims.exists(nk + '_walk')) return nk;
      try {
        if (!S.textures.exists(nk)) S.textures.addSpriteSheet(nk, im, { frameWidth: 32, frameHeight: 32 });
        if (!S.textures.exists(nk + '_cara')) { const c = document.createElement('canvas'); c.width = c.height = 32; c.getContext('2d').drawImage(im, 8 * 32, 0, 32, 32, 0, 0, 32, 32); S.textures.addCanvas(nk + '_cara', c); }
        S.anims.create({ key: nk + '_walk', frames: S.anims.generateFrameNumbers(nk, { start: 0, end: 7 }), frameRate: 7, repeat: -1 });
        S.anims.create({ key: nk + '_idle', frames: S.anims.generateFrameNumbers(nk, { start: 8, end: 11 }), frameRate: 3, repeat: -1 });
        if (S.anims.exists(nk + '_walk')) return nk;
      } catch (e) {}
    }
    const out = 'ckpaz_mendigo';
    if (S.anims.exists(out + '_walk')) return out;
    const A = { idle: S.anims.get('kingprueba_idle'), walk: S.anims.get('kingprueba_walk') };
    if (!A.idle) return null;
    const hechas = {};
    const copia = key => {
      if (hechas[key]) return hechas[key];
      const T = S.textures.get(key), img = T && T.getSourceImage(); if (!img) return null;
      const nk = 'ckpaz_' + key, c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height), px = d.data;
      for (let i = 0; i < px.length; i += 4) if (px[i + 3]) { const o = trapo(px[i], px[i + 1], px[i + 2]); if (o) { px[i] = o[0]; px[i + 1] = o[1]; px[i + 2] = o[2]; } }
      g.putImageData(d, 0, 0);
      const t = S.textures.addCanvas(nk, c);
      T.getFrameNames().forEach(n => { const f = T.get(n); t.add(n, 0, f.cutX, f.cutY, f.cutWidth, f.cutHeight); });
      const f0 = T.get('__BASE'); if (f0 && !t.has('__BASE')) t.add('__BASE', 0, 0, 0, img.width, img.height);
      return (hechas[key] = nk);
    };
    ['idle', 'walk'].forEach(q => {
      const a = A[q]; if (!a) return;
      const frames = a.frames.map(f => ({ key: copia(f.textureKey || f.frame.texture.key), frame: f.textureFrame !== undefined ? f.textureFrame : f.frame.name })).filter(f => f.key);
      if (frames.length) S.anims.create({ key: out + '_' + q, frames, frameRate: a.frameRate * (q === 'walk' ? 0.7 : 1), repeat: -1 });
    });
    return S.anims.exists(out + '_idle') ? out : null;
  };
  const FRASES_H = [
    ['¿Una moneda?… Antes tenía un reino entero.', '…y ahora ni zapatos.'],
    ['¿Sabés quién era yo?', 'No. Mejor que no lo sepas.'],
    ['Me dijeron "pedí pan como pedimos nosotros".', 'No sabía que el pan pesaba tanto.'],
    ['Esa casa… yo mandé quemarla.', 'La levantaron otra vez. Sin mí.'],
    ['El otro día una nena me dio media manzana.', 'Me la comí entera. Con el cabito.'],
    ['Dicen que la reina es justa.', 'Lo sacó de la madre.']
  ];
  const FRASES_D = [
    ['En la frontera no me dejan pasar.', 'Dicen que necesito un papel de la reina. La reina no me da el papel.'],
    ['Me echaron del reino…', '…y el reino no tiene salida. Qué ironía, ¿no?'],
    ['¿Tenés algo para el camino?', 'Un pan, una moneda… una corona vieja, si te sobra.'],
    ['Desde acá se ve el castillo.', 'No lo mires mucho. Se acostumbra uno.']
  ];
  // dónde se puede parar: el área del lugar (o el mundo, en la aldea)
  const caja = S => { const z = S.navZoneRect ? S.navZoneRect() : null; if (z) return { x: z.x, y: z.y, w: z.w || 900, h: z.h || 600 }; const a = area(S); return a ? { x: a.x, y: a.y, w: a.w || 900, h: a.h || 600 } : null; };
  // se le habla con T, como a los personajes de la historia (STORY_NPCS): una entrada que lo sigue
  const NPC = typeof STORY_NPCS !== 'undefined' ? { id: 'ckpaz_rey', zone: '-', x: 0, y: 0, r: 40, name: 'Aldric', face: 'king_idle', lines: () => ['…'] } : null;
  if (NPC) STORY_NPCS.push(NPC);
  const ponerRey = S => {
    const s = st(S), a = caja(S), z = zona(S); if (!s || !a || !S.player || libre()) return;
    const hum = s.flags.rey_destino === 'humillado';
    if (hum ? PUEBLOS.indexOf(z) < 0 : z !== FRONTERA) return;
    const tex = texMendigo(S); if (!tex) return;
    // un lugar libre, a cierta distancia del héroe
    let x = 0, y = 0, ok = false;
    for (let k = 0; k < 60 && !ok; k++) {
      x = a.x + R(60, (a.w || a.width || 900) - 60); y = a.y + R(80, (a.h || a.height || 600) - 40);
      ok = S.navIsFree && S.navIsFree(x, y) && Math.hypot(x - S.player.x, y - S.player.y) > 200;
    }
    if (!ok) return;
    const f0 = S.anims.get(tex + '_idle').frames[0];
    const nuevo = tex === 'ckpaz_mend14', esc = nuevo ? 0.9 : 1.2;                // (v2) el dibujo nuevo es de 32×32
    const sp = S.add.sprite(x, y, f0.textureKey, f0.textureFrame).setOrigin(0.5, 1).setScale(esc).setDepth(y);
    try { sp.play(tex + '_idle'); } catch (e) {}
    const ar = area(S); if (ar) (ar.objs = ar.objs || []).push(sp);
    if (NPC) {
      const L = hum ? FRASES_H : FRASES_D;
      Object.assign(NPC, { zone: z, face: nuevo ? 'ckpaz_mend14_cara' : S.textures.exists('ckpaz_king_idle') ? 'ckpaz_king_idle' : 'king_idle', lines: () => L[Math.floor(Math.random() * L.length)].slice() });
    }
    S._ckpRey = { sp, tex, hum, ox: ar ? ar.x : 0, oy: ar ? ar.y : 0, ruta: null, espera: S.time.now + R(1500, 3500), globo: S.time.now + R(4000, 9000), sentado: !hum };
    if (!hum) sp.setScale(esc, esc * 0.92);
  };
  const moverRey = (S, now) => {
    const K = S._ckpRey; if (!K || !K.sp.active) return;
    const sp = K.sp;
    if (NPC) { NPC.x = sp.x - K.ox; NPC.y = sp.y - 20 - K.oy; }
    if (K.sentado) { sp.setDepth(sp.y); }
    else if (K.ruta && K.ruta.length) {
      const [tx, ty] = K.ruta[0], dx = tx - sp.x, dy = ty - sp.y, d = Math.hypot(dx, dy), v = 24 * (S.game.loop.delta / 1000);
      if (d <= v) { sp.setPosition(tx, ty); K.ruta.shift(); if (!K.ruta.length) { K.espera = now + R(2500, 6000); try { sp.play(K.tex + '_idle'); } catch (e) {} } }
      else { sp.setPosition(sp.x + dx / d * v, sp.y + dy / d * v); sp.setFlipX(dx < 0); }
      sp.setDepth(sp.y);
    } else if (now > K.espera) {
      K.espera = now + 4000;
      const a = caja(S); let gx = 0, gy = 0, ok = false;
      for (let k = 0; k < 20 && !ok; k++) { gx = sp.x + R(-160, 160); gy = sp.y + R(-110, 110); ok = S.navIsFree && S.navIsFree(gx, gy) && gx > a.x + 30 && gy > a.y + 40 && gx < a.x + a.w - 30 && gy < a.y + a.h - 20; }
      const ruta = ok && S.navPath ? S.navPath(sp.x, sp.y, gx, gy, 3000) : null;
      if (ruta && ruta.length) { K.ruta = ruta.map(p => Array.isArray(p) ? p : [p.x, p.y]); try { sp.play(K.tex + '_walk'); } catch (e) {} }
    }
    // a veces dice algo, si el héroe anda cerca
    if (now > K.globo && S.player && Math.hypot(S.player.x - sp.x, S.player.y - sp.y) < 220 && !S._ckEscena && !S.dialogOpen) {
      K.globo = now + R(9000, 16000);
      const L = K.hum ? FRASES_H : FRASES_D, f = L[Math.floor(Math.random() * L.length)][0], E = window.CK_ESCENA;
      if (E && E.globo) E.globo(S, sp, f, 2600, 40);
      if (K.hum && Math.random() < 0.5) son('ck_suspiro', 0.4);
    }
  };

  // ================================================================== los pasos cerrados
  // a qué mapas no se pasa (por el nombre del mapa al que lleva la salida)
  // (las salidas del juego dicen adónde llevan con un código, 'c2_tierras', 'zb_bosque'…, y su cartel, "▶ Tierras Orcas")
  const CERRADO = /c2_tierras|zb_bosque|sendero_orco|afueras_orcas|tierras_orcas|fortaleza_orca|coliseo|pueblo_orco|bosque_embrujado|Tierras Orcas|Bosque Embrujado|Sendero Orco|Fortaleza Orca|Coliseo|Pueblo Orco|Afueras Orcas/;
  const destinoDe = x => String((x && (x.to || x.map || x.mapa || x.dest || x.target)) || '') + ' ' + String((x && x.hint) || '');
  const cerrarPasos = S => {
    const a = area(S); if (!a || !a.exits || libre()) return;
    const cerr = a._ckpCerradas || (a._ckpCerradas = []);
    a.exits = a.exits.filter(x => { if (CERRADO.test(destinoDe(x))) { if (!cerr.some(c => c.to === x.to && c.x === x.x && c.y === x.y)) cerr.push(x); return false; } return true; });
    if (!cerr.length) return;
    S._ckpCerr = cerr.map(x => {
      const cx = x.x + (x.w || 40) / 2, cy = x.y + (x.h || 20) / 2;
      const objs = [];
      // la barrera y dos guardias
      const g = S.add.graphics().setDepth(cy + 6);
      const w = Math.max(40, Math.min(110, x.w || 60));
      g.fillStyle(0x2a1a0c, 1); g.fillRect(cx - w / 2 - 2, cy - 18, w + 4, 6); g.fillRect(cx - w / 2 - 2, cy - 6, w + 4, 6);
      g.fillStyle(0x8a6034, 1); g.fillRect(cx - w / 2, cy - 17, w, 4); g.fillRect(cx - w / 2, cy - 5, w, 4);
      for (let i = 0; i <= w; i += Math.max(14, w / 4)) { g.fillStyle(0x2a1a0c, 1); g.fillRect(cx - w / 2 + i - 3, cy - 26, 6, 28); g.fillStyle(0x6b4a26, 1); g.fillRect(cx - w / 2 + i - 2, cy - 25, 4, 26); }
      objs.push(g);
      const E = window.CK_ESCENA;
      if (E && E.actor && S.textures.exists('g_templar_idle')) {
        const ar = area(S);
        [-1, 1].forEach(l => { const o = E.actor(S, 'g_templar_idle', cx + l * (w / 2 + 16) - ar.x, cy + 10 - ar.y, { escala: 1.15, anim: 'g_templar' }); o.setFlipX(l > 0); objs.push(o); });
      }
      const zn = S.add.zone(cx, cy, Math.max(40, x.w || 40), Math.max(20, x.h || 20)); S.physics.add.existing(zn, true); S.interiorObstacles && S.interiorObstacles.add(zn); objs.push(zn);
      (a.objs = a.objs || []).push(...objs);
      return { cx, cy, objs, guardias: objs.filter(o => o.type === 'Sprite') };
    });
    S._navGrid = null; S._navGrids = {};
  };
  const avisoPasos = (S, now) => {
    const L = S._ckpCerr; if (!L || !S.player || now < (S._ckpAviso || 0)) return;
    const p = S.player;
    const c = L.find(q => Math.hypot(p.x - q.cx, (p.y - q.cy) * 1.2) < 70); if (!c) return;
    S._ckpAviso = now + 4000;
    const E = window.CK_ESCENA, gd = c.guardias[0];
    const t = ['Paso cerrado por orden de la Reina Elia.', 'Del otro lado no queda nada que te haga falta, ' + (S.playerHero === 'swordsman' ? 'Dama' : 'Sir') + '.', 'La reina dice que ya peleaste bastante. Yo opino lo mismo.'][Math.floor(Math.random() * 3)];
    if (gd && gd.active && E && E.globo) E.globo(S, gd, t, 2400, 50); else S.createFloatingText(p.x, p.y - 50, t, 0xfde68a);
  };

  // ================================================================== criaturas comunes en los senderos
  const SENDEROS = { 'ed_camino_al_castillo.main': 1, 'ed_campos_del_roble.main': 1, 'ed_bosque_de_la_frontera.main': 1, 'ed_norte_del_roble.main': 1, 'ed_camino_pantano.main': 1, 'ed_camino_brumavieja.main': 1 };
  const noche = S => { try { const h = S.timeOfDay !== undefined ? S.timeOfDay : (S.gameHour !== undefined ? S.gameHour : null); if (h === null) return !!(S._ckNoche || S.isNight); return h >= 20 || h < 6; } catch (e) { return false; } };
  const TIPOS = S => {
    const L = ['slime', 'slime', 'bat'];
    if (typeof ENEMY_TYPES !== 'undefined' && ENEMY_TYPES.warg) L.push('warg');
    if (noche(S)) L.push('skeleton', 'skeleton', 'skeleton_archer');
    return L.filter(t => typeof ENEMY_TYPES !== 'undefined' && ENEMY_TYPES[t]);
  };
  const cuantos = S => (S.enemies ? S.enemies.getChildren().filter(e => vivo(e) && e._ckPaz).length : 0);
  const criatura = S => {
    const a = area(S); if (!a || !S.player || !S.navIsFree) return;
    const L = TIPOS(S); if (!L.length) return;
    let x = 0, y = 0, ok = false;
    for (let k = 0; k < 40 && !ok; k++) {
      x = a.x + R(50, (a.w || a.width || 900) - 50); y = a.y + R(60, (a.h || a.height || 600) - 40);
      const d = Math.hypot(x - S.player.x, y - S.player.y);
      ok = S.navIsFree(x, y) && d > 280 && d < 900;
    }
    if (!ok) return;
    const t = L[Math.floor(Math.random() * L.length)];
    const ya = S._ckPermitirBestias; S._ckPermitirBestias = true;
    let e = null; try { e = S.spawnEnemy(x, y - 14, t); } catch (er) {} finally { S._ckPermitirBestias = ya; }
    if (!e) return;
    if (S.placeEnemyClear && !S.placeEnemyClear(e)) { e.destroy(); return; }
    e.zone = zona(S); e._ckPaz = true;
    e.setAlpha(0); S.tweens.add({ targets: e, alpha: 1, duration: 600 });
  };

  // ================================================================== enganches
  const a0 = P.onAreaShown;
  P.onAreaShown = function () {
    const r = a0 ? a0.apply(this, arguments) : undefined;
    try {
      const S = this, s = st(S);
      try { if (S._ckpRey && S._ckpRey.sp && S._ckpRey.sp.active) S._ckpRey.sp.destroy(); } catch (e) {}   // (en la aldea no hay área que lo borre)
      S._ckpRey = null; S._ckpCerr = null; S._ckpProx = 0; if (NPC) NPC.zone = '-';
      if (!fin(s) || libre()) return r;
      S.time.delayedCall(500, () => { if (fin(st(S))) { cerrarPasos(S); ponerRey(S); } });
      if (SENDEROS[zona(S)]) { S._ckpProx = S.time.now + 1500; S._ckpTanda = 3 + Math.floor(Math.random() * 2); }
    } catch (e) { console.warn('[reino en paz]', e); }
    return r;
  };
  const u0 = P.update;
  P.update = function () {
    const r = u0.apply(this, arguments);
    try {
      const S = this, s = st(S); if (!fin(s) || !S.player || S.isDead) return r;
      const now = S.time.now;
      // la aldea no es un área (no pasa por onAreaShown): al llegar, se lo pone desde acá
      const z = zona(S);
      if (z !== S._ckpZ) {
        if (S._ckpZ === 'village' && S._ckpRey) { try { S._ckpRey.sp.destroy(); } catch (e) {} S._ckpRey = null; if (NPC) NPC.zone = '-'; }
        S._ckpZ = z;
        if (z === 'village') S.time.delayedCall(900, () => { if (zona(S) === 'village' && !S._ckpRey && fin(st(S))) ponerRey(S); });
      }
      moverRey(S, now);
      avisoPasos(S, now);
      if (S._ckpProx && now > S._ckpProx && SENDEROS[zona(S)] && !S._ckEscena && !S.dialogOpen && !S._overlay) {
        if (S._ckpTanda > 0) { S._ckpTanda--; S._ckpProx = now + R(300, 700); if (cuantos(S) < 6) criatura(S); }
        else { S._ckpProx = now + R(14000, 22000); if (cuantos(S) < 4) criatura(S); }
      }
    } catch (e) { if (!P._ckpErr) { P._ckpErr = 1; console.warn('[reino en paz]', e); } }
    return r;
  };
  window.CK_REINO_EN_PAZ = { texMendigo, ponerRey, cerrarPasos, criatura, CERRADO, PUEBLOS, FRONTERA, SENDEROS };
})();
