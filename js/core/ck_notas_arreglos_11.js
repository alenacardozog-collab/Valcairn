'use strict';
/* Arreglos de las notas del 25/11 (notas_para_corregir (8).json), tanda 14. El número de la nota del dueño va entre
   paréntesis. Lo que se arregla en su propio archivo (con su comentario y su ?v= nuevo) está en ese archivo; acá va lo nuevo:
   - (8)  Gorak, el orco desterrado ("el orco traidor"): la piel pasa del verde de los orcos a un rojo anaranjado apagado, en
          su dibujo (la enfermería del Patio de Armas, el Pueblo Orco) y en su retrato.
   - (11) Camino al Castillo: sin hombres lobo (los dos del Taller: el de día y el de la noche).
   - (13) Camino al Castillo, arriba a la izquierda del castillo: las piedras tenían una pared de choques finos que no dejaba
          pasar a la parte de atrás del castillo; se sacan (las piedras de más a la izquierda siguen chocando).
   - (16) Tierras Orcas, la punta del oeste del camino: si se intenta seguir, sale el cartel "El paso está bloqueado".
   - (20) Las Galerías, el botín: al romper los cajones quedaban choques invisibles (las filas finas de los dibujos de
          abajo); al romperse, esa franja queda libre.
   - (11, 12) LO QUE DEJAN LAS BESTIAS: ya no se suman las monedas solas al vencerlas (ni el sonido ni el "+N" encima). Ahora,
          al azar, algunas dejan monedas en el piso (saltan y quedan brillando: se juntan pasando por encima, vuelan al héroe y
          suenan), otras una poción roja (va a la bolsa, tecla Z) y la mayoría nada. En promedio dan un poco menos que antes
          (45 % monedas, un poco más que su premio de siempre; 12 % poción), así la tienda no se regala. Quedan 30 s.
   Va después de ck_eloy_monje.js. Borrar su línea de index.html lo saca. (Nuevo: v1.) */
/* (04/12, v4) lo que dejan las bestias depende de la dificultad (Opciones): fácil 40 % monedas, normal 45 %, difícil 55 % y 20 %
   más; y de vez en cuando (2 / 3 / 5 %) una bolsa grande, de 4 a 6 veces lo de siempre. Ver DROP. */
/* (01/12, v3, pedido del dueño: "los ítems que sueltan los enemigos al morir, que sean un poco más pequeños, algunos son más
   grandes incluso que nuestro personaje"): el héroe mide unos 26 px del mundo y el corazón que cae medía 21, la poción 12 y
   las monedas 9. Ahora: corazón 13 px (×0,8), poción 10 (×1) y monedas 7 (×1). Los trofeos de los jefes, en ck_trofeos.js v3. */
