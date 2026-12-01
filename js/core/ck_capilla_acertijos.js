'use strict';
/* Los que rezan en la capilla y el Códice de las Brumas (29/11, nota 7 de notas_para_corregir (9).json, en la Capilla de
   Brumavieja: "acá aparecerán fantasmas que ya están y tendremos un puzzle antes de agarrar el códice: los fantasmas nos
   tirarán unas adivinanzas y tendremos que contestar en el orden correcto, y luego aparecerá el códice").
   - Paso 5, la primera vez que se entra a la capilla (con la puerta ya abierta): se apagan las velas, y tres de los fantasmas
     de la capilla (los mismos dibujos de ck_fantasmas.js: la aldeana del pañuelo, el viejo de capucha y el guardia de la
     lanza) se asoman delante del altar. "Varek nos dejó su libro. No es para cualquiera."
   - Cada uno, en orden, dice un acertijo y se elige la respuesta (tres botones, 1 2 3 o ← → y T). Si se erra uno, se ríen,
     las velas tiemblan ("…Otra vez.") y se empieza de nuevo desde el primero. (20:18, pedido del dueño: "no seas tan obvio
     colocando lo que hay que hacer… no coloques adivinanza sino acertijo"): los fantasmas no explican la regla y el cartel de
     elegir dice quién espera la respuesta, sin contador; lo que hay que hacer lo dice el objetivo. Con las tres: se inclinan y se van, y sobre la piedra del
     altar (a la derecha, donde marcó el dueño) aparece el Códice de las Brumas flotando en una luz verde.
   - Se junta pasando por encima (o con T): story.flags.codice (el Nigromante ya no lo suelta) y el libro se abre solo para
     leerlo (ck_lecturas.js). Después se lleva al Maestre Eloy como siempre.
   - Si uno se va a mitad de los acertijos, al volver empiezan de nuevo; si el Códice quedó en el piso, sigue ahí.
   Banderas en story.flags.bv: acertijos (resuelto), codice_suelo. Va después de ck_brumavieja_historia.js y
   ck_fantasmas.js. Borrar su línea de index.html: el Códice lo suelta el Nigromante, como antes. (Nuevo: v1.) */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;
  const ZCP = 'ed_capilla_brumavieja.main';
  const E = () => window.CK_ESCENA;
  const st = S => (S && S._gameMode === 'campaign' && S.story) || null;
  const fl = s => (s.flags = s.flags || {});
  const bv = s => (fl(s).bv = fl(s).bv || {});
  const zona = S => (S && S.currentZoneKey && S.currentZoneKey()) || '';
  const area = S => (S && S.currentInterior ? S.currentInterior.area : null);
  const son = (k, v, o) => { try { return typeof sfx !== 'undefined' && sfx.fx(k, v, o); } catch (e) { return false; } };
  const R = (a, b) => a + Math.random() * (b - a);
  const LIBRE = () => !!(window.CK_LIBRE && CK_LIBRE());
  const toca = s => !!s && (s.step || 0) === 5 && !fl(s).codice && !LIBRE();

  // ------------------------------------------------------------------ los que rezan y sus acertijos
  const NOMBRE = 'Los que rezan';
  const ADIV = [
    { f: 0, x: 168, y: 140, quien: 'La aldeana del pañuelo',
      t: 'Tengo hojas y no soy árbol. Tengo lomo y no soy caballo. Me abren y no me quejo. ¿Qué soy?',
      ok: 'Un libro', mal: ['Una puerta', 'Un caballo'] },
    { f: 2, x: 240, y: 128, quien: 'El viejo de capucha',
      t: 'Cuanto más grande soy, menos se ve. Llego cada noche y me voy con el gallo. ¿Qué soy?',
      ok: 'La oscuridad', mal: ['La niebla', 'La luna'] },
    { f: 3, x: 312, y: 140, quien: 'El guardia de la lanza',
      t: 'Si me nombrás, me rompés. Acá adentro, todos me guardan. ¿Qué soy?',
      ok: 'El silencio', mal: ['Un secreto', 'Una promesa'] }
  ];
  const CODICE = { x: 324, y: 126 };           // sobre la piedra del altar, a la derecha (la marca del dueño)

  // ------------------------------------------------------------------ el libro (dibujado acá: tapa violeta, broche y piedra verde)
  const texCodice = S => {
    const k = 'ckca_codice'; if (S.textures.exists(k)) return k;
    const c = document.createElement('canvas'); c.width = 16; c.height = 12; const g = c.getContext('2d');
    const px = (col, r) => { g.fillStyle = col; r.forEach(([x, y, w = 1, h = 1]) => g.fillRect(x, y, w, h)); };
    px('#120a1c', [[1, 1, 14, 1], [0, 2, 1, 8], [15, 2, 1, 7], [1, 10, 14, 1]]);
    px('#3a2a5a', [[1, 2, 14, 8]]);
    px('#5b4486', [[1, 2, 14, 1], [1, 3, 1, 6]]);
    px('#e9dcc0', [[1, 9, 14, 1], [14, 3, 1, 6]]);
    px('#c9a24a', [[5, 4, 6, 1], [5, 7, 6, 1], [5, 4, 1, 4], [10, 4, 1, 4]]);
    px('#6dff9a', [[7, 5, 2, 2]]);
    px('#d6ffe2', [[7, 5, 1, 1]]);
    S.textures.addCanvas(k, c);
    return k;
  };
  const caras = S => {
    const F = window.CK_FANTASMAS; let ks = [];
    try { ks = F && F.tex ? F.tex(S) : []; } catch (e) {}
    return ks;
  };

  // ------------------------------------------------------------------ la escena
  const mezclar = l => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const elegir = (S, tit, ops) => {
    const N = window.CK_NOTAS_10;
    if (N && N.elegir) return N.elegir(S, tit, ops);
    return Promise.resolve(0);
  };
  const empezar = S => {
    const e = E(), s = st(S), a = area(S); if (!e || !e.correr || !s || !a || S._ckEscena || S._ckcaVa) return;
    const ks = caras(S); if (ks.length < 4) return;              // las texturas todavía cargan: se intenta de nuevo
    S._ckcaVa = true; S._ckSinFantasmas = true;
    const fan = [];
    const velas = S.add.rectangle(a.x + a.w / 2, a.y + a.h / 2, a.w, a.h, 0x0a1420, 0).setDepth(29000);
    e.correr(S, async () => {
      son('ck_fantasma_aparece', 0.6, { rate: 0.85 });
      S.tweens.add({ targets: velas, fillAlpha: 0.38, duration: 900 });
      await e.camara(S, 240, 150, 900);
      for (const q of ADIV) {
        const sp = S.add.image(a.x + q.x, a.y + q.y, ks[q.f]).setOrigin(0.5, 1).setScale(1.9).setAlpha(0).setDepth(a.y + q.y + 40);
        S.tweens.add({ targets: sp, alpha: 0.78, y: sp.y - 4, duration: 700, ease: 'Sine.easeOut' });
        S.tweens.add({ targets: sp, y: sp.y - 9, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: 700 });
        son('ck_fantasma_aparece', 0.45, { rate: R(0.9, 1.1) });
        fan.push(sp);
        await e.esperar(450);
      }
      await e.dialogo(S, NOMBRE, [
        'Shh… Otro vivo. Hace tanto que no entraba uno…',
        'El de la capa negra nos dejó su libro. Dijo que lo cuidáramos. Que no es para cualquiera.',
        'Nosotros preguntamos… y escuchamos. Tenemos todo el tiempo del mundo.'
      ], null);
      // las tres, en orden; un error y de vuelta a la primera
      let i = 0, vueltas = 0;
      while (i < ADIV.length && vueltas < 30) {
        const q = ADIV[i], sp = fan[i];
        S.tweens.add({ targets: sp, alpha: 1, scale: 2.1, duration: 300, yoyo: true });
        son('ck_fantasma_susurro', 0.55, { rate: R(0.9, 1.05) });
        await e.dialogo(S, q.quien, [q.t], null);
        const ops = mezclar([q.ok].concat(q.mal));
        const k = await elegir(S, q.quien + ' espera…', ops);
        if (ops[k] === q.ok) {
          son('quest_done', 0.4, { rate: 1.3 }) || son('chest_open', 0.4);
          sp.setTint(0xbaffd0);
          await e.globo(S, sp, '…sí…', 1100, 46);
          i++;
        } else {
          vueltas++;
          son('ck_fantasma_susurro', 0.8, { rate: 0.7 }); son('necro_cast', 0.35, { rate: 1.5 });
          S.cameras.main.shake(350, 0.004);
          S.tweens.add({ targets: velas, fillAlpha: 0.62, duration: 160, yoyo: true });
          fan.forEach(f => { f.clearTint(); S.tweens.add({ targets: f, alpha: 0.25, duration: 200, yoyo: true, repeat: 2 }); });
          await e.globo(S, fan[1], '…jijiji… no…', 1300, 46);
          await e.dialogo(S, NOMBRE, ['…Otra vez.'], null);
          i = 0;
        }
      }
      // resuelto
      const b = bv(s); b.acertijos = true; b.codice_suelo = true; S.saveStory && S.saveStory(); S.updateObjective && S.updateObjective();
      await e.dialogo(S, NOMBRE, ['Contestaste bien. Llevátelo… y que no te diga tu nombre de noche, como a él.'], null);
      fan.forEach((f, j) => S.tweens.add({ targets: f, alpha: 0, y: f.y - 18, scale: 1.6, delay: j * 180, duration: 900, ease: 'Sine.easeIn', onComplete: () => f.destroy() }));
      son('ck_fantasma_aparece', 0.5, { rate: 0.7 });
      await e.esperar(700);
      await e.camara(S, CODICE.x, CODICE.y - 10, 700);
      ponerCodice(S, true);
      await e.esperar(1400);
      S.tweens.add({ targets: velas, fillAlpha: 0, duration: 800, onComplete: () => velas.destroy() });
    }).then(() => { S._ckcaVa = false; S._ckSinFantasmas = false; }).catch(() => {
      S._ckcaVa = false; S._ckSinFantasmas = false;
      fan.forEach(f => { try { f.destroy(); } catch (er) {} }); try { velas.destroy(); } catch (er) {}
    });
  };

  // ------------------------------------------------------------------ el Códice en el piso
  const ponerCodice = (S, conLuz) => {
    const a = area(S); if (!a || (S._ckcaLibro && S._ckcaLibro.sp.active)) return;
    const x = a.x + CODICE.x, y = a.y + CODICE.y;
    const halo = S.add.ellipse(x, y + 2, 34, 11, 0x6dff9a, 0.35).setBlendMode(Phaser.BlendModes.ADD).setDepth(y - 1);
    const sp = S.add.image(x, y - 14, texCodice(S)).setScale(1.6).setDepth(y + 1);
    S.tweens.add({ targets: sp, y: y - 22, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    S.tweens.add({ targets: halo, alpha: { from: 0.15, to: 0.55 }, duration: 800, yoyo: true, repeat: -1 });
    if (conLuz) {
      const rayo = S.add.rectangle(x, y - 60, 18, 120, 0x9dffb6, 0.5).setBlendMode(Phaser.BlendModes.ADD).setDepth(y + 2);
      S.tweens.add({ targets: rayo, alpha: 0, scaleX: 3, duration: 900, onComplete: () => rayo.destroy() });
      son('necro_cast', 0.5, { rate: 1.2 }); son('chest_open', 0.5);
      for (let i = 0; i < 14; i++) {
        const c = S.add.circle(x + R(-14, 14), y - R(0, 30), R(1.5, 3), 0x9dffb6, 0.9).setBlendMode(Phaser.BlendModes.ADD).setDepth(y + 3);
        S.tweens.add({ targets: c, y: c.y - R(20, 50), alpha: 0, duration: R(700, 1300), onComplete: () => c.destroy() });
      }
    }
    (a.objs = a.objs || []).push(sp, halo);
    S._ckcaLibro = { sp, halo, x, y, t0: S.time.now + 600 };
  };
  const juntar = S => {
    const s = st(S), L = S._ckcaLibro; if (!s || !L) return;
    S._ckcaLibro = null;
    S.tweens.killTweensOf(L.sp); S.tweens.killTweensOf(L.halo); L.halo.destroy();
    S.tweens.add({ targets: L.sp, x: S.player.x, y: S.player.y - 28, scale: 0.7, alpha: 0, duration: 420, onComplete: () => L.sp.destroy() });
    const b = bv(s); delete b.codice_suelo;
    fl(s).codice = true;
    S.createFloatingText(S.player.x, S.player.y - 70, '📖 CÓDICE DE LAS BRUMAS', 0xc4b5fd);
    son('quest_done', 0.6) || son('page_flip', 0.7);
    S.saveStory && S.saveStory(); S.updateObjective && S.updateObjective();
  };

  // ------------------------------------------------------------------ enganches
  const ar0 = P.onAreaShown;
  P.onAreaShown = function () {
    const r = ar0 ? ar0.apply(this, arguments) : undefined;
    try {
      const S = this; S._ckcaLibro = null; S._ckcaVa = false; S._ckSinFantasmas = false;
      const s = st(S);
      if (s && zona(S) === ZCP) {
        if (bv(s).codice_suelo && !fl(s).codice) S.time.delayedCall(400, () => zona(S) === ZCP && ponerCodice(S, false));
        else if (toca(s) && !bv(s).acertijos) S._ckcaEsperar = S.time.now + 1100;
      }
    } catch (e) { console.warn('[capilla acertijos]', e); }
    return r;
  };
  const u0 = P.update;
  P.update = function () {
    const r = u0.apply(this, arguments);
    try {
      const S = this;
      if (S._gameMode === 'campaign' && S.player && zona(S) === ZCP) {
        const s = st(S);
        if (s && S._ckcaEsperar && S.time.now > S._ckcaEsperar && !S._ckEscena && !S.dialogOpen && !S._overlay && !S._doorTransition) {
          S._ckcaEsperar = toca(s) && !bv(s).acertijos ? S.time.now + 1500 : 0;   // si las texturas no están, se reintenta
          if (toca(s) && !bv(s).acertijos) empezar(S);
        }
        const L = S._ckcaLibro, b = S.player.body;
        if (L && b && S.time.now > L.t0 && !S._ckEscena && !S.dialogOpen && !S._overlay && Math.hypot(b.center.x - L.x, (b.bottom - L.y) * 1.3) < 24) juntar(S);
      }
    } catch (e) { if (!P._ckcaAv) { P._ckcaAv = 1; console.warn('[capilla acertijos]', e); } }
    return r;
  };
  const i0 = P.interact;
  P.interact = function () {
    try {
      const L = this._ckcaLibro, b = this.player && this.player.body;
      if (L && b && !this.dialogOpen && !this._overlay && !this._ckEscena && Math.hypot(b.center.x - L.x, b.bottom - L.y) < 44) { juntar(this); return; }
    } catch (e) {}
    return i0.apply(this, arguments);
  };
  // el cartel del objetivo mientras el Códice espera
  const ob0 = P.updateObjective;
  P.updateObjective = function () {
    const r = ob0.apply(this, arguments);
    try {
      const s = st(this);
      if (s && (s.step || 0) === 5 && zona(this) === ZCP && !fl(s).codice) {
        const el = document.querySelector('#ck-objective .ck-obj-text');
        if (el) el.textContent = bv(s).acertijos ? 'Juntá el Códice de las Brumas (sobre la piedra del altar)'
          : 'Los que rezan cuidan el libro de Varek: respondé bien sus tres acertijos, en orden (si errás uno, vuelven a empezar)';
      }
    } catch (e) {}
    return r;
  };
  window.CK_CAPILLA_ACERTIJOS = { ADIV, CODICE, empezar, toca };
})();
