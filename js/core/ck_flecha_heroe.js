'use strict';
/* La flechita sobre el héroe en el amontonamiento (28/11, pedido del dueño: "en pelea el personaje que usamos se pierde un
   poco si hay muchas cosas al mismo tiempo"; de las ocho ideas de la página "Claridad en combate" eligió sólo la V4).
   - Cuando hay 4 o más bestias a menos de 230 px del héroe, aparece sobre su cabeza un ▼ dorado de píxeles (con borde
     oscuro y un brillo), que sube y baja apenas. Se va cuando quedan 2 o menos (así no parpadea en el límite).
   - Aparece y se va suave. No sale en las escenas, los diálogos, las pausas ni si el héroe no se ve.
   - La altura de la cabeza se mide en el dibujo de cada héroe (la primera fila con píxeles de su cuadro quieto), así queda
     justo encima de Lancent, Horos, Gork, Aby o Urso.
   Borrar su línea de index.html lo saca.
   (29/11, v2, nota 16 del dueño: "el icono sobre la cabeza va más centrado, y no pegado al sprite del personaje, un 20 % más
   chico y ligeramente separado de los píxeles de la cabeza"): el ▼ es un 20 % más chico (9 de ancho en vez de 11), queda
   4 px por encima de la cabeza (ya no la toca ni al subir y bajar) y se centra en la cabeza de verdad: el medio de las
   primeras filas con píxeles del dibujo, del lado al que mira el héroe (antes, el centro de su cuerpo de choque).
   (notas 6 y 14) Sólo cuentan las bestias que se ven y pueden pelear: en pantalla, bien visibles y con el cuerpo activo (las
   que todavía no salieron de la tierra o quedan fuera de la pantalla, no). */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;
  const RADIO = 230, PRENDE = 4, APAGA = 2;
  const ORO = 0xffd36a, OSCURO = 0x1a1006, BRILLO = 0xfff7d6;
  const pies = S => { const p = S.player; return p.body ? { x: p.body.center.x, y: p.body.bottom } : { x: p.x, y: p.y }; };
  const cuantas = S => {
    if (!S.enemies) return 0;
    const f = pies(S); let n = 0;
    const v = S.cameras.main.worldView;
    S.enemies.getChildren().forEach(e => {
      if (!e || !e.active || e.isDead || e.visible === false || (e.alpha !== undefined && e.alpha < 0.5)) return;
      if (e.body && e.body.enable === false) return;
      if (!v.contains(e.x, e.y)) return;
      if (Math.hypot(e.x - f.x, e.y - f.y) < RADIO) n++;
    });
    return n;
  };
  // la primera fila con píxeles del cuadro quieto de cada héroe (una vez por dibujo)
  const ALTO = {}, MEDIO = {};
  const cabeza = S => {
    const p = S.player, quieto = S.playerHero && S.textures.exists(S.playerHero + '_idle') ? S.playerHero + '_idle' : null;
    const k = quieto || (p.texture && p.texture.key);          // el cuadro quieto: con el arma arriba no salta
    if (!k) return null;
    if (ALTO[k] === undefined) {
      ALTO[k] = null; MEDIO[k] = null;
      try {
        const T = S.textures.get(k), fr = T.has(0) ? T.get(0) : T.get(), img = fr.source.image;
        const c = document.createElement('canvas'); c.width = fr.cutWidth; c.height = fr.cutHeight;
        const x = c.getContext('2d', { willReadFrequently: true });
        x.drawImage(img, fr.cutX, fr.cutY, fr.cutWidth, fr.cutHeight, 0, 0, fr.cutWidth, fr.cutHeight);
        const d = x.getImageData(0, 0, c.width, c.height).data, W = c.width;
        for (let y = 0; y < c.height && ALTO[k] === null; y++) for (let i = 0; i < W; i++) if (d[(y * W + i) * 4 + 3] > 40) { ALTO[k] = y; break; }
        // (v2) el medio de la cabeza: las 6 filas de arriba, del primer al último píxel (el arma que asoma no cuenta si
        // está separada de la cabeza por un hueco)
        if (ALTO[k] !== null) {
          let suma = 0, n = 0;
          for (let y = ALTO[k] + 2; y < Math.min(c.height, ALTO[k] + 8); y++) {
            const fila = [];
            for (let i = 0; i < W; i++) if (d[(y * W + i) * 4 + 3] > 40) fila.push(i);
            if (!fila.length) continue;
            // el tramo seguido más largo de la fila (la cabeza), no lo que asoma al costado
            let best = [fila[0], fila[0]], cur = [fila[0], fila[0]];
            for (let j = 1; j < fila.length; j++) {
              if (fila[j] <= cur[1] + 2) cur[1] = fila[j]; else cur = [fila[j], fila[j]];
              if (cur[1] - cur[0] > best[1] - best[0]) best = cur.slice();
            }
            suma += (best[0] + best[1] + 1) / 2; n++;
          }
          MEDIO[k] = n ? suma / n : null;
          MEDIO[k + '|w'] = W;
        }
      } catch (e) {}
    }
    return ALTO[k];
  };
  // x del medio de la cabeza en el mundo (con el lado al que mira)
  const medioX = (S, f) => {
    const p = S.player, k = S.playerHero && S.textures.exists(S.playerHero + '_idle') ? S.playerHero + '_idle' : (p.texture && p.texture.key);
    const m = MEDIO[k], W = MEDIO[k + '|w'];
    if (m == null || !W) return f.x;
    const ox = p.displayOriginX !== undefined ? p.displayOriginX : W * p.originX;
    return p.x + ((p.flipX ? W - m : m) - ox) * Math.abs(p.scaleX);
  };
  const dibujar = (S, g, a) => {
    g.clear();
    if (a < 0.03) return;
    const p = S.player, f = pies(S), fila = cabeza(S);
    const tope = fila === null ? f.y - 46 : p.y - (p.displayOriginY - fila) * p.scaleY;
    // (v2) 20 % más chico (9, 7, 5, 3, 1 de ancho: 10 de alto), 4 px arriba de la cabeza y centrado en ella
    const x = Math.round(medioX(S, f)), y = Math.round(tope - 4 - 10 - 1.5 + Math.sin(S.time.now / 220) * 1.5);
    g.fillStyle(OSCURO, 0.85 * a);
    for (let r = 0; r < 6; r++) { const w = 11 - r * 2; if (w > 0) g.fillRect(x - Math.floor(w / 2), y - 1 + r * 2, w, 2); }
    g.fillStyle(ORO, a);
    for (let r = 0; r < 5; r++) { const w = 9 - r * 2; g.fillRect(x - Math.floor(w / 2), y + r * 2, w, 2); }
    g.fillStyle(BRILLO, a).fillRect(x - 3, y, 3, 2);
  };

  const u0 = P.update;
  P.update = function () {
    const r = u0.apply(this, arguments);
    try {
      const S = this, p = S.player;
      if (!p || !p.active || !S.add) return r;
      let F = S._ckFlecha;
      if (!F || !F.g.active) F = S._ckFlecha = { g: S.add.graphics().setDepth(29500), a: 0, on: false };
      const libre = !S._ckEscena && !S.dialogOpen && !S.isGamePaused && !S.isDead && p.visible && p.alpha > 0.2;
      if (libre) { const n = cuantas(S); if (n >= PRENDE) F.on = true; else if (n <= APAGA) F.on = false; }
      else F.on = false;
      if (window.CK_FLECHA_HEROE && CK_FLECHA_HEROE.forzar) F.on = true;      // (para las pruebas)
      F.a += ((F.on ? 1 : 0) - F.a) * 0.15;
      dibujar(S, F.g, F.a);
    } catch (e) { if (!P._ckFlechaAv) { P._ckFlechaAv = 1; console.warn('[flecha]', e); } }
    return r;
  };
  window.CK_FLECHA_HEROE = { RADIO, PRENDE, APAGA, cabeza, ALTO, MEDIO, medioX, forzar: false };
})();