/* (29/11) los jefes dejan siempre sus monedas (antes caían al piso sólo a veces, como las de cualquier bestia, y un jefe podía no dejar nada): se suman de una. Y a las demás bestias ya no les sale el "+N monedas" de ck_golpes.js cuando sus monedas quedan en el piso (se veía un premio que no se cobraba). */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;
  const zona = S => (S && S.currentZoneKey && S.currentZoneKey()) || '';

  // ================================================================== (8) Gorak, rojo anaranjado apagado
  // los verdes de la piel (tono 60°-115°) pasan a 14°, con menos color; el resto (hacha, ropa, ojos) queda
  const aRojo = (r, g, b) => {
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), v = mx / 255, d = mx - mn, s = mx ? d / mx : 0;
    if (s < 0.22 || !d) return null;
    let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360;
    if (h < 60 || h > 115) return null;
    const H = 12 / 60, S2 = Math.min(1, s * 0.85), V = v * 0.96;
    const i = Math.floor(H), f = H - i, p = V * (1 - S2), q = V * (1 - S2 * f), t = V * (1 - S2 * (1 - f));
    const [R, G, B] = [[V, t, p], [q, V, p], [p, V, t], [p, q, V], [t, p, V], [V, p, q]][i % 6];
    return [Math.round(R * 255), Math.round(G * 255), Math.round(B * 255)];
  };
  const pintarCanvas = img => {
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height), px = d.data;
    for (let i = 0; i < px.length; i += 4) if (px[i + 3]) { const o = aRojo(px[i], px[i + 1], px[i + 2]); if (o) { px[i] = o[0]; px[i + 1] = o[1]; px[i + 2] = o[2]; } }
    g.putImageData(d, 0, 0);
    return c;
  };
  const GK = 'ck_gorak';
  const gorak = S => {
    try {
      if (S.anims.exists(GK + '_idle')) return GK;
      ['idle', 'walk'].forEach(q => {
        const de = 'orc_' + q, a = GK + '_' + q; if (!S.textures.exists(de)) return;
        if (!S.textures.exists(a)) {
          const T = S.textures.get(de), f0 = T.get(0);
          S.textures.addSpriteSheet(a, pintarCanvas(T.getSourceImage()), { frameWidth: f0.cutWidth, frameHeight: f0.cutHeight });
        }
        const b = S.anims.get(de);
        if (b && !S.anims.exists(a)) S.anims.create({ key: a, frames: b.frames.map(f => ({ key: a, frame: f.textureFrame !== undefined ? f.textureFrame : f.frame.name })), frameRate: b.frameRate, repeat: b.repeat });
      });
      return S.anims.exists(GK + '_idle') ? GK : null;
    } catch (e) { return null; }
  };
  window.CK_GORAK = { tex: S => (gorak(S) ? GK + '_idle' : 'orc_idle'), anim: S => (gorak(S) ? GK : 'orc'), aRojo };
  // el retrato (pintado, de las presentaciones)
  const retrato = () => {
    try {
      const A = window.CK_PRES_ARTE; if (!A || !A.retratos || !A.retratos.gorak || A._ck8Gorak) return;
      A._ck8Gorak = true;
      const im = new Image();
      im.onload = () => { try { A.retratos.gorak = pintarCanvas(im).toDataURL(); } catch (e) {} };
      im.src = A.retratos.gorak;
    } catch (e) {}
  };
  retrato(); window.addEventListener('load', retrato);
  // en el Pueblo Orco: el orco parado donde está Gorak se viste con su piel
  const vestirGorak = S => {
    const NPC = typeof STORY_NPCS !== 'undefined' ? STORY_NPCS.find(n => n.id === 'gorak') : null;
    const c = S.currentInterior; if (!NPC || !c || NPC.zone !== zona(S) || !gorak(S)) return;
    const a = c.area, x = a.x + NPC.x, y = a.y + NPC.y;
    (S.children.list || []).forEach(o => {
      if (!o || !o.active || o.type !== 'Sprite' || !o.texture || o.texture.key !== 'orc_idle') return;
      if (S.enemies && S.enemies.contains(o)) return;
      if (Math.hypot(o.x - x, o.y - y) > 90) return;
      o.setTexture(GK + '_idle'); o._ckAnim = GK;
      try { o.play(GK + '_idle', true); } catch (e) {}
    });
  };
  // ================================================================== (11) Camino: sin hombres lobo
  const ZCAMINO = 'ed_camino_al_castillo.main';
  const sinLobos = () => {
    try {
      const ED = window.CK_EDITOR, L = ED && ED.enemigos && ED.enemigos[ZCAMINO];
      if (L && L.some(d => d.tipo === 'werewolf')) ED.enemigos[ZCAMINO] = L.filter(d => d.tipo !== 'werewolf');
      if (typeof ZONE_ENEMIES !== 'undefined' && ZONE_ENEMIES[ZCAMINO]) ZONE_ENEMIES[ZCAMINO] = ZONE_ENEMIES[ZCAMINO].filter(d => d[0] !== 'werewolf');
    } catch (e) {}
  };
  sinLobos(); document.addEventListener('DOMContentLoaded', sinLobos); window.addEventListener('load', sinLobos);

  // ================================================================== (13) Camino: pasar por detrás del castillo
  const NOTA13 = [[998, 34, 1046, 150]];
  const NA = window.CK_NOTAS_ARREGLOS;
  try { if (NA && NA.Z) { const z = NA.Z[ZCAMINO] = NA.Z[ZCAMINO] || {}; z.quitar = (z.quitar || []).concat(NOTA13); z.sinPiesEn = (z.sinPiesEn || []).concat(NOTA13); } } catch (e) {}
  const abrir13 = S => {
    const a = S.currentInterior && S.currentInterior.area; if (!a || !S.interiorObstacles || zona(S) !== ZCAMINO) return;
    S.interiorObstacles.getChildren().slice().forEach(z => {
      const b = z.body; if (!b || z.type !== 'Zone') return;
      const x0 = b.x - a.x, y0 = b.y - a.y, x1 = x0 + b.width, y1 = y0 + b.height;
      if (NOTA13.some(r => x0 >= r[0] - 1 && y0 >= r[1] - 1 && x1 <= r[2] + 1 && y1 <= r[3] + 1)) { try { b.enable = false; S.interiorObstacles.remove(z); z.destroy(); } catch (e) {} }
    });
    S._navGrids = {};
  };

  // ================================================================== (16) Tierras Orcas: el paso del oeste, bloqueado
  const ZTIERRAS = 'ed_tierras_orcas.main', OESTE16 = { x0: -40, x1: 40, y0: 350, y1: 430 };
  const bloqueado = S => {
    if (zona(S) !== ZTIERRAS || !S.player || !S.player.body || S._ckEscena || S.dialogOpen) return;
    const a = S.currentInterior && S.currentInterior.area; if (!a) return;
    const b = S.player.body, x = b.center.x - a.x, y = b.bottom - a.y;
    if (x < OESTE16.x0 || x > OESTE16.x1 || y < OESTE16.y0 || y > OESTE16.y1 || b.velocity.x >= -5) return;
    const now = S.time.now; if (now < (S._ck16T || 0)) return;
    S._ck16T = now + 3200;
    S.createFloatingText(S.player.x, S.player.y - 50, 'El paso está bloqueado', 0xfca5a5);
    son('ui_bloqueo', 0.4) || son('door_locked', 0.4);
  };

  // ================================================================== (20) Las Galerías: los choques que quedan al romper el botín
  const ZGAL = 'ed_cueva_galerias.main', FRANJA20 = [915, 125, 1150, 262];
  const limpiar20 = S => {
    const a = S.currentInterior && S.currentInterior.area; if (!a || !S.interiorObstacles || zona(S) !== ZGAL) return;
    if ((S._ckTerr || []).some(r => !r.roto && /^puerta:cueva_galerias/.test(r.uid || ''))) return;   // hasta que se rompen todos
    let n = 0;
    S.interiorObstacles.getChildren().slice().forEach(z => {
      const b = z.body; if (!b || z.type !== 'Zone' || !b.enable || z._ckml) return;
      const x0 = b.x - a.x, y0 = b.y - a.y, x1 = x0 + b.width, y1 = y0 + b.height, R0 = FRANJA20;
      if (b.width > 200 || b.height > 14) return;                                   // las paredes de la cueva quedan
      if (x0 >= R0[0] && x1 <= R0[2] && y0 >= R0[1] && y1 <= R0[3]) { try { b.enable = false; S.interiorObstacles.remove(z); z.destroy(); n++; } catch (e) {} }
    });
    if (n) S._navGrids = {};
  };
  const vigilar20 = S => {
    if (zona(S) !== ZGAL) return;
    const rotos = (S._ckTerr || []).filter(r => r.roto && /^puerta:cueva_galerias/.test(r.uid || '')).length;
    if (rotos !== S._ck20Rotos) { S._ck20Rotos = rotos; limpiar20(S); S.time.delayedCall(400, () => limpiar20(S)); }
  };

  // ================================================================== (11, 12) lo que dejan las bestias
  const R = (a, b) => a + Math.random() * (b - a);
  const son = (k, v, o) => { try { return typeof sfx !== 'undefined' && sfx.fx(k, v, o); } catch (e) { return false; } };
  const texPocion = S => {
    const k = 'ck11_pocion'; if (S.textures.exists(k)) return k;
    const cv = document.createElement('canvas'); cv.width = 7; cv.height = 10; const g = cv.getContext('2d');
    const px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    px(2, 0, 3, 1, '#6b3f1e'); px(2, 1, 3, 2, '#1b1416'); px(3, 1, 1, 2, '#c9c2b6');            // corcho y cuello
    px(1, 3, 5, 1, '#1b1416'); px(0, 4, 7, 5, '#1b1416'); px(1, 9, 5, 1, '#1b1416');             // contorno
    px(1, 4, 5, 5, '#c0262d'); px(1, 6, 5, 3, '#8e1a22'); px(2, 4, 1, 2, '#ff8a8a');              // el líquido y su brillo
    S.textures.addCanvas(k, cv); return k;
  };
  const texMoneda = S => {
    const k = S.textures.exists('ckg_moneda') ? 'ckg_moneda' : 'ck11_moneda'; if (S.textures.exists(k)) return k;
    const cv = document.createElement('canvas'); cv.width = cv.height = 7; const g = cv.getContext('2d');
    g.fillStyle = '#7a4a12'; g.fillRect(1, 0, 5, 7); g.fillRect(0, 1, 7, 5);
    g.fillStyle = '#f2b33d'; g.fillRect(1, 1, 5, 5); g.fillStyle = '#ffe28a'; g.fillRect(2, 1, 2, 2); g.fillStyle = '#c9861f'; g.fillRect(4, 4, 2, 2);
    S.textures.addCanvas(k, cv); return k;
  };
  const piso = S => (S._ck11Piso = (S._ck11Piso || []).filter(o => o.sp && o.sp.active));
  const soltar = (S, x, y, tipo, valor) => {
    const n = tipo === 'monedas' ? Math.max(1, Math.min(4, Math.round(valor / 3))) : 1;
    for (let i = 0; i < n; i++) {
      const k = tipo === 'monedas' ? texMoneda(S) : texPocion(S);
      const sp = S.add.image(x, y - 10, k).setScale(1).setDepth(y + 1);   // (v3) más chicos: el héroe mide unos 26 px
      const dx = R(-20, 20), dy = R(-6, 10), it = { sp, tipo, valor: tipo === 'monedas' ? (i === 0 ? valor - Math.floor(valor / n) * (n - 1) : Math.floor(valor / n)) : 1, listo: S.time.now + 450, hasta: S.time.now + 30000 };
      S.tweens.add({ targets: sp, x: x + dx, duration: 420, ease: 'Linear' });
      S.tweens.add({ targets: sp, y: y - 10 - R(14, 24), duration: 200, ease: 'Quad.easeOut', onComplete: () => {
        if (!sp.active) return;
        S.tweens.add({ targets: sp, y: y + dy, duration: 220, ease: 'Bounce.easeOut', onComplete: () => { if (sp.active) { sp.setDepth(sp.y); it.y0 = sp.y; } } });
      } });
      piso(S).push(it);
    }
    son(tipo === 'monedas' ? 'coin' : 'potion_drop', 0.25, { rate: 1.3, minGap: 80 });
  };
  const juntar = (S, now) => {
    const L = piso(S); if (!L.length || !S.player) return;
    const b = S.player.body, px = b ? b.center.x : S.player.x, py = b ? b.bottom : S.player.y + 14;
    L.forEach(it => {
      const sp = it.sp;
      if (it.yendo) return;
      if (now > it.hasta) { it.yendo = true; S.tweens.add({ targets: sp, alpha: 0, duration: 300, onComplete: () => sp.destroy() }); return; }
      if (it.y0 !== undefined) { sp.y = it.y0 + Math.sin(now / 260 + sp.x) * 1; if (now > it.hasta - 5000) sp.setAlpha((Math.floor(now / 140) % 2) ? 0.35 : 1); }
      if (now < it.listo || S.dialogOpen || S._ckEscena || S.isDead) return;
      if (Math.hypot(sp.x - px, (sp.y - py) * 1.4) > 30) return;
      it.yendo = true;
      S.tweens.add({ targets: sp, x: S.player.x, y: S.player.y - 12, scale: 0.5, duration: 200, ease: 'Quad.easeIn', onComplete: () => {
        sp.destroy();
        const s = S.story; if (!s) return;
        if (it.tipo === 'monedas') {
          s.coins += it.valor; son('coin', 0.45, { minGap: 60 });
          S.createFloatingText(S.player.x, S.player.y - 46, '+' + it.valor + ' monedas', 0xfcd34d);
        } else {
          s.inv = s.inv || {}; s.inv.potion = (s.inv.potion || 0) + 1;
          son('potion_pick', 0.5) || son('heal', 0.4, { rate: 1.3 });
          S.createFloatingText(S.player.x, S.player.y - 46, '+1 POCIÓN', 0xfca5a5);
        }
        try { S.updateObjective && S.updateObjective(); S.updateHUD && S.updateHUD(); } catch (e) {}
      } });
    });
  };
  const PROB_POCION = 0.12;
  // (v4, 04/12, pedido del dueño: "los monstruos sueltan monedas a veces y, dependiendo de la dificultad, dejan mejores
  // recompensas") según la dificultad de Opciones: [probabilidad de monedas, cuántas más, probabilidad de una bolsa grande]
  const DROP = { facil: [0.40, 0.9, 0.02], normal: [0.45, 1, 0.03], dificil: [0.55, 1.2, 0.05] };
  const drop = () => DROP[(window.CK_DIFICULTAD && CK_DIFICULTAD.actual && CK_DIFICULTAD.actual()) || 'normal'] || DROP.normal;
  const ed0 = P.onEnemyDefeated;
  P.onEnemyDefeated = function (enemy, def) {
    const S = this, s = S.story, antes = s ? s.coins : 0;
    S._ck11Kill = (S._ck11Kill || 0) + 1;
    let r;
    try { r = ed0.apply(this, arguments); } finally { S._ck11Kill--; }
    try {
      if (S._gameMode !== 'campaign' || !s || !enemy) return r;
      const d = s.coins - antes, base = (def && def.coins) || 3;
      if (d <= 0 || d > base * 4 + 5) return r;                      // (los premios grandes de misión quedan como siempre)
      if (def && def.boss) return r;                                 // (29/11) un jefe deja siempre lo suyo (el "+N monedas" lo muestra ck_golpes.js)
      s.coins -= d;
      // (29/11) el "+N monedas" que ck_golpes.js muestra medio segundo después ya no corresponde: las monedas están en el piso
      (S._ck11Tapa = (S._ck11Tapa || []).filter(x => x.hasta > S.time.now)).push({ t: '+' + d + ' monedas', hasta: S.time.now + 1500 });
      const x = enemy.x, y = enemy.body ? enemy.body.bottom : enemy.y + 12, q = Math.random();
      const [pm, km, pb] = drop();
      if (q < pb) S.time.delayedCall(180, () => soltar(S, x, y, 'monedas', Math.max(5, Math.round(d * R(4, 6) * km))));   // la bolsa grande
      else if (q < pm) S.time.delayedCall(180, () => soltar(S, x, y, 'monedas', Math.max(1, Math.round(d * R(1.1, 1.8) * km))));
      else if (q < pm + PROB_POCION) S.time.delayedCall(180, () => soltar(S, x, y, 'pocion', 1));
      S.updateObjective && S.updateObjective();
    } catch (e) {}
    return r;
  };
  // mientras cae la bestia, nada de monedas: ni el "+N" ni el sonido
  const ft0 = P.createFloatingText;
  P.createFloatingText = function (x, y, t) {
    if (this._ck11Kill && typeof t === 'string' && /monedas|bronce|plata\b|\boro\b/i.test(t) && !/LLAVE|CÓDICE|◆/.test(t)) return null;
    if (this._ck11Tapa && this._ck11Tapa.length && typeof t === 'string') {                      // (29/11)
      const i = this._ck11Tapa.findIndex(x => x.t === t && x.hasta > this.time.now);
      if (i >= 0) { this._ck11Tapa.splice(i, 1); return null; }
    }
    return ft0.apply(this, arguments);
  };
  if (typeof sfx !== 'undefined' && sfx.fx) {
    const fx0 = sfx.fx;
    sfx.fx = function (name) { const S = window.activeGameScene; if (name === 'coin' && S && S._ck11Kill) return true; return fx0.apply(this, arguments); };
  }
  const u0 = P.update;
  P.update = function () {
    const r = u0.apply(this, arguments);
    try {
      if (this._ck11Piso && this._ck11Piso.length) juntar(this, this.time.now);
      bloqueado(this); vigilar20(this);
    } catch (e) {}
    return r;
  };

  const a0 = P.onAreaShown;
  P.onAreaShown = function () {
    const r = a0 ? a0.apply(this, arguments) : undefined;
    try {
      const S = this; (S._ck11Piso || []).forEach(it => { try { it.sp.destroy(); } catch (e) {} }); S._ck11Piso = [];
      S.time.delayedCall(60, () => vestirGorak(S));
      if (zona(S) === ZCAMINO) { S.time.delayedCall(300, () => abrir13(S)); S.time.delayedCall(1300, () => abrir13(S)); }
      S._ck20Rotos = -1;
    } catch (e) {}
    return r;
  };
  // (v3) el corazón que cae, más chico (el de enemies.js va a ×1,3: 21 px, casi el alto del héroe)
  const hp0 = P.spawnHeartPickup;
  if (hp0) P.spawnHeartPickup = function () {
    const g = this.heartPickups, antes = g ? g.getChildren().slice() : [];
    const r = hp0.apply(this, arguments);
    try { if (g) g.getChildren().forEach(h => { if (antes.indexOf(h) < 0 && h.active) { h.setScale(0.8); if (h.body) h.body.setSize(16, 16); } }); } catch (e) {}
    return r;
  };
})();
