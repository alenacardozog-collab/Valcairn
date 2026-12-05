'use strict';
/* Arreglos de notas_para_corregir (14).json (03/12):
   - (2) Camino al Castillo: "bug visual con la pared, paso por debajo": el dibujo de la cerca de abajo (la cerca larga, el
     barril y el banco) traía pegado, arriba a la derecha, un pedazo de la roca del barranco (al pie de la escalera). Como la
     cerca se dibuja delante del héroe hasta su borde de abajo, ese pedazo de roca le tapaba la cabeza al pasar por ahí.
     Se le borra ese pedazo (la roca sigue en el suelo del mapa, igual que antes).
   - (3) Patio de Armas, el entrenamiento: "en esta parte me mataron los limos; al ser una práctica no debería poderse morir":
     mientras dura el entrenamiento con el Capitán Bruno, un golpe que te dejaría sin vida te deja con un corazón (el golpe
     se siente igual, con su parpadeo) y sale el aviso "¡Es práctica!". No se cae nunca.
   (La nota 0, el autoguardado antes de cada evento y elegir el guardado al reintentar, va en ck_reintentar.js v4 y
   ck_partidas.js v9; la 1, Ruy en la fogata, en ck_notas_arreglos_13.js v3; la 4, los aldeanos del patio, en
   ck_escala_mapas.js v13.)
   Va al final de index.html. Borrar su línea deja todo como antes. */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;
  const zona = S => (S && S.currentZoneKey && S.currentZoneKey()) || '';

  // ================================================================== (2) la roca pegada en el dibujo de la cerca
  const CERCA = { key: 'ed_cc2_cerca', x: 226, y: 0, w: 70, h: 15 };   // el pedazo de roca (px del dibujo de 285 × 105)
  const sinRoca = S => {
    try {
      if (!S.textures.exists(CERCA.key)) return;
      const T = S.textures.get(CERCA.key), src = T.source && T.source[0];
      if (!src || src._ck18) return;
      const base = src.image; if (!base || !base.width || (base.complete === false)) return;
      const c = document.createElement('canvas'); c.width = base.width; c.height = base.height;
      const g = c.getContext('2d'); g.drawImage(base, 0, 0); g.clearRect(CERCA.x, CERCA.y, CERCA.w, CERCA.h);
      src.image = c; src.isCanvas = true; src._ck18 = true;
      try { src.update(); } catch (e) {}
    } catch (e) { if (!P._ck18Av) { P._ck18Av = 1; console.warn('[notas 18] cerca', e); } }
  };

  // ================================================================== (3) el entrenamiento: no se cae
  const enEntreno = S => !!(S && S._gameMode === 'campaign' && S._ckEntreno && zona(S) === 'castle.training');
  const dp0 = P.damagePlayer;
  P.damagePlayer = function (amount) {
    try {
      if (enEntreno(this) && !this.isDead && !this.isInvulnerable && (this.health - (amount || 1)) <= 0) {
        arguments[0] = Math.max(0, (this.health || 1) - 1);
        if (this.health <= 1) arguments[0] = 0;
        const r = dp0.apply(this, arguments);
        if (this.health < 1) { this.health = 1; this.updateHUD && this.updateHUD(); }
        if (this.time.now > (this._ck18Grito || 0)) {
          this._ck18Grito = this.time.now + 4000;
          const p = this.player;
          if (p) this.createFloatingText(p.x, p.y - 52, '¡Es práctica! Respirá y seguí', 0xfde68a);
        }
        return r;
      }
    } catch (e) {}
    return dp0.apply(this, arguments);
  };

  // ================================================================== enganches
  const as0 = P.onAreaShown;
  P.onAreaShown = function () {
    const r = as0 ? as0.apply(this, arguments) : undefined;
    try { if (zona(this) === 'ed_camino_al_castillo.main') sinRoca(this); } catch (e) {}
    return r;
  };
  window.CK_NOTAS_18 = { CERCA, sinRoca, enEntreno };
})();
