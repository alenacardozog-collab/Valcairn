'use strict';
/* Los caballeros negros de Sir Gaspar por la aldea (29/11, pedido del dueño: "por el mapa deambulan caballeros mercenarios
   negros y tratan mal a los aldeanos con frases despectivas, y si hablamos con ellos también").
   - Dos mercenarios (el dibujo del enemigo "mercenario": el hachero de acero negro) andan por la Aldea del Roble desde que
     empieza el camino del Capítulo 1 hasta el final del Capítulo 2 (después, en el Capítulo 3, son enemigos y ya no pasean).
     Caminan por donde caminan los aldeanos (los caminos de ck_vida.js, esquivando casas y agua).
   - Cada tanto, si el héroe está cerca para verlo, uno se le planta a un aldeano y le larga algo despectivo en un globito;
     el aldeano contesta con miedo o con bronca, y a veces se va a su casa. Nunca dos a la vez.
   - Con T se les habla: contestan de mala manera, con frases según el momento de la historia (la niebla, la frontera, y al
     final del Capítulo 2, una amenaza de lo que viene).
   - Si una bestia se les acerca no pelean: "No me pagan para pelear con bichos", y se alejan.
   - No salen en las escenas ni adentro de las casas.
   Borrar su línea de index.html los saca. Usa ck_escenas.js (globos) y ck_vida.js (caminos y casas). */
