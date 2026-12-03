'use strict';
/* La parada (C) distinta para cada héroe (01/12, pedido del dueño: "la opción de bloqueo hacé que sea distinta: para Lancent
   y Aby que sea como una chispa de espadazo y que sea tipo parry, si bloqueamos el ataque en el momento necesario el enemigo
   retrocede y queda aturdido un momento, o un proyectil lo podemos desviar; para Horos que sea como un campo de fuerza en un
   aura celeste que rodea su sprite; y para Urso parecido pero en un aura blanca").
   La parada sigue igual por dentro (extras.js: C abre una ventana de 0,34 s, cuesta aguante y tiene su espera; ck_roles y
   ck_habilidades le suman lo suyo). Lo que cambia:
   - CÓMO SE VE: el anillo celeste de antes se va.
       · Lancent, Aby (y Gork): la guardia de la espada, un filo de luz delante y unas chispas.
       · Horos: un campo de fuerza celeste que lo rodea (la burbuja y el contorno de su dibujo encendido) mientras dura.
       · Urso: lo mismo en blanco, un aura que le sube del pelaje.
   - CUANDO PARA DE VERDAD (el golpe llega dentro de la ventana): espadas: estallido de chispas en el choque y el "clang";
     campo y aura: la onda del campo. En los tres: quien pegaba sale despedido hacia atrás y queda ATURDIDO 1,1 s (las
     estrellas de ck_estados.js; los jefes sólo retroceden un poco).
   - PROYECTILES: las flechas, lanzas y hechizos de las bestias (enemyShots) que llegan mientras la ventana está abierta se
     DESVÍAN justo al tocar la guardia (antes del paso de la física, para que el choque con el cuerpo no se la coma): con la
     espada vuelven contra quien los tiró (o la bestia más cercana de ese lado); con el campo o el aura rebotan en la burbuja
     como en un espejo curvo (de frente, vuelven por donde vinieron). Desviados, son del héroe: lastiman bestias y no a él.
     "¡DESVIADO!" y un poco de aguante.
   - El campo y el aura toman el alto visible del dibujo (con Urso, la burbuja ya no queda gigante); el campo de Horos va en
     celeste de verdad (sin mezcla aditiva, que sobre el pasto claro lo lavaba a blanco).
   Sonidos nuevos (ElevenLabs, en assets/audio/sfx): ck_parada_espada, ck_parada_campo, ck_parada_campo_golpe, ck_parada_aura y
   ck_desvio. Va al final de index.html. Borrar su línea vuelve a la parada de antes. */
