'use strict';
/* Dónde están las notas y los libros (04/12, pedido del dueño: "las notas y los libros que nos encontramos por el mapa
   generalmente están en interiores, o dentro de algo que rompemos, y los que están sueltos están encima de alguna mesa o en
   algún lugar donde se pueda apoyar, no tirados en el piso; corregí eso en todas las notas").
   Antes ck_notas.js y ck_lecturas.js elegían un rincón del piso al que se llegara caminando. Ahora:
   - ARRIBA DE UN MUEBLE (LUGARES): cada nota y cada libro de los interiores va sobre su mesa, mostrador, escritorio, banco
     de trabajo, tocador, baúl o altar, en un lugar libre del dibujo (fx, fy: dónde, de 0 a 1, dentro de lo dibujado de la
     pieza). En la aldea, el cartel arrancado queda en el tablero de anuncios y el registro, en la mesa de la plaza.
     Se lee parado delante del mueble: el aviso "T · Leer" sale en el lado al que se llega caminando más cerca.
   - ADENTRO DE ALGO QUE SE ROMPE (ROMPER): en los lugares de afuera sin cofres (los Campos del Roble, el patio del castillo
     y el patio de armas) la nota está adentro de una vasija o un cajón (el que está más lejos de la entrada y no es una
     trampa), que brilla de vez en cuando. Al romperlo, la nota sale de entre los pedazos y se abre para leerla.
   - EN UN COFRE: donde hay cofres sigue saliendo del primero que se abre (ck_lecturas.js). Si ya estaban todos abiertos
     cuando se llega, va adentro de algo que se rompe; si no hay, arriba del mueble más a mano.
   - La Casa de la Peste: "Una carta en la mesa servida" va en la mesa, aunque el lugar tenga cofre (ck_lecturas.js v7 la
     deja afuera del cofre: EN_MESA).
   Un lugar nuevo sin entrada en LUGARES busca solo un mueble (mesa, mostrador, baúl, barril, cajón…). Borrar la línea de
   index.html deja todo como antes (en el piso). */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;
  const AL = 'ck_aldea_piezas#';
  // zona → { n: [pieza, fx, fy] (la nota del lugar), l: { idLibro: [pieza, fx, fy] } }. La pieza es la clave del dibujo
  // sin el "ed_" de adelante (o ck_aldea_piezas#pN en la aldea); fx y fy, el centro de la nota dentro de lo dibujado.
  const LUGARES = {
    village: { n: [AL + 'p36', 0.5, 0.42], l: { lb_aldea: [AL + 'p41', 0.5, 0.42] } },
    'ed_taberna_2.main': { n: ['t2_barra', 0.6, 0.87], l: { lb_cancionero: ['t2_mesa_grande', 0.35, 0.5] } },
    'ed_biblioteca.main': { n: ['bi_escritorio_del_maestre', 0.32, 0.55], l: { lb_cronica: ['bi_mesa_redonda', 0.42, 0.56], lb_nieblas: ['bi_banco_con_pergaminos', 0.32, 0.72] } },
    'ed_aposentos_del_rey.main': { n: ['ap_tocador', 0.55, 0.62], l: { lb_aldric: ['ap_mesa_con_sillas', 0.47, 0.42] } },
    'ed_casa_grande.main': { n: ['ca_mesa_con_sillas', 0.68, 0.45] },
    'ed_casa_de_arriba.main': { n: ['cu_cama_marron', 0.55, 0.6] },
    'ed_tienda_de_viveres.main': { n: ['ti_mostrador', 0.42, 0.66], l: { lb_cuentas: ['ti_mostrador', 0.86, 0.64] } },
    'ed_cocina_real.main': { n: ['co_mesa_de_preparar', 0.3, 0.72], l: { lb_recetas: ['co_mesa_abajo_izq', 0.75, 0.72] } },
    'ed_herreria.main': { n: ['he_banco_de_trabajo', 0.5, 0.64], l: { lb_herrero: ['he_mesa_con_farol', 0.84, 0.6] } },
    'ed_posada_san_roque_arriba.main': { n: ['psr2_baul_4', 0.5, 0.3] },
    'ed_casa_granjeros_san_roque.main': { n: ['sgr_mesa', 0.35, 0.5] },
    'ed_casa_pastor_san_roque.main': { n: ['spa_mesa', 0.65, 0.3] },
    'ed_casita_cerco_san_roque.main': { n: ['scc_mesita', 0.25, 0.42] },
    'ed_molino_san_roque.main': { n: ['mol_bolsa_y_barril', 0.7, 0.3] },
    'ed_casa_peste.main': { n: ['cpe_mesa', 0.45, 0.35] },
    'ed_casa_quemada_norte.main': { n: ['cqn_mesa', 0.5, 0.35] },
    'ed_granero.main': { n: ['gr_fardos_pared', 0.5, 0.35] },
    'ed_salon_del_trono_3.main': { l: { lb_gestas: ['st_mesa_medio_izq', 0.5, 0.6] } },
    'ed_capilla_brumavieja.main': { l: { lb_diario_varek: ['cpb_altar', 0.25, 0.32] } }
  };
  // la nota de estos lugares va adentro de algo que se rompe
  const ROMPER = { 'ed_campos_del_roble.main': 1, 'castle.courtyard': 1, 'castle.training': 1 };
  // la nota de estos lugares va en su mueble aunque el lugar tenga cofres (la usa ck_lecturas.js v7)
  const EN_MESA = { 'ed_casa_peste.main': 1 };
  const MUEBLE = /mesa|table|escritorio|mostrador|barra|banco_de_trabajo|tocador|consola|alacena|baul|ba[uú]l|barril|barrel|tonel|cajon|crate|altar|atril/i;

  const st = S => (S && S._gameMode === 'campaign' && S.story) || null;
  const fl = s => (s.flags = s.flags || {});
  const NM = () => window.CK_NOTAS_MAPA || null;
  const son = (k, v, o) => { try { return typeof sfx !== 'undefined' && sfx.fx(k, v, o); } catch (e) { return false; } };
  const area = S => (S.currentInterior && S.currentInterior.area) || { x: 0, y: 0, w: 1e6, h: 1e6 };

  // ------------------------------------------------------------------ las piezas del lugar y lo que tienen dibujado
  // las piezas grandes se dibujan partidas (ed_mesa_p0, ed_mesa_p1…, para que el héroe pase por delante y por detrás): se
  // toma la pieza entera (si hay dos iguales sin partir, la primera)
  const pieza = (S, nombre) => {
    const a = area(S);
    let key = 'ed_' + nombre, frame = null;
    if (nombre.indexOf('#') > 0) { [key, frame] = nombre.split('#'); }
    const re = new RegExp('^' + key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(_p\\d+)?$');
    const L = S.children.list.filter(o => o.active && o.visible && (o.type === 'Image' || o.type === 'Sprite') && o.texture && re.test(o.texture.key) &&
      (!frame || String(o.frame && o.frame.name) === frame) && o.x >= a.x - 40 && o.y >= a.y - 40 && o.x <= a.x + a.w + 40 && o.y <= a.y + a.h + 40);
    const ent = L.find(o => o.texture.key === key);
    return ent ? [ent] : L.length ? L : null;
  };
  const cajas = {};
  const dibujado = o => {
    const f = o.frame, k = o.texture.key + '#' + f.name;
    if (cajas[k] !== undefined) return cajas[k];
    let r = null;
    try {
      const w = f.cutWidth, h = f.cutHeight, c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(f.source.image, f.cutX, f.cutY, w, h, 0, 0, w, h);
      const d = g.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 >= 0) r = { x0, y0, x1: x1 + 1, y1: y1 + 1, w, h };
    } catch (e) {}
    return (cajas[k] = r);
  };
  // lo dibujado de una parte, en el mundo
  const cajaDe = o => {
    const b = o.getBounds(), c = dibujado(o) || { x0: 0, y0: 0, x1: o.frame.cutWidth, y1: o.frame.cutHeight, w: o.frame.cutWidth, h: o.frame.cutHeight };
    const sx = b.width / c.w, sy = b.height / c.h;
    const x0 = o.flipX ? b.x + (c.w - c.x1) * sx : b.x + c.x0 * sx;
    return { x0, y0: b.y + c.y0 * sy, x1: x0 + (c.x1 - c.x0) * sx, y1: b.y + c.y1 * sy };
  };
  // el punto (fx, fy) de lo dibujado de la pieza entera (todas sus partes), en el mundo; y la profundidad para quedar arriba
  const punto = (L, fx, fy) => {
    const cs = L.map(cajaDe), caja = { x0: Math.min(...cs.map(c => c.x0)), y0: Math.min(...cs.map(c => c.y0)), x1: Math.max(...cs.map(c => c.x1)), y1: Math.max(...cs.map(c => c.y1)) };
    const flip = L.length === 1 && L[0].flipX;
    return { x: caja.x0 + (flip ? 1 - fx : fx) * (caja.x1 - caja.x0), y: caja.y0 + fy * (caja.y1 - caja.y0), caja, depth: Math.max(...L.map(o => o.depth)) };
  };

  // ------------------------------------------------------------------ desde dónde se lee: la celda libre más cerca, a la que se llega caminando
  const alcanzables = S => {
    const z = S.currentZoneKey ? S.currentZoneKey() : '';
    if (S._ckNlAlc && S._ckNlAlc.z === z && S._ckNlAlc.t > Date.now() - 4000) return S._ckNlAlc;
    if (!S.navGrid || !S.player || !S.player.body) return null;
    S._navGrids = {};
    const G = S.navGrid(false); if (!G) return null;
    const b = S.player.body, ini = S.navNearestCell(G, b.center.x, b.bottom - 2); if (!ini) return null;
    const W = G.gw, H = G.gh, ok = new Uint8Array(W * H), cola = [ini[1] * W + ini[0]]; ok[cola[0]] = 1;
    for (let q = 0; q < cola.length; q++) {
      const n = cola[q], x = n % W, y = (n / W) | 0;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nx = x + dx, ny = y + dy; if (S.navFreeCell(G, nx, ny)) { const m = ny * W + nx; if (!ok[m]) { ok[m] = 1; cola.push(m); } } });
    }
    return (S._ckNlAlc = { z, t: Date.now(), G, ok });
  };
  // lo que también se usa con T (el cartel de guardado, la gente, las puertas): ahí no, para que la T no se pise
  const otrasT = S => {
    const a = area(S), L = [];
    try { const t = S._ckTotem; if (t && t.sp && t.sp.active) L.push({ x: t.x, y: t.y, r: 58 }); } catch (e) {}
    try { const z = S.currentZoneKey(); (typeof STORY_NPCS !== 'undefined' ? STORY_NPCS : []).forEach(n => { if (n.zone === z) L.push({ x: a.x + n.x, y: a.y + n.y, r: 44 }); }); } catch (e) {}
    try { ((a && a.talkers) || []).forEach(t => L.push({ x: t.x, y: t.y, r: 44 })); } catch (e) {}
    try { (a.exits || []).forEach(e => L.push({ x: e.x + e.w / 2, y: e.y + e.h / 2, r: 40 + Math.max(e.w, e.h) / 2 })); } catch (e) {}
    try { (S._ckRomp || []).forEach(o => { if (o.cofre && o.sp && o.sp.active) L.push({ x: o.x, y: o.y, r: 30 }); }); } catch (e) {}
    return L;
  };
  const desde = (S, X, Y, caja) => {
    const A = alcanzables(S); if (!A) return null;
    const { G, ok } = A, evitar = otrasT(S); let mejor = null, md = 1e9;
    const cx0 = Math.max(0, Math.floor((X - 90 - G.x) / 8)), cx1 = Math.min(G.gw - 1, Math.floor((X + 90 - G.x) / 8));
    const cy0 = Math.max(0, Math.floor((Y - 90 - G.y) / 8)), cy1 = Math.min(G.gh - 1, Math.floor((Y + 90 - G.y) / 8));
    for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
      if (!ok[cy * G.gw + cx]) continue;
      const x = G.x + cx * 8 + 4, y = G.y + cy * 8 + 4;
      if (caja && x > caja.x0 && x < caja.x1 && y > caja.y0 && y < caja.y1) continue;
      if (evitar.some(q => Math.hypot(x - q.x, (y - q.y) * 1.3) < q.r)) continue;
      // mejor de frente (abajo del mueble) que de atrás
      const d = Math.hypot(x - X, y - Y) + (y < Y ? 14 : 0);
      if (d < md) { md = d; mejor = { x, y }; }
    }
    return mejor;
  };

  // ------------------------------------------------------------------ poner arriba del mueble
  const sobre = (S, o, spec, fx0, fy0) => {
    let m = spec ? pieza(S, spec[0]) : null, fx = spec ? spec[1] : 0.5, fy = spec ? spec[2] : 0.42;
    if (!m) { const c = muebleCerca(S, o.x, o.y); m = c ? [c] : null; fx = fx0 || 0.5; fy = fy0 || 0.42; }
    if (!m) return false;
    const p = punto(m, fx, fy), r = desde(S, p.x, p.caja.y1, p.caja);
    if (!r) return false;
    const sp = o.sp, h = sp.displayHeight;
    sp.setPosition(p.x, p.y + h / 2).setDepth(p.depth + 1).setVisible(true);
    if (o.brillo && o.brillo.active) o.brillo.setPosition(p.x + 2, p.y - h / 2 + 1).setDepth(p.depth + 2);
    o.x = r.x; o.y = r.y; o._ckEnMueble = m;
    return true;
  };
  // un lugar sin entrada: el mueble más cerca de donde iba
  const muebleCerca = (S, x, y) => {
    const a = area(S); let mejor = null, md = 1e9;
    S.children.list.forEach(m => {
      if (!m.active || !m.visible || m.type !== 'Image' || !m.texture || !MUEBLE.test(m.texture.key) || /^ed_suelo|^ckr_|^ckl_|^ck_nota/.test(m.texture.key)) return;
      if (m.depth <= 7.5 || m.x < a.x || m.y < a.y || m.x > a.x + a.w || m.y > a.y + a.h) return;
      const d = Math.hypot(m.x - x, m.y - y); if (d < md) { md = d; mejor = m; }
    });
    return mejor;
  };

  // ------------------------------------------------------------------ adentro de algo que se rompe
  const rompibles = S => (S._ckRomp || []).filter(r => r.rompible && !r.roto && !r.cofre && !r.trampa && r.sp && r.sp.active);
  const esconder = (S, n) => {
    const L = rompibles(S); if (!L.length) return false;
    const e = S._ckNlEntrada || { x: S.player.x, y: S.player.y };
    const r = L.slice().sort((p, q) => Math.hypot(q.x - e.x, q.y - e.y) - Math.hypot(p.x - e.x, p.y - e.y))[0];
    r._ckNotaDe = n.zona;
    [n.sp, n.brillo].forEach(x => x && x.active && x.setVisible(false));
    n.x = n.y = -99999; n._ckEnRompible = r;
    // brilla de vez en cuando, como las notas
    const bri = S.add.star(r.x + 3, r.y - r.sp.displayHeight + 4, 4, 1, 3.5, 0xfff6c0).setDepth(r.sp.depth + 1).setAlpha(0).setBlendMode(1);
    const ev = S.time.addEvent({ delay: 2900, loop: true, callback: () => { if (!r.sp.active || r.roto || !S._ckNota || S._ckNota._ckEnRompible !== r) { bri.destroy(); ev.remove(); return; } S.tweens.add({ targets: bri, alpha: { from: 0, to: 0.9 }, angle: 90, duration: 380, yoyo: true }); } });
    r._ckNlBrillo = bri;
    return true;
  };
  // la nota sale de entre los pedazos y se lee (lo mismo que levantarla del piso en ck_notas.js)
  const leer = (S, zona) => {
    const s = st(S); if (!s || !NM()) return;
    const f = fl(s), N = NM().NOTAS[zona]; if (!N) return;
    f.notas = f.notas || {}; if (f.notas[zona]) return;
    f.notas[zona] = true;
    const cuantas = Object.keys(f.notas).filter(k => NM().NOTAS[k]).length;
    const n = S._ckNota;
    if (n && n.zona === zona) { [n.sp, n.brillo].forEach(o => o && o.active && o.destroy()); if (n.ev) n.ev.remove(); S._ckNota = null; }
    son('page_flip', 0.7);
    s.coins = (s.coins || 0) + 5; S.gainXP && S.gainXP(5);
    S.saveStory && S.saveStory();
    S.openDialog(N.t, N.l.concat([`(Notas encontradas: ${cuantas} de ${NM().TOTAL})`]), null, null);
  };
  const enganchar = () => {
    const R = window.CK_ROMPIBLES; if (!R || !R.GANCHOS || R.GANCHOS._ckNl) return;
    R.GANCHOS._ckNl = true;
    R.GANCHOS.romper.push((S, o) => {
      try {
        if (!o._ckNotaDe) return false;
        const z = o._ckNotaDe, n = S._ckNota;
        if (o._ckNlBrillo && o._ckNlBrillo.active) o._ckNlBrillo.destroy();
        if (!n || n.zona !== z || n._ckEnRompible !== o) return false;
        S.createFloatingText && S.createFloatingText(o.x, o.y - 30, 'Una nota entre los pedazos', 0xfde68a);
        // en papel que sube un poco
        let papel = null;
        try { if (S.textures.exists('ck_nota')) { papel = S.add.image(o.x, o.y - 8, 'ck_nota').setDepth(o.y + 2); S.tweens.add({ targets: papel, y: o.y - 26, angle: 12, duration: 420, ease: 'Quad.easeOut' }); } } catch (e) {}
        let t = 0;
        const ir = () => {
          if (!S.player || t++ > 40) { if (papel) papel.destroy(); return; }
          if (S.dialogOpen || S._overlay || S._ckEscena || S._doorTransition) { setTimeout(ir, 300); return; }
          if (papel) papel.destroy();
          leer(S, z);
        };
        setTimeout(ir, 650);
      } catch (e) { console.warn('[notas lugar] romper', e); }
      return false;
    });
  };

  // ------------------------------------------------------------------ cada cuadro: lo nuevo que apareció, a su lugar
  const acomodar = S => {
    if (!st(S) || !S.player || S._doorTransition) return;
    const zona = S.currentZoneKey ? S.currentZoneKey() : '';
    if (S._ckNlZona !== zona) { S._ckNlZona = zona; S._ckNlDesde = Date.now(); S._ckNlEntrada = { x: S.player.x, y: S.player.y }; S._ckNlAlc = null; }
    const L = LUGARES[zona] || {};
    const n = S._ckNota;
    if (n && n.sp && n.sp.active && !n._ckNl && n.zona === zona) {
      const espera = Date.now() - (S._ckNlDesde || 0) < 2500;
      const cofres = window.CK_ROMPIBLES && CK_ROMPIBLES.COFRES && CK_ROMPIBLES.COFRES[zona];
      if (cofres && !EN_MESA[zona]) {
        // con cofres, la nota sale del primero que se abre (ck_lecturas.js la saca de acá); sólo si ya están todos abiertos sigue
        if (espera && !(S._ckRomp || []).some(o => o.cofre)) return;
        if ((S._ckRomp || []).some(o => o.cofre && !o.abierto)) return;
      }
      let hecho = false;
      if (ROMPER[zona] || (cofres && !EN_MESA[zona] && !L.n)) {
        hecho = esconder(S, n);
        if (!hecho && espera) return;                 // los rompibles todavía no salieron
      }
      if (!hecho) hecho = sobre(S, n, L.n);
      n._ckNl = true;                                 // si no hubo dónde, queda donde estaba
    }
    (S._ckLibros || []).forEach(o => {
      if (o._ckNl || !o.sp || !o.sp.active) return;
      o._ckNl = true;
      sobre(S, o, (L.l || {})[o.b.id]);
    });
  };
  const us0 = P.updateStory;
  P.updateStory = function () {
    const r = us0.apply(this, arguments);
    try { enganchar(); acomodar(this); } catch (e) { if (!P._ckNlAv) { P._ckNlAv = 1; console.warn('[notas lugar]', e); } }
    return r;
  };

  window.CK_NOTAS_LUGAR = { LUGARES, ROMPER, EN_MESA, enMesa: z => !!EN_MESA[z], pieza, punto, desde, sobre, esconder, leer };
})();
