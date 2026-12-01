'use strict';
/* El Maestre Eloy con su hábito de monje (24/11, pedido del dueño: "al modelo del NPC de Eloy colocale el cuerpo con color
   como si tuviese la bata de monje y su barba es ligeramente azulada, como el diseño, así destaca de los demás").
   Su dibujo era el del anciano de la aldea (npc6, el mismo de Don Anselmo) con la barba muy celeste. Ahora tiene uno propio,
   como su retrato: la ropa en el pardo del hábito (con el cordón más oscuro) y la barba blanca, apenas azulada.
   - 'ck_eloy_villager' (con sus animaciones ck_eloy_idle / ck_eloy_walk): en la biblioteca, en el retrato de sus diálogos
     y en las escenas que lo usan (ck_final.js v3 lo pide por window.CK_ELOY.tex). Don Anselmo sigue igual.
   Va después de ck_salas_castillo.js y de ck_escenas.js. Borrar su línea de index.html deja a Eloy como antes.
   (25/11, v2, nota 6 del dueño: "a Eloy la franja negra del torso también hazla del color marrón y las mangas de los brazos
   también, y el color de su barba y cejas es más azul moradesco"): las mangas (blancas) y la franja oscura del pecho pasan
   al pardo del hábito; la barba y las cejas, a un azul lavanda (el de su retrato). */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;
  const TEX = 'ck_eloy_villager', BASE = 'npc6';
  // los once colores del anciano → el hábito y la barba de Eloy
  const MAPA = {
    '181,214,222': [192, 196, 240],   // barba y cejas (luz): azul lavanda (v2; antes blanca apenas azulada)
    '140,173,198': [136, 138, 206],   // barba y cejas (sombra)
    '229,233,222': [146, 100, 60],    // las mangas (eran blancas) → el pardo claro del hábito (v2)
    '115,113,111': [124, 84, 50],     // la ropa gris → el hábito pardo
    '98,63,42': [84, 54, 32],         // pantalón → el hábito en sombra
    '112,80,48': [100, 68, 40],
    '176,112,64': [146, 100, 60]      // detalle → el cordón y los pliegues claros
  };
  const hacer = S => {
    if (S.textures.exists(TEX) || !S.textures.exists(BASE + '_villager')) return S.textures.exists(TEX);
    const E = window.CK_ESCENA;
    // (v2) a mano: además de los colores, la franja oscura del pecho (el negro del contorno que queda adentro del cuerpo)
    try {
      const img = S.textures.get(BASE + '_villager').getSourceImage(), W = img.width, H = img.height;
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, W, H), px = d.data, o = new Uint8ClampedArray(px);
      const op = (x, y) => x >= 0 && y >= 0 && x < W && y < H && o[(y * W + x) * 4 + 3] > 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4; if (!o[i + 3]) continue;
        const k = o[i] + ',' + o[i + 1] + ',' + o[i + 2];
        let n = MAPA[k];
        // la franja: negro con cuerpo a los cuatro lados, en la mitad de abajo del cuadro (el torso, no los ojos)
        if (!n && k === '43,41,40' && (y % 32) >= 26 && (y % 32) <= 27 && op(x - 1, y) && op(x + 1, y) && op(x, y - 1) && op(x, y + 1)) n = [72, 46, 26];
        if (n) { px[i] = n[0]; px[i + 1] = n[1]; px[i + 2] = n[2]; }
      }
      g.putImageData(d, 0, 0);
      S.textures.addSpriteSheet(TEX, c, { frameWidth: 32, frameHeight: 32 });
    } catch (e) { if (E && E.recolor) E.recolor(S, BASE + '_villager', TEX, (r, g, b) => MAPA[r + ',' + g + ',' + b] || null); }
    if (!S.textures.exists(TEX)) return false;
    // sus animaciones, con los mismos cuadros que las del anciano
    ['idle', 'walk'].forEach(q => {
      const k = 'ck_eloy_' + q, b = S.anims.get(BASE + '_' + q);
      if (S.anims.exists(k) || !b) return;
      S.anims.create({ key: k, frames: b.frames.map(f => ({ key: TEX, frame: f.textureFrame !== undefined ? f.textureFrame : f.frame.name })), frameRate: b.frameRate, repeat: b.repeat });
    });
    return true;
  };
  window.CK_ELOY = { tex: TEX, anim: 'ck_eloy', hacer };
  // en sus diálogos, el retrato nuevo
  const ELOY = typeof STORY_NPCS !== 'undefined' ? STORY_NPCS.find(n => n.id === 'eloy') : null;
  const od0 = P.openDialog;
  P.openDialog = function (name, lines, cb, face) {
    try { if (/Eloy/.test(String(name || '')) && (!face || face === BASE + '_villager') && hacer(this)) arguments[3] = TEX; } catch (e) {}
    return od0.apply(this, arguments);
  };
  // en la biblioteca (y donde esté): el anciano que hace de Eloy, cerca de su lugar, se viste de monje
  const vestir = S => {
    if (!ELOY || !hacer(S)) return;
    const c = S.currentInterior, z = S.currentZoneKey && S.currentZoneKey(); if (!c || ELOY.zone !== z) return;
    const a = c.area, x = a.x + ELOY.x, y = a.y + ELOY.y;
    const L = (a.actors || []).map(t => t && t.sprite).concat(a.objs || []).filter(o => o && o.active && o.texture && o.texture.key === BASE + '_villager');
    L.forEach(o => {
      if (Math.hypot(o.x - x, o.y - y) > 90) return;
      const an = o.anims && o.anims.currentAnim ? o.anims.currentAnim.key : '';
      o.setTexture(TEX); o._ckAnim = 'ck_eloy';
      try { o.play(/walk/.test(an) ? 'ck_eloy_walk' : 'ck_eloy_idle', true); } catch (e) {}
      o._ckEloy = true;
    });
  };
  const a0 = P.onAreaShown;
  P.onAreaShown = function () {
    const r = a0 ? a0.apply(this, arguments) : undefined;
    try { const S = this; hacer(S); vestir(S); S.time.delayedCall(400, () => vestir(S)); S.time.delayedCall(1500, () => vestir(S)); } catch (e) { console.warn('[eloy]', e); }
    return r;
  };
  // si algo le vuelve a poner la animación del anciano (al caminar o al quedarse quieto), se la cambia por la suya
  const u0 = P.update;
  P.update = function () {
    const r = u0.apply(this, arguments);
    try {
      const S = this; if (!S._ckEloyT || S.time.now > S._ckEloyT) {
        S._ckEloyT = S.time.now + 500;
        const c = S.currentInterior; if (c) (c.area.actors || []).forEach(t => { const o = t && t.sprite; if (o && o._ckEloy && o.anims && o.anims.currentAnim && /^npc6_/.test(o.anims.currentAnim.key)) { o.setTexture(TEX); o.play(o.anims.currentAnim.key.replace(/^npc6_/, 'ck_eloy_'), true); } });
      }
    } catch (e) {}
    return r;
  };
})();
