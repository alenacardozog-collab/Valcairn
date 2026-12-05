'use strict';
/* La pelea con Azrath, en el reino de los demonios (23/11, nota 1 del dueño en la Mazmorra del Sello: "en esta instancia
   aparecemos en un mapa demonio con sólo fuego y lava alrededor, y peleamos contra el rey demonio luego de derrotar a
   Malakar").
   - Al caer Malakar, cuando Azrath empieza a salir (ck_mazmorra_final.js), la pantalla se pone blanca y el héroe aparece en
     EL ABISMO: una isla de roca negra con grietas encendidas en medio de un mar de lava que hierve, llamas alrededor,
     brasas que suben y todo teñido de rojo. No se puede salir de la isla. Azrath sube de la lava.
   - Al vencerlo, otro destello y se vuelve a la sala del Sello (el domo de Elia se rompe como antes).
   Todo por código (la lava se pinta en un lienzo chico y se agranda de a píxeles enteros), con las llamas de
   ck_fuegos_vivos.js. Va después de ck_mazmorra_final.js. Borrar su línea de index.html: Azrath se pelea en la sala.
   (25/11, v2, nota 39 del dueño: "estamos peleando por debajo del mapa, arregla este mapa que sea jugable… y haz que no sea
   tan oscuro, casi no resalta, se pierde entre el juego"; y la 1: "que no se mezcle tanto con el personaje y el jefe"):
   - LA ISLA ES DE ROCA DE VERDAD: antes era una mancha oscura medio transparente y por debajo se veía la sala del Sello (el
     círculo, las runas, el altar, la princesa): parecía que se peleaba debajo del mapa. Ahora es una meseta de basalto
     (placas gris carbón con sus junturas, algunas grietas encendidas, piedras y huesos) con su borde de roca y el acantilado
     del lado de abajo, iluminado por la lava. La sala del Sello no se ve mientras dura el Abismo (la cámara la ignora) y sus
     choques invisibles (el altar, el domo) se apagan: la isla entera se puede caminar.
   - LA LAVA: costra oscura partida en placas con las grietas al rojo, amarillo y blanco (más clara junto a la isla), en
     píxeles de a 2 (como el resto del juego) y no las manchas borrosas de antes.
   - MENOS OSCURO: la penumbra del Abismo es más clara y el rojo de encima baja mucho (de 0,75 a 0,2), así Azrath (rojo) se
     recorta sobre la roca gris y el héroe también. */
