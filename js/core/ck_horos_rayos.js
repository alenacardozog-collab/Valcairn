'use strict';
/* Los rayos de Horos (04/12, pedido del dueño: "a Horos le cambiaremos el poder que carga un relámpago y cae desde el cielo:
   ahora que haga la animación que levanta el báculo, lo podemos dejar un segundo cargando, vemos que partículas de
   electricidad entran en el báculo y luego lanza el trueno de frente; éste, si lo dejamos cargado, impacta en los enemigos y
   salta entre enemigos, impactando a varios, máximo 5. Hacelo con pixelfx. También el poder que tiene un aura en el piso y
   empiezan a caer relámpagos del cielo al azar entre los enemigos que tenemos cerca: hacé los relámpagos más detallados con
   pixelfx, que se vean más partículas y demás").
   EL TRUENO (la habilidad de base de Horos, b_trueno: performThunder → updateThunderCharge → thunderStrike):
   - Levanta el báculo (wizard_thunder_raise) y carga hasta 1 s (CARGA; "Carga rápida" la acorta): chispas eléctricas
     (los colores de pixelfx: VOLT y PLASMA) vienen de alrededor y entran en la punta del báculo, con arquitos que saltan
     hasta ella; la bola de la punta crece. Lleno: estallido de chispas, el sonido y una marca chispeante debajo de la bestia
     a la que va a pegar.
   - Al soltar, Horos estira el báculo y el rayo sale DE FRENTE (hacia donde mira o hacia donde apretás): pega a la primera
     bestia en la línea (hasta 200 px; 2 de daño). Si no hay ninguna, el rayo llega hasta el final y se deshace en chispas.
   - CARGADO (1 s o más): pega 3 a la primera y SALTA de bestia en bestia (la más cerca que todavía no tocó, hasta 120 px),
     hasta 5 en total, 2 a cada una. Con "Rayo en cadena" del árbol, sin cargar también salta a dos más.
   - Los rayos se dibujan como los de pixelfx (github.com/patch-gg/pixelfx, licencia MIT, Patch y Hugo Duprez; el trazo
     sale de su _lib.js de los rayos): zigzag por desplazamiento del punto medio con ramas que se abren y afinan, entintado en
     tres capas (halo violeta, cuerpo azul, alma blanca) píxel por píxel, que se vuelve a trazar cada dos cuadros, zumba y se
     corta titilando. En cada golpe, el chispazo de pixelfx (chispa_rayo, zap-hit) girado desde donde viene el rayo, chispas
     que saltan y caen, y luz. El golpe va a damageEnemy como 'rayo' (no como 'trueno': ck_vfx.js le pondría a cada bestia
     un relámpago que cae del cielo, y este rayo es de frente); el aturdir de "Carga rápida" lo hace acá.
   LA TORMENTA ELÉCTRICA (tormenta, del árbol): cada rayo que cae (ck_habilidades_equipo.js v4 llama a rayoCielo) es el de
   pixelfx (pfx_trueno, lightning-strike, con su copia que suma luz), con el anillo del trueno en el piso (pfx_trueno_onda),
   chispas, brasas, humo, una quemadura en el piso que se apaga y un temblor chico; mientras dura, chispas que suben y
   arquitos que corren por el aura.
   v2 (04/12, noche, "deja que lo podamos dejar cargado: entre más, más enemigos impacta"): la carga sigue después del
   primer segundo, por escalones: lleno (1 s) salta a 3 bestias, a los 2 s a 5 y a los 3 s a 8. Cada escalón estalla más
   fuerte y más agudo, suma bolitas que giran alrededor de la piedra (una por bestia) y marca debajo de cada bestia a la
   que va a llegar; los escalones 2 y 3 gastan 12 de maná cada uno (si no alcanza, no sube: "Sin maná para más") y dejan
   más espera (0,6 s, 1,5 s y 2,8 s más). Se suelta solo a los 4,6 s.
   Borrar la línea de index.html deja el trueno de antes (el del cielo). */