(function () {
  if (typeof MainGameScene === 'undefined' || typeof STORY_NPCS === 'undefined') return;
  const P = MainGameScene.prototype;
  const CUANTOS = 2, VEL = 40, ZONA = 'village';
  const UNO = l => l[Math.floor(Math.random() * l.length)];
  const R = (a, b) => a + Math.random() * (b - a);
  const escena = () => window.activeGameScene || (window.game && game.scene && game.scene.scenes.find(s => s.startCampaign));
  const nombreHeroe = S => { const h = (typeof HEROES !== 'undefined' && HEROES[S.playerHero]) || { name: 'forastero' }; return h.name.charAt(0) + h.name.slice(1).toLowerCase(); };
  const txt = (S, t) => String(t).replace(/\{h\}/g, nombreHeroe(S));

  // cuándo andan: del camino del Capítulo 1 hasta que el Rey echa al héroe (fin del Capítulo 2)
  const tocaAndar = S => {
    const s = S && S._gameMode === 'campaign' && S.story; if (!s) return false;
    const f = s.flags || {};
    return ((s.step || 0) >= 2 || (f.c2 || 0) >= 1) && (f.c2 || 0) < 9 && !f.c3 && !f.expulsado && !f.infierno;
  };
  const enAldea = S => !S.currentInterior && S.currentZoneKey && S.currentZoneKey() === ZONA;

  // ================================================================== lo que dicen
  const A_ALDEANOS = [
    '¡Correte, campesino! Olés a chiquero.', 'Ese pan es para mí. Ahora sí.', 'Paso a los hombres de Sir Gaspar. Agachá la cabeza.',
    'Más rápido, que no tengo todo el día.', '¿Impuesto? Sí: el mío. Dame esa gallina.', 'Mirá cómo tiembla. Igual que su aldea.',
    'Labriegos… ni para escudo sirven.', 'Fuera del camino, roñoso.', 'Barré bien, que por acá pisa gente importante.',
    '¿Me estás mirando? No me mires.', 'Esa bolsa pesa mucho para vos. Dámela.', 'Volvé a tu rancho, que acá molestás.'
  ];
  const RESPUESTAS = [
    'Sí, señor… perdón, señor.', 'Ya me corro, ya me corro…', 'Era para mis chicos…', 'No hice nada, señor.',
    'Antes la guardia del Capitán nos cuidaba…', '(…cuando se dé vuelta, le escupo la bota)', 'Que San Roque los perdone. Yo no.', '…'
  ];
  const AL_HEROE = {
    siempre: [
      ['¿Qué mirás? Circulá, {h}.'],
      ['Sir Gaspar paga, nosotros cuidamos.', 'Vos no estás en la lista de los que cuidamos.'],
      ['Si querés charlar, pagá. Diez monedas la palabra.', 'Ya me debés treinta.'],
      ['Otro héroe de feria.', 'Andá a jugar a las espadas con los esqueletos, que nosotros trabajamos.'],
      ['El Rey no me paga por escuchar campesinos. Ni héroes.'],
      ['Mi espada no se mancha con gente como vos.', 'Bueno… con vos capaz que sí.'],
      ['¿El Capitán Bruno? Un viejo con una lanza.', 'Los tiempos cambiaron, {h}. Ahora manda el oro.']
    ],
    niebla: [['La niebla es problema de ustedes.', 'Nosotros cuidamos los caminos que nos pagan. Los otros, que se cuiden solos.']],
    frontera: [['¿Orcos en la frontera? Que vaya la guardia de Bruno.', 'Nosotros cuidamos el castillo. Y la bolsa del Rey.'],
      ['Cuando vuelvas de la frontera, si volvés, acordate de quién manda acá.']],
    tarde: [['Disfrutá mientras puedas, {h}.', 'Sir Gaspar tiene planes para este reino. Y vos no estás en ellos.']]
  };
  const alHeroe = S => {
    const f = (S.story && S.story.flags) || {}, c2 = f.c2 || 0;
    const extra = c2 >= 6 ? AL_HEROE.tarde : c2 >= 1 ? AL_HEROE.frontera : AL_HEROE.niebla;
    const l = Math.random() < 0.4 ? UNO(extra) : UNO(AL_HEROE.siempre);
    return l.map(t => txt(S, t));
  };

  // ================================================================== el dibujo y sus animaciones
  const anim = (S, que) => {
    const k = 'ckmn_' + que, tex = 'mercenario_' + que;
    if (S.anims.exists(k)) return k;
    if (!S.textures.exists(tex)) return null;
    const n = (typeof ENEMY_TYPES !== 'undefined' && ENEMY_TYPES.mercenario && ENEMY_TYPES.mercenario.frames[que]) || S.textures.get(tex).frameTotal - 1;
    S.anims.create({ key: k, frames: S.anims.generateFrameNumbers(tex, { start: 0, end: Math.max(0, n - 1) }), frameRate: que === 'walk' ? 10 : 6, repeat: -1 });
    return k;
  };
  const poner = (sp, S, que) => { const k = anim(S, que); if (k && (!sp.anims.currentAnim || sp.anims.currentAnim.key !== k)) sp.play(k, true); };

  // ================================================================== estado
  const M = { lista: [], ultAcoso: -1e9, acosados: new Map() };
  const V = () => window.CK_VIDA;
  const G = S => (V() && V().grillaAldea ? V().grillaAldea(S) : null);
  const aldeanos = S => (S.campaignNPCs || []).filter(n => n.sprite && n.sprite.visible && n.sprite.alpha > 0.9 && (!n.vida || n.vida.modo === 'ruta') && /^npc\d+/.test(n.id || ''));
  // la parte grande y conectada de la aldea (así nunca quedan en un huequito libre en medio del río o entre árboles)
  const PARTE = new WeakMap();
  const grande = g => {
    if (PARTE.has(g)) return PARTE.get(g);
    const N = g.gw * g.gh, et = new Int32Array(N), tam = [0];
    for (let i = 0; i < N; i++) {
      if (g.g[i] || et[i]) continue;
      const k = tam.length, pila = [i]; et[i] = k; let n = 0;
      while (pila.length) {
        const c = pila.pop(); n++;
        const cx = c % g.gw, cy = (c - cx) / g.gw;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
          const x = cx + dx, y = cy + dy, j = y * g.gw + x;
          if (x >= 0 && y >= 0 && x < g.gw && y < g.gh && !g.g[j] && !et[j]) { et[j] = k; pila.push(j); }
        });
      }
      tam.push(n);
    }
    let mejor = 1; tam.forEach((n, k) => { if (n > tam[mejor]) mejor = k; });
    const ok = new Uint8Array(N); for (let i = 0; i < N; i++) ok[i] = et[i] === mejor ? 1 : 0;
    PARTE.set(g, ok);
    return ok;
  };
  const enGrande = (S, x, y) => { const g = G(S); if (!g) return false; const cx = Math.floor(x / 8), cy = Math.floor(y / 8); return cx >= 0 && cy >= 0 && cx < g.gw && cy < g.gh && !!grande(g)[cy * g.gw + cx]; };
  // un lugar libre (y de la parte grande) cerca de (x, y)
  const libreCerca = (S, x, y, r) => {
    const g = G(S); if (!g) return null;
    const ok = grande(g);
    for (let i = 0; i < 14; i++) {
      const rr = i < 10 ? r : r * 2;
      const cx = Math.floor((x + R(-rr, rr)) / 8), cy = Math.floor((y + R(-rr, rr)) / 8);
      if (cx < 1 || cy < 1 || cx >= g.gw - 1 || cy >= g.gh - 1) continue;
      if (ok[cy * g.gw + cx]) return [cx * 8 + 4, cy * 8 + 4];
    }
    return null;
  };
  const crear = (S, i) => {
    if (!S.textures.exists('mercenario_idle')) return null;
    const al = aldeanos(S), base = al[(i * 3) % Math.max(1, al.length)] || { sprite: S.player };
    const p = libreCerca(S, base.sprite.x, base.sprite.y, 40) || libreCerca(S, S.player.x, S.player.y, 120) || [S.player.x + (i ? 60 : -60), S.player.y];
    const sp = S.add.sprite(p[0], p[1], 'mercenario_idle', 0).setOrigin(0.5, 0.6).setScale(1.2).setDepth(p[1]);
    sp._ckMerc = true;
    poner(sp, S, 'idle');
    return { sp, i, modo: 'espera', hasta: S.time.now + R(800, 2500), ruta: null, k: 0, proxAcoso: S.time.now + R(6000, 14000), bicho: 0, trabado: 0 };
  };
  const quitar = () => { M.lista.forEach(m => { try { m.sp.destroy(); } catch (e) {} }); M.lista = []; };

  // caminar por la ruta
  const ir = (S, m, x, y) => {
    const g = G(S); if (!g) return false;
    const ruta = V().camino(g, m.sp.x, m.sp.y, x, y);
    if (!ruta || !ruta.length) return false;
    m.ruta = ruta; m.k = 0; m.modo = 'camina';
    poner(m.sp, S, 'walk');
    return true;
  };
  const paso = (S, m, dt) => {
    const q = m.ruta && m.ruta[m.k];
    if (!q) { m.modo = 'llego'; poner(m.sp, S, 'idle'); return; }
    const dx = q[0] - m.sp.x, dy = q[1] - m.sp.y, d = Math.hypot(dx, dy), v = VEL * dt / 1000;
    if (Math.abs(dx) > 0.5) m.sp.setFlipX(dx < 0);
    if (d <= v) { m.sp.setPosition(q[0], q[1]); m.k++; }
    else m.sp.setPosition(m.sp.x + dx / d * v, m.sp.y + dy / d * v);
    m.sp.setDepth(m.sp.y);
  };

  // un mercenario se le planta a un aldeano
  // el aldeano se queda quieto (el recorrido de npcs.js espera a que se le acabe el idleTimer)
  const frenar = (S, n, ms) => {
    if (!n || !n.sprite || (n.vida && n.vida.modo !== 'ruta')) return;
    if (n.state !== 'idle' || (n.idleTimer || 0) < ms) {
      n.state = 'idle'; n.idleTimer = ms;
      const k = S.anims.exists(n.id + '_idle') ? n.id + '_idle' : S.anims.exists('npc1_idle') ? 'npc1_idle' : null;
      if (k) n.sprite.play(k, true);
    }
  };
  const acosar = async (S, m, n) => {
    const E = window.CK_ESCENA; if (!E || !E.globo) return;
    m.modo = 'acosa'; M.ultAcoso = S.time.now; M.acosados.set(n.id, S.time.now);
    poner(m.sp, S, 'idle');
    m.sp.setFlipX(n.sprite.x < m.sp.x);
    frenar(S, n, 5600);
    n.sprite.setFlipX(m.sp.x < n.sprite.x);
    try {
      await E.globo(S, m.sp, UNO(A_ALDEANOS), 2600, 50);
      if (!n.sprite.active || !n.sprite.visible) return;
      await E.esperar(200);
      await E.globo(S, n.sprite, UNO(RESPUESTAS), 2000, 46);
      // a veces el aldeano se va a su casa
      const v = V(), puerta = v && v.puertaDe && v.puertaDe(S, (v.CASA && v.CASA[n.id]) || 'casa');
      if (puerta && n.vida && n.vida.modo === 'ruta' && Math.random() < 0.35) v.irA(S, n, puerta, 'casa');
    } catch (e) {}
    m.modo = 'espera'; m.hasta = S.time.now + R(1500, 3000); m.proxAcoso = S.time.now + R(14000, 24000);
  };

  const pensar = (S, m) => {
    const now = S.time.now, p = S.player;
    // una bestia cerca: no pelean
    const bicho = S.enemies && S.enemies.getChildren().find(e => e.active && !e.isDead && Math.hypot(e.x - m.sp.x, e.y - m.sp.y) < 150);
    if (bicho && now > m.bicho) {
      m.bicho = now + 20000;
      if (window.CK_ESCENA && CK_ESCENA.globo) CK_ESCENA.globo(S, m.sp, UNO(['No me pagan para pelear con bichos.', 'Eso es trabajo de la guardia.', 'Que se encargue el héroe. Para eso vino.']), 2200, 50);
      const lejos = libreCerca(S, m.sp.x + (m.sp.x - bicho.x) * 1.5, m.sp.y + (m.sp.y - bicho.y) * 1.5, 40);
      if (lejos && ir(S, m, lejos[0], lejos[1])) return;
    }
    // ¿a quién molestar? sólo si el héroe está cerca para verlo, y uno por vez
    const cercaHeroe = Math.hypot(p.x - m.sp.x, p.y - m.sp.y) < 380;
    const otro = M.lista.find(o => o !== m && o.modo === 'acosa');
    if (cercaHeroe && !otro && now > m.proxAcoso && now - M.ultAcoso > 7000 && !S._ckCharla) {
      const n = aldeanos(S).filter(a => now - (M.acosados.get(a.id) || -1e9) > 40000 && Math.hypot(a.sprite.x - p.x, a.sprite.y - p.y) < 420)
        .sort((a, b) => Math.hypot(a.sprite.x - m.sp.x, a.sprite.y - m.sp.y) - Math.hypot(b.sprite.x - m.sp.x, b.sprite.y - m.sp.y))[0];
      if (n && ir(S, m, n.sprite.x + (n.sprite.x < m.sp.x ? 26 : -26), n.sprite.y + 2)) { m.va = n; return; }
    }
    // si no, a pasear cerca de la gente
    m.va = null;
    const ref = UNO(aldeanos(S)) || { sprite: p };
    const q = libreCerca(S, ref.sprite.x, ref.sprite.y, 48);
    if (q && ir(S, m, q[0], q[1])) { m.trabado = 0; return; }
    m.modo = 'espera'; m.hasta = now + R(2000, 4000);
    // trabado (sin camino varias veces seguidas): reaparece, sin que se vea, cerca de un aldeano
    if (++m.trabado >= 3 && Math.hypot(p.x - m.sp.x, p.y - m.sp.y) > 300) {
      const z = libreCerca(S, ref.sprite.x, ref.sprite.y, 40);
      if (z && Math.hypot(p.x - z[0], p.y - z[1]) > 260) { m.sp.setPosition(z[0], z[1]).setDepth(z[1]); m.trabado = 0; }
    }
  };

  const u0 = P.update;
  P.update = function (time, delta) {
    const r = u0.apply(this, arguments);
    try {
      const S = this;
      const toca = tocaAndar(S) && enAldea(S) && S.player && S.player.active && S.textures.exists('mercenario_idle') && V() && V().grillaAldea;
      if (!toca) { if (M.lista.length) quitar(); return r; }
      if (M.lista.length && M.lista[0].sp.scene !== S) quitar();
      if (!M.lista.length) for (let i = 0; i < CUANTOS; i++) { const m = crear(S, i); if (m) M.lista.push(m); }
      const quieto = !!(S._ckEscena || S.isGamePaused);
      M.lista.forEach(m => {
        m.sp.setVisible(!S._ckEscena);
        if (quieto || S.dialogOpen) { if (S.dialogOpen && m.hablando) m.sp.setFlipX(S.player.x < m.sp.x); return; }
        m.hablando = false;
        const dt = Math.min(60, delta || 16);
        if (m.modo === 'camina') {
          paso(S, m, dt);
          const n = m.va;
          if (n) {
            const d = Math.hypot(n.sprite.x - m.sp.x, n.sprite.y - m.sp.y);
            // si el aldeano se fue (o entró a su casa), se replanea
            if (!n.sprite.visible || d > 300 || (n.vida && n.vida.modo !== 'ruta')) { m.va = null; m.modo = 'espera'; m.hasta = S.time.now + 600; }
            else {
              // ya cerca: el aldeano lo ve venir y se queda quieto
              if (d < 110) frenar(S, n, 3000);
              // si el aldeano se movió mucho del punto al que iba, recalcula (cada medio segundo)
              const fin = m.ruta && m.ruta[m.ruta.length - 1];
              if (fin && S.time.now > (m.recalc || 0) && Math.hypot(fin[0] - n.sprite.x, fin[1] - n.sprite.y) > 44) {
                m.recalc = S.time.now + 500;
                ir(S, m, n.sprite.x + (n.sprite.x < m.sp.x ? 26 : -26), n.sprite.y + 2);
              }
            }
          }
        } else if (m.modo === 'llego') {
          const n = m.va; m.va = null;
          if (n && n.sprite.visible && Math.hypot(n.sprite.x - m.sp.x, n.sprite.y - m.sp.y) < 80) acosar(S, m, n);
          else { m.modo = 'espera'; m.hasta = S.time.now + R(1200, 3500); poner(m.sp, S, 'idle'); }
        } else if (m.modo === 'espera' && S.time.now > m.hasta) pensar(S, m);
      });
    } catch (e) { if (!P._ckMercAv) { P._ckMercAv = 1; console.warn('[mercenarios]', e); } }
    return r;
  };

  // ================================================================== con T se les habla
  for (let i = 0; i < CUANTOS; i++) {
    STORY_NPCS.push({
      id: 'merc_' + i, zone: ZONA, r: 30, name: 'Caballero negro', face: 'mercenario_idle',
      get x() { const m = M.lista[i]; return m && m.sp.active && m.sp.visible ? m.sp.x : -99999; },
      get y() { const m = M.lista[i]; return m && m.sp.active ? m.sp.y - 8 : -99999; },
      lines: () => {
        const S = escena(), m = M.lista[i];
        if (m) { m.hablando = true; poner(m.sp, S, 'idle'); if (m.modo === 'camina') { m.modo = 'espera'; m.hasta = S.time.now + 1500; } }
        return alHeroe(S);
      }
    });
  }

  window.CK_MERCENARIOS_NEGROS = { M, tocaAndar, A_ALDEANOS, RESPUESTAS, AL_HEROE, enGrande };
})();
