'use strict';
/* Azrath, el Rey Demonio, en el Abismo: tres partes y el fuego de pixelfx (24/11, pedido del dueño: "en la parte que
   combatimos con el rey demonio final, haz los efectos de fuego con pixel fx la zona del abismo y que el rey tenga
   habilidades que destaquen, que brillen, y que sea un boss complicado con varias instancias y diferentes habilidades").
   - EL ABISMO (ck_mazmorra_lava.js): las llamas de alrededor de la isla son las de pixelfx (pfx_llama, con su luz), del mar
     de lava suben columnas de fuego y cada tanto revienta una burbuja (pfx_crater_fuego) que tira brasas.
   - PRIMERA PARTE (toda la vida a dos tercios): Azrath como siempre (zarpazos, lluvia de fuego, onda de fuego).
   - SEGUNDA PARTE, "EL ABISMO DESPIERTA": a dos tercios ruge, se tira a la lava y sale grande del lado de arriba, fuera de la
     isla, donde no se le puede pegar. En la isla brotan tres CORAZONES DE LAVA (cristales de obsidiana con el fuego adentro),
     atados a él con una cadena de fuego: de ahí saca su fuerza. Mientras tanto barre la isla con un RAYO DE FUEGO (un aviso
     rojo, después el rayo que gira: hay que esquivarlo con el salto), tira bolas de fuego donde estás y llama diablillos.
     Los corazones se rompen a golpes (5 cada uno); con los tres rotos las cadenas lo arrastran a la isla, cae y queda aturdido.
   - TERCERA PARTE, "FURIA": brilla (un halo de fuego, llamas que le corren por el cuerpo y luz), es más rápido y suma tres
     golpes nuevos que elige al azar: la CARGA INFERNAL (una franja de aviso y cruza la isla dejando un rastro de fuego), el
     ALIENTO DEL ABISMO (un chorro de fuego hacia donde estás) y las GARRAS DE LAVA (la lava revienta en fila hacia vos).
     A un cuarto de vida, una vez: el ECLIPSE (todo se oscurece, aparecen dos círculos de luz en la isla y llueven meteoros
     en todo lo demás: hay que meterse en un círculo). Después queda agotado unos segundos.
   Mientras está en la lava o en el eclipse no se le puede pegar ("¡INVULNERABLE!").
   Va después de ck_mazmorra_lava.js (y de ck_mazmorra_final.js). Borrar su línea de index.html deja la pelea como antes.
   (25/11, v2, notas 1 y 39 del dueño: "haz que los ataques de él brillen y resalten", "no se mezcle con el personaje y el
   jefe", "hazle sonidos de demonio"):
   - Las llamas de la orilla, las columnas y las burbujas de la lava van en su lugar (lo de más abajo tapa a lo de más
     arriba), no todas encima de todo; sin los manchones de luz borrosos alrededor de cada llama.
   - Azrath con un contorno oscuro (se recorta contra la lava) y, en la furia, un resplandor de fuego que late. En la segunda
     parte, en la lava, queda detrás de la isla (antes tapaba al héroe).
   - Los avisos de sus golpes (donde va a caer algo) con un anillo claro que se cierra, y los golpes con más brillo.
   - SU VOZ (ElevenLabs, nuevos en audio/sfx): el rugido (az_rugido), la risa (az_risa), el gruñido al cargar un golpe
     (az_grunido), el dolor (az_dolor, al romperle un corazón, al caer y a veces cuando le pegás), el aliento de fuego
     (az_aliento), las alas (az_alas, al tirarse a la lava) y la muerte (az_muerte). Sus otros rugidos de siempre (los de la
     primera parte) también usan su voz mientras dura el Abismo.
   (29/11, v3, nota 3 de notas_para_corregir (10).json: "que los jefes finales aguanten más") cada corazón de lava aguanta 7
   golpes (antes 5); la vida de Azrath sube en ck_mazmorra_final.js v5. */