/* (04/12) con la muerte larga de Azrath (ck_mazmorra_final.js) la vuelta del Abismo la hace la escena, no el destello. */
(function () {
  if (typeof MainGameScene === 'undefined' || !window.CK_MAZMORRA) return;
  const P = MainGameScene.prototype, MZ = window.CK_MAZMORRA, Z = MZ.Z;
  const R = (a, b) => a + Math.random() * (b - a);
  const zona = S => (S.currentZoneKey ? S.currentZoneKey() : '');
  const aqui = S => !!(S && zona(S) === Z && S.currentInterior && S.currentInterior.area);
  const son = (k, v, o) => { try { return typeof sfx !== 'undefined' && sfx.fx(k, v, o); } catch (e) { return false; } };
  const ISLA = { x: 720, y: 222, rx: 200, ry: 86 };          // la isla, en píxeles del mapa (sobre la arena del Sello)
  const PX = 2, CW = 690, CH = 405;                           // la lava: 690×405 agrandado ×2 (1380×810 del mapa)
  const CAPA = 0.2;                                           // el rojo de encima (ck_capitulo3.js); antes 0,75
  const AMB = [214, 192, 184];                                // la penumbra del Abismo (ck_luz.js); la sala es más oscura
  const LLAMA = () => (window.CK_FUEGOS_VIVOS && window.CK_FUEGOS_VIVOS.LLAMA) || 'ckfv_llama_fuego';
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  // un azar con semilla (las texturas salen siempre iguales)
  const azar = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  // celdas de Voronoi en una grilla con temblor: para cada píxel, la distancia a la semilla más cercana y a la segunda
  const voronoi = (W, H, G, rnd, dx, dy) => {
    const gw = Math.ceil(W / G) + 2, gh = Math.ceil(H / G) + 2, sx = new Float32Array(gw * gh), sy = new Float32Array(gw * gh);
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { sx[j * gw + i] = (i - 1 + 0.15 + rnd() * 0.7) * G + (dx || 0); sy[j * gw + i] = (j - 1 + 0.15 + rnd() * 0.7) * G + (dy || 0); }
    return (x, y) => {
      const ci = Math.floor((x - (dx || 0)) / G) + 1, cj = Math.floor((y - (dy || 0)) / G) + 1;
      let d1 = 1e9, d2 = 1e9, k1 = 0;
      for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) {
        if (i < 0 || j < 0 || i >= gw || j >= gh) continue;
        const k = j * gw + i, d = Math.hypot(x - sx[k], y - sy[k]);
        if (d < d1) { d2 = d1; d1 = d; k1 = k; } else if (d < d2) d2 = d;
      }
      return { d1, d2, k: k1, sx: sx[k1], sy: sy[k1] };
    };
  };
  // calor a lo grande (manchas suaves): donde hay más, las grietas son más anchas y claras
  const campo = (W, H, rnd, n) => {
    const C = new Float32Array(W * H), M = [];
    for (let i = 0; i < n; i++) M.push([rnd() * W, rnd() * H, 30 + rnd() * 90, 0.4 + rnd() * 0.6]);
    for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) {
      let v = 0; for (const [cx, cy, r, f] of M) { const d = Math.hypot(x - cx, (y - cy) * 1.3) / r; if (d < 1) v += f * (1 - d * d); }
      for (let b = 0; b < 2 && y + b < H; b++) for (let a = 0; a < 2 && x + a < W; a++) C[(y + b) * W + x + a] = v;
    }
    return C;
  };

  // ------------------------------------------------------------------ el mar de lava (dos cuadros que se alternan)
  const PAL_LAVA = ['#fff4c0', '#ffd45a', '#ff9a2a', '#f0601a', '#c23410', '#6a1508', '#3e0c06', '#2a0806', '#1c0504'].map(hex);
  const pintar = (S, k, semilla, corre) => {
    if (S.textures.exists(k)) return;
    const t = S.textures.createCanvas(k, CW, CH), g = t.getContext();
    const cel = voronoi(CW + 40, CH + 40, 36, azar(1234567), 0, 0), C = campo(CW, CH, azar(99991), 22), rnd2 = azar(semilla);
    const img = g.createImageData(CW, CH), D = img.data, ox = CW / 2, oy = CH / 2, rx = ISLA.rx / PX, ry = ISLA.ry / PX;
    const fase = corre * 1.7;                                     // el segundo cuadro: la lava corrida un poco (hierve)
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
      // las placas no son una grilla: las coordenadas se tuercen con ondas lentas
      const wx = x + 20 + 7 * Math.sin(y / 23 + fase) + 4 * Math.sin((x + y) / 41), wy = y + 20 + 6 * Math.sin(x / 29 - fase) + 3 * Math.sin((x - y) / 33);
      const i = (y * CW + x) * 4, v = cel(wx, wy), e = v.d2 - v.d1, isla = Math.hypot((x - ox) / rx, (y - oy) / ry);
      let h = 0.3 + C[y * CW + x] * 0.85;
      if (isla < 1.3) h = Math.max(h, 0.75 + (1.3 - isla) * 1.6);  // junto a la roca, la lava brilla (sin charcos)
      const w = 0.5 + 1.7 * h, dz = ((x + y) & 1) ? 0.3 : -0.3;
      let c;
      if (e < w * 0.28 + dz * 0.2) c = h > 1.05 ? 0 : h > 0.75 ? 1 : h > 0.5 ? 2 : h > 0.4 ? 3 : 4;   // lejos de la isla, más apagada
      else if (e < w * 0.6 + dz * 0.3) c = h > 0.8 ? 2 : h > 0.5 ? 3 : 4;
      else if (e < w + dz) c = h > 0.6 ? 3 : h > 0.45 ? 4 : 5;
      else if (e < w * 1.6 + dz) c = 5;
      else {
        // la costra: oscura, con vetas y puntitos que todavía brillan
        const m = v.d1 / 18;
        c = m < 0.45 ? 8 : m < 0.8 ? 7 : 6;
        if ((Math.floor(wx / 3) + Math.floor(wy / 2)) % 7 === 0 && m > 0.3) c = Math.max(6, c - 1);
        if (rnd2() < 0.004) c = 4;
      }
      const col = PAL_LAVA[c]; D[i] = col[0]; D[i + 1] = col[1]; D[i + 2] = col[2]; D[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    t.refresh();
    t.setFilter(Phaser.Textures.FilterMode.NEAREST);
  };
  // la isla: una meseta de basalto con su acantilado abajo
  const PAL_ROCA = { borde: hex('#100c10'), junta: hex('#221d26'), placas: ['#48434e', '#504a56', '#58515f', '#433e49', '#5e5765'].map(hex), luz: hex('#6e6676'),
    canto: hex('#6b4a3c'), cantoLuz: hex('#b8582a'), grieta: hex('#ff7a24'), grietaC: hex('#ffd27a'), grietaT: hex('#8a2a10'),
    risco: ['#2a2125', '#241c20', '#1e171a'].map(hex), riscoLuz: ['#5a2414', '#8e3612', '#c8501a'].map(hex), piedra: hex('#62555b'), hueso: hex('#d9cfbf'), huesoS: hex('#8f8577') };
  const RISCO = 9;                                            // alto del acantilado (en píxeles de la textura)
  const pintarIsla = S => {
    const k = 'ckml_isla2'; if (S.textures.exists(k)) return k;
    const rx = ISLA.rx / PX, ry = ISLA.ry / PX, w = Math.ceil(rx * 2) + 4, h = Math.ceil(ry * 2) + RISCO + 4;
    const t = S.textures.createCanvas(k, w, h), g = t.getContext(), img = g.createImageData(w, h), D = img.data;
    const ox = w / 2, oy = ry + 2, rnd = azar(424242), cel = voronoi(w, h, 9, rnd), C = campo(w, h, azar(31337), 7);
    const tono = {}, enc = {};
    const put = (x, y, c, a) => { if (x < 0 || y < 0 || x >= w || y >= h) return; const i = (y * w + x) * 4; D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; D[i + 3] = a === undefined ? 255 : a; };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const ex = (x + 0.5 - ox) / rx, ey = (y + 0.5 - oy) / ry, d = Math.hypot(ex, ey);
      if (d <= 1) {
        // arriba: las placas
        const v = cel(x, y), e = v.d2 - v.d1;
        if (tono[v.k] === undefined) { tono[v.k] = Math.floor(rnd() * PAL_ROCA.placas.length); enc[v.k] = rnd(); }
        let c = PAL_ROCA.placas[tono[v.k]];
        if (y - v.sy < -3.2 && e > 1.4) c = PAL_ROCA.luz;            // el canto de arriba de cada placa, con luz
        const caliente = C[y * w + x] > 0.6 && enc[v.k] < 0.22;
        if (e < 1.05) c = caliente ? (e < 0.5 ? PAL_ROCA.grietaC : PAL_ROCA.grieta) : PAL_ROCA.junta;
        else if (e < 1.8 && caliente) c = PAL_ROCA.grietaT;
        if (d > 0.955) c = PAL_ROCA.canto;                           // el borde de la meseta
        if (d > 0.955 && (x * 7 + y * 3) % 5 === 0) c = PAL_ROCA.cantoLuz;
        put(x, y, c);
      } else {
        // abajo: el acantilado (la cara de la roca que se ve desde arriba), hasta RISCO píxeles bajo el borde
        const yb = oy + ry * Math.sqrt(Math.max(0, 1 - ex * ex)), bajo = y + 0.5 - yb;
        if (ey > 0 && Math.abs(ex) < 1 && bajo > 0 && bajo < RISCO - ((x * 5) % 3 === 0 ? 1 : 0)) {
          const f = bajo / RISCO;
          let c = PAL_ROCA.risco[(x % 4 === 0) ? 2 : (Math.floor(x / 3 + bajo / 4) % 2)];
          if (f > 0.55) c = PAL_ROCA.riscoLuz[Math.min(2, Math.floor((f - 0.55) / 0.15))];   // la lava lo ilumina desde abajo
          put(x, y, c);
        }
      }
    }
    // el contorno de la meseta, oscuro (se separa de la lava)
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4; if (D[i + 3]) continue;
      const vec = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const xx = x + a, yy = y + b; return xx >= 0 && yy >= 0 && xx < w && yy < h && D[(yy * w + xx) * 4 + 3] && D[(yy * w + xx) * 4] !== PAL_ROCA.borde[0]; });
      if (vec) put(x, y, PAL_ROCA.borde, 255);
    }
    // piedras sueltas y algún hueso
    for (let n = 0; n < 32; n++) {
      const an = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * 0.85, x = Math.round(ox + Math.cos(an) * rx * rr), y = Math.round(oy + Math.sin(an) * ry * rr);
      if (n < 28) { put(x, y, PAL_ROCA.piedra); put(x + 1, y, PAL_ROCA.piedra); put(x, y + 1, PAL_ROCA.borde); put(x + 1, y + 1, PAL_ROCA.borde); }
      else { put(x, y, PAL_ROCA.huesoS); put(x + 1, y, PAL_ROCA.hueso); put(x + 2, y, PAL_ROCA.hueso); put(x + 3, y, PAL_ROCA.huesoS); put(x + 1, y + 1, PAL_ROCA.borde); put(x + 2, y + 1, PAL_ROCA.borde); }   // un hueso
    }
    g.putImageData(img, 0, 0);
    t.refresh(); t.setFilter(Phaser.Textures.FilterMode.NEAREST);
    return k;
  };

  // ------------------------------------------------------------------ la sala del Sello, fuera mientras dura el Abismo
  const nuestro = new WeakSet();
  const esActor = (S, o) => o === S.player || (S.enemies && S.enemies.contains && S.enemies.contains(o));
  const DE_SALA = /^ckfv_|^ed_|^ckmz|^ckc_|^npc8_|^ckmzb|^ckmzt/;    // braseros, objetos del Taller, cosas de la mazmorra
  const ocultar = (S, L, o) => {
    const cam = S.cameras.main; if (o.cameraFilter & cam.id) return;
    o.cameraFilter |= cam.id; L.ocultos.push([o, o._ckLuzNo, o._ckLuz]); o._ckLuzNo = true;     // y sin su luz
  };
  const esconderSala = (S, L, tarde) => {
    const a = S.currentInterior.area, M = S._mz;
    const set = new Set([...(a.objs || []), ...((M && M.objs) || [])]);
    try {
      const ED = window.CK_EDITOR;
      (ED && ED.vivos || []).forEach(v => v && v.img && set.add(v.img));
      (ED && ED.lucesVivas || []).forEach(v => { if (v && v.im && v.im.visible) { v.im.setVisible(false); L.luces.push(v.im); } });
    } catch (e) {}
    const x0 = a.x - 80, y0 = a.y - 80, x1 = a.x + (a.w || 1400) + 80, y1 = a.y + (a.h || 800) + 80;
    (S.children.list || []).forEach(o => {
      if (!o || nuestro.has(o) || esActor(S, o) || o.scrollFactorX === 0 || o.depth >= 19000 || o.type === 'Zone') return;
      const enSala = o.x >= x0 && o.x <= x1 && o.y >= y0 && o.y <= y1, k = (o.texture && o.texture.key) || '';
      // lo de la sala (sus objetos, los de la mazmorra, las luces del Taller), lo pegado al piso (círculos, runas) y los braseros
      if ((!tarde && set.has(o)) || (enSala && (o.depth < a.y + 40 || DE_SALA.test(k)))) ocultar(S, L, o);
    });
    if (tarde) return;
    // los choques de la sala que caen en la isla (el altar, el domo): apagados
    const I = ISLA, cx = a.x + I.x, cy = a.y + I.y;
    (S.interiorObstacles ? S.interiorObstacles.getChildren() : []).forEach(z => {
      if (!z || z._ckml || !z.body || !z.body.enable) return;
      // el punto del choque más cerca del centro: si cae en la isla (con un margen), se apaga
      const b = z.body, qx = Math.max(b.x, Math.min(cx, b.x + b.width)), qy = Math.max(b.y, Math.min(cy, b.y + b.height));
      if (Math.hypot((qx - cx) / (I.rx + 24), (qy - cy) / (I.ry + 16)) < 1) { b.enable = false; L.apagados.push(z); }
    });
  };
  const mostrarSala = (S, L) => {
    const cam = S.cameras.main;
    L.ocultos.forEach(([o, no, lz]) => { try { if (o && o.scene) { o.cameraFilter &= ~cam.id; o._ckLuzNo = no; o._ckLuz = lz; } } catch (e) {} });
    L.luces.forEach(im => { try { if (im && im.scene) im.setVisible(true); } catch (e) {} });
    L.apagados.forEach(z => { try { if (z && z.active && z.body) z.body.enable = true; } catch (e) {} });
    L.ocultos = []; L.apagados = []; L.luces = [];
  };
  // la penumbra del Abismo, más clara que la de la sala
  const luzAbismo = (S, L, si) => {
    const LZ = window.CK_LUZ; if (!LZ || !LZ.AMB_SALA) return;
    const z = Z;
    if (si) { L.amb0 = LZ.AMB_SALA[z]; L.fija0 = LZ.SALA_FIJA ? LZ.SALA_FIJA.has(z) : false; LZ.AMB_SALA[z] = AMB.slice(); if (LZ.SALA_FIJA) LZ.SALA_FIJA.add(z); }
    else if (L.amb0 !== undefined || L.fija0 !== undefined) {
      if (L.amb0 === undefined) delete LZ.AMB_SALA[z]; else LZ.AMB_SALA[z] = L.amb0;
      if (LZ.SALA_FIJA && !L.fija0) LZ.SALA_FIJA.delete(z);
    }
  };

  // ------------------------------------------------------------------ entrar y salir del abismo
  const entrar = S => {
    if (S._ckml) return;
    const a = S.currentInterior.area, cx = a.x + ISLA.x, cy = a.y + ISLA.y;
    pintar(S, 'ckml_lava2a', 1234567, 0); pintar(S, 'ckml_lava2b', 7654321, 1);
    const L = S._ckml = { objs: [], llamas: [], muros: [], ocultos: [], apagados: [], luces: [], t: 0, brasaT: 0 };
    esconderSala(S, L);
    [300, 1500].forEach(ms => S.time.delayedCall(ms, () => { if (S._ckml === L) esconderSala(S, L, true); }));   // lo que la sala arma tarde
    const lava = S.add.image(cx, cy, 'ckml_lava2a').setScale(PX).setDepth(a.y - 30);
    const lava2 = S.add.image(cx, cy, 'ckml_lava2b').setScale(PX).setDepth(a.y - 29).setAlpha(0);
    const isla = S.add.image(cx, cy - ISLA.ry - 2 * PX, pintarIsla(S)).setOrigin(0.5, 0).setScale(PX).setDepth(a.y - 20);
    // un fondo negro grande por si la cámara se asoma más allá de la lava
    const fondo = S.add.rectangle(cx, cy, 5000, 4000, 0x1a0503, 1).setDepth(a.y - 31);
    [lava, lava2, isla, fondo].forEach(o => nuestro.add(o));
    L.objs.push(lava, lava2, isla, fondo); L.lava2 = lava2;
    S.tweens.add({ targets: lava2, alpha: 1, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    // llamas alrededor de la isla (ck_azrath_abismo.js las cambia por las de pixelfx)
    const prender = () => {
      if (S._ckml !== L || !S.textures.exists(LLAMA())) return;
      for (let i = 0; i < 18; i++) {
        const an = (i / 18) * Math.PI * 2 + R(-0.1, 0.1), d = R(1.18, 1.5);
        const x = cx + Math.cos(an) * ISLA.rx * d, y = cy + Math.sin(an) * ISLA.ry * d;
        const s = S.add.sprite(x, y, LLAMA()).setOrigin(0.5, 1).setScale(R(0.9, 1.6)).setDepth(y);
        s.play({ key: LLAMA(), startFrame: i % 8 }); s.anims.timeScale = R(0.8, 1.2);
        nuestro.add(s); L.objs.push(s); L.llamas.push(s);
      }
    };
    if (S.textures.exists(LLAMA())) prender(); else if (window.CK_FUEGOS_VIVOS && window.CK_FUEGOS_VIVOS.cargar) window.CK_FUEGOS_VIVOS.cargar(S).then(prender);
    // no se sale de la isla: un anillo de choques por fuera del borde
    for (let i = 0; i < 40; i++) {
      const an = (i / 40) * Math.PI * 2, x = cx + Math.cos(an) * (ISLA.rx + 10), y = cy + Math.sin(an) * (ISLA.ry + 8);
      const z = S.add.zone(x, y, 34, 22); S.physics.add.existing(z, true); S.interiorObstacles.add(z); z._ckml = true; L.muros.push(z);
    }
    S._navGrids = {};
    // el héroe, en la isla
    const p = S.player.body;
    if (p) { const fx = S.player.x - p.center.x, fy = S.player.y - p.bottom; p.reset(cx + fx, cy + 50 + fy); }
    S._c3CapaFija = CAPA;
    luzAbismo(S, L, true);
    if (typeof ambience !== 'undefined') try { ambience.set([['amb_infierno', 0.35], ['amb_fire', 0.4]]); } catch (e) {}
    S.showZoneTitle('El Abismo', 'El reino de los demonios');
  };
  const salir = S => {
    const L = S._ckml; if (!L) return;
    L.objs.forEach(o => { try { S.tweens.killTweensOf(o); o.destroy(); } catch (e) {} });
    L.muros.forEach(z => { try { S.interiorObstacles.remove(z); z.destroy(); } catch (e) {} });
    mostrarSala(S, L); luzAbismo(S, L, false);
    S._ckml = null; S._c3CapaFija = undefined; S._navGrids = {};
  };
  const destello = (S, fn) => {
    S.cameras.main.flash(500, 255, 230, 200);
    son('ck_portal_abre', 0.9, { rate: 0.6 }) || son('thunder_epic', 0.6);
    S.time.delayedCall(120, fn);
  };

  // ------------------------------------------------------------------ cada cuadro
  const u0 = P.update;
  P.update = function (time, delta) {
    const r = u0.apply(this, arguments);
    try {
      const S = this;
      if (!aqui(S) || !S._mz) { if (S._ckml) salir(S); return r; }
      const F = MZ.fl(S), U = S._mz._fin;
      // Malakar cayó y Azrath empieza a salir: al abismo
      if (F.brujo && !F.demonio && !S._ckml && !S._ckmlVa && U && (U.escena === 'demonio' || (S.enemies && S.enemies.getChildren().some(e => e.active && !e.isDead && e.type === 'demonio_sello'))))
        { S._ckmlVa = true; destello(S, () => { S._ckmlVa = false; if (aqui(S)) entrar(S); }); }
      // vencido: de vuelta a la sala
      // (04/12) si está la muerte larga de Azrath (ck_mazmorra_final.js, nota 3 de notas (17)), la vuelta la hace ella
      if (S._ckml && F.demonio && !S._ckml.sale && !S._mzAzFin) { S._ckml.sale = true; S.time.delayedCall(1200, () => destello(S, () => salir(S))); }
      const L = S._ckml; if (!L) return r;
      if (S._c3CapaFija === undefined || S._c3CapaFija > CAPA + 0.4) S._c3CapaFija = CAPA;
      // brasas que suben de la lava
      L.brasaT -= Math.min(100, delta || 16);
      if (L.brasaT <= 0) {
        L.brasaT = R(60, 140);
        const v = S.cameras.main.worldView, x = v.x + R(0, v.width), y = v.y + v.height + 4;
        const b = S.add.rectangle(x, y, R(1, 3), R(2, 4), Math.random() < 0.5 ? 0xff8a24 : 0xffc457, 1).setDepth(20010).setBlendMode(Phaser.BlendModes.ADD);
        S.tweens.add({ targets: b, y: y - R(160, 320), x: x + R(-30, 30), alpha: 0, duration: R(1800, 3200), onComplete: () => b.destroy() });
      }
    } catch (e) { if (!P._ckmlErr) { P._ckmlErr = 1; console.warn('[abismo]', e); } }
    return r;
  };
  ['onAreaShown'].forEach(n => { const f0 = P[n]; if (f0) P[n] = function () { try { if (this._ckml) salir(this); } catch (e) {} return f0.apply(this, arguments); }; });
  // la luz de la lava
  if (window.CK_LUZ && window.CK_LUZ.fuente) window.CK_LUZ.fuente((S, out) => {
    const L = S._ckml; if (!L) return;
    const t = S.time ? S.time.now : 0;
    L.llamas.forEach((s, i) => { if (s.active && s.visible) out.push({ x: s.x, y: s.y - 14, c: [255, 110, 40], r: 70, f: 0.85 + 0.15 * Math.sin(t / 140 + i) }); });
  });
  window.CK_ABISMO = { entrar, salir, ISLA, nuestro };
})();
