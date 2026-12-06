'use strict';
/* Lo que encontró un amigo del dueño al probar el juego (05/12):
   1. "A veces, cuando cambiamos de mapa, antes de que cargue el siguiente ya tenemos un bicho pegándose; arreglalo en todos
      los mapas." La pantalla de carga (y el negro mientras se arma el mapa) tapaba el mapa nuevo, pero las bestias de ahí
      ya estaban vivas: perseguían y pegaban (el original sólo protegía los 0,5 s del fundido). Ahora, mientras dura la
      llegada (fundido, pantalla de carga, negro de cargar partida) las bestias quedan quietas y no pegan; cuando el mapa
      ya se ve, siguen quietas 0,9 s más, el héroe no recibe daño por 1,5 s y las que quedaron a menos de 220 px del héroe
      tardan 2 s más en dar su primer golpe. Vale para todos los mapas y puertas.
   2. "La habilidad de golpe fuerte de Aby no funciona en dirección norte y sur, sólo horizontal." Las estocadas (K) se
      dibujaban arriba y abajo, pero el golpe se buscaba sólo a los costados. Ahora, mirando arriba o abajo, el pasillo de
      la estocada va para ese lado (el mismo largo, 96 px, y el mismo ancho que de costado). Lo demás que mira ese golpe
      (los sellos de la mazmorra, los corazones de Azrath) sigue funcionando.
   3. "En difícil aparecen muchos más bichos; mejor que en vez de que aparezcan más, sean más resistentes o peguen más los
      que ya están." En difícil las peleas duraban más y por eso los llamadores volvían a llamar refuerzos y los jefes
      levantaban más muertos. Ahora en difícil: un llamador llama una sola vez, los jefes llaman a los suyos la mitad de
      seguido, y a cambio las bestias tienen 60 % más de vida (antes 40 %) y pegan 35 % más (en corazones enteros: cada
      tanto un golpe saca uno de más, en cuenta pareja). Atacan igual de seguido que antes; los corazones que caen, la mitad.
   4. "En los carteles de toma de decisiones sale un número desencajado en cada opción." El número iba colgado arriba a la
      izquierda del botón, montado sobre el marco. Ahora va adentro, en la misma línea del texto, como una teclita antes
      de la opción. Y mientras el cartel está abierto, los avisos de abajo (las monedas, etc.) no se le montan encima.
   Va al final de index.html. Borrar su línea deja todo como antes. */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;
  const campana = S => !!(S && S._gameMode === 'campaign');
  const vivo = e => e && e.active && !e.isDead;

  // ================================================================== 1. la llegada a un mapa
  const QUIETAS = 900, SIN_DANO = 1500, CERCA = 220, PRIMER_GOLPE = 2000;
  const oscuro = S => !!(S._doorTransition || S._ckCargando || S._ckLlegando);
  const enLlegada = (S, ms) => oscuro(S) || (S._ckLlegaFin > 0 && S.time.now < S._ckLlegaFin + ms);
  const u0 = P.update;
  P.update = function () {
    const r = u0.apply(this, arguments);
    try {
      if (oscuro(this)) { this._ckLlegaOsc = true; this._ckLlegaFin = 0; }
      else if (this._ckLlegaOsc) {
        this._ckLlegaOsc = false; this._ckLlegaFin = this.time.now;
        // las que quedaron cerca del héroe tardan en dar su primer golpe
        const p = this.player, now = this.time.now;
        if (p && this.enemies) this.enemies.getChildren().forEach(e => {
          if (!vivo(e) || Math.hypot(e.x - p.x, e.y - p.y) > CERCA) return;
          e.attackCooldown = Math.max(e.attackCooldown || 0, now + QUIETAS + PRIMER_GOLPE);
          if (e.state === 'chase' || e.state === 'alerting') e.state = 'idle';
        });
      }
    } catch (e) {}
    return r;
  };
  const ue0 = P.updateEnemies;
  P.updateEnemies = function () {
    if (campana(this) && enLlegada(this, QUIETAS)) {
      try {
        if (this.enemies) this.enemies.getChildren().forEach(e => { if (vivo(e) && e.body && e.body.moves !== false) e.setVelocity(0, 0); });
        if (this.enemyShots) this.enemyShots.getChildren().forEach(s => { if (s.active) s.destroy(); });
      } catch (e) {}
      return;
    }
    return ue0.apply(this, arguments);
  };
  const dp0 = P.damagePlayer;
  P.damagePlayer = function (amount) {
    if (campana(this) && enLlegada(this, SIN_DANO)) return;
    // ---- 3. en difícil pegan 35 % más (corazones enteros: lo que sobra se junta y cada tanto entra un corazón más)
    try {
      const D = window.CK_DIFICULTAD;
      if (campana(this) && D && D.actual() === 'dificil' && typeof amount === 'number' && amount > 0 && !this.isDead && !this.isInvulnerable) {
        const deuda = (this._ckDeudaDif || 0) + amount * EXTRA, h0 = this.health;
        if (deuda >= 1) arguments[0] = amount + 1;
        const r = dp0.apply(this, arguments);
        if (this.health < h0) this._ckDeudaDif = deuda >= 1 ? deuda - 1 : deuda;     // sólo si el golpe entró
        return r;
      }
    } catch (e) {}
    return dp0.apply(this, arguments);
  };

  // ================================================================== 2. la estocada de Aby, arriba y abajo
  const LARGO = 96, ANCHO = 26;
  const ct0 = P.checkThrustHits;
  if (ct0) P.checkThrustHits = function (dmg) {
    const v = this.facingV;
    if (this.playerHero !== 'swordsman' || (v !== 'front' && v !== 'back') || !this.player || !this.enemies) return ct0.apply(this, arguments);
    const p = this.player, H = window.CK_HITBOXES;
    const R = v === 'front' ? { x0: p.x - ANCHO, x1: p.x + ANCHO, y0: p.y - 6, y1: p.y + LARGO + 14 }
                            : { x0: p.x - ANCHO, x1: p.x + ANCHO, y0: p.y - LARGO - 20, y1: p.y + 6 };
    const toca = e => {
      try { if (H && H.carne && H.tocan) return H.tocan(R, H.carne(this, e), 0); } catch (er) {}
      return e.x > R.x0 && e.x < R.x1 && e.y > R.y0 && e.y < R.y1;
    };
    const sel = this.enemies.getChildren().filter(e => vivo(e) && toca(e));
    const fu = this._ckFuente, az = this._azHeroe;
    this._ckFuente = 'estocada'; this._azHeroe = true;
    try { sel.forEach(e => this.damageEnemy(e, dmg, p.x, p.y)); } finally { this._ckFuente = fu; this._azHeroe = az; }
    if (sel.length) { try { sfx.fx('sword_hit', 0.7, { minGap: 60, rate: 1.2 }) || sfx.playHit(); } catch (e) {} this.cameras.main.shake(70, 0.003); }
    // lo demás que mira la estocada (sellos, objetos): con la lista de bestias vacía, así no pega dos veces
    const g0 = this.enemies.getChildren;
    this.enemies.getChildren = () => [];
    try { return ct0.apply(this, arguments); } finally { this.enemies.getChildren = g0; }
  };

  // ================================================================== 3. difícil: más fuertes, no más
  const EXTRA = 0.35;
  try {
    const N = window.CK_DIFICULTAD && CK_DIFICULTAD.NIVELES;
    if (N && N.dificil) { N.dificil.vida = 1.6; N.dificil.txt = 'Bestias más resistentes y que pegan más fuerte, menos corazones; un poco más de experiencia y monedas'; }
  } catch (e) {}
  const dif = () => { try { return window.CK_DIFICULTAD && CK_DIFICULTAD.actual() === 'dificil'; } catch (e) { return false; } };
  const se0 = P.spawnEnemy;
  P.spawnEnemy = function () {
    const e = se0.apply(this, arguments);
    try {
      if (e && e.def && e.def.summon && dif() && !e._ckDifInv) {
        e._ckDifInv = 1;
        e.def = Object.assign({}, e.def, { summon: Object.assign({}, e.def.summon, { every: Math.round(e.def.summon.every * 2) }) });
      }
    } catch (er) {}
    return e;
  };
  const ue1 = P.updateEnemies;
  P.updateEnemies = function () {
    const r = ue1.apply(this, arguments);
    try {
      if (dif() && this.enemies) this.enemies.getChildren().forEach(e => {
        if (!vivo(e)) return;
        if (e._ckLlamadas === 1 && !e._ckLlamando) e._ckLlamadas = 2;            // un llamador, una sola vez
        // la segunda fase de un jefe vuelve a poner su invocación: también la mitad de seguido
        if (e.phase2 && !e._ckDifInv2 && e.def && e.def.summon) { e._ckDifInv2 = 1; e.def = Object.assign({}, e.def, { summon: Object.assign({}, e.def.summon, { every: Math.round(e.def.summon.every * 2) }) }); }
      });
    } catch (e) {}
    return r;
  };

  // ================================================================== 4. el cartel de decisión
  const css = document.createElement('style');
  css.id = 'ck-amigo-css';
  css.textContent = `
html body #ck-elige-caja #ck-elige button .n { position: static !important; display: inline-block !important; vertical-align: 2px; margin: 0 8px 0 0 !important;
  top: auto !important; left: auto !important; transform: none !important; }
html body #ck-elige-caja #ck-elige button .t { display: inline !important; }
html body #ck-elige-caja #ck-elige button { display: flex; flex-direction: column; align-items: center; justify-content: center; }
html body #ck-elige-caja #ck-elige button .ck-ln { display: block; }
body:has(#ck-elige-caja) #ck-nota { opacity: 0 !important; visibility: hidden !important; }`;
  document.head.appendChild(css);
  // el número y el título en una misma línea (el pequeño queda abajo): se acomoda apenas se arma el cartel
  const acomodar = () => {
    const box = document.getElementById('ck-elige'); if (!box) return;
    box.querySelectorAll('button').forEach(b => {
      if (b._ckLn) return; b._ckLn = 1;
      const n = b.querySelector('.n'), t = b.querySelector('.t'); if (!n || !t) return;
      const ln = document.createElement('span'); ln.className = 'ck-ln';
      b.insertBefore(ln, n); ln.appendChild(n); ln.appendChild(t);
    });
  };
  const N10 = window.CK_NOTAS_10;
  if (N10 && typeof N10.elegir === 'function') {
    const el0 = N10.elegir;
    N10.elegir = function () { const pr = el0.apply(this, arguments); try { acomodar(); } catch (e) {} return pr; };
  }

  window.CK_ARREGLOS_AMIGO = { enLlegada: S => enLlegada(S, SIN_DANO), QUIETAS, SIN_DANO };
})();
