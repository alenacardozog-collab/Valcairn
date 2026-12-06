'use strict';
/* El balance del 05/12 (pedido del dueño: "que para el árbol de habilidades sea un poco más difícil desbloquear mejoras…
   eso para todos los héroes: que subir habilidades no sea tan fácil, necesite más experiencia; y al principio golpeamos
   poco; el dash hace mucho daño; de los personajes limpiamos rápido los enemigos: ponele un poco más de dificultad en tema
   de daño").
   - EXPERIENCIA: cada nivel pide 45 % más que antes (el 2, 90 en vez de 60; el 3, 260 en vez de 180; el 6, 830 en vez de
     570…). Las partidas que ya venían quedan en el mismo porcentaje del nivel en que estaban (no pierden niveles). El punto
     de arranque del árbol se fue (ck_habilidades.js): el primer punto llega con el nivel 2.
   - DAÑO: lo que los héroes le sacan a las bestias, ×0,85 más (encima de ck_balance_0412.js y de la rampa por nivel de
     ck_ajustes_entrega.js): al nivel 1 queda en ×0,54 del original y del 9 en adelante en ×0,72. Los golpes de 10 o más (los de
     las escenas) no cambian; el mínimo sigue siendo un cuarto de corazón.
   - EL DASH: lo que pega mientras el héroe se lanza (el golpe del dash y la Embestida), la mitad.
   Va al final de index.html. Borrar su línea deja todo como antes. */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;
  const XP = 1.45, DANO = 0.85, DASH = 0.5;
  const campana = S => S && S._gameMode === 'campaign' && S.story;

  // ================================================================== la experiencia
  const r5 = v => Math.round(v / 5) * 5;
  const xf0 = P.xpForLevel;
  P.xpForLevel = function (level) {
    const b = xf0 ? xf0.apply(this, arguments) : 40;
    return campana(this) ? r5(b * XP) : b;
  };
  // las partidas de antes: el mismo porcentaje del nivel
  const pasar = S => {
    const s = S.story, f = s.flags = s.flags || {};
    if (f.prog_curva2 || !f.prog_curva) return;   // primero la migración de ck_progresion.js (las partidas muy viejas)
    f.prog_curva2 = 1;
    if (s.xp > 0) { const nuevo = S.xpForLevel(s.level || 1); s.xp = Math.min(nuevo - 1, Math.round(s.xp * XP)); }
  };
  const gx0 = P.gainXP;
  P.gainXP = function () { try { if (campana(this)) pasar(this); } catch (e) {} return gx0.apply(this, arguments); };
  const u0 = P.update;
  P.update = function () {
    const r = u0.apply(this, arguments);
    try { const f = campana(this) && this.story.flags; if (f && f.prog_curva && !f.prog_curva2) { pasar(this); this.updateHUD && this.updateHUD(); } } catch (e) {}
    return r;
  };

  // ================================================================== el daño
  const de0 = P.damageEnemy;
  P.damageEnemy = function (enemy, amount) {
    try {
      if (enemy && !enemy.isDead && typeof amount === 'number' && amount > 0 && amount < 10 && campana(this)) {
        let k = DANO;
        if (this._ckEnDash || this._ckFuente === 'embestida') k *= DASH;
        arguments[1] = Math.max(0.25, amount * k);
      }
    } catch (e) {}
    return de0.apply(this, arguments);
  };
  // el golpe del dash: el que hace el chequeo de golpes mientras el héroe se lanza (las flechas o bombas que caen en ese
  // momento no cuentan)
  ['checkMeleeHits', 'checkWizardMagicHits'].forEach(n => {
    const f0 = P[n]; if (typeof f0 !== 'function') return;
    P[n] = function () {
      const d = !!this.isDashing; if (d) this._ckEnDash = true;
      try { return f0.apply(this, arguments); } finally { if (d) this._ckEnDash = false; }
    };
  });
  window.CK_BALANCE_0512 = { XP, DANO, DASH };
})();
