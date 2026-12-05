'use strict';
/* Horos: la anticipación del meteoro y del hielo (04/12, noche, pedidos del dueño: "el meteorito dale un poco más de
   animación antes de que spawnee el meteoro"; "a la que tira las picas de hielo dale una anticipación").
   - METEORO (HACER.meteoro de ck_heroes_pedidos.js): antes de que la roca empiece a caer, 0,7 s de "llamado": Horos levanta
     el báculo (wizard_thunder_raise), brasas que entran a la piedra del báculo y la ponen al rojo, la tierra tiembla de a
     poco, en el cielo sobre el lugar donde va a caer se abre una boca de fuego (aro anaranjado que crece, resplandor que
     suma luz y brasas que se desprenden) y en el piso un círculo rojo que late. Suena el llamado (hz_meteoro_llamado,
     ElevenLabs) y, cuando arranca la caída, el silbido de la roca (hz_meteoro_cae). Después sigue el meteoro de siempre.
   - RÁFAGA HELADA (las esquirlas de hielo, b_escarcha) y LANZA DE HIELO: 0,32 s antes de soltar, la escarcha se junta en la
     piedra del báculo (cristalitos celestes que entran y un brillo frío), una marca tenue muestra hacia dónde van a salir y
     suena el hielo que se forma (hz_hielo_carga). Después sale como siempre.
   Mientras tanto Horos queda quieto (como al lanzar). Si cae o cambia de lugar en el medio, no sale nada.
   Borrar la línea de index.html deja todo como antes. */