(function () {
  if (typeof MainGameScene === 'undefined' || typeof Phaser === 'undefined') return;
  const P = MainGameScene.prototype;
  const VX = () => window.CK_VFX, HB = () => window.CK_HABILIDADES, EQ = () => window.CK_EQUIPO;
  const R = (a, b) => a + Math.random() * (b - a);
  const vivo = e => e && e.active && !e.isDead;
  const son = (k, v, o) => { try { return sfx.fx(k, v, o); } catch (e) { return false; } };
  const luz = (x, y, c, r, ms) => { try { window.CK_LUZ && CK_LUZ.agregar({ x, y, c, r, f: 1, ms, curva: 'cae' }); } catch (e) {} };
  const fx = (S, k, x, y, o) => { const V = VX(); return V && V.fx ? V.fx(S, k, x, y, o || {}) : null; };
  const pie = o => (o.body ? { x: o.body.center.x, y: o.body.bottom } : { x: o.x, y: o.y + 12 });
  const centro = e => ({ x: e.body ? e.body.center.x : e.x, y: e.body ? e.body.center.y - 2 : e.y - 4 });

  const CARGA = 1000, MINIMO = 200, AUTO = 4600, ALCANCE = 200, SALTO = 120, MAX = 8;
  // (v2, 04/12: "deja que lo podamos dejar cargado: entre más, más enemigos impacta") los escalones de la carga: a partir de
  // CARGA (1 s, menos con "Carga rápida") cada escalón más pega a más bestias y gasta un poco más de maná
  const ESCALON = [0, 1, 2, 3];                        // en segundos de carga después del primero: 1 s, 2 s, 3 s
  const BESTIAS = [1, 3, 5, 8];                        // suelto (0), y los tres escalones de carga
  const EXTRA_MANA = 12;                               // lo que gasta cada escalón nuevo (si no alcanza, no sube)
  const RECARGA = [0, 600, 1500, 2800];                // espera de más según el escalón (las fuertes recargan más)
  const DANO = { suelto: 2, primero: 3, salto: 2 };
  const rg = (S, id) => { try { const H = HB(); return H && H.rg ? H.rg(S, id) : 0; } catch (e) { return 0; } };

  // ================================================================== el rayo de pixelfx (trazo y tinta)
  const VOLT = [0x120a33, 0x2a1b78, 0x4630c0, 0x5a62f0, 0x58a6ff, 0x9ed8ff, 0xe4f6ff, 0xffffff];
  const PLASMA = [0xffffff, 0xc8f8ff, 0x7ff3ff, 0x1ab8e6];
  /** zigzag de pixelfx: desplazamiento del punto medio hasta tramos de ~3 px, con ramas que se abren y afinan (dos niveles). */
  const zigzag = (x0, y0, x1, y1, jag, forks, w, depth) => {
    jag = jag == null ? 0.3 : jag; forks = forks == null ? 0.35 : forks; w = w || 1; depth = depth || 0;
    const out = [], L = Math.hypot(x1 - x0, y1 - y0);
    let pts = [[x0, y0], [x1, y1]], off = L * jag;
    while (pts.length < 2 + L / 3) {
      const nx = [pts[0]];
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[i + 1], l = Math.hypot(bx - ax, by - ay) || 1, o = R(-off, off);
        nx.push([(ax + bx) / 2 + (-(by - ay) / l) * o, (ay + by) / 2 + ((bx - ax) / l) * o], [bx, by]);
      }
      pts = nx; off *= 0.52;
    }
    out.push({ pts, w });
    if (depth < 2) for (let i = 2; i < pts.length - 3; i++) {
      if (Math.random() < forks / (1 + depth) / Math.max(4, pts.length / 6)) {
        const [ax, ay] = pts[i], [bx, by] = pts[Math.min(pts.length - 1, i + 3)];
        const a = Math.atan2(by - ay, bx - ax) + (Math.random() < 0.5 ? -1 : 1) * R(0.35, 0.9), l = (L - (i / pts.length) * L) * R(0.25, 0.55);
        zigzag(ax, ay, ax + Math.cos(a) * l, ay + Math.sin(a) * l, jag * 1.1, forks, w * 0.55, depth + 1).forEach(q => out.push(q));
      }
    }
    return out;
  };
  /** arqueado: se sale de la recta "bow" px en el medio (como bowed de pixelfx) */
  const arqueado = (x0, y0, x1, y1, bow, jag, forks) => {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    const mx = (x0 + x1) / 2 + nx * bow + R(-2, 2), my = (y0 + y1) / 2 + ny * bow;
    const a = zigzag(x0, y0, mx, my, jag, forks), b = zigzag(mx, my, x1, y1, jag, forks);
    return [{ pts: a[0].pts.concat(b[0].pts.slice(1)), w: 1 }].concat(a.slice(1), b.slice(1));
  };
  /** la tinta: cada píxel una vez, el nivel más alto gana (halo violeta, cuerpo azul, alma blanca); y un brillo que suma luz */
  const MARCA = new Map();
  const tinta = (g, ga, rayo, a, k) => {
    MARCA.clear();
    // (las claves, relativas a la esquina del rayo: en el mundo hay x de más de 100.000)
    let ox = 1e9, oy = 1e9; rayo.forEach(q => q.pts.forEach(([x, y]) => { if (x < ox) ox = x; if (y < oy) oy = y; }));
    ox = Math.floor(ox) - 8; oy = Math.floor(oy) - 8;
    const marca = (x, y, l) => { const X = Math.floor(x) - ox, Y = Math.floor(y) - oy; if (X < 0 || Y < 0 || X >= 4096 || Y >= 4096) return; const key = X * 4096 + Y, v = MARCA.get(key) || 0; if (l > v) MARCA.set(key, l); };
    const sello = (x, y, r, l) => {
      if (r <= 0.5) return marca(Math.round(x), Math.round(y), l);
      const r2 = r * r;
      for (let py = Math.floor(y - r); py <= Math.ceil(y + r); py++) { const dy = py + 0.5 - y; for (let px = Math.floor(x - r); px <= Math.ceil(x + r); px++) { const dx = px + 0.5 - x; if (dx * dx + dy * dy <= r2) marca(px, py, l); } }
    };
    rayo.forEach(q => {
      const p = q.pts, w = q.w * k;
      for (let i = 0; i < p.length - 1; i++) {
        const [ax, ay] = p[i], [bx, by] = p[i + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
        for (let j = 0; j <= n; j++) {
          const x = ax + (bx - ax) * j / n, y = ay + (by - ay) * j / n;
          sello(x, y, 2.3 * w, 1);
          sello(x, y, 1.1 * w, 2);
          if (w >= 0.5) marca(x, y, 3);
        }
      }
    });
    const COL = [0, VOLT[2], VOLT[4], q => q], ALF = [0, 0.6, 0.95, 1];
    for (let l = 1; l <= 3; l++) {
      g.fillStyle(l === 3 ? (a > 0.85 ? 0xffffff : VOLT[6]) : COL[l], Math.min(1, ALF[l] * a));
      MARCA.forEach((v, key) => { if (v === l) g.fillRect(ox + Math.floor(key / 4096), oy + (key % 4096), 1, 1); });
    }
    if (ga) {
      ga.lineStyle(5 * k, VOLT[4], 0.16 * a);
      rayo.slice(0, 1).forEach(q => { ga.beginPath(); ga.moveTo(q.pts[0][0], q.pts[0][1]); q.pts.forEach(([x, y]) => ga.lineTo(x, y)); ga.strokePath(); });
    }
  };
  /** un rayo vivo de A a B: destello fuerte, zumbido que se retraza cada dos cuadros y corte titilando (como pixelfx) */
  const arco = (S, x0, y0, x1, y1, o) => {
    o = o || {};
    const vive = o.vive || 260, corte = o.corte || 140, k = o.k || 1, t0 = S.time.now;
    const prof = o.prof != null ? o.prof : Math.max(y0, y1) + 40;
    const g = S.add.graphics().setDepth(prof), ga = S.add.graphics().setDepth(prof + 1).setBlendMode(Phaser.BlendModes.ADD);
    let rayo = null, ult = -99;
    const trazar = () => { rayo = o.bow ? arqueado(x0, y0, x1, y1, o.bow * R(0.7, 1.2), 0.24, o.forks == null ? 0.4 : o.forks) : zigzag(x0, y0, x1, y1, o.jag == null ? 0.28 : o.jag, o.forks == null ? 0.35 : o.forks); };
    const ev = S.time.addEvent({ delay: 16, loop: true, callback: () => {
      const t = (S.time.now - t0) / ((window.CK_HOROS_RAYOS && CK_HOROS_RAYOS.lento) || 1);   // (lento: para mirarlo en las pruebas)
      if (t > vive + corte || !g.active) { ev.remove(); g.destroy(); ga.destroy(); return; }
      if (t - ult >= 33) { ult = t; trazar(); }
      let a;
      if (t < 100) a = [1, 0.6, 1, 1, 0.7, 1][Math.floor(t / 17)] || 1;
      else if (t < vive) a = 0.78 + 0.22 * Math.sin(t * 0.061) * Math.sin(t * 0.023);
      else { const b = (t - vive) / corte; a = (1 - b) * (Math.floor(t / 17) % 3 === 1 ? 0.45 : 1); }
      g.clear(); ga.clear();
      tinta(g, ga, rayo, a, k);
    } });
    return { g, ga, ev };
  };

  // ================================================================== chispas (pixelfx: PLASMA, con gravedad y roce)
  const PART = [];
  let capa = null;
  const capaDe = S => { if (!capa || !capa.active || capa.scene !== S) capa = S.add.graphics().setDepth(29990).setBlendMode(Phaser.BlendModes.ADD); return capa; };
  const chispa = o => { if (PART.length > 400) PART.shift(); PART.push(Object.assign({ vx: 0, vy: 0, g: 380, fr: 0.04, t: 0, vida: 420, c: PLASMA[1], s: 1, hacia: null }, o)); };
  const chispas = (S, x, y, n, o) => {
    o = o || {}; capaDe(S);
    for (let i = 0; i < n; i++) {
      const a = o.ang != null ? o.ang + R(-(o.abre || 1.2), o.abre || 1.2) : R(0, Math.PI * 2), v = R(o.v0 || 60, o.v1 || 170);
      chispa({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.sube || 40), vida: R(220, o.vida || 520), c: PLASMA[Math.floor(R(0, PLASMA.length))], s: Math.random() < 0.25 ? 2 : 1, g: o.g == null ? 380 : o.g });
    }
  };
  const brasas = (S, x, y, n) => { capaDe(S); for (let i = 0; i < n; i++) { const a = R(-Math.PI * 0.9, -Math.PI * 0.1); chispa({ x, y, vx: Math.cos(a) * R(30, 90), vy: Math.sin(a) * R(40, 110), vida: R(500, 900), c: [0xffd27a, 0xff9a3a, 0xff6a2a][Math.floor(R(0, 3))], g: 160, fr: 0.02 }); } };
  const moverChispas = (S, dt) => {
    if (!PART.length) { if (capa && capa.active) capa.clear(); return; }
    const c = capaDe(S); c.clear();
    const k = dt / 1000;
    for (let i = PART.length - 1; i >= 0; i--) {
      const p = PART[i]; p.t += dt;
      if (p.t >= p.vida) { PART.splice(i, 1); continue; }
      const x0 = p.x, y0 = p.y;
      if (p.hacia) {                                    // las que entran al báculo: van hacia la punta, cada vez más rápido
        const h = p.hacia, dx = h.x - p.x, dy = h.y - p.y, d = Math.hypot(dx, dy) || 1, v = 40 + 900 * (p.t / p.vida);
        if (d < 3) { PART.splice(i, 1); continue; }
        p.x += dx / d * Math.min(d, v * k); p.y += dy / d * Math.min(d, v * k);
      } else {
        const f = Math.pow(1 - p.fr, dt / 16); p.vx *= f; p.vy *= f; p.vy += p.g * k;
        p.x += p.vx * k; p.y += p.vy * k;
      }
      const e = p.t / p.vida, al = e < 0.7 ? 1 : 1 - (e - 0.7) / 0.3;
      c.lineStyle(p.s, p.c, al); c.beginPath(); c.moveTo(Math.round(x0), Math.round(y0)); c.lineTo(Math.round(p.x), Math.round(p.y)); c.strokePath();
      c.fillStyle(0xffffff, al * 0.9); c.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
    }
  };

  // ================================================================== a quién le pega
  const dirDe = S => { const H = HB(); try { if (H && H.dirV) { const d = H.dirV(S); const l = Math.hypot(d[0], d[1]) || 1; return [d[0] / l, d[1] / l]; } } catch (e) {} return [S.player.flipX ? -1 : 1, 0]; };
  const bestias = S => (S.enemies ? S.enemies.getChildren().filter(vivo) : []);
  const enLinea = (S, x, y, d, max) => {
    let mejor = null, mb = 1e9;
    bestias(S).forEach(e => {
      const c = centro(e), vx = c.x - x, vy = c.y - y, a = vx * d[0] + vy * d[1], q = Math.abs(vx * d[1] - vy * d[0]);
      const ancho = 16 + (e.body ? Math.min(20, e.body.width / 2) : 8);
      if (a > 4 && a < max && q < ancho && a < mb) { mb = a; mejor = e; }
    });
    return mejor;
  };
  const siguiente = (S, desde, ya) => {
    const c0 = centro(desde); let mejor = null, md = SALTO;
    bestias(S).forEach(e => { if (ya.indexOf(e) >= 0) return; const c = centro(e), d = Math.hypot(c.x - c0.x, c.y - c0.y); if (d < md) { md = d; mejor = e; } });
    return mejor;
  };

  // ================================================================== el golpe en cada bestia
  const golpe = (S, e, dano, sx, sy) => {
    if (!vivo(e)) return;
    const c = centro(e), ang = Math.atan2(c.y - sy, c.x - sx);
    // el chispazo de pixelfx (zap-hit): su cola viene de la izquierda → se gira hacia donde viene el rayo
    fx(S, 'chispa_rayo', c.x, c.y, { escala: 0.75, suma: true, giro: ang, prof: Math.round(c.y) + 45 });
    chispas(S, c.x, c.y, 12, { ang: ang + Math.PI, abre: 1.4, v0: 50, v1: 160 });
    luz(c.x, c.y, [170, 215, 255], 90, 260);
    if (e.setTint) { e.setTintFill ? e.setTintFill(0xe4f6ff) : e.setTint(0x9ed8ff); S.time.delayedCall(70, () => { if (e.active) { e.clearTint(); e.setTint(0x9ed8ff); } }); S.time.delayedCall(200, () => e.active && e.clearTint()); }
    // como rayo (sin el rayo que cae del cielo del impacto de 'trueno' de ck_vfx.js: el chispazo girado ya está acá)
    const V = VX(), I = V && V.IMPACTO, r0 = I && I.rayo, fa = S._ckFuente;
    S._ckFuente = 'rayo'; if (I) I.rayo = () => {};
    try { S.damageEnemy(e, dano, sx, sy); } catch (er) {} finally { S._ckFuente = fa; if (I) I.rayo = r0; }
    // "Carga rápida" del árbol: aturde, como el trueno de antes
    try { const cr = rg(S, 'carga'), EP = window.CK_EPICO; if (cr && vivo(e) && EP && EP.aturdir) EP.aturdir(S, e, 400 + 100 * cr); } catch (er) {}
  };

  // ================================================================== el lanzamiento
  const lanzar = (S, nivel) => {
    nivel = nivel === true ? 1 : nivel === false ? 0 : Math.max(0, Math.min(3, nivel | 0));
    const lleno = nivel >= 1;
    const p = S.player; if (!p || !p.active || S.isDead) return;
    S.lastThunderTime = S.time.now + RECARGA[nivel];
    const d = dirDe(S);
    if (Math.abs(d[0]) > 0.2) p.setFlipX(d[0] < 0);
    if (S.anims.exists('wizard_attack1')) { S._ckBaculo = 'violeta'; p.play('wizard_attack1'); }
    const k = Math.abs(p.scaleX) / 1.2;
    const sx = p.x + d[0] * 15 * k, sy = p.y - 10 * k + d[1] * 10 * k;
    const blanco = enLinea(S, sx, sy, d, ALCANCE);
    const fin = blanco ? centro(blanco) : { x: sx + d[0] * ALCANCE, y: sy + d[1] * ALCANCE };
    // sonido, luz, temblor
    son('thunder_strike', lleno ? 1 : 0.75, { rate: lleno ? 0.9 - nivel * 0.05 : 1.15 });
    if (lleno) son('ck_rayo', 0.5 + nivel * 0.12, { rate: 1.25 - nivel * 0.08 });
    luz(sx, sy, [190, 225, 255], lleno ? 170 : 120, 260);
    S.cameras.main.shake(lleno ? 180 : 90, lleno ? 0.006 : 0.0025);
    if (lleno) {
      const cam = S.cameras.main, fl = S.add.rectangle(cam.worldView.centerX, cam.worldView.centerY, cam.worldView.width + 60, cam.worldView.height + 60, 0xdbeafe, 0.14).setDepth(99990);
      S.tweens.add({ targets: fl, alpha: 0, duration: 180, onComplete: () => fl.destroy() });
      try { const V = VX(); V && V.frenar && V.frenar(S, 70, 0.2); } catch (e) {}
    }
    chispas(S, sx, sy, lleno ? 14 : 8, { ang: Math.atan2(d[1], d[0]), abre: 0.9, v0: 80, v1: 220, g: 200 });
    arco(S, sx, sy, fin.x, fin.y, { k: lleno ? 1.15 + nivel * 0.1 : 1, vive: lleno ? 280 + nivel * 40 : 220, forks: lleno ? 0.35 + nivel * 0.08 : 0.3 });
    if (!blanco) {
      S.time.delayedCall(60, () => { chispas(S, fin.x, fin.y, 10, { v0: 30, v1: 110 }); fx(S, 'chispa_rayo', fin.x, fin.y, { escala: 0.45, suma: true, giro: Math.atan2(d[1], d[0]), alfa: 0.8 }); });
    } else {
      S.time.delayedCall(45, () => golpe(S, blanco, lleno ? DANO.primero : DANO.suelto, sx, sy));
      const saltos = Math.min(MAX - 1, lleno ? BESTIAS[nivel] - 1 : rg(S, 'cadena') ? 2 : 0);
      if (saltos) {
        const ya = [blanco];
        let prev = blanco, i = 0;
        const saltar = () => {
          if (i >= saltos || !p.active) return;
          const nx = siguiente(S, prev, ya); if (!nx) return;
          ya.push(nx); i++;
          const a = centro(prev), b = centro(nx);
          arco(S, a.x, a.y, b.x, b.y, { k: 0.95, vive: 240, bow: R(-14, 14), forks: 0.4 });
          son('thunder_strike', 0.35, { rate: 1.4 + i * 0.08, minGap: 40 });
          S.time.delayedCall(40, () => golpe(S, nx, DANO.salto, a.x, a.y));
          prev = nx;
          S.time.delayedCall(95, saltar);
        };
        S.time.delayedCall(120, saltar);
      }
    }
    S.isInvulnerable = true;
    S.time.delayedCall(lleno ? 520 : 400, () => {
      S.isCastingThunder = false; S.isAttacking = false; S.isInvulnerable = false; S._ckBaculo = null;
      if (!S.isDead && p.active && S.playerHero === 'wizard') p.play('wizard_idle', true);
    });
  };

  // ================================================================== la carga: levanta el báculo y la electricidad entra en él
  const punta = (S, p) => { const k = Math.abs(p.scaleX) / 1.2, dir = p.flipX ? -1 : 1; return { x: p.x + dir * 8 * k, y: p.y - 18 * k }; };   // la piedra del báculo levantado (wizard_thunder_raise)
  const uc1 = P.updateThunderCharge;
  P.updateThunderCharge = function () {
    const c = this.thunderCharge; if (!c) return;
    if (this.playerHero !== 'wizard') return uc1.apply(this, arguments);
    const S = this, p = S.player;
    const end = () => {
      try { c.glow.destroy(); c.ring.destroy(); } catch (e) {}
      [c.hg, c.orbe].forEach(o => { try { o && o.destroy(); } catch (e) {} });
      try { sfx.fxStop('thunder_hold'); } catch (e) {}
      PART.forEach(q => { if (q.hacia === c.tip) q.vida = 0; });
      S.thunderCharge = null;
    };
    if (S.isDead || S._doorTransition) { end(); S.isCastingThunder = false; S.isAttacking = false; return; }
    const now = S.time.now, held = now - c.start;
    const cur = p.anims.currentAnim && p.anims.currentAnim.key;
    if (cur !== 'wizard_thunder_raise' && S.anims.exists('wizard_thunder_raise')) { p.play('wizard_thunder_raise'); p.anims.setProgress && p.anims.setProgress(1); }
    const keyDown = (S.keySpin && S.keySpin.isDown) || (S.keyUltimate && S.keyUltimate.isDown) || (S._thunderTestHold && held < S._thunderTestHold);
    if (!c.cg) c.cg = CARGA * (1 - 0.15 * Math.min(3, rg(S, 'carga')));   // "Carga rápida": 15% menos por punto
    const prog = Math.min(1, held / c.cg), lleno = held >= c.cg;
    // (v2) el escalón: 1 al llenarse, y uno más por cada segundo que se lo sigue cargando, si alcanza el maná
    c.esc = c.esc || 0;
    if (lleno) {
      const quiere = Math.min(3, 1 + Math.floor((held - c.cg) / 1000));
      if (quiere > c.esc) {
        if (c.esc === 0) c.esc = 1;
        else if ((S.stamina || 0) >= EXTRA_MANA) { S.stamina -= EXTRA_MANA; S.updateStaminaBar && S.updateStaminaBar(); c.esc++; c.subio = now; }
        else if (!c.sinMana) { c.sinMana = true; try { S.createFloatingText(p.x, p.y - 44, 'Sin maná para más', 0x9fb8ff); } catch (e) {} }
      }
    }
    const t = punta(S, p);
    c.tip = c.tip || { x: t.x, y: t.y }; c.tip.x = t.x; c.tip.y = t.y;
    if (!c.hg) { c.hg = S.add.graphics(); c.ultChispa = 0; c.ultArco = 0; c.orbe = fx(S, 'pfx_carga_rayo', t.x, t.y, { escala: 0.34, suma: true, alfa: 0.8, prof: p.depth + 3 }); }
    if (c.orbe && c.orbe.active) c.orbe.setPosition(t.x, t.y).setDepth(p.depth + 3);
    c.hg.setDepth(p.depth + 4);
    capaDe(S);
    // las chispas que entran al báculo: nacen alrededor y van a la punta, más cuanto más carga
    if (now - c.ultChispa > 30) {
      c.ultChispa = now;
      const n = 1 + Math.round(prog * 3);
      for (let i = 0; i < n; i++) { const a = R(0, Math.PI * 2), r = R(24, 46); chispa({ x: t.x + Math.cos(a) * r, y: t.y + Math.sin(a) * r * 0.8, hacia: c.tip, vida: R(260, 380), c: Math.random() < 0.5 ? PLASMA[2] : VOLT[5], s: Math.random() < 0.3 ? 2 : 1 }); }
    }
    // la bola de la punta y los arquitos que saltan hasta ella
    const g = c.glow, hg = c.hg; g.clear(); hg.clear();
    const fl = 0.85 + Math.random() * 0.3, r0 = (2 + prog * 3.5 + (lleno ? 1 : 0) + Math.max(0, c.esc - 1) * 1.3) * fl;
    g.fillStyle(VOLT[4], 0.14); g.fillCircle(t.x, t.y, r0 * 2.3);
    g.fillStyle(VOLT[5], 0.45); g.fillCircle(t.x, t.y, r0 * 1.7);
    hg.fillStyle(VOLT[2], 0.9); hg.fillRect(Math.round(t.x - r0), Math.round(t.y - r0 * 0.6), Math.round(r0 * 2), Math.round(r0 * 1.2)); hg.fillRect(Math.round(t.x - r0 * 0.6), Math.round(t.y - r0), Math.round(r0 * 1.2), Math.round(r0 * 2));
    hg.fillStyle(VOLT[5], 1); hg.fillRect(Math.round(t.x - r0 * 0.6), Math.round(t.y - r0 * 0.4), Math.round(r0 * 1.2), Math.round(r0 * 0.8));
    hg.fillStyle(0xffffff, 1); hg.fillRect(Math.round(t.x - 1), Math.round(t.y - 1), 2, 2);
    if (now - c.ultArco > 70 - prog * 40 && Math.random() < 0.35 + prog * 0.5) {
      c.ultArco = now;
      const a = R(0, Math.PI * 2), r = R(12, 22 + prog * 10);
      tinta(hg, g, zigzag(t.x + Math.cos(a) * r, t.y + Math.sin(a) * r * 0.85, t.x, t.y, 0.4, 0.2), R(0.7, 1), 0.55);
    }
    // lleno: estalla y queda zumbando; cada escalón nuevo estalla más fuerte y suena más agudo
    if (c.esc > (c.estallo || 0)) {
      c.estallo = c.esc; c.lleno = true; c.level = 3;
      const e = c.esc;
      chispas(S, t.x, t.y, 12 + e * 8, { v0: 60, v1: 160 + e * 40, sube: 20, g: 150 });
      fx(S, 'chispa_rayo', t.x, t.y, { escala: 0.4 + e * 0.12, suma: true, giro: R(0, 6.28) });
      if (e >= 2) fx(S, 'pfx_trueno_onda', p.x, p.y + 6, { escala: 0.25 + e * 0.08, suma: true, alfa: 0.7, prof: Math.round(p.y) - 2 });
      son('hz_rayo_escalon', 0.35 + e * 0.12, { rate: 0.9 + e * 0.12 }) || son('ice_cast', 0.5 + e * 0.08, { rate: 1.4 + e * 0.15 }); son('ck_rayo', 0.2 + e * 0.08, { rate: 1.5 + e * 0.1 });
      S.cameras.main.shake(60 + e * 30, 0.0015 + e * 0.0008);
      luz(t.x, t.y, [200, 230, 255], 100 + e * 30, 300);
    }
    // las bolitas que giran alrededor de la punta: una por cada bestia a la que va a llegar
    if (c.esc) {
      const nb = BESTIAS[c.esc];
      for (let i = 0; i < nb; i++) {
        const a = now / (260 - c.esc * 30) + i / nb * Math.PI * 2, rr = 9 + c.esc * 3;
        const bx = Math.round(t.x + Math.cos(a) * rr), by = Math.round(t.y + Math.sin(a) * rr * 0.55);
        hg.fillStyle(i % 2 ? PLASMA[2] : VOLT[5], 1); hg.fillRect(bx - 1, by - 1, 2, 2); hg.fillStyle(0xffffff, 1); hg.fillRect(bx, by, 1, 1);
      }
    }
    const rgf = c.ring; rgf.clear();
    if (lleno) {
      // (v2) la marca chispeante debajo de cada bestia a la que va a llegar (la primera en la línea y los saltos)
      if (!c.marcas || now - (c.marcasT || 0) > 120) {
        c.marcasT = now; c.marcas = [];
        const d = dirDe(S), k = Math.abs(p.scaleX) / 1.2, b = enLinea(S, p.x + d[0] * 15 * k, p.y - 10 * k + d[1] * 10 * k, d, ALCANCE);
        if (b) { c.marcas.push(b); let prev = b; while (c.marcas.length < BESTIAS[c.esc || 1]) { const nx = siguiente(S, prev, c.marcas); if (!nx) break; c.marcas.push(nx); prev = nx; } }
      }
      let fondo = 1e9;
      c.marcas.forEach((b, n) => {
        if (!vivo(b)) return;
        const f = pie(b), RR = (n ? 9 : 12) + (b.body ? b.body.width / 3 : 4); fondo = Math.min(fondo, f.y);
        for (let i = 0; i < 16; i++) { if ((i + Math.floor(now / 70)) % 3 === 0) continue; const a0 = i / 16 * Math.PI * 2 + now / 600, a1 = a0 + 0.3; rgf.lineStyle(1, Math.random() < 0.5 ? VOLT[5] : PLASMA[2], n ? 0.55 : 0.8); rgf.beginPath(); rgf.moveTo(f.x + Math.cos(a0) * RR, f.y + Math.sin(a0) * RR * 0.42); rgf.lineTo(f.x + Math.cos(a1) * RR, f.y + Math.sin(a1) * RR * 0.42); rgf.strokePath(); }
      });
      if (fondo < 1e9) rgf.setDepth(Math.round(fondo) - 2);
    }
    // soltar
    if ((!keyDown && held >= MINIMO) || held >= AUTO) {
      const esc = held >= c.cg ? Math.max(1, c.esc || 1) : 0; end();
      S._ckRayoNivel = esc;
      S.thunderStrike(esc ? 3 : 1);
    }
  };
  // el rayo: con nivel 2 o 3 (cargado) o 1 (suelto); lo usan también las pruebas
  const ts1 = P.thunderStrike;
  P.thunderStrike = function (level) {
    if (this.playerHero !== 'wizard') return ts1.apply(this, arguments);
    const nv = this._ckRayoNivel != null ? this._ckRayoNivel : ((level || 1) >= 2 ? 1 : 0); this._ckRayoNivel = null;
    try { lanzar(this, nv); } catch (e) { console.warn('[horos rayos]', e); this.isCastingThunder = false; this.isAttacking = false; this.isInvulnerable = false; }
  };

  // ================================================================== la tormenta: los rayos del cielo, de pixelfx y con más partículas
  const quemadura = (S, x, y) => {
    const g = S.add.graphics().setDepth(Math.round(y) - 6);
    g.fillStyle(0x140c12, 0.55); g.fillEllipse(x, y, 26, 11); g.fillStyle(0x281a20, 0.5); g.fillEllipse(x + R(-2, 2), y, 16, 7);
    for (let i = 0; i < 5; i++) { const a = R(0, Math.PI * 2), l = R(8, 15); g.lineStyle(1, 0x140c12, 0.5); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l * 0.45); g.strokePath(); }
    S.tweens.add({ targets: g, alpha: 0, delay: 1400, duration: 1300, onComplete: () => g.destroy() });
  };
  const rayoCielo = (S, x, y) => {
    // el aviso: un círculo chispeante medio segundo antes no (el golpe ya está decidido): sale de una
    fx(S, 'pfx_trueno', x, y, { escala: 0.8, prof: Math.round(y) + 40 });
    fx(S, 'pfx_trueno', x, y, { escala: 0.8, suma: true, alfa: 0.45, prof: Math.round(y) + 41 });
    fx(S, 'pfx_trueno_onda', x, y, { escala: 0.34, suma: true, prof: Math.round(y) - 2 });
    // un rayo de pixelfx también cae encima (el trazo cambia en cada uno) con ramas
    arco(S, x + R(-18, 18), y - 230, x, y - 4, { k: 1.1, vive: 150, corte: 120, forks: 0.6, jag: 0.22, prof: Math.round(y) + 42 });
    S.time.delayedCall(40, () => {
      chispas(S, x, y - 3, 18, { ang: -Math.PI / 2, abre: 1.5, v0: 70, v1: 210, sube: 60 });
      brasas(S, x, y - 2, 6);
      quemadura(S, x, y);
      fx(S, 'humo', x, y - 6, { escala: 0.45, alfa: 0.5, prof: Math.round(y) + 30 });
    });
    luz(x, y - 20, [200, 225, 255], 170, 320);
    S.cameras.main.shake(90, 0.003);
  };
  // el aura de la tormenta: chispas que suben y arquitos que corren por el piso mientras dura
  const aura = (S, ms) => {
    const p = S.player, t0 = S.time.now; let ult = 0;
    const ev = S.time.addEvent({ delay: 60, loop: true, callback: () => {
      if (!p.active || S.time.now - t0 > ms) { ev.remove(); return; }
      const f = pie(p);
      for (let i = 0; i < 2; i++) { const a = R(0, Math.PI * 2), r = R(10, 62); chispa({ x: f.x + Math.cos(a) * r, y: f.y + Math.sin(a) * r * 0.45, vx: R(-8, 8), vy: R(-70, -30), g: -20, fr: 0.01, vida: R(400, 800), c: Math.random() < 0.6 ? PLASMA[2] : VOLT[5] }); }
      capaDe(S);
      if (S.time.now - ult > 160) {
        ult = S.time.now;
        const a = R(0, Math.PI * 2), r = R(30, 64), b = a + R(0.25, 0.6);
        arco(S, f.x + Math.cos(a) * r, f.y + Math.sin(a) * r * 0.45, f.x + Math.cos(b) * r, f.y + Math.sin(b) * r * 0.45, { k: 0.5, vive: 70, corte: 60, forks: 0.1, prof: Math.round(f.y) - 1 });
      }
    } });
  };
  const envolverTormenta = () => {
    const H = HB(); const T = H && H.HACER; if (!T || !T.tormenta || T.tormenta._ckHr) return;
    const f0 = T.tormenta;
    const f = function (S) { const r = f0.apply(this, arguments); try { if (S && S.player && S.playerHero === 'wizard') aura(S, 3300); } catch (e) {} return r; };
    Object.keys(f0).forEach(k => (f[k] = f0[k])); f._ckHr = true; T.tormenta = f;
  };

  // ================================================================== los textos del árbol y de la ranura
  const textos = () => {
    try {
      const E = EQ(); if (E && E.BASE && E.BASE.b_trueno) E.BASE.b_trueno.d = 'De base: levantá el báculo y mantené la tecla: al soltar, el rayo sale de frente. Cuanto más lo cargás, a más bestias salta: 3 al segundo, 5 a los 2 s y 8 a los 3 s (cada escalón gasta 12 de maná y recarga más). 45 de maná.';
      const H = HB(), W = H && H.ARBOL && H.ARBOL.wizard;
      if (W) W.ramas.forEach(r => r.nodos.forEach(n => { if (n.id === 'cadena') n.d = () => 'Sin cargar, el rayo también salta a dos bestias cercanas.'; if (n.id === 'carga') n.d = rr => `El rayo se carga ${rr * 15}% más rápido.`; }));
    } catch (e) {}
  };
  textos();
  window.addEventListener('load', () => { textos(); envolverTormenta(); });

  // ================================================================== cada cuadro: las chispas
  let ultDt = 0;
  const up0 = P.update;
  P.update = function (time, delta) {
    const r = up0.apply(this, arguments);
    try {
      moverChispas(this, Math.min(50, delta || 16));
      if ((ultDt += (delta || 16)) > 2000) { ultDt = 0; envolverTormenta(); textos(); }
    } catch (e) { if (!P._ckHrAv) { P._ckHrAv = 1; console.warn('[horos rayos]', e); } }
    return r;
  };

  window.CK_HOROS_RAYOS = { rayoCielo, arco, zigzag, tinta, chispas, lanzar, enLinea, siguiente, CARGA, MAX, SALTO, ALCANCE, DANO };
})();
