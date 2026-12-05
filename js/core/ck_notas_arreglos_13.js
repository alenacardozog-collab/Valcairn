'use strict';
/* Arreglos de las notas del 29/11 (notas_para_corregir (9).json, las 18 notas del dueño). Lo que es de otro archivo va en su
   archivo (con su comentario y su ?v= nuevo); acá van los arreglos chicos:
   - (9) Camino al Castillo: "Ruy se ve gigante y no espera donde la misión me lo indica": Ruy queda siempre junto a la fogata
         (690, 404), donde lo marca la misión, aunque algo lo haya corrido; y nunca más alto que el héroe.
   - (11) Patio del Castillo: "quitar estas palomas dibujadas": las cuatro palomas que venían pintadas en el suelo del patio
         (sobre la mancha de tierra, junto a la jardinera) se tapan con la misma tierra (un parche de 70 × 54 px).
   - (12) Campos del Roble: "hacer que esto se pueda romper para pasar": el tocón hueco se rompe a golpes (6) y deja el paso;
         queda roto en la partida (lo que se rompe en los Campos se arregla al volver, el tocón no).
   - (13) Campos del Roble: "a esta parte del mapa no podemos acceder hasta que nos manden a buscar a los aldeanos
         desaparecidos": el sendero del oeste de la aldea no lleva a los Campos hasta que el Capitán Bruno manda a buscarlos
         (paso 2, después de la noche de los limos). Antes: "Los Campos del Roble: todavía no tenés nada que hacer ahí".
   - (14) Campos del Roble: "en esta área no debería spamear nada ya que no se puede entrar": en el bosquecito del noreste
         (detrás del muro, x 790 a 960, y 40 a 215) no aparece ninguna bestia.
   - (15) Campos del Roble: "arreglar píxeles rotos": los árboles y el muro del este venían con rayitas sueltas de un píxel de
         alto y puntitos que quedaron al recortarlos (se veían como líneas sobre las copas). Al entrar, a los dibujos de los
         Campos se les sacan esas rayas y los grupitos de menos de 6 píxeles (lo demás queda igual).
   - (17) Camino al Castillo: "cuidar las hitbox acá, las puedo atravesar este terreno y no debería": la roca al este del
         camino de la carreta (x 838 a 867, y 428 a 528) choca, siguiendo el borde que marcó el dueño.
   - (18) Camino al Castillo: "quitar esas cosas verticales que salen que son como gotas gigantes": eran los charcos de la
         lluvia (con su reflejo y las gotas que les caen). Ya no se forman charcos en ningún mapa (las huellas en el barro y
         las salpicaduras de la lluvia siguen).
   - (1, 2) Sendero Orco y Afueras Orcas: "durante esta batalla no podremos ir para atrás", "acá también, no podemos irnos del
         mapa, tenemos que seguir el evento": mientras se pelea en el frente de la batalla de Bruno, las salidas del mapa no
         llevan a ningún lado ("¡No hay retirada! La batalla es acá"); cuando la línea avanza o termina la batalla, sí.
   Va después de ck_mercenarios_negros.js. Borrar su línea de index.html lo saca. (Nuevo: v1.)
   (30/11, v2) el tope de alto de Ruy (nunca más alto que el héroe) se mide contra una persona, no contra Urso.
   (03/12, v3, nota 1 de notas_para_corregir (14).json, de noche en el camino: "este NPC está bugueado, corre sin parar; hacé
   que corra de los enemigos pero que vuelva a su lugar para la misión o que deambule; cuando toque hablar con él, que esté
   quieto ahí"): Ruy escapaba de las bestias (como toda la gente del castillo) y esto lo volvía a poner en la fogata cada
   medio segundo, así que corría sin moverse del lugar. Ahora: mientras escapa o vuelve, se lo deja; cuando pasa el peligro
   vuelve caminando a la fogata (y si quedó trabado lejos, aparece ahí). Mientras la misión manda a hablar con él (la parte
   "ruy" de la historia) no se asusta: queda quieto en la fogata. */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;
  const zona = S => (S && S.currentZoneKey && S.currentZoneKey()) || '';
  const area = S => (S && S.currentInterior ? S.currentInterior.area : null);
  const st = S => (S && S._gameMode === 'campaign' && S.story) || null;
  const fl = s => (s.flags = s.flags || {});
  const son = (k, v, o) => { try { return typeof sfx !== 'undefined' && sfx.fx(k, v, o); } catch (e) { return false; } };
  const ZC = 'ed_camino_al_castillo.main', ZCR = 'ed_campos_del_roble.main', ZPATIO = 'castle.courtyard';
  const ZS = 'ed_sendero_orco.main', ZA = 'ed_afueras_orcas.main';

  // ================================================================== (9) Ruy en su fogata
  const RUY = { x: 690, y: 404 };
  const altoVisible = (S, key) => {
    const C = (S._ck13Alto = S._ck13Alto || {});
    if (C[key] !== undefined) return C[key];
    C[key] = 0;
    try {
      const T = S.textures.get(key), fr = T.has(0) ? T.get(0) : T.get(), img = fr.source.image;
      const c = document.createElement('canvas'); c.width = fr.cutWidth; c.height = fr.cutHeight;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(img, fr.cutX, fr.cutY, fr.cutWidth, fr.cutHeight, 0, 0, fr.cutWidth, fr.cutHeight);
      const d = x.getImageData(0, 0, c.width, c.height).data; let t = -1, b = -1;
      for (let y = 0; y < c.height; y++) for (let i = 0; i < c.width; i++) if (d[(y * c.width + i) * 4 + 3] > 40) { if (t < 0) t = y; b = y; }
      C[key] = t < 0 ? 0 : b - t + 1;
    } catch (e) {}
    return C[key];
  };
  const ruy = S => {
    if (zona(S) !== ZC || S._ckEscena || S.dialogOpen) return;
    const a = area(S); if (!a) return;
    const v = (a.actors || []).find(t => t && t.sprite && t.sprite.active && t.sprite.texture && t.sprite.texture.key === 'npc2_villager');
    if (!v) return;
    const sp = v.sprite, x = a.x + RUY.x, y = a.y + RUY.y;
    // (v3) cuando la misión manda a hablar con él, quieto en la fogata (no se asusta); si no, escapa de las bestias y vuelve
    const s = st(S), H = window.CK_HISTORIA, mision = !!(s && H && H.parte && H.parte(s) === 'ruy');
    if (v._ckRol === undefined) v._ckRol = v.role;
    if (mision) { v.role = null; v.flee = null; v.post = null; v.nav = {}; if (v.moving) { v.moving = false; if (S.anims.exists(v.idle)) sp.play(v.idle, true); } }
    else if (!v.role && v._ckRol) v.role = v._ckRol;
    const lejos = Math.hypot(sp.x - x, sp.y - y) > (mision ? 4 : 12), ocupado = !mision && (v.flee || v.post || v.moving || S.time.now < (v.busyUntil || 0));
    if (ocupado) { v._ckQuieto = 0; return; }
    // parado lejos de la fogata (se trabó volviendo): después de 2 s, aparece en su lugar
    if (lejos && !mision && (v._ckQuieto = (v._ckQuieto || 0) + 1) < 4) return;
    v._ckQuieto = 0;
    if (lejos) { S.tweens.killTweensOf(sp); sp.setPosition(x, y).setDepth(y); if (v.solid && v.solid.body) { v.solid.setPosition(x, y - 4); v.solid.body.updateFromGameObject(); } }
    // nunca más alto que el héroe (el alto de verdad de los dos dibujos)
    const hr = S.playerHero && S.textures.exists(S.playerHero + '_idle') ? S.playerHero + '_idle' : null;
    const hH = hr ? altoVisible(S, hr) * Math.abs(S.player.scaleY) / ((window.CK_ESCALA_MAPAS && CK_ESCALA_MAPAS.OSO_K) ? CK_ESCALA_MAPAS.OSO_K(S) : 1) : 0, rH = altoVisible(S, 'npc2_villager');
    if (hH > 0 && rH > 0) { const tope = hH / rH; if (Math.abs(sp.scaleY) > tope * 1.02) sp.setScale(tope * Math.sign(sp.scaleX || 1), tope); }
  };

  // ================================================================== (11) sin las palomas pintadas en el patio
  const PALOMAS = { key: 'ed_suelo_patio_del_castillo_v2', x: 612, y: 182, img: 'data:image/png;base64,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' };
  const parcheImg = new Image(); parcheImg.src = PALOMAS.img;
  /** Pinta un dibujo encima de una textura (se cambia el dibujo de la textura, para todos los que la usan). */
  const parchar = (S, key, im, x, y) => {
    if (!S.textures.exists(key) || !im.complete || !im.naturalWidth) return false;
    const T = S.textures.get(key), src = T.source && T.source[0];
    if (!src || src._ck13) return true;
    const base = src.image; if (!base || !base.width) return false;
    const c = document.createElement('canvas'); c.width = base.width; c.height = base.height;
    const g = c.getContext('2d'); g.drawImage(base, 0, 0); g.drawImage(im, x, y);
    src.image = c; src.isCanvas = true; src._ck13 = true;
    try { src.update(); } catch (e) {}
    return true;
  };

  // ================================================================== (15) los dibujos de los Campos, sin rayitas sueltas
  const limpiarDibujo = (S, key) => {
    const T = S.textures.get(key), src = T && T.source && T.source[0];
    if (!src || src._ck13 || !src.image || !src.image.width) return;
    src._ck13 = true;
    const img = src.image, W = img.width, H = img.height;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
    const D = g.getImageData(0, 0, W, H), d = D.data, A = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) A[i] = d[i * 4 + 3] > 0 ? 1 : 0;
    const quitar = new Uint8Array(W * H);
    // rayas de un píxel de alto: nada arriba y nada abajo
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (!A[i]) continue;
      if (!(y > 0 && A[i - W]) && !(y < H - 1 && A[i + W])) quitar[i] = 1;
    }
    // grupitos sueltos: menos de 6 píxeles, o de 2 filas de alto o menos (los pedazos de raya que quedan)
    const vis = new Uint8Array(W * H), pila = [];
    for (let s = 0; s < W * H; s++) {
      if (!A[s] || quitar[s] || vis[s]) continue;
      const grupo = []; vis[s] = 1; pila.push(s);
      let y0 = H, y1 = -1;
      while (pila.length) {
        const i = pila.pop(); grupo.push(i);
        const x = i % W, y = (i - x) / W; if (y < y0) y0 = y; if (y > y1) y1 = y;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
          const j = yy * W + xx; if (A[j] && !quitar[j] && !vis[j]) { vis[j] = 1; pila.push(j); }
        }
      }
      if (grupo.length < 6 || y1 - y0 + 1 <= 2) grupo.forEach(i => { quitar[i] = 1; });
    }
    let n = 0;
    for (let i = 0; i < W * H; i++) if (quitar[i]) { d[i * 4 + 3] = 0; n++; }
    if (!n) return;
    g.putImageData(D, 0, 0);
    src.image = c; src.isCanvas = true;
    try { src.update(); } catch (e) {}
  };
  const limpiarCampos = S => {
    const a = area(S); if (!a || a._ck13Limpio) return;
    a._ck13Limpio = true;
    const vistos = {};
    S.children.list.forEach(o => {
      const k = o && o.texture && o.texture.key;
      if (!k || vistos[k] || !/^ed_cr_/.test(k)) return;
      vistos[k] = 1;
      try { limpiarDibujo(S, k); } catch (e) {}
    });
  };

  // ================================================================== (12) el tocón hueco de los Campos se rompe
  try {
    const TR = window.CK_TERRENO_ROMPIBLE;
    if (TR && TR.MAPAS && !TR.MAPAS.campos_del_roble) TR.MAPAS.campos_del_roble = { cajas: [[60, 440, 140, 485, 6]] };
  } catch (e) {}
  const esTocon = r => r && /^ed_cr_tocon_hueco/.test(r.key || '');
  const tocon = S => {
    const s = st(S), TR = window.CK_TERRENO_ROMPIBLE; if (!s || !TR || zona(S) !== ZCR) return;
    const f = fl(s), lista = TR.lista(S) || [];
    // roto de antes: que no se llegue a ver mientras el terreno rompible arma el mapa
    if (f.tocon_roto) S.children.list.forEach(o => { if (o && o.visible && o.texture && /^ed_cr_tocon_hueco/.test(o.texture.key)) o.setVisible(false); });
    const r = lista.find(esTocon);
    if (r) { S._ck13Tocon = r; if (f.tocon_roto && !r.roto && TR.romper) { try { TR.romper(S, r, true); } catch (e) {} } return; }
    // ya no está en la lista: si estaba y se rompió, queda anotado
    if (S._ck13Tocon && S._ck13Tocon.roto && !f.tocon_roto) { f.tocon_roto = 1; S.saveStory && S.saveStory(); }
  };

  // ================================================================== (13) los Campos, cerrados hasta la misión de los desaparecidos
  const camposCerrados = s => !!(s && s.flags && s.flags.v2) && ((s.step || 0) < 2 || ((s.step || 0) === 2 && s.flags.limos === 'pendiente'));
  const er0 = P.enterRuins;
  if (er0) P.enterRuins = function () {
    const s = st(this), b = this.player && this.player.body;
    if (s && !this.currentInterior && b && camposCerrados(s)) {
      if (this.time.now > (this._ck13Campos || 0)) {
        this._ck13Campos = this.time.now + 3000;
        this.createFloatingText(b.center.x + 40, b.top - 30, 'Los Campos del Roble: todavía no tenés nada que hacer ahí', 0xfca5a5);
        son('ui_bloqueo', 0.4) || son('door_locked', 0.4);
      }
      this.player.x += 14;
      if (this.player.setVelocity) this.player.setVelocity(0, 0);
      return;
    }
    return er0.apply(this, arguments);
  };

  // ================================================================== (14) sin bestias en el bosquecito cerrado de los Campos
  const CERRADO14 = [790, 40, 960, 215];
  const sp0 = P.spawnEnemy;
  P.spawnEnemy = function (x, y) {
    try {
      if (zona(this) === ZCR) {
        const a = area(this);
        if (a) { const ax = x - a.x, ay = y - a.y; if (ax >= CERRADO14[0] && ax <= CERRADO14[2] && ay >= CERRADO14[1] && ay <= CERRADO14[3]) return null; }
      }
    } catch (e) {}
    return sp0.apply(this, arguments);
  };

  // ================================================================== (17) la roca del Camino choca
  // [x del borde (los choques van de ahí 44 px hacia el este), y]: el borde que marcó el dueño, en tiras de 4 px
  const ROCA = [[867, 428], [861, 432], [859, 436], [858, 440], [858, 444], [856, 448], [853, 452], [849, 456], [847, 460], [846, 464],
    [845, 468], [842, 472], [840, 476], [838, 480], [839, 484], [850, 488], [856, 492], [858, 496], [860, 500], [862, 504], [862, 508],
    [862, 512], [858, 516], [857, 520], [865, 524]];
  const roca = S => {
    const a = area(S); if (!a || a._ck13Roca || !S.interiorObstacles || zona(S) !== ZC) return;
    a._ck13Roca = true;
    ROCA.forEach(([x, y]) => {
      const w = 44, h = 4, z = S.add.zone(a.x + x + w / 2, a.y + y + h / 2, w, h);
      S.physics.add.existing(z, true); S.interiorObstacles.add(z);
      (a.objs = a.objs || []).push(z);
      if (S.currentInterior && Array.isArray(S.currentInterior.objects)) S.currentInterior.objects.push(z);
    });
    S._navGrids = {}; S._navGrid = null;
  };

  // ================================================================== (18) sin charcos
  const sinCharcos = S => {
    const Z = S._ckDetZona; if (!Z || !Z.charcos || !Z.charcos.length) return;
    Z.charcos.forEach(c => { try { c.fondo.destroy(); c.brillo.destroy(); } catch (e) {} });
    Z.charcos.length = 0;
  };

  // ================================================================== (1, 2) no se sale en plena batalla
  const enBatalla = S => {
    const BO = window.CK_BATALLA_ORCA; if (!BO || !st(S)) return false;
    const z = zona(S); if (z !== ZS && z !== ZA) return false;
    try {
      if (!BO.activa(S)) return false;
      const f = BO.actual(S); if (!f || 'ed_' + f.id + '.main' !== z) return false;
      return !(S._ckBat && (S._ckBat.avance || S._ckBat.final));
    } catch (e) { return false; }
  };
  const ui0 = P.updateInterior;
  if (ui0) P.updateInterior = function () {
    const c = this.currentInterior, a = c && c.area;
    if (!a || !a.exits || !a.exits.length || !enBatalla(this) || !this.player || !this.player.body) return ui0.apply(this, arguments);
    const b = this.player.body, fx = b.center.x, fy = b.center.y;
    const ex = a.exits.find(e => fx >= e.x - 6 && fx <= e.x + e.w + 6 && fy >= e.y - 6 && fy <= e.y + e.h + 6);
    if (ex) {
      // de vuelta adentro del mapa, con el cartel
      const cx = a.x + a.w / 2, cy = a.y + a.h / 2, dx = cx - fx, dy = cy - fy, d = Math.hypot(dx, dy) || 1;
      this.player.x += dx / d * 18; this.player.y += dy / d * 18;
      if (this.player.setVelocity) this.player.setVelocity(0, 0);
      if (this.time.now > (this._ck13Ret || 0)) {
        this._ck13Ret = this.time.now + 2600;
        this.createFloatingText(this.player.x, this.player.y - 60, '¡No hay retirada! La batalla es acá', 0xfca5a5);
        son('ui_bloqueo', 0.4) || son('shield_block', 0.4);
      }
    }
    const guardadas = a.exits; a.exits = [];
    try { return ui0.apply(this, arguments); } finally { a.exits = guardadas; }
  };

  // ================================================================== cada medio segundo
  const u0 = P.update;
  P.update = function () {
    const r = u0.apply(this, arguments);
    try {
      if (this._gameMode === 'campaign' && this.player) {
        const now = this.time.now;
        if (now > (this._ck13T || 0)) {
          this._ck13T = now + 500;
          const z = zona(this);
          if (z === ZC) { ruy(this); roca(this); }
          else if (z === ZCR) { limpiarCampos(this); tocon(this); }
          else if (z === ZPATIO) parchar(this, PALOMAS.key, parcheImg, PALOMAS.x, PALOMAS.y);
          sinCharcos(this);
        }
      }
    } catch (e) { if (!P._ck13Av) { P._ck13Av = 1; console.warn('[notas 13]', e); } }
    return r;
  };
  window.CK_NOTAS_13 = { camposCerrados, enBatalla, ROCA, CERRADO14, RUY, limpiarDibujo, parchar };
})();