(function () {
  if (typeof MainGameScene === 'undefined' || typeof Phaser === 'undefined') return;
  const P = MainGameScene.prototype;
  const TIPO = { soldier: 'espada', swordsman: 'espada', orc: 'espada', wizard: 'campo', bear: 'aura' };
  const COL = {
    espada: [0xffffff, 0xfff1b8, 0xffd36a, 0xffa94a],
    campo: [0x7dd3fc, 0xbae6fd, 0x38bdf8, 0xe0f7ff],
    aura: [0xffffff, 0xf8fafc, 0xe2e8f0, 0xfffbe8]
  };
  const ATURDE = 1100, EMPUJE = 260, RADIO_ATACANTE = 110;
  const tipo = S => TIPO[S.playerHero] || 'espada';
  const son = (k, v, o) => { try { return typeof sfx !== 'undefined' && sfx.fx(k, v, o); } catch (e) { return false; } };
  const vivo = e => e && e.active && !e.isDead;
  const esJefe = e => !!(e && ((e.def && e.def.boss) || e._ckJefe || e.isBoss));
  // el medio del dibujo del héroe (no el de la caja de los pies) y su alto visible
  const medida = S => {
    const p = S.player; let cab = 0.25, pie = 0.75;
    try { const m = window.CK_ESCENA && CK_ESCENA.medir ? CK_ESCENA.medir(p.frame) : null; if (m) { cab = m.cab; pie = m.pie; } } catch (e) {}
    const H = p.displayHeight || 40, top = p.y - p.originY * H;
    return { x: p.x, y: top + (cab + pie) / 2 * H, alto: Math.max(14, (pie - cab) * H) };
  };
  const centro = S => { const m = medida(S); return { x: m.x, y: m.y }; };
  const ADD = () => Phaser.BlendModes.ADD;
  const PROF = 29000;   // los efectos van arriba del mundo (como los globitos de las escenas)

  // ------------------------------------------------------------------ piezas
  const chispas = (S, x, y, n, cols, o = {}) => {
    for (let i = 0; i < n; i++) {
      const a = o.ang != null ? o.ang + (Math.random() - 0.5) * (o.abre || Math.PI) : Math.random() * Math.PI * 2;
      const v = (o.v0 || 60) + Math.random() * ((o.v1 || 160) - (o.v0 || 60));
      const t = (o.t0 || 180) + Math.random() * ((o.t1 || 360) - (o.t0 || 180));
      const s = (Math.random() < 0.3 ? 2 : 1) * (o.s || 1.5);
      const q = S.add.rectangle(x, y, s, s, cols[i % cols.length]).setDepth(PROF + 2).setBlendMode(ADD());
      const k = t / 1000;
      S.tweens.add({ targets: q, x: x + Math.cos(a) * v * k, y: y + Math.sin(a) * v * k + (o.g || 0) * k * k / 2, alpha: 0, duration: t, ease: 'Quad.easeOut', onComplete: () => q.destroy() });
    }
  };
  const destello = (S, x, y, col, r, ms) => {
    const st = S.add.star(x, y, 4, r * 0.18, r, col).setDepth(PROF + 3).setBlendMode(ADD()).setScale(0.3).setAlpha(1);
    S.tweens.add({ targets: st, scale: 1.2, alpha: 0, angle: 45, duration: ms || 170, ease: 'Quad.easeOut', onComplete: () => st.destroy() });
  };
  const anillo = (S, x, y, col, r0, r1, ms, grosor) => {
    const e = S.add.ellipse(x, y, r0 * 2, r0 * 2.1).setStrokeStyle(grosor || 2, col, 1).setDepth(PROF + 1).setBlendMode(ADD());
    S.tweens.add({ targets: e, scaleX: r1 / r0, scaleY: r1 / r0, alpha: 0, duration: ms, ease: 'Quad.easeOut', onComplete: () => e.destroy() });
  };
  // hacia dónde mira el héroe
  const mira = S => {
    const fv = S.facingV || (S.facingDirection === 'up' || S.facingDirection === 'down' ? S.facingDirection : null);
    if (fv === 'up') return -Math.PI / 2;
    if (fv === 'down') return Math.PI / 2;
    return S.player.flipX ? Math.PI : 0;
  };

  // ------------------------------------------------------------------ la guardia de la espada
  const guardiaEspada = S => {
    const m = medida(S), c = { x: m.x, y: m.y }, a = mira(S), r = Math.max(12, m.alto * 0.62);
    const g = S.add.graphics().setDepth(PROF + 1).setBlendMode(ADD());
    g.lineStyle(3, 0xffd36a, 0.9); g.beginPath(); g.arc(0, 0, r, a - 1.0, a + 1.0, false); g.strokePath();
    g.lineStyle(1.5, 0xffffff, 1); g.beginPath(); g.arc(0, 0, r - 2, a - 0.8, a + 0.8, false); g.strokePath();
    g.setPosition(c.x, c.y).setScale(0.8);
    S.tweens.add({ targets: g, scale: 1.12, duration: 340, ease: 'Quad.easeOut' });
    S.tweens.add({ targets: g, alpha: 0, delay: 180, duration: 200, onComplete: () => g.destroy() });
    destello(S, c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, 0xffffff, 9, 220);
    chispas(S, c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, 9, COL.espada, { ang: a, abre: 1.8, v0: 40, v1: 120, t0: 180, t1: 320, s: 2 });
  };

  // ------------------------------------------------------------------ el campo / el aura (siguen al héroe mientras dura)
  let vivoFx = null;
  const terminarFx = (S, rapido) => {
    const f = vivoFx; if (!f) return;
    vivoFx = null;
    S.events.off('postupdate', f.seguir);
    const objs = f.objs.filter(o => o && o.active);
    S.tweens.add({ targets: objs, alpha: 0, duration: rapido ? 120 : 220, onComplete: () => objs.forEach(o => o.destroy()) });
  };
  const campo = (S, t) => {
    terminarFx(S, true);
    const p = S.player, cols = COL[t], blanco = t === 'aura';
    const m = medida(S), c = { x: m.x, y: m.y };
    const rx = m.alto * (blanco ? 0.6 : 0.62), ry = m.alto * (blanco ? 0.66 : 0.7);
    // el contorno del dibujo encendido (cuatro copias corridas un píxel, detrás del héroe)
    const sil = [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([dx, dy]) => {
      const s = S.add.sprite(p.x, p.y, p.texture.key, p.frame.name).setOrigin(p.originX, p.originY).setScale(p.scaleX, p.scaleY)
        .setFlipX(p.flipX).setTintFill(cols[0]).setBlendMode(ADD()).setAlpha(0).setDepth(p.depth - 1);
      s._dx = dx * 1.2; s._dy = dy * 1.2; return s;
    });
    // celeste: colores normales (con ADD sobre el pasto claro se lavaba a blanco); blanca: ADD, que brille
    const burbuja = S.add.ellipse(c.x, c.y, rx * 2, ry * 2, blanco ? cols[2] : 0x38bdf8, blanco ? 0.1 : 0.2).setDepth(PROF);
    const borde = S.add.ellipse(c.x, c.y, rx * 2, ry * 2).setStrokeStyle(2, blanco ? cols[1] : 0x22b8f0, 0.95).setDepth(PROF + 1);
    if (blanco) { burbuja.setBlendMode(ADD()); borde.setBlendMode(ADD()); }
    const motas = [];
    for (let i = 0; i < (blanco ? 6 : 5); i++) motas.push(S.add.rectangle(c.x, c.y, 2, 2, cols[i % 2 ? 0 : 3]).setBlendMode(ADD()).setDepth(PROF + 2).setAlpha(0));
    const objs = sil.concat([burbuja, borde]).concat(motas);
    [burbuja, borde].forEach(o => o.setScale(0.6).setAlpha(0));
    S.tweens.add({ targets: [burbuja, borde], scale: 1, alpha: { from: 0, to: 1 }, duration: 70, ease: 'Back.easeOut' });
    sil.forEach(s => S.tweens.add({ targets: s, alpha: blanco ? 0.9 : 0.85, duration: 60 }));
    motas.forEach(m => S.tweens.add({ targets: m, alpha: 1, duration: 120 }));
    const t0 = S.time.now;
    const seguir = () => {
      if (!p.active) return terminarFx(S, true);
      const q = centro(S), k = (S.time.now - t0) / 1000;
      sil.forEach(s => {
        if (!s.active) return;
        if (s.texture.key !== p.texture.key || s.frame.name !== p.frame.name) s.setTexture(p.texture.key, p.frame.name);
        s.setPosition(p.x + s._dx, p.y + s._dy).setFlipX(p.flipX).setScale(p.scaleX, p.scaleY).setDepth(p.depth - 1);
      });
      burbuja.setPosition(q.x, q.y); borde.setPosition(q.x, q.y);
      const lat = 1 + Math.sin(k * 26) * 0.035; borde.setScale(lat, lat);
      motas.forEach((m, i) => {
        const a = k * (blanco ? 4 : 6) + i * Math.PI * 2 / motas.length;
        const sube = blanco ? ((k * 40 + i * 9) % (ry * 1.6)) : 0;
        m.setPosition(q.x + Math.cos(a) * rx * 0.95, q.y + Math.sin(a) * ry * 0.95 - sube);
      });
      if (S.time.now > (S.parryUntil || 0) + 40 && S.time.now - t0 > 120) terminarFx(S);
    };
    S.events.on('postupdate', seguir);
    vivoFx = { objs, seguir, c, rx, ry, cols };
  };

  // ------------------------------------------------------------------ C: la guardia
  const pp0 = P.performParry;
  if (pp0) P.performParry = function () {
    const antes = this.parryReadyAt, n0 = this.children ? this.children.list.length : 0;
    const r = pp0.apply(this, arguments);
    if (this.parryReadyAt === antes || !this.player) return r;          // no se activó (espera, sin aguante...)
    // el desvío corre también antes del paso de física: si no, el choque con el cuerpo se come la flecha primero
    if (!this._ckParadaPre && this.events) {
      this._ckParadaPre = true;
      const S = this;
      this.events.on('preupdate', () => { try { if (S.player && S.time && S.time.now <= (S.parryUntil || 0) && !S.isGamePaused) desviar(S); } catch (e) {} });
    }
    try {
      // fuera el anillo celeste de antes
      const L = this.children.list;
      for (let i = L.length - 1; i >= n0; i--) { const o = L[i]; if (o && o.type === 'Ellipse' && o.strokeColor === 0xbfdbfe) { this.tweens.killTweensOf(o); o.destroy(); } }
      const t = tipo(this);
      if (t === 'espada') guardiaEspada(this);
      else { campo(this, t); son(t === 'aura' ? 'ck_parada_aura' : 'ck_parada_campo', t === 'aura' ? 0.45 : 0.5, { rate: t === 'aura' ? 1.15 : 1.1, minGap: 200 }); }
    } catch (e) { console.warn('[parada]', e); }
    return r;
  };

  // ------------------------------------------------------------------ el golpe parado
  const masCerca = (S, radio) => {
    const c = centro(S); let best = null, bd = radio;
    if (S.enemies) S.enemies.getChildren().forEach(e => { if (!vivo(e)) return; const d = Phaser.Math.Distance.Between(e.x, e.y, c.x, c.y); if (d < bd) { bd = d; best = e; } });
    return best;
  };
  const despedir = (S, e) => {
    if (!vivo(e) || !e.body) return;
    const c = centro(S), a = Math.atan2(e.y - c.y, e.x - c.x);
    const jefe = esJefe(e);
    try { if (!jefe && window.CK_ROLES && CK_ROLES.aturdir) CK_ROLES.aturdir(S, e, ATURDE); } catch (er) {}
    e.attackCooldown = Math.max(e.attackCooldown || 0, S.time.now + (jefe ? 900 : ATURDE + 500));
    const HP = window.CK_HEROES_PEDIDOS;
    if (HP && HP.empuje) HP.empuje(S, e, a, jefe ? EMPUJE * 0.6 : EMPUJE, 300);   // (empuje achica solo el de los jefes)
    else e.body.setVelocity(Math.cos(a) * EMPUJE * (jefe ? 0.25 : 1), Math.sin(a) * EMPUJE * (jefe ? 0.25 : 1));
  };
  const tp0 = P.tryParry;
  if (tp0) P.tryParry = function () {
    const quien = this.player ? masCerca(this, RADIO_ATACANTE) : null;
    const r = tp0.apply(this, arguments);
    if (!r || !this.player) return r;
    try {
      const t = tipo(this), c = centro(this);
      if (t === 'espada') {
        const a = quien ? Math.atan2(quien.y - c.y, quien.x - c.x) : mira(this);
        const ra = Math.max(12, medida(this).alto * 0.55), x = c.x + Math.cos(a) * ra, y = c.y + Math.sin(a) * ra;
        destello(this, x, y, 0xffffff, 22, 220);
        destello(this, x, y, 0xffd36a, 14, 300);
        chispas(this, x, y, 28, COL.espada, { ang: a, abre: 2.6, v0: 80, v1: 240, t0: 260, t1: 520, g: 260, s: 2 });
        chispas(this, x, y, 10, [0xffffff], { v0: 30, v1: 100, t0: 140, t1: 240, s: 2 });
        anillo(this, x, y, 0xfff1b8, 5, 26, 260, 2);
        son('ck_parada_espada', 0.85, { minGap: 80 });
      } else {
        const f = vivoFx, cols = COL[t];
        anillo(this, c.x, c.y, cols[1], 16, 48, 320, 3);
        anillo(this, c.x, c.y, cols[0], 12, 34, 240, 1.5);
        chispas(this, c.x, c.y, 16, cols, { v0: 50, v1: 140, t0: 200, t1: 380 });
        if (f) f.objs.forEach(o => { if (o && o.active && o.type === 'Ellipse') this.tweens.add({ targets: o, alpha: 1, duration: 60, yoyo: true }); });
        son(t === 'aura' ? 'ck_parada_aura' : 'ck_parada_campo_golpe', 0.85, { rate: t === 'aura' ? 0.9 : 1, minGap: 80 });
      }
      if (quien) despedir(this, quien);
    } catch (e) { console.warn('[parada]', e); }
    return r;
  };

  // ------------------------------------------------------------------ desviar proyectiles
  const desviar = S => {
    const g = S.enemyShots; if (!g || !S.projectiles || !S.player || S.isDead) return;
    const ls = g.getChildren(); if (!ls.length) return;
    const t = tipo(S), c = centro(S);
    // la caja que la flecha tocaría (lo visible del héroe junto con su cuerpo físico), un poco agrandada:
    // se desvía justo antes del choque, cuando ya está pegada a la espada o a la burbuja
    let U;
    try { U = window.CK_HITBOXES && CK_HITBOXES.carne ? CK_HITBOXES.carne(S, S.player) : null; } catch (e) { U = null; }
    const B = S.player.body;
    if (B) U = U ? { x0: Math.min(U.x0, B.x), x1: Math.max(U.x1, B.x + B.width), y0: Math.min(U.y0, B.y), y1: Math.max(U.y1, B.y + B.height) }
      : { x0: B.x, x1: B.x + B.width, y0: B.y, y1: B.y + B.height };
    if (!U) return;
    for (const sh of ls.slice()) {
      if (!sh.active || !sh.body || sh._ckDesviado) continue;
      const v = sh.body.velocity, vel = Math.max(120, Math.hypot(v.x, v.y));
      if (v.x * (c.x - sh.x) + v.y * (c.y - sh.y) <= 0) continue;          // ya se aleja: no es para nosotros
      const dt = Math.min(0.12, Math.max(0.02, ((S.game && S.game.loop && S.game.loop.delta) || 16) / 1000));
      const m = 8 + vel * dt * 2, b = sh.body;                                // ~2 cuadros de vuelo de margen
      if (!(b.x + b.width > U.x0 - m && b.x < U.x1 + m && b.y + b.height > U.y0 - m && b.y < U.y1 + m)) continue;
      let a;
      if (t === 'espada') {
        // vuelve contra quien la tiró: la bestia más cercana del lado de donde venía
        const atras = Math.atan2(-v.y, -v.x); let best = null, bd = 520;
        S.enemies.getChildren().forEach(e => {
          if (!vivo(e)) return;
          const d = Phaser.Math.Distance.Between(e.x, e.y, c.x, c.y), ae = Math.atan2(e.y - c.y, e.x - c.x);
          if (d < bd && Math.abs(Phaser.Math.Angle.Wrap(ae - atras)) < 1.0) { bd = d; best = e; }
        });
        a = best ? Math.atan2(best.y - sh.y, best.x - sh.x) : atras;
      } else {
        // rebota en la burbuja como en un espejo curvo: de frente vuelve por donde vino
        const nx = sh.x - c.x, ny = sh.y - c.y, nl = Math.hypot(nx, ny) || 1, ux = nx / nl, uy = ny / nl;
        const dot = v.x * ux + v.y * uy;
        a = Math.atan2(v.y - 2 * dot * uy, v.x - 2 * dot * ux);
      }
      const fx = b.center.x, fy = b.center.y;
      g.remove(sh);
      S.projectiles.add(sh);
      sh._ckDesviado = true; sh.homing = 0;
      try { sh.body.setAllowGravity(false); } catch (e) {}
      const k = t === 'espada' ? 1.35 : 1.15;
      sh.setVelocity(Math.cos(a) * vel * k, Math.sin(a) * vel * k);
      sh.setRotation(a);
      try { sh.setTint(t === 'espada' ? 0xfff2b0 : t === 'campo' ? 0xa5f3fc : 0xffffff); } catch (e) {}
      if (t === 'espada') {
        destello(S, fx, fy, 0xffffff, 10, 140);
        chispas(S, fx, fy, 12, COL.espada, { ang: a, abre: 1.8, v0: 60, v1: 170, t0: 140, t1: 300, g: 200 });
        son('ck_desvio', 0.8, { minGap: 60 });
      } else {
        anillo(S, fx, fy, COL[t][1], 4, 18, 220, 2);
        chispas(S, fx, fy, 8, COL[t], { v0: 40, v1: 110, t0: 160, t1: 280 });
        son('ck_parada_campo_golpe', 0.45, { rate: 1.5, minGap: 60 });
      }
      S.createFloatingText && S.createFloatingText(S.player.x, S.player.y - 44, '¡DESVIADO!', t === 'espada' ? 0xfff1b8 : 0xbae6fd);
      if (S.maxStamina) { S.stamina = Math.min(S.maxStamina, (S.stamina || 0) + 8); S.updateStaminaBar && S.updateStaminaBar(); }
    }
  };
  const up0 = P.update;
  P.update = function () {
    try { if (this.gameStarted && !this.isGamePaused && this.player && this.time && this.time.now <= (this.parryUntil || 0)) desviar(this); } catch (e) { if (!P._ckParAv) { P._ckParAv = 1; console.warn('[parada]', e); } }
    return up0.apply(this, arguments);
  };

  window.CK_PARADA = { TIPO, tipo, desviar, campo, guardiaEspada, ATURDE };
})();
