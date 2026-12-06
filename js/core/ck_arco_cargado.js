'use strict';
/* El arco de Lancent: tocar dispara, mantener apunta y carga (05/12, pedido del dueño: "Lancent, el arco: como golpe
   lance una flecha y si dejamos apretado apunte y cargue, y si tenemos la habilidad comprada de 3 flechas podamos usarla si
   mantenemos el arco cargado").
   - Tocar K (o Y en el mando): la flecha de siempre, al soltar.
   - Mantener K: Lancent se planta y tensa el arco. Con las flechas de dirección (o la palanca) apunta en 8 direcciones; una
     mira de puntos sale del arco y crece con la carga. En 1 segundo queda cargado del todo: la mira se pone dorada y suena.
   - Soltar: dispara hacia donde apunta. Cargado, la flecha vuela más rápido y pega más (hasta el doble); cargado del todo,
     además atraviesa una bestia más y, con "Flecha triple" aprendida, salen las tres en abanico (sólo así: el disparo
     común es de una flecha).
   - Un golpe recibido, un dash, un golpe de espada, un diálogo o una escena cancelan el tensado. Las flechas del carcaj se
     gastan igual que antes (una por disparo); el clic derecho sigue siendo el disparo de un toque.
   Va al final de index.html (después de todo lo que toca el arco). Borrar su línea deja el arco como antes. */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;
  const TOQUE = 180, CARGA = 850, TENSO = 3, SUELTA = 4;
  const son = (k, v, o) => { try { return !!(window.sfx && sfx.fx(k, v, o)); } catch (e) { return false; } };
  const nota = t => { try { window.CK_SIN_CARTELES_API && CK_SIN_CARTELES_API.nota(t); } catch (e) {} };
  const tecla = S => !!(S.keySpecial && S.keySpecial.isDown);
  const libre = S => !!(S.player && S.player.body && !S.isDead && !S.dialogOpen && !S._ckEscena && !S.isGamePaused && !S._doorTransition &&
    !S.isDashing && !S.isSpinning && !S.isAttacking && !(S.combatLocked && S.combatLocked()));
  const teclas = S => {
    const k = (a, b) => !!((S[a] && S[a].isDown) || (S.cursors && S.cursors[b] && S.cursors[b].isDown));
    return { x: (k('keyMoveRight', 'right') ? 1 : 0) - (k('keyMoveLeft', 'left') ? 1 : 0), y: (k('keyMoveDown', 'down') ? 1 : 0) - (k('keyMoveUp', 'up') ? 1 : 0) };
  };
  const angMirada = S => S.facingV === 'front' ? Math.PI / 2 : S.facingV === 'back' ? -Math.PI / 2 : S.facingDirection === 'left' ? Math.PI : 0;
  const dif = (a, b) => { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };

  // ------------------------------------------------------------------ la pose y la mira
  const clavePose = S => (S.heroAnim ? S.heroAnim('soldier_attack3') : 'soldier_attack3');
  const pose = S => {
    const p = S.player, key = clavePose(S), an = S.anims.get(key);
    if (!an || !an.frames.length) return;
    const fr = an.frames[Math.min(TENSO, an.frames.length - 1)];
    const ca = p.anims.currentAnim;
    if (ca && ca.key === key && p.anims.currentFrame === fr && !p.anims.isPlaying) return;
    p.anims.play(key); p.anims.pause(fr);
  };
  const apuntar = (S, A) => {
    const d = teclas(S), p = S.player;
    if (d.x || d.y) A.ang = Math.atan2(d.y, d.x);
    if (d.x < 0) { S.facingDirection = 'left'; S.facingV = null; p.setFlipX(true); }
    else if (d.x > 0) { S.facingDirection = 'right'; S.facingV = null; p.setFlipX(false); }
    else if (d.y && S.anims.exists('soldier_walk_front')) { S.facingV = d.y > 0 ? 'front' : 'back'; S.facingDirection = 'right'; p.setFlipX(false); }
  };
  const lerpCol = (a, b, t) => {
    const c = (s) => [(s >> 16) & 255, (s >> 8) & 255, s & 255], x = c(a), y = c(b);
    return (Math.round(x[0] + (y[0] - x[0]) * t) << 16) | (Math.round(x[1] + (y[1] - x[1]) * t) << 8) | Math.round(x[2] + (y[2] - x[2]) * t);
  };
  const mira = (S, A) => {
    if (!A.g || !A.g.active) A.g = S.add.graphics();
    const g = A.g, p = S.player, k = Math.abs(p.scaleY) || 1;
    g.clear(); g.setDepth(Math.round(p.y) + 40);
    const ox = p.x + Math.cos(A.ang) * 18 * k, oy = p.y - 4 * k + Math.sin(A.ang) * 14 * k;
    const largo = (36 + 74 * A.k) * k, col = A.lleno ? 0xffd75e : lerpCol(0xe8eef5, 0xffd75e, A.k * 0.6);
    const pulso = A.lleno ? 0.75 + 0.25 * Math.sin(S.time.now / 70) : 0.7;
    const c = Math.cos(A.ang), s = Math.sin(A.ang);
    for (let d = 6; d < largo; d += 11) g.fillStyle(col, pulso * (1 - d / (largo * 1.6))).fillCircle(ox + c * d, oy + s * d, A.lleno ? 2.4 : 1.8);
    const ex = ox + c * largo, ey = oy + s * largo, w = 6 * k;
    g.fillStyle(col, pulso).fillTriangle(ex + c * w, ey + s * w, ex - s * w * 0.6, ey + c * w * 0.6, ex + s * w * 0.6, ey - c * w * 0.6);
    // la carga: un arco fino alrededor de los pies
    g.lineStyle(2, col, 0.55).beginPath();
    g.arc(p.x, p.y + 24 * k, 12 * k, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * A.k, false).strokePath();
  };
  const limpiar = S => {
    const A = S._ckArco; S._ckArco = null;
    if (A && A.g && A.g.active) A.g.destroy();
    return A;
  };
  const cancelar = S => {
    const A = limpiar(S);
    if (A && A.fase === 'tenso' && S.player && !S.isDead && !S.isAttacking && !S.isDashing) {
      const p = S.player; if (p.anims) p.anims.resume();
      const idle = `${S.playerHero}_idle`; if (S.anims.exists(idle)) p.play(idle);
    }
  };

  // ------------------------------------------------------------------ los disparos
  const sp0 = P.performSpecialAttack;
  const disparar = S => { S._ckArcoPasa = true; try { sp0.call(S); } finally { S._ckArcoPasa = false; } };
  const avisoPrimero = S => {
    try {
      const f = S._gameMode === 'campaign' && S.story && (S.story.flags = S.story.flags || {});
      if (!f || f.arco_cargado_aviso) return;
      f.arco_cargado_aviso = 1;
      S.time.delayedCall(700, () => nota('Lancent: mantené el disparo (K o Y) para apuntar con las direcciones y cargar la flecha'));
    } catch (e) {}
  };
  const dispararCargado = (S, A) => {
    S._ckArcoCargado = { k: A.k, ang: A.ang, lleno: A.lleno };
    const p = S.player; if (p.anims) p.anims.resume();
    disparar(S);
    if (!S.isAttacking) { S._ckArcoCargado = null; return; }       // no salió (sin flechas, bloqueado…)
    // el arco ya estaba tenso: la suelta es ya, desde el cuadro en que larga la flecha
    const ca = p.anims.currentAnim;
    if (ca && /attack3|_bow_/.test(ca.key)) p.anims.play({ key: ca.key, startFrame: Math.min(SUELTA, ca.frames.length - 1) });
    S._ckArcoSaltar = S.time.now + 400;                               // la flecha que la escena larga a los 220 ms ya salió
    S._ckArcoAhora = true;
    try { S.shootArrow(); } finally { S._ckArcoAhora = false; S._ckArcoCargado = null; }
    if (A.lleno) { son('ck_silbido', 0.45, { rate: 1.2 }); S.cameras.main.shake(70, 0.0025); }
  };

  P.performSpecialAttack = function () {
    if (this._ckArcoPasa || this.playerHero !== 'soldier' || !tecla(this)) return sp0.apply(this, arguments);
    if (this._ckArco) return;
    if (!libre(this)) return sp0.apply(this, arguments);
    const PR = window.CK_PROGRESO;
    if (PR && PR.bloqueado && PR.bloqueado(this, 'especial')) return sp0.apply(this, arguments);
    if (this._ckFlechas !== undefined && this._ckFlechas <= 0) return sp0.apply(this, arguments);
    this._ckArco = { t0: this.time.now, fase: 'espera', ang: angMirada(this), k: 0, lleno: false, hp: this.health };
  };

  const sa0 = P.shootArrow;
  P.shootArrow = function () {
    if (this.playerHero === 'soldier' && !this._ckArcoAhora && this._ckArcoSaltar) {
      const salta = this.time.now <= this._ckArcoSaltar; this._ckArcoSaltar = 0;
      if (salta) return null;
    }
    const C = this._ckArcoAhora && this._ckArcoCargado;
    if (!C || !this.projectiles) return sa0.apply(this, arguments);
    const antes = new Set(this.projectiles.getChildren());
    const r = sa0.apply(this, arguments);
    const ls = this.projectiles.getChildren().filter(o => !antes.has(o) && !o.isFireball && o.body);
    const giro = dif(C.ang, angMirada(this)), vel = 1 + 0.5 * C.k;
    const cs = Math.cos(giro), sn = Math.sin(giro);
    ls.forEach(a => {
      const v = a.body.velocity, vx = (v.x * cs - v.y * sn) * vel, vy = (v.x * sn + v.y * cs) * vel;
      a.body.setVelocity(vx, vy);
      a.setRotation(Math.atan2(vy, vx) - (a.flipX ? Math.PI : 0));
      a._ckCarga = 1 + C.k;
      if (C.lleno) { a._ckPerfora = (a._ckPerfora || 0) + 1; a._ckGolpeados = a._ckGolpeados || new Set(); a.setTint(0xffe7a0); }
    });
    return r;
  };

  // la carga pega más (hasta el doble)
  const hp0 = P.handleProjectileHitEnemy;
  P.handleProjectileHitEnemy = function (pr) {
    const m = pr && pr._ckCarga;
    if (!m) return hp0.apply(this, arguments);
    const a = this._ckMultFlecha; this._ckMultFlecha = m;
    try { return hp0.apply(this, arguments); } finally { this._ckMultFlecha = a; }
  };
  const de0 = P.damageEnemy;
  P.damageEnemy = function (enemy, amount) {
    if (this._ckMultFlecha && typeof amount === 'number' && amount > 0 && amount < 10) arguments[1] = amount * this._ckMultFlecha;
    return de0.apply(this, arguments);
  };

  // ------------------------------------------------------------------ cada cuadro
  const hm0 = P.handlePlayerMovement;
  P.handlePlayerMovement = function () {
    const r = hm0.apply(this, arguments);
    const A = this._ckArco;
    if (A && A.fase === 'tenso' && libre(this)) { this.player.setVelocity(0, 0); apuntar(this, A); pose(this); }
    return r;
  };
  const u0 = P.update;
  P.update = function () {
    const r = u0.apply(this, arguments);
    const A = this._ckArco;
    if (!A) return r;
    try {
      if (this.playerHero !== 'soldier' || !libre(this) || (this.health < A.hp)) { cancelar(this); return r; }
      const t = this.time.now - A.t0;
      if (tecla(this)) {
        if (A.fase === 'espera' && t >= TOQUE) {
          A.fase = 'tenso'; this.player.setVelocity(0, 0); apuntar(this, A); pose(this);
          son('ck_tela', 0.35, { rate: 1.35 });
        }
        if (A.fase === 'tenso') {
          A.k = Math.min(1, (t - TOQUE) / CARGA);
          if (A.k >= 1 && !A.lleno) { A.lleno = true; son('ck_cristal', 0.3, { rate: 1.7 }); }
          mira(this, A);
        }
      } else {
        limpiar(this);
        if (A.fase === 'espera') { disparar(this); avisoPrimero(this); }
        else dispararCargado(this, A);
      }
    } catch (e) { cancelar(this); }
    return r;
  };
  const c0 = P.create;
  P.create = function () { this._ckArco = null; this._ckArcoSaltar = 0; this._ckArcoCargado = null; return c0.apply(this, arguments); };

  window.CK_ARCO_CARGADO = { TOQUE, CARGA };
})();