(function () {
  if (typeof MainGameScene === 'undefined' || !window.CK_MAZMORRA) return;
  const P = MainGameScene.prototype, MZ = window.CK_MAZMORRA, Z = MZ.Z;
  const DEMONIO = 'demonio_sello';
  const R = (a, b) => a + Math.random() * (b - a);
  const ADD = () => Phaser.BlendModes.ADD;
  const zona = S => (S.currentZoneKey ? S.currentZoneKey() : '');
  const aqui = S => !!(S && zona(S) === Z && S.currentInterior && S.currentInterior.area);
  const son = (k, v, o) => { try { return typeof sfx !== 'undefined' && sfx.fx(k, v, o); } catch (e) { return false; } };
  const vivo = e => e && e.active && !e.isDead;
  const pies = S => ({ x: S.player.body ? S.player.body.center.x : S.player.x, y: S.player.body ? S.player.body.bottom : S.player.y });
  const piesE = e => (e.body && e.body.enable ? { x: e.body.center.x, y: e.body.bottom } : { x: e.x, y: e.y + e.displayHeight * 0.3 });
  const isla = () => (window.CK_ABISMO && window.CK_ABISMO.ISLA) || { x: 720, y: 222, rx: 200, ry: 86 };
  const centro = S => { const a = S.currentInterior.area, I = isla(); return { x: a.x + I.x, y: a.y + I.y }; };
  const enIsla = (S, x, y, m) => { const c = centro(S), I = isla(); const dx = (x - c.x) / (I.rx - (m || 0)), dy = (y - c.y) / (I.ry - (m || 0) * 0.45); return dx * dx + dy * dy < 1; };
  const alIsla = (S, x, y, m) => {                                   // el punto más cercano dentro de la isla (con margen)
    const c = centro(S), I = isla(), rx = I.rx - (m || 0), ry = I.ry - (m || 0) * 0.45, dx = (x - c.x) / rx, dy = (y - c.y) / ry, d = Math.hypot(dx, dy);
    return d < 1 ? { x, y } : { x: c.x + dx / d * rx * 0.98, y: c.y + dy / d * ry * 0.98 };
  };
  const pfx = (S, k, x, y, o) => { const V = window.CK_VFX; if (!V || !V.fx) return null; S._ckPedCrea = (S._ckPedCrea || 0) + 1; try { return V.fx(S, k, x, y, o || {}); } finally { S._ckPedCrea--; } };
  const luz = (x, y, c, r, ms) => { try { window.CK_LUZ && window.CK_LUZ.agregar({ x, y, c, r, f: 1, ms, curva: 'cae' }); } catch (e) {} };
  const golpe = (S, n) => { if (S.isDashing || S.isDead) return false; const pu = S.parryUntil; S.parryUntil = 0; try { S.damagePlayer(n); } catch (e) {} S.parryUntil = pu; return true; };
  const brasa = (S, x, y, col, prof) => {
    const c = S.add.rectangle(x, y, R(2, 4), R(2, 5), col || [0xffb04a, 0xff6a1a, 0xffe08a][Math.floor(R(0, 3))], 1).setBlendMode(ADD()).setDepth(prof || Math.round(y) + 8);
    S.tweens.add({ targets: c, y: y - R(8, 30), x: x + R(-6, 6), alpha: 0, duration: R(400, 800), onComplete: () => c.destroy() });
  };
  const marca = (S, x, y, r, ms, col) => {
    const g = S.add.ellipse(x, y, r * 2, r * 1.24, col || 0xff3010, 0.16).setDepth(y - 1);
    S.tweens.add({ targets: g, fillAlpha: 0.42, duration: ms, onComplete: () => g.destroy() });
    // (v2) un anillo claro que se cierra: dónde y cuándo cae
    const a = S.add.ellipse(x, y, r * 2, r * 1.24).setStrokeStyle(2, 0xffc060, 0.95).setDepth(y - 0.5).setBlendMode(ADD()).setScale(1.6).setAlpha(0.4);
    S.tweens.add({ targets: a, scale: 1, alpha: 1, duration: ms, ease: 'Quad.easeIn', onComplete: () => a.destroy() });
    return g;
  };
  const globo = (S, e, t, ms) => { const E = window.CK_ESCENA; if (E && E.globo && vivo(e)) E.globo(S, e, t, ms || 2200, 80); else if (vivo(e)) S.createFloatingText(e.x, e.y - 90, t, 0xffb070); };
  const anim = (S, e, a) => { try { if (S.anims.exists(DEMONIO + '_' + a)) e.play(DEMONIO + '_' + a, true); } catch (er) {} };
  const cartel = (S, t, col) => { try { if (S.player) S.createFloatingText(S.player.x, S.player.y - 70, t, col || 0xffb070); } catch (e) {} };
  // (v2) su voz: los sonidos nuevos (si falta el archivo, el rugido de siempre)
  const VOZ = { rugido: ['az_rugido', 1], risa: ['az_risa', 1.6], grunido: ['az_grunido', 1.2], dolor: ['az_dolor', 0.8], aliento: ['az_aliento', 1], alas: ['az_alas', 1.1], muerte: ['az_muerte', 1] };
  const voz = (q, v, o) => {
    const [k, g] = VOZ[q] || VOZ.rugido, op = Object.assign({ rate: R(0.95, 1.05) }, o || {});
    if (son(k, Math.min(1, (v === undefined ? 0.9 : v) * g), op)) return true;
    return son('ck_demonio_rugido', v, { rate: q === 'grunido' ? 1.1 : 0.7 });
  };
  // los rugidos de siempre (los de la primera parte, en ck_mazmorra_final.js) también con su voz mientras dura el Abismo
  if (typeof sfx !== 'undefined' && sfx.fx) {
    const fx0 = sfx.fx;
    sfx.fx = function (name, v, o) {
      if (name === 'ck_demonio_rugido') {
        const S = window.activeGameScene;
        if (S && S._ckml) {
          const chico = !!(o && o.rate > 1.05);
          if (fx0.call(this, chico ? 'az_grunido' : 'az_rugido', Math.min(1, (v === undefined ? 0.8 : v) * (chico ? 1.2 : 1)), { rate: R(0.95, 1.05), minGap: 500 })) return true;
        }
      }
      return fx0.apply(this, arguments);
    };
  }

  // ================================================================== el fuego del Abismo, con pixelfx
  const fuegoAbismo = S => {
    const L = S._ckml; if (!L || L._azFx) return;
    if (!window.CK_PIXELFX_ARTE || !window.CK_VFX) return;
    L._azFx = { llamas: [], t: 0 };
    // las llamas de la orilla: las de pixelfx en lugar de las de antes
    (L.llamas || []).forEach(s => { try { s.setVisible(false); } catch (e) {} });
    const c = centro(S), I = isla();
    for (let i = 0; i < 26; i++) {
      const an = (i / 26) * Math.PI * 2 + R(-0.08, 0.08), rr = R(1.04, 1.16);
      const x = c.x + Math.cos(an) * I.rx * rr, y = c.y + Math.sin(an) * I.ry * rr;
      const s = pfx(S, 'pfx_llama', x, y, { escala: R(0.9, 1.5), prof: Math.round(y) });     // (v2) en su lugar, no encima de todo
      if (!s) continue;
      s.anims.setProgress(Math.random()); s.anims.timeScale = R(0.85, 1.2);
      L._azFx.llamas.push(s); (L.objs || []).push(s);
    }
  };
  // del mar de lava: columnas de fuego y burbujas que revientan
  const lavaViva = (S, now) => {
    const L = S._ckml; if (!L || !L._azFx || now < L._azFx.t) return;
    L._azFx.t = now + R(500, 1100);
    const v = S.cameras.main.worldView; let x = 0, y = 0, k = 0;
    do { x = v.x + R(20, v.width - 20); y = v.y + R(30, v.height - 10); k++; } while (enIsla(S, x, y, -30) && k < 12);
    if (enIsla(S, x, y, -30)) return;
    if (Math.random() < 0.55) {
      const s = pfx(S, 'pfx_crater_fuego', x, y, { escala: R(0.7, 1.2), prof: Math.round(y), suma: true });
      if (s) { luz(x, y, [255, 120, 40], 70, 600); for (let i = 0; i < 6; i++) brasa(S, x + R(-14, 14), y - R(0, 8), null, Math.round(y) + 4); }
      if (Math.random() < 0.3) son('fireball', 0.15, { rate: R(0.5, 0.8), minGap: 400 });
    } else {
      const s = pfx(S, 'pfx_llama', x, y, { escala: R(1.6, 2.6), prof: Math.round(y), dura: R(900, 1600) });
      if (s) { s.setAlpha(0); S.tweens.add({ targets: s, alpha: 0.95, duration: 220 }); luz(x, y - 20, [255, 140, 50], 60, 1200); }
    }
  };
  if (window.CK_LUZ && window.CK_LUZ.fuente) window.CK_LUZ.fuente((S, out) => {
    const L = S._ckml, F = S._az; if (!L || !F) return;
    (F.cor || []).forEach(q => { if (q.sp && q.sp.active && !q.roto) out.push({ x: q.sp.x, y: q.sp.y - 20, c: [255, 120, 40], r: 70, f: 0.8 + 0.2 * Math.sin(S.time.now / 140) }); });
    const d = F.d; if (!vivo(d)) return;
    if (F.fase === 3) out.push({ x: d.x, y: d.y, c: [255, 110, 30], r: 150, f: 0.75 + 0.25 * Math.sin(S.time.now / 90) });
    else out.push({ x: d.x, y: d.y - 10, c: [255, 150, 70], r: F.fase === 2 ? 170 : 110, f: 0.7 });
  });

  // ================================================================== segunda parte: al lava, los corazones y el rayo
  const ARRIBA = { dx: 0, dy: -112 };                         // donde sale, sobre la lava de arriba de la isla
  const texCorazon = S => {
    const k = 'ckaz_corazon'; if (S.textures.exists(k)) return k;
    const cv = document.createElement('canvas'); cv.width = 24; cv.height = 40; const g = cv.getContext('2d');
    const px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    // obsidiana con vetas encendidas y el fuego adentro
    const forma = [[10, 0, 4, 3], [8, 3, 8, 4], [6, 7, 12, 6], [5, 13, 14, 8], [4, 21, 16, 8], [5, 29, 14, 6], [7, 35, 10, 5]];
    forma.forEach(([x, y, w, h]) => px(x - 1, y, w + 2, h, '#0c0606'));
    forma.forEach(([x, y, w, h]) => px(x, y + (y ? 0 : 1), w, h - (y ? 0 : 1), '#2a1418'));
    px(7, 8, 3, 22, '#45222a'); px(15, 10, 2, 18, '#1a0c0e');
    px(10, 12, 4, 16, '#ff6a1a'); px(11, 14, 2, 11, '#ffc457'); px(11, 17, 2, 5, '#fff0a8');
    px(8, 24, 2, 6, '#b02a0a'); px(15, 6, 1, 6, '#e2520f'); px(6, 30, 2, 3, '#7a1606');
    S.textures.addCanvas(k, cv); return k;
  };
  const corazones = (S, F) => {
    const c = centro(S), k = texCorazon(S), I = isla();
    F.cor = [[-I.rx * 0.62, 6], [I.rx * 0.62, 6], [0, I.ry * 0.62]].map(([dx, dy], i) => {
      const x = c.x + dx, y = c.y + dy;
      const sp = S.add.image(x, y + 30, k).setOrigin(0.5, 1).setScale(1.6).setDepth(y + 2).setAlpha(0);
      S.tweens.add({ targets: sp, y, alpha: 1, duration: 600, delay: i * 250, ease: 'Back.easeOut' });
      const halo = S.add.ellipse(x, y - 30, 56, 70, 0xff6a1a, 0.18).setBlendMode(ADD()).setDepth(y + 1);
      S.tweens.add({ targets: halo, scale: 1.25, alpha: 0.06, duration: 520, yoyo: true, repeat: -1 });
      const cad = S.add.graphics().setDepth(19996).setBlendMode(ADD());
      pfx(S, 'pfx_crater_fuego', x, y, { escala: 0.8, prof: y + 3 });
      luz(x, y - 20, [255, 120, 40], 90, 700);
      const r = { uid: 'ckaz_corazon_' + i, key: k, sp, zonas: [], vida: 7, max: 7, peso: 'pesado', X: x, puerta: { corta: [0, 0, 0, 0] }, color: 0x3a1a1e,
        caja: { x0: x - 20, x1: x + 20, y0: y - 64, y1: y + 6 }, abre: null, premio: false };
      // sólo los golpes del héroe los gastan (los diablillos que pegan al lado no)
      let vida = 5;
      Object.defineProperty(r, 'vida', { configurable: true, enumerable: true, get: () => vida, set: v => { if (S._azHeroe || v >= vida) vida = v; } });
      S._ckTerrPed = S._ckTerrPed || {};
      const pk = 'ckt_' + k + '_p0'; if (!S.textures.exists(pk)) { const cv = document.createElement('canvas'); cv.width = cv.height = 2; S.textures.addCanvas(pk, cv); }
      S._ckTerr = S._ckTerr || []; S._ckTerr.push(r);
      const a = S.currentInterior.area; (a.objs = a.objs || []).push(sp, halo, cad);
      return { r, sp, halo, cad, roto: false };
    });
  };
  const cadenas = (S, F, now) => {
    const d = F.d; if (!vivo(d)) return;
    (F.cor || []).forEach(q => {
      if (q.roto || !q.cad.active) return;
      const g = q.cad; g.clear();
      const x0 = q.sp.x, y0 = q.sp.y - 30, x1 = d.x, y1 = d.y - 20, n = 14;
      [[6, 0xff3010, 0.25], [3, 0xff8a24, 0.7], [1, 0xfff0a8, 0.9]].forEach(([w, col, al]) => {
        g.lineStyle(w, col, al); g.beginPath(); g.moveTo(x0, y0);
        for (let i = 1; i <= n; i++) { const t = i / n, ond = Math.sin(t * Math.PI) * (12 + 4 * Math.sin(now / 90 + i)); g.lineTo(x0 + (x1 - x0) * t + ond * 0.3, y0 + (y1 - y0) * t - ond); }
        g.strokePath();
      });
      if (Math.random() < 0.3) { const t = Math.random(); brasa(S, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, null, 19997); }
    });
  };
  const quiebra = (S, F, q) => {
    q.roto = true;
    try { q.halo.destroy(); q.cad.destroy(); } catch (e) {}
    const x = q.r.X, y = q.r.caja.y1 - 6;
    pfx(S, 'pfx_impacto', x, y - 20, { escala: 0.7, prof: y + 40, suma: true });
    for (let i = 0; i < 12; i++) {
      const c = S.add.rectangle(x + R(-6, 6), y - R(10, 40), Math.round(R(2, 5)), Math.round(R(2, 5)), [0x2a1418, 0x45222a, 0xff6a1a, 0xffc457][i % 4]).setDepth(y + 4);
      S.tweens.add({ targets: c, x: c.x + R(-40, 40), y: y + R(-6, 8), angle: R(-200, 200), duration: R(380, 600), ease: 'Quad.easeOut', onComplete: () => S.tweens.add({ targets: c, alpha: 0, delay: 2500, duration: 500, onComplete: () => c.destroy() }) });
    }
    luz(x, y - 20, [255, 160, 60], 140, 900);
    S.cameras.main.shake(260, 0.008); S.cameras.main.flash(140, 255, 140, 60);
    son('ck_derrumbe', 0.6, { rate: 1.4 }) || son('ck_piedra', 0.8); voz('dolor', 0.9);
    const n = F.cor.filter(c => c.roto).length;
    cartel(S, 'CORAZÓN DE LAVA ROTO (' + n + ' de 3)', 0xffc457);
    if (vivo(F.d)) { F.d.setTint(0xffffff); S.time.delayedCall(120, () => vivo(F.d) && F.d.clearTint()); }
    if (n >= 3) S.time.delayedCall(700, () => caida(S, F));
  };
  // el rayo de fuego que barre la isla desde donde está Azrath
  const barrido = (S, F) => {
    const d = F.d; if (!vivo(d)) return;
    const o = { x: d.x, y: d.y - 10 }, p = pies(S), base = Math.atan2(p.y - o.y, p.x - o.x);
    const lado = Math.random() < 0.5 ? -1 : 1, a0 = base - lado * 0.75, a1 = base + lado * 0.75, LARGO = 560, AV = 800, DUR = 1500;
    anim(S, d, 'attack2'); voz('grunido', 0.85);
    // el aviso: la línea por donde arranca y una flecha hacia donde gira
    const av = S.add.graphics().setDepth(19998);
    const pinta = (g, an, w, col, al) => { g.lineStyle(w, col, al); g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(o.x + Math.cos(an) * LARGO, o.y + Math.sin(an) * LARGO * 0.62); g.strokePath(); };
    const tav = S.time.addEvent({ delay: 60, loop: true, callback: () => { av.clear(); const k = (S.time.now / 120) % 1; pinta(av, a0, 10, 0xff3010, 0.12 + 0.12 * k); pinta(av, a0, 2, 0xff6a3a, 0.6); for (let i = 1; i <= 4; i++) pinta(av, a0 + (a1 - a0) * i * 0.06, 1, 0xff6a3a, 0.35 - i * 0.07); } });
    // el pecho se carga
    const carga = pfx(S, 'pfx_carga_rayo', o.x, o.y, { escala: 1.0, prof: 19999, suma: true, tinte: 0xff8a40 });
    S.time.delayedCall(AV, () => {
      tav.remove(); av.destroy(); if (carga && carga.active) carga.destroy();
      if (!vivo(d)) return;
      voz('aliento', 0.9); son('fireball', 0.5, { rate: 0.6 }); son('thunder_strike', 0.35, { rate: 1.6 });
      const g = S.add.graphics().setDepth(19998).setBlendMode(ADD()), q = { t: 0 }; let pego = false;
      S.tweens.add({ targets: q, t: 1, duration: DUR, ease: 'Sine.easeInOut', onUpdate: () => {
        const an = a0 + (a1 - a0) * q.t, ex = o.x + Math.cos(an) * LARGO, ey = o.y + Math.sin(an) * LARGO * 0.62;
        g.clear();
        [[22, 0xff3010, 0.22], [12, 0xff8a24, 0.6], [5, 0xffe08a, 0.9], [2, 0xffffff, 1]].forEach(([w, col, al]) => { g.lineStyle(w * (0.9 + 0.2 * Math.random()), col, al); g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(ex, ey); g.strokePath(); });
        for (let i = 0; i < 3; i++) { const t = R(0.15, 1); brasa(S, o.x + (ex - o.x) * t, o.y + (ey - o.y) * t, null, 19999); }
        if (Math.random() < 0.25) { const t = R(0.3, 1), x = o.x + (ex - o.x) * t, y = o.y + (ey - o.y) * t; if (enIsla(S, x, y)) pfx(S, 'pfx_grieta_leve', x, y, { escala: 0.8, prof: Math.round(y) + 1, tinte: 0xff8a40 }); }
        // ¿le pasa por los pies?
        const h = pies(S), vx = ex - o.x, vy = ey - o.y, L2 = vx * vx + vy * vy, t = Math.max(0, Math.min(1, ((h.x - o.x) * vx + (h.y - o.y) * vy) / L2));
        const dist = Math.hypot(h.x - (o.x + vx * t), (h.y - (o.y + vy * t)) / 0.8);
        if (!pego && dist < 16 && golpe(S, 1)) { pego = true; cartel(S, '¡El rayo del abismo!', 0xff8a40); }
      }, onComplete: () => S.tweens.add({ targets: g, alpha: 0, duration: 200, onComplete: () => g.destroy() }) });
      S.cameras.main.shake(DUR, 0.003);
    });
  };
  // bolas de fuego que caen donde estás
  const bolas = (S, F) => {
    const d = F.d; if (!vivo(d)) return;
    anim(S, d, 'attack1'); voz('grunido', 0.7);
    const p = pies(S), pts = [[p.x, p.y], [p.x + R(-60, 60), p.y + R(-30, 30)], [p.x + R(-60, 60), p.y + R(-30, 30)]].map(([x, y]) => alIsla(S, x, y, 10));
    pts.forEach((q, i) => {
      const t = 900 + i * 220;
      marca(S, q.x, q.y, 24, t);
      S.time.delayedCall(t - 330, () => pfx(S, 'pfx_meteoro', q.x, q.y, { escala: 0.4, prof: Math.round(q.y) + 30 }));
      S.time.delayedCall(t, () => {
        son('fireball', 0.45, { rate: 0.9 }); S.cameras.main.shake(100, 0.004); luz(q.x, q.y, [255, 130, 40], 80, 500);
        for (let k = 0; k < 8; k++) brasa(S, q.x + R(-12, 12), q.y - R(0, 6));
        const h = pies(S); if (Math.hypot((h.x - q.x) / 24, (h.y - q.y) / 15) < 1) golpe(S, 1);
      });
    });
  };
  const diablillos = (S, F) => {
    if (typeof ENEMY_TYPES === 'undefined' || !ENEMY_TYPES.demonio_menor) return;
    const c = centro(S), I = isla();
    [[-I.rx * 0.45, -I.ry * 0.4], [I.rx * 0.45, -I.ry * 0.4]].forEach(([dx, dy], i) => S.time.delayedCall(i * 300, () => {
      if (!aqui(S) || !S._ckml) return;
      const x = c.x + dx, y = c.y + dy;
      pfx(S, 'pfx_crater_fuego', x, y, { escala: 0.9, prof: y + 2 });
      const ya = S._ckPermitirBestias; S._ckPermitirBestias = true;
      let e = null; try { e = S.spawnEnemy(x, y - 16, 'demonio_menor'); } catch (er) {} finally { S._ckPermitirBestias = ya; }
      if (e) { e.zone = Z; e._azMenor = true; S.time.delayedCall(300, () => vivo(e) && S.alertEnemy && S.alertEnemy(e)); }
    }));
  };
  const alLava = (S, F) => {
    const d = F.d; if (!vivo(d) || F.fase !== 1) return;
    F.fase = 2; F.paso = 'entra';
    d._azInv = true; d.state = 'ck_azrath'; d.isAttacking = false; d.swingId = (d.swingId || 0) + 1; d.setVelocity(0, 0); d._esp = S.time.now + 1e9;
    voz('rugido', 1); S.cameras.main.shake(900, 0.01);
    globo(S, d, '¡BASTA DE JUEGOS! ¡EL ABISMO ENTERO ME OBEDECE!', 2400);
    anim(S, d, 'attack2');
    const c = centro(S), dest = { x: c.x + ARRIBA.dx, y: c.y + ARRIBA.dy };
    S.time.delayedCall(1300, () => {
      if (!vivo(d)) return;
      if (d.body) d.body.enable = false;
      voz('alas', 0.9);
      // salta a la lava
      S.tweens.add({ targets: d, y: d.y - 60, duration: 300, ease: 'Quad.easeOut', onComplete: () => {
        S.tweens.add({ targets: d, x: dest.x, y: dest.y + 30, alpha: 0, duration: 520, ease: 'Quad.easeIn', onComplete: () => {
          if (!vivo(d)) return;
          pfx(S, 'pfx_crater_fuego', dest.x, dest.y + 40, { escala: 1.8, prof: dest.y + 45, suma: true });
          for (let i = 0; i < 20; i++) brasa(S, dest.x + R(-40, 40), dest.y + R(10, 50), null, dest.y + 46);
          son('fireball', 0.9, { rate: 0.5 }); S.cameras.main.shake(500, 0.012);
          // sale grande, de la lava
          S.time.delayedCall(900, () => {
            if (!vivo(d)) return;
            d.setPosition(dest.x, dest.y + 60).setDepth(dest.y + 20).setScale(d.scaleX * 1.25);   // (v2) detrás de la isla, no encima del héroe
            anim(S, d, 'idle');
            S.tweens.add({ targets: d, y: dest.y, alpha: 1, duration: 900, ease: 'Quad.easeOut' });
            pfx(S, 'pfx_anillo_fuego', dest.x, dest.y + 50, { escala: 1.6, prof: dest.y + 50 });
            voz('risa', 1); luz(dest.x, dest.y, [255, 120, 40], 220, 1500);
            S.time.delayedCall(700, () => {
              corazones(S, F); diablillos(S, F);
              cartel(S, '¡Tres corazones de lava le dan fuerza! ¡Rompelos!', 0xffc457);
              F.paso = 'pelea'; F.prox = S.time.now + 2200; F.n = 0;
              camaraArriba(S, F, true);
            });
          });
        } });
      } });
    });
  };
  // en la segunda parte la cámara mira un poco más arriba (que se lo vea en la lava); después vuelve
  const camaraArriba = (S, F, si) => {
    const cam = S.cameras.main, q = { y: cam.followOffset.y };
    if (si) F.offY0 = cam.followOffset.y;
    S.tweens.add({ targets: q, y: si ? (F.offY0 || 0) + 70 : (F.offY0 || 0), duration: 900, ease: 'Sine.easeInOut', onUpdate: () => cam.setFollowOffset(cam.followOffset.x, q.y) });
  };
  const caida = (S, F) => {
    const d = F.d; if (!vivo(d) || F.fase !== 2 || F.paso === 'cae') return;
    F.paso = 'cae';
    const c = centro(S), dest = { x: c.x, y: c.y - 24 };
    globo(S, d, '¡NO! ¡Mis cadenas…!', 1600);
    voz('dolor', 1, { rate: 0.85 });
    // las cadenas lo arrastran a la isla
    S.tweens.add({ targets: d, y: d.y - 40, duration: 350, ease: 'Quad.easeOut', onComplete: () => {
      S.tweens.add({ targets: d, x: dest.x, y: dest.y - 40, scaleX: d.scaleX / 1.25, scaleY: d.scaleY / 1.25, duration: 600, ease: 'Quad.easeIn', onComplete: () => {
        if (!vivo(d)) return;
        S.tweens.add({ targets: d, y: dest.y, duration: 160, ease: 'Quad.easeIn', onComplete: () => {
          if (!vivo(d)) return;
          if (d.body) { d.body.enable = true; d.body.reset(dest.x, dest.y); }
          d.setDepth(dest.y + 40);
          pfx(S, 'pfx_impacto', dest.x, dest.y + 30, { escala: 1.1, prof: dest.y + 60, suma: true });
          pfx(S, 'pfx_grieta_pesada', dest.x, dest.y + 34, { escala: 1.4, prof: dest.y + 2, tinte: 0xff8a40 });
          S.cameras.main.shake(700, 0.016); S.cameras.main.flash(260, 255, 150, 60);
          son('ck_pisoton_jefe', 1) || son('ck_derrumbe', 0.9);
          (F.cor || []).forEach(q => { try { q.sp.active && S.tweens.add({ targets: q.sp, alpha: 0, duration: 600, onComplete: () => q.sp.destroy() }); } catch (e) {} });
          d._azInv = false; d.state = 'chase';
          const RO = window.CK_ROLES; if (RO && RO.aturdir) RO.aturdir(S, d, 4000); else { d.state = 'ck_azrath'; S.time.delayedCall(4000, () => vivo(d) && (d.state = 'chase')); }
          cartel(S, '¡AZRATH CAYÓ! ¡AHORA!', 0xfde68a);
          camaraArriba(S, F, false);
          furia(S, F);
        } });
      } });
    } });
  };

  // ================================================================== tercera parte: la furia
  const furia = (S, F) => {
    const d = F.d; if (!vivo(d)) return;
    F.fase = 3; F.prox = S.time.now + 5500; F.ult = null;
    try { const df = d.def; d.def = Object.assign({}, df, { speed: Math.round((df.speed || 64) * 1.3), cd: Math.round((df.cd || 2100) * 0.75) }); } catch (e) {}
    d._esp = S.time.now + 9000;                                     // lluvia y onda (ck_mazmorra_final.js) siguen, más espaciadas
    d.phase2 = true;                                                // (la "segunda fase" del juego, a media vida, ya no: sería el doble de rápido)
    const a = S.currentInterior.area;
    F.halo = S.add.ellipse(d.x, d.y, 120, 44, 0xff6a1a, 0.3).setBlendMode(ADD()).setDepth(d.depth - 1);
    S.tweens.add({ targets: F.halo, scaleX: 1.2, scaleY: 1.2, alpha: 0.14, duration: 420, yoyo: true, repeat: -1 });
    (a.objs = a.objs || []).push(F.halo);
    S.time.delayedCall(2500, () => { if (vivo(d)) { globo(S, d, '¡ARDERÁS CONMIGO EN EL FONDO DEL ABISMO!', 2400); voz('rugido', 1, { rate: 0.9 }); } });
  };
  const brillo = (S, F, now) => {
    const d = F.d; if (!vivo(d) || F.fase !== 3) return;
    if (F.halo && F.halo.active) F.halo.setPosition(d.x, piesE(d).y - 4).setDepth(d.depth - 1);
    if (!d.isTinted || now % 400 < 200) d.setTint(now % 600 < 300 ? 0xffc8a0 : 0xffffff);
    if (now > (F.lame || 0)) {
      F.lame = now + R(180, 320);
      const s = pfx(S, 'pfx_llama', d.x + R(-22, 22), d.y + R(-10, 30), { escala: R(0.45, 0.75), prof: d.depth + 1, suma: true, dura: R(300, 600), sigue: d, dx: R(-22, 22), dy: R(-10, 30) });
      if (s) s.setAlpha(0.85);
      brasa(S, d.x + R(-30, 30), d.y + R(-20, 30), null, d.depth + 2);
    }
  };
  // la carga infernal: cruza la isla y deja fuego
  const carga = (S, F) => {
    const d = F.d; if (!vivo(d) || !d.body) return;
    const o = piesE(d), h = pies(S), an = Math.atan2(h.y - o.y, h.x - o.x);
    let dest = { x: o.x + Math.cos(an) * 300, y: o.y + Math.sin(an) * 300 * 0.62 }; dest = alIsla(S, dest.x, dest.y, 20);
    d.state = 'ck_azrath'; d.isAttacking = true; d.setVelocity(0, 0); d.setFlipX(dest.x < o.x);
    anim(S, d, 'walk'); d.setTint(0xff8a50);
    const FX = window.CK_JEFES_FX, AV = 750;
    if (FX && FX.franjaViva) FX.franjaViva(S, o.x, o.y, dest.x, dest.y, 46, 0xff3010, AV);
    voz('rugido', 0.8, { rate: 1.1 });
    S.time.delayedCall(AV, () => {
      if (!vivo(d)) return;
      const dy = d.body.bottom - d.y, q = { t: 0 }, x0 = d.x, y0 = d.y, x1 = dest.x, y1 = dest.y - dy;
      let pego = false, ult = 0;
      son('ck_pisoton_jefe', 0.7) || son('ck_derrumbe', 0.6);
      S.tweens.add({ targets: q, t: 1, duration: 520, ease: 'Quad.easeIn', onUpdate: () => {
        if (!vivo(d)) return;
        d.body.reset(x0 + (x1 - x0) * q.t, y0 + (y1 - y0) * q.t);
        const p = piesE(d);
        if (q.t - ult > 0.12) { ult = q.t; rastro(S, p.x, p.y); }
        const h2 = pies(S); if (!pego && Math.hypot(h2.x - p.x, (h2.y - p.y) / 0.7) < 40 && golpe(S, 2)) pego = true;
      }, onComplete: () => {
        if (!vivo(d)) return;
        S.cameras.main.shake(300, 0.01); pfx(S, 'pfx_impacto', d.x, piesE(d).y, { escala: 0.8, prof: d.depth + 2, suma: true });
        d.clearTint(); d.isAttacking = false; anim(S, d, 'idle');
        S.time.delayedCall(500, () => { if (vivo(d) && d.state === 'ck_azrath') d.state = 'chase'; });
      } });
    });
  };
  const rastro = (S, x, y) => {
    const s = pfx(S, 'pfx_llama', x, y + 2, { escala: R(0.8, 1.1), prof: Math.round(y) + 2, dura: 2600 });
    luz(x, y - 10, [255, 120, 40], 50, 2600);
    let quemo = false; const t0 = S.time.now;
    const ev = S.time.addEvent({ delay: 150, loop: true, callback: () => {
      if (S.time.now - t0 > 2600 || !S.player) { ev.remove(); return; }
      const h = pies(S); if (!quemo && Math.hypot((h.x - x) / 16, (h.y - y) / 10) < 1 && golpe(S, 1)) quemo = true;
    } });
    return s;
  };
  // el aliento del abismo: un chorro de fuego hacia donde estás
  const aliento = (S, F) => {
    const d = F.d; if (!vivo(d)) return;
    d.state = 'ck_azrath'; d.isAttacking = true; d.setVelocity(0, 0);
    const h = pies(S), izq = h.x < d.x; d.setFlipX(izq);
    anim(S, d, 'attack2'); voz('grunido', 0.8);
    const bx = d.x + (izq ? -34 : 34), by = d.y - 18;
    const carga2 = pfx(S, 'pfx_carga_rayo', bx, by, { escala: 0.7, prof: d.depth + 3, suma: true, tinte: 0xff8a40 });
    S.time.delayedCall(650, () => {
      if (carga2 && carga2.active) carga2.destroy();
      if (!vivo(d)) return;
      const h2 = pies(S), an = Math.atan2(h2.y - 10 - by, h2.x - bx);
      const s = pfx(S, 'pfx_aliento', bx, by, { escala: 1.7, prof: d.depth + 4, giro: an, dura: 1100 });
      voz('aliento', 1); son('fireball', 0.5, { rate: 0.7 }); son('ck_f_impacto', 0.4, { rate: 0.6 });
      luz(bx + Math.cos(an) * 80, by + Math.sin(an) * 80, [255, 140, 50], 120, 1100);
      let ult = 0; const t0 = S.time.now;
      const ev = S.time.addEvent({ delay: 100, loop: true, callback: () => {
        if (S.time.now - t0 > 1100 || !vivo(d)) { ev.remove(); d.isAttacking = false; anim(S, d, 'idle'); S.time.delayedCall(300, () => { if (vivo(d) && d.state === 'ck_azrath') d.state = 'chase'; }); return; }
        const q = pies(S), qa = Math.atan2(q.y - 10 - by, q.x - bx), da = Math.abs(Phaser.Math.Angle.Wrap(qa - an)), dist = Math.hypot(q.x - bx, q.y - by);
        if (da < 0.3 && dist < 230 && S.time.now - ult > 450 && golpe(S, 1)) ult = S.time.now;
        brasa(S, bx + Math.cos(an) * R(30, 200), by + Math.sin(an) * R(30, 200), null, d.depth + 5);
      } });
    });
  };
  // las garras de lava: la lava revienta en fila hacia vos
  const garras = (S, F) => {
    const d = F.d; if (!vivo(d)) return;
    d.state = 'ck_azrath'; d.isAttacking = true; d.setVelocity(0, 0);
    anim(S, d, 'attack1'); son('ck_pisoton_jefe', 0.7) || son('ck_derrumbe', 0.6);
    pfx(S, 'pfx_sismo', piesE(d).x, piesE(d).y, { escala: 0.9, prof: Math.round(piesE(d).y) + 1, tinte: 0xff8a40 });
    const o = piesE(d), h = pies(S), an = Math.atan2(h.y - o.y, h.x - o.x), N = 7;
    for (let i = 1; i <= N; i++) {
      const p = alIsla(S, o.x + Math.cos(an) * i * 40, o.y + Math.sin(an) * i * 40 * 0.7, 6), t = 350 + i * 120;
      S.time.delayedCall(i * 120, () => marca(S, p.x, p.y, 20, 360));
      S.time.delayedCall(t, () => {
        pfx(S, 'pfx_crater_fuego', p.x, p.y, { escala: 0.75, prof: Math.round(p.y) + 1 });
        pfx(S, 'pfx_llama', p.x, p.y, { escala: 1.4, prof: Math.round(p.y) + 3, dura: 500, suma: true });
        luz(p.x, p.y - 10, [255, 120, 40], 60, 500); son('fireball', 0.3, { rate: R(0.8, 1.1), minGap: 60 });
        const q = pies(S); if (Math.hypot((q.x - p.x) / 22, (q.y - p.y) / 14) < 1) golpe(S, 1);
      });
    }
    S.time.delayedCall(900, () => { if (!vivo(d)) return; d.isAttacking = false; anim(S, d, 'idle'); if (d.state === 'ck_azrath') d.state = 'chase'; });
  };
  // el eclipse: todo se oscurece y llueve fuego, menos en dos círculos de luz
  const eclipse = (S, F) => {
    const d = F.d; if (!vivo(d)) return;
    F.eclipse = true; d._azInv = true; d.state = 'ck_azrath'; d.isAttacking = false; d.setVelocity(0, 0); d._esp = S.time.now + 1e9;
    anim(S, d, 'attack2');
    globo(S, d, '¡QUE EL ABISMO SE TRAGUE LA LUZ!', 2000);
    voz('risa', 1); S.time.delayedCall(900, () => voz('rugido', 0.7, { rate: 0.85 })); S.cameras.main.shake(800, 0.008);
    const c = centro(S), I = isla();
    const os = S.add.rectangle(c.x, c.y, 4000, 3000, 0x050008, 1).setDepth(19998.5).setAlpha(0);
    S.tweens.add({ targets: os, alpha: 0.7, duration: 700 });
    F.capa = 0.35;
    const lados = Math.random() < 0.5 ? [[-0.55, 0.15], [0.45, -0.3]] : [[0.55, 0.15], [-0.45, -0.3]];
    const seguros = lados.map(([fx, fy]) => ({ x: c.x + I.rx * fx, y: c.y + I.ry * fy, r: 34 }));
    const marcas = seguros.map(q => {
      const g = S.add.ellipse(q.x, q.y, q.r * 2, q.r * 1.24, 0xfff0a8, 0.35).setBlendMode(ADD()).setDepth(19999);
      const g2 = S.add.ellipse(q.x, q.y, q.r * 2, q.r * 1.24).setStrokeStyle(2, 0xffffff, 0.9).setDepth(19999);
      S.tweens.add({ targets: [g, g2], scale: { from: 1.4, to: 1 }, alpha: { from: 0, to: 1 }, duration: 600 });
      luz(q.x, q.y, [255, 240, 180], 90, 3800);
      return [g, g2];
    });
    S.time.delayedCall(900, () => cartel(S, '¡A la luz! ¡Metete en un círculo!', 0xfff0a8));
    const AV = 3000;
    for (let i = 0; i < 22; i++) {
      let x = 0, y = 0, k = 0;
      do { x = c.x + R(-I.rx, I.rx); y = c.y + R(-I.ry, I.ry); k++; } while ((!enIsla(S, x, y, 8) || seguros.some(q => Math.hypot((x - q.x) / q.r, (y - q.y) / (q.r * 0.62)) < 1.3)) && k < 20);
      const t = AV - 330 + R(0, 500);
      S.time.delayedCall(t - 400, () => marca(S, x, y, 22, 400));
      S.time.delayedCall(t, () => pfx(S, 'pfx_meteoro', x, y, { escala: R(0.38, 0.5), prof: Math.round(y) + 30 }));
      S.time.delayedCall(t + 330, () => { for (let k2 = 0; k2 < 5; k2++) brasa(S, x + R(-10, 10), y - R(0, 6), null, 19999); son('fireball', 0.3, { rate: R(0.7, 1), minGap: 70 }); });
    }
    S.time.delayedCall(AV + 150, () => {
      S.cameras.main.shake(700, 0.012); son('ck_derrumbe', 0.8);
      const h = pies(S), salvo = seguros.some(q => Math.hypot((h.x - q.x) / q.r, (h.y - q.y) / (q.r * 0.62)) < 1.05);
      if (!salvo && golpe(S, 2)) cartel(S, '¡El fuego del eclipse!', 0xff8a40);
    });
    S.time.delayedCall(AV + 1000, () => {
      S.tweens.add({ targets: os, alpha: 0, duration: 700, onComplete: () => os.destroy() }); F.capa = null;
      marcas.forEach(m => S.tweens.add({ targets: m, alpha: 0, duration: 500, onComplete: () => m.forEach(o => o.destroy()) }));
      if (!vivo(d)) return;
      d._azInv = false; d.state = 'chase'; d._esp = S.time.now + 6000; F.prox = S.time.now + 6500;
      const RO = window.CK_ROLES; if (RO && RO.aturdir) RO.aturdir(S, d, 3000);
      cartel(S, 'Azrath quedó agotado', 0xfde68a);
    });
  };
  const ESP3 = { carga, aliento, garras };
  // (v2) el contorno: oscuro siempre (se recorta contra la lava), de fuego y latiendo en la furia
  const contorno = (S, F, now) => {
    const d = F.d; if (!vivo(d) || !d.preFX || !d.preFX.addGlow) return;
    try {
      if (!F.glow) { F.glow = d.preFX.addGlow(0x140202, 3, 0, false, 0.1, 6); F.glowD = d; }
      if (F.fase === 3) { F.glow.color = 0xff7a20; F.glow.outerStrength = 2.5 + 1.5 * Math.sin(now / 160); }
      else { F.glow.color = 0x140202; F.glow.outerStrength = 3; }
    } catch (e) {}
  };

  // ================================================================== enganches
  const u0 = P.update;
  P.update = function () {
    const r = u0.apply(this, arguments);
    try {
      const S = this; if (!aqui(S) || !S._ckml || !S.player) return r;
      const now = S.time.now;
      fuegoAbismo(S); lavaViva(S, now);
      const d = S.enemies && S.enemies.getChildren().find(e => vivo(e) && e.type === DEMONIO);
      if (!d) {
        if (S._az && S._az.d && S._az.d.isDead && !S._az.muerto) { S._az.muerto = true; voz('muerte', 1); }      // (v2) su último grito
        if (S._az && S._az.halo) { try { S._az.halo.destroy(); } catch (e) {} } if (S._az && !S._az.muerto) S._az = null; return r;
      }
      const F = (S._az && S._az.d === d) ? S._az : (S._az = { d, fase: 1 });
      S._c3CapaFija = F.capa !== undefined && F.capa !== null ? F.capa : 0.2;      // (v2: 0,2; antes 0,5) que se vea
      contorno(S, F, now);
      if (S.dialogOpen || S._ckEscena || S.isDead) return r;
      const frac = d.hp / d.maxHp;
      if (F.fase === 1 && frac <= 0.66 && !d.isAttacking) alLava(S, F);
      if (F.fase === 2) {
        d.setVelocity && d.setVelocity(0, 0);
        cadenas(S, F, now);
        (F.cor || []).forEach(q => { if (!q.roto && q.r.roto) quiebra(S, F, q); });
        if (F.paso === 'pelea' && now > F.prox) {
          F.prox = now + R(2600, 3400);
          const k = F.n++ % 3; (k === 1 ? bolas : barrido)(S, F);
          if (F.n % 7 === 6) diablillos(S, F);
        }
      }
      if (F.fase === 3) {
        brillo(S, F, now);
        if (!F.eclipse && frac <= 0.25 && !d.isAttacking && d.state === 'chase') eclipse(S, F);
        else if (now > F.prox && d.state === 'chase' && !d.isAttacking) {
          F.prox = now + R(4200, 5600);
          let L = Object.keys(ESP3); if (F.ult && L.length > 1) L = L.filter(k => k !== F.ult);
          const h = pies(S), o = piesE(d), dist = Math.hypot(h.x - o.x, h.y - o.y);
          if (dist < 70) L = L.filter(k => k !== 'carga') .concat(['garras']);
          const k = L[Math.floor(Math.random() * L.length)]; F.ult = k; ESP3[k](S, F);
          d._esp = Math.max(d._esp || 0, now + 2600);                // la lluvia y la onda esperan un poco después de uno de estos
        }
      }
    } catch (e) { if (!P._azErr) { P._azErr = 1; console.warn('[azrath]', e); } }
    return r;
  };
  // los golpes del héroe (para saber quién le pega a los corazones)
  ['checkMeleeHits', 'checkThrustHits', 'checkWizardMagicHits', 'checkSpinHits'].forEach(fn => {
    const f0 = P[fn]; if (!f0) return;
    P[fn] = function () { this._azHeroe = true; try { return f0.apply(this, arguments); } finally { this._azHeroe = false; } };
  });
  // con el demonio en la lava o en el eclipse, los golpes no entran
  const de0 = P.damageEnemy;
  P.damageEnemy = function (enemy) {
    if (enemy && enemy._azInv && !enemy.isDead) {
      const now = this.time.now;
      if (now > (enemy._azAviso || 0)) { enemy._azAviso = now + 900; this.createFloatingText(enemy.x, enemy.y - 60, '¡INVULNERABLE!', 0xffb070); }
      return;
    }
    // (v2) a veces se queja cuando le pegan
    if (enemy && enemy.type === DEMONIO && !enemy.isDead && this._ckml) {
      const now = this.time.now;
      if (now > (enemy._azQueja || 0) && Math.random() < 0.4) { enemy._azQueja = now + R(2600, 4200); voz('dolor', 0.55, { rate: R(0.95, 1.12) }); }
    }
    return de0.apply(this, arguments);
  };
  window.CK_AZRATH = { alLava, caida, furia, eclipse, barrido, bolas, carga, aliento, garras, fuegoAbismo, voz };
})();