(function () {
  if (typeof MainGameScene === 'undefined' || typeof Phaser === 'undefined') return;
  const HB = () => window.CK_HABILIDADES, EQ = () => window.CK_EQUIPO, VX = () => window.CK_VFX;
  const son = (k, v, o) => { try { return sfx.fx(k, v, o); } catch (e) { return false; } };
  const R = (a, b) => a + Math.random() * (b - a);
  const LLAMADO = 700, HIELO = 320;
  const ok = (S, tok) => S && S.player && S.player.active && !S.isDead && !S._doorTransition && S._ckHzTok === tok && S.playerHero === 'wizard';
  const punta = S => { const p = S.player, k = Math.abs(p.scaleX) / 1.2, d = p.flipX ? -1 : 1; return { x: p.x + d * 8 * k, y: p.y - 18 * k }; };
  const dir = S => { const E = EQ(); return E && E.dir ? E.dir(S) : [S.facingDirection === 'left' ? -1 : 1, 0]; };
  const luz = (x, y, c, r, ms) => { try { window.CK_LUZ && CK_LUZ.agregar && CK_LUZ.agregar({ x, y, c, r, f: 1, ms }); } catch (e) {} };
  const fx = (S, k, x, y, o) => { try { const V = VX(); return V && V.fx ? V.fx(S, k, x, y, o) : null; } catch (e) { return null; } };
  const quieto = (S, ms) => { S.isAttacking = true; S.player.setVelocity && S.player.setVelocity(0, 0); return ms; };
  const levantar = S => { const p = S.player; if (S.anims.exists('wizard_thunder_raise')) { p.play('wizard_thunder_raise'); } };
  // partícula que va hacia un punto (la que entra al báculo)
  const entra = (S, t, color, n, vida, r0, r1, prof) => {
    for (let i = 0; i < n; i++) {
      const a = R(0, Math.PI * 2), r = R(r0, r1), q = S.add.rectangle(t.x + Math.cos(a) * r, t.y + Math.sin(a) * r * 0.8, R(1, 3), R(1, 3), color[Math.floor(R(0, color.length))], 1).setBlendMode(1).setDepth(prof);
      S.tweens.add({ targets: q, x: t.x + R(-1, 1), y: t.y + R(-1, 1), alpha: { from: 0.4, to: 1 }, duration: vida, ease: 'Quad.easeIn', onComplete: () => q.destroy() });
    }
  };
  const FUEGO = [0xffb04a, 0xff6a1a, 0xffe08a, 0xff8a2a], HIELO_C = [0xcff4ff, 0x9fd8ff, 0x7ab8ff, 0xffffff];

  // ================================================================== el meteoro
  const meteoro = m0 => function (S) {
    if (!S || !S.player || S.playerHero !== 'wizard' || S._ckHzEn) return m0.apply(this, arguments);
    const self = this, args = arguments, p = S.player, [dx, dy] = dir(S);
    const tx = p.x + dx * 110, ty = p.y + 12 + dy * 90, tok = S._ckHzTok = (S._ckHzTok || 0) + 1;
    levantar(S); S._ckBaculo = 'fuego';
    son('hz_meteoro_llamado', 0.75) || son('fire_cast', 0.8, { rate: 0.5 });
    son('fire_cast', 0.45, { rate: 0.6 });
    S.cameras.main.shake(LLAMADO, 0.0016);
    const prof = p.depth + 5, cieloY = ty - 250;
    // la boca de fuego en el cielo y el círculo del piso
    const g = S.add.graphics().setDepth(29990).setBlendMode(1), piso = S.add.graphics().setDepth(Math.round(ty) - 21);
    const t0 = S.time.now;
    const ev = S.time.addEvent({ delay: 16, loop: true, callback: () => {
      if (!g.active) { ev.remove(); return; }
      const k = Math.min(1, (S.time.now - t0) / LLAMADO), tp = punta(S);
      g.clear(); piso.clear();
      // el cielo: un aro que crece, el resplandor y la boca brillante
      g.fillStyle(0xff5a1a, 0.10 + k * 0.12); g.fillEllipse(tx - dx * 30, cieloY, 70 + k * 80, 26 + k * 30);
      g.fillStyle(0xffb04a, 0.18 + k * 0.25); g.fillEllipse(tx - dx * 30, cieloY, 26 + k * 40, 9 + k * 14);
      g.fillStyle(0xfff0c0, 0.4 * k); g.fillEllipse(tx - dx * 30, cieloY, 8 + k * 16, 3 + k * 5);
      g.lineStyle(2, 0xff8a2a, 0.5 + 0.4 * k); g.strokeEllipse(tx - dx * 30, cieloY, 40 + k * 70, 14 + k * 24);
      // la piedra del báculo al rojo
      const r = 2 + k * 4 * (0.85 + Math.random() * 0.3);
      g.fillStyle(0xff6a1a, 0.35); g.fillCircle(tp.x, tp.y, r * 2.2); g.fillStyle(0xffe08a, 0.9); g.fillCircle(tp.x, tp.y, r * 0.8);
      // el círculo del piso que late
      const lat = 0.5 + 0.5 * Math.sin((S.time.now - t0) / 70);
      piso.lineStyle(2, 0xff4a1a, 0.35 + 0.35 * lat * k); piso.strokeEllipse(tx, ty, 30 + k * 50, 14 + k * 22);
      piso.fillStyle(0xff3a0a, 0.08 + 0.1 * k); piso.fillEllipse(tx, ty, 30 + k * 50, 14 + k * 22);
      // brasas: entran al báculo y caen de la boca del cielo
      if (Math.random() < 0.8) entra(S, tp, FUEGO, 2, R(220, 320), 16, 34, prof);
      if (Math.random() < 0.5 + k * 0.4) {
        const q = S.add.rectangle(tx - dx * 30 + R(-30, 30) * (0.4 + k), cieloY + R(-4, 6), 2, R(2, 4), FUEGO[Math.floor(R(0, 4))], 1).setBlendMode(1).setDepth(29991);
        S.tweens.add({ targets: q, y: q.y + R(40, 110), alpha: 0, duration: R(400, 700), onComplete: () => q.destroy() });
      }
    } });
    luz(tx, cieloY + 40, [255, 140, 60], 150, LLAMADO + 300);
    S.time.delayedCall(LLAMADO, () => {
      ev.remove();
      if (!ok(S, tok)) { try { g.destroy(); piso.destroy(); } catch (e) {} S.isAttacking = false; S._ckBaculo = null; return; }
      S.tweens.add({ targets: [g, piso], alpha: 0, duration: 500, onComplete: () => { g.destroy(); piso.destroy(); } });
      son('hz_meteoro_cae', 0.8);
      let ms = 450; S._ckHzEn = true; try { ms = m0.apply(self, args); } catch (e) { console.warn('[horos poderes] meteoro', e); } finally { S._ckHzEn = false; }
      S.time.delayedCall(Math.max(0, ms || 0), () => { if (S._ckHzTok === tok) S.isAttacking = false; });
    });
    quieto(S, LLAMADO);
    return LLAMADO + 460;
  };

  // ================================================================== el hielo: la escarcha se junta antes de salir
  const hielo = (h0, n, abre) => function (S) {
    if (!S || !S.player || S.playerHero !== 'wizard' || S._ckHzEn) return h0.apply(this, arguments);
    const self = this, args = arguments, p = S.player, d = dir(S), tok = S._ckHzTok = (S._ckHzTok || 0) + 1;
    const ang = Math.atan2(d[1], d[0]);
    levantar(S); S._ckBaculo = 'azul';
    son('hz_hielo_carga', 0.6) || son('ice_cast', 0.5, { rate: 0.7 });
    const prof = p.depth + 5, g = S.add.graphics().setDepth(prof).setBlendMode(1), marca = S.add.graphics().setDepth(Math.round(p.y) - 3), t0 = S.time.now;
    const ev = S.time.addEvent({ delay: 16, loop: true, callback: () => {
      if (!g.active) { ev.remove(); return; }
      const k = Math.min(1, (S.time.now - t0) / HIELO), tp = punta(S);
      g.clear(); marca.clear();
      const r = 1.5 + k * 3.5;
      g.fillStyle(0x9fd8ff, 0.3); g.fillCircle(tp.x, tp.y, r * 2.4); g.fillStyle(0xe8fbff, 0.95); g.fillRect(Math.round(tp.x - r * 0.5), Math.round(tp.y - r), Math.round(r), Math.round(r * 2)); g.fillRect(Math.round(tp.x - r), Math.round(tp.y - r * 0.5), Math.round(r * 2), Math.round(r));
      if (Math.random() < 0.9) entra(S, tp, HIELO_C, 2, R(160, 240), 12, 26, prof);
      // hacia dónde salen: líneas tenues que se alargan
      for (let i = 0; i < n; i++) {
        const a = ang + (n > 1 ? (i / (n - 1) - 0.5) * abre : 0), L = 20 + k * 48;
        marca.lineStyle(1, 0xbfe8ff, 0.12 + 0.3 * k); marca.beginPath(); marca.moveTo(p.x + Math.cos(a) * 12, p.y - 6 + Math.sin(a) * 9);
        marca.lineTo(p.x + Math.cos(a) * (12 + L), p.y - 6 + Math.sin(a) * (9 + L * 0.75)); marca.strokePath();
      }
    } });
    luz(p.x, p.y - 14, [170, 220, 255], 70, HIELO + 200);
    S.time.delayedCall(HIELO, () => {
      ev.remove(); try { g.destroy(); marca.destroy(); } catch (e) {}
      if (!ok(S, tok)) { S.isAttacking = false; S._ckBaculo = null; return; }
      fx(S, 'chispa_rayo', punta(S).x, punta(S).y, { escala: 0.3, suma: true, tinte: 0x9fd8ff, giro: ang });
      let ms = 280; S._ckHzEn = true; try { ms = h0.apply(self, args); } catch (e) { console.warn('[horos poderes] hielo', e); } finally { S._ckHzEn = false; }
      S.time.delayedCall(Math.max(0, ms || 0), () => { if (S._ckHzTok === tok) S.isAttacking = false; });
    });
    quieto(S, HIELO);
    return HIELO + 290;
  };

  // ================================================================== enganchar (las funciones las ponen otros archivos al cargar)
  // (las marcas de la función de antes pasan a la nueva: _ckPed de ck_heroes_pedidos.js, _ckFx del editor de habilidades…; sin
  // eso, esos archivos la volvían a envolver con la suya y la anticipación no corría)
  // (sólo cuenta si la de afuera es la nuestra: si otro archivo la envolvió después, copiando las marcas, se vuelve a poner)
  const MIAS = new WeakSet();
  const poner = (T, id, hacer) => {
    const f0 = T && T[id]; if (!f0 || MIAS.has(f0)) return;
    const f = hacer(f0); Object.keys(f0).forEach(k => (f[k] = f0[k])); f._ckHz = true; MIAS.add(f); T[id] = f;
  };
  const envolver = () => {
    try {
      const H = HB() && HB().HACER;
      poner(H, 'meteoro', meteoro);
      poner(H, 'lanza', f0 => hielo(f0, 1, 0));
      poner(EQ() && EQ().hacerBase, 'b_escarcha', f0 => hielo(f0, 4, 0.7));
    } catch (e) { console.warn('[horos poderes]', e); }
  };
  window.addEventListener('load', () => { envolver(); setTimeout(envolver, 500); });
  setInterval(envolver, 2000);
  window.CK_HOROS_PODERES = { LLAMADO, HIELO, envolver };
})();
