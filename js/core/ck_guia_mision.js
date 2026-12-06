'use strict';
/* La guía de misión: una luciérnaga dorada (05/12, pedido del dueño, por lo que notó un amigo: "a veces el jugador se siente
   perdido a dónde tiene que ir: cuando el rey nos manda a buscar a los aldeanos desaparecidos nos dice dónde, pero no se ve
   bien a dónde tenemos que ir; eso para todo: un sistema de guía en las misiones para entender dónde tenemos que ir según la
   misión que tengamos, pero que no sea una flecha invasiva, algo más sofisticado").
   - Cada tanto sale una luciérnaga de al lado del héroe y vuela un trecho (unos 300 px) por el camino de verdad hacia el
     objetivo: esquiva paredes, casas y agua (el mismo A* de las bestias, navPath), deja un polvito dorado que se apaga y
     se desvanece. Si llega al objetivo, se abre en un aro de luz en el piso. Nada fijo en la pantalla, nada de flechas.
   - Cuándo: al cambiar el objetivo o de lugar sale enseguida y cada 3,5 s durante medio minuto; después, cada 9 s; y si el
     héroe se queda quieto 3 s, sale una y sigue cada 5 s. Nunca en peleas (jefe con barra, bestias persiguiendo cerca),
     escenas, diálogos, menús, la llegada a un mapa ni a menos de 110 px del objetivo.
   - A dónde: en el lugar del objetivo, a la marca de la misión (la "!" de la historia, el aldeano más cercano, etc.) o al
     punto que tiene el mapa; en otro lugar, a la salida por donde se va (el camino más corto entre lugares, con las
     salidas recorridas una por una: GRAFO, armado el 05/12 caminando todas las salidas de todos los mapas).
   - Qué lugar: el que dice el objetivo (el panel) y, si el objetivo trae un "antes, …", primero ese. Si el panel nombra un
     lugar distinto del que tenía el mapa (el mapa viejo mandaba al Camino del Castillo en vez de a los Campos del Roble para
     los aldeanos), manda el panel. Si el objetivo no nombra ningún lugar, el del mapa (M).
   - En Opciones, "✦ GUÍA DE MISIÓN ✦": LUCIÉRNAGA o APAGADA (se guarda en el navegador).
   CK_GUIA.destino(S) dice a dónde iría (para las pruebas); CK_GUIA.soltar(S) larga una ya. Borrar su línea de index.html
   la saca. */
(function () {
  if (typeof MainGameScene === 'undefined' || typeof Phaser === 'undefined') return;
  const P = MainGameScene.prototype;
  const CLAVE = 'ck_guia';
  // zona → [[x, y, zona a la que lleva, nombre de la salida]] (x, y desde la esquina de la zona)
  const GRAFO = /*GRAFO*/{"castle.courtyard":[[31,265,"castle.training","training"],[929,228,"ed_jardin_real.main","garden"],[480,528,"ed_camino_al_castillo.main","road"],[232,158,"ed_cocina_real.main","kitchen"],[480,142,"ed_salon_del_trono_3.main","throne"],[727,158,"ed_herreria.main","armory"],[130,196,"castle.walls","walls"],[826,192,"castle.walls","walls"]],"castle.training":[[944,265,"castle.courtyard","courtyard"]],"castle.walls":[[206,382,"castle.courtyard","courtyard"],[752,382,"castle.courtyard","courtyard"],[92,268,"castle.courtyard","courtyard"],[865,268,"castle.courtyard","courtyard"]],"ed_afueras_orcas.main":[[6,228,"ed_sendero_orco.main","af_sendero"],[952,151,"ed_pueblo_orco.main","af_pueblo"]],"ed_aposentos_del_rey.main":[[201,367,"ed_salon_del_trono_3.main","outside"]],"ed_biblioteca.main":[[200,395,"ed_salon_del_trono_3.main","outside"]],"ed_bosque_de_la_frontera.main":[[9,433,"ed_camino_al_castillo.main","ck_frontera_camino"],[1429,428,"ed_tierras_orcas.main","c2_tierras"]],"ed_bosque_embrujado.main":[[735,794,"ed_norte_del_roble.main","zb_norte"],[720,8,"ruins.village","zb_ruinas"]],"ed_camino_al_castillo.main":[[14,433,"village","outside"],[1429,356,"ed_bosque_de_la_frontera.main","c2_bosque"],[1170,8,"ed_san_roque.main","sr_roque"],[1189,362,"castle.courtyard","courtyard"]],"ed_campos_del_roble.main":[[949,278,"village","outside"],[480,8,"ed_norte_del_roble.main","ck_a_ruinas"]],"ed_casa_de_arriba.main":[[306,183,"ed_casa_grande.main","outside"]],"ed_casa_grande.main":[[240,247,"village","outside"],[420,41,"ed_casa_de_arriba.main","upper"]],"ed_cementerio_real.main":[[8,425,"ruins.village","zb_ruinas_sur"]],"ed_claro_de_las_bestias.main":[[1232,793,"ed_tierras_orcas.main","cb_tierras"],[344,180,"ed_cueva_galerias.main","gl_cueva"]],"ed_cocina_real.main":[[240,254,"castle.courtyard","outside"]],"ed_cueva_galerias.main":[[1190,604,"ed_claro_de_las_bestias.main","gl_claro"],[216,250,"ed_cueva_grutas.main","puerta:ed_cueva_grutas.main"]],"ed_fortaleza_orca.main":[[140,529,"ed_patio_fortaleza_orca.main","outside"]],"ed_granero.main":[[240,247,"village","outside"]],"ed_herreria.main":[[204,372,"castle.courtyard","outside"]],"ed_jardin_real.main":[[7,261,"castle.courtyard","outside"]],"ed_norte_del_roble.main":[[725,794,"ed_campos_del_roble.main","zb_campos"],[722,99,"ed_bosque_embrujado.main","zb_bosque"],[984,456,"ed_casa_quemada_norte.main","puerta:ed_casa_quemada_norte.main"]],"ed_patio_fortaleza_orca.main":[[7,255,"ed_pueblo_orco.main","col_pueblo"],[214,93,"ed_fortaleza_orca.main","col_fortaleza"]],"ed_pueblo_orco.main":[[13,160,"ed_afueras_orcas.main","outside"],[812,8,"ed_patio_fortaleza_orca.main","c2_fortaleza"],[784,484,"ed_casa_jefe_orco.main","puerta:ed_casa_jefe_orco.main"],[124,318,"ed_choza_chaman.main","puerta:ed_choza_chaman.main"],[179,140,"ed_choza_orca.main","puerta:ed_choza_orca.main"]],"ed_salon_del_trono_3.main":[[240,566,"castle.courtyard","outside"],[64,68,"ed_aposentos_del_rey.main","kingroom"],[416,68,"ed_biblioteca.main","library"]],"ed_san_roque.main":[[584,794,"ed_camino_al_castillo.main","sr_camino"],[1427,406,"ed_bosque_de_la_frontera.main","ck8_sr_bosque"],[403,404,"ed_capilla_san_roque.main","puerta:ed_capilla_san_roque.main"],[952,582,"ed_casa_granjeros_san_roque.main","puerta:ed_casa_granjeros_san_roque.main"],[485,714,"ed_casa_pastor_san_roque.main","puerta:ed_casa_pastor_san_roque.main"],[960,166,"ed_casita_cerco_san_roque.main","puerta:ed_casita_cerco_san_roque.main"],[823,372,"ed_herreria_san_roque.main","puerta:ed_herreria_san_roque.main"],[1283,596,"ed_molino_san_roque.main","puerta:ed_molino_san_roque.main"],[585,308,"ed_posada_san_roque.main","puerta:ed_posada_san_roque.main"]],"ed_sendero_orco.main":[[6,259,"ed_tierras_orcas.main","so_tierras"],[952,235,"ed_afueras_orcas.main","so_pueblo"]],"ed_taberna_2.main":[[240,266,"village","outside"]],"ed_tienda_de_viveres.main":[[240,237,"village","outside"]],"ed_tierras_orcas.main":[[198,529,"ed_bosque_de_la_frontera.main","outside"],[948,134,"ed_sendero_orco.main","c2_pueblo"],[762,9,"ed_claro_de_las_bestias.main","cb_claro"]],"ruins.village":[[553,527,"ed_bosque_embrujado.main","outside"],[951,246,"ed_cementerio_real.main","zb_cementerio"],[521,228,"ed_capilla_brumavieja.main","puerta:ed_capilla_brumavieja.main"],[750,436,"ed_casa_peste.main","puerta:ed_casa_peste.main"]],"village":[[12,169,"ed_campos_del_roble.main","ruinas"],[540,632,"ed_camino_al_castillo.main","castillo"],[553,212,"ed_granero.main","puerta:granero"],[454,437,"ed_taberna_2.main","puerta:bar"],[377,165,"ed_casa_grande.main","puerta:casa"],[152,341,"ed_tienda_de_viveres.main","puerta:tienda"]],"ed_capilla_san_roque.main":[[473,174,"ed_san_roque.main","sr_capilla_salir"]],"ed_casa_granjeros_san_roque.main":[[173,260,"ed_san_roque.main","sr_casa_salir:casa_granjeros_san_roque"]],"ed_casa_pastor_san_roque.main":[[241,260,"ed_san_roque.main","sr_casa_salir:casa_pastor_san_roque"]],"ed_casita_cerco_san_roque.main":[[182,244,"ed_san_roque.main","sr_casa_salir:casita_cerco_san_roque"]],"ed_herreria_san_roque.main":[[240,239,"ed_san_roque.main","sr_herreria_salir"]],"ed_molino_san_roque.main":[[234,260,"ed_san_roque.main","sr_casa_salir:molino_san_roque"]],"ed_posada_san_roque.main":[[241,264,"ed_san_roque.main","sr_posada_salir"]],"ed_cueva_grutas.main":[[1293,256,"ed_cueva_galerias.main","gr_galerias"]],"ed_casa_jefe_orco.main":[[240,260,"ed_pueblo_orco.main","mi_salir:casa_jefe_orco"]],"ed_choza_chaman.main":[[237,260,"ed_pueblo_orco.main","mi_salir:choza_chaman"]],"ed_choza_orca.main":[[240,264,"ed_pueblo_orco.main","cho_salir"]],"ed_casa_quemada_norte.main":[[184,260,"ed_norte_del_roble.main","mi_salir:casa_quemada_norte"]],"ed_capilla_brumavieja.main":[[239,264,"ruins.village","zb_ruinas_capilla"]],"ed_casa_peste.main":[[239,264,"ruins.village","zb_casa_salir"]]}/*FIN*/;

  // ------------------------------------------------------------------ ajustes
  let prendida = (() => { try { return localStorage.getItem(CLAVE) !== 'no'; } catch (e) { return true; } })();
  const nota = t => { try { window.CK_SIN_CARTELES_API && CK_SIN_CARTELES_API.nota(t); } catch (e) {} };
  const son = (k, v, o) => { try { return !!(window.sfx && sfx.fx(k, v, o)); } catch (e) { return false; } };
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();

  // ------------------------------------------------------------------ los nombres de los lugares
  // nombres que dice el panel → zona (los del mapa M, los títulos del Taller y algunos dichos de otra forma)
  const DICHOS = [['gran salon', 'ed_salon_del_trono_3.main'], ['salon del trono', 'ed_salon_del_trono_3.main'], ['el rey', 'ed_salon_del_trono_3.main'],
    ['al rey', 'ed_salon_del_trono_3.main'], ['patio de armas', 'castle.training'], ['jardin del castillo', 'ed_jardin_real.main'], ['jardin real', 'ed_jardin_real.main'],
    ['patio del castillo', 'castle.courtyard'], ['biblioteca', 'ed_biblioteca.main'], ['cocina', 'ed_cocina_real.main'], ['armeria', 'ed_herreria.main'],
    ['herreria del castillo', 'ed_herreria.main'], ['muralla', 'castle.walls'], ['aposentos del rey', 'ed_aposentos_del_rey.main'], ['taberna', 'ed_taberna_2.main'],
    ['aldea del roble', 'village'], ['la aldea', 'village'], ['camino del castillo', 'ed_camino_al_castillo.main'], ['camino al castillo', 'ed_camino_al_castillo.main'],
    ['campos del roble', 'ed_campos_del_roble.main'], ['norte del roble', 'ed_norte_del_roble.main'], ['bosque embrujado', 'ed_bosque_embrujado.main'],
    ['cementerio real', 'ed_cementerio_real.main'], ['brumavieja', 'ruins.village'], ['bosque de la frontera', 'ed_bosque_de_la_frontera.main'],
    ['san roque', 'ed_san_roque.main'], ['tierras orcas', 'ed_tierras_orcas.main'], ['pueblo orco', 'ed_pueblo_orco.main'], ['fortaleza orca', 'ed_fortaleza_orca.main'],
    ['claro de las bestias', 'ed_claro_de_las_bestias.main'], ['cueva de garra negra', 'ed_cueva_galerias.main']];
  let NOMBRES = null;
  const nombres = () => {
    if (NOMBRES) return NOMBRES;
    const L = [], hay = z => !!GRAFO[z], M = window.CK_MINIMAPA, D = window.EDITOR_DATA || {};
    DICHOS.forEach(([n, z]) => L.push([n, z, 3]));
    if (M && M.Z) Object.keys(M.Z).forEach(z => { const n = norm(M.Z[z].n); if (n.length >= 5) L.push([n, z, hay(z) ? 2 : 1]); });
    if (D.mapas) Object.keys(D.mapas).forEach(id => {
      const m = D.mapas[id], z = 'ed_' + id + '.main';
      [m.titulo, m.nombre].forEach(t => { const n = norm(t); if (n.length >= 5 && hay(z)) L.push([n, z, 1]); });
    });
    // primero los más largos (que "patio de armas" gane a "patio")
    L.sort((a, b) => b[0].length - a[0].length || b[2] - a[2]);
    return (NOMBRES = L);
  };
  /** El primer lugar que nombra un texto (o null). */
  const lugarEn = txt => {
    const t = ' ' + norm(txt) + ' ';
    let mejor = null;
    nombres().forEach(([n, z, pr]) => {
      const i = t.indexOf(' ' + n + ' ');
      if (i < 0) return;
      if (!mejor || i < mejor.i || (i === mejor.i && pr > mejor.pr)) mejor = { i, z, pr, n };
    });
    return mejor;
  };
  const textoObjetivo = () => {
    const t = document.querySelector('#ck-objective .ck-obj-text');
    return t ? t.textContent || '' : '';
  };

  // ------------------------------------------------------------------ el camino entre lugares
  const zonaAqui = S => { const z = S.currentZoneKey ? S.currentZoneKey() : ''; return z === 'castle.throne' ? 'ed_salon_del_trono_3.main' : z; };
  const alias = z => (z === 'castle.throne' ? 'ed_salon_del_trono_3.main' : z);
  /** Primera salida de "desde" camino a "hasta" (búsqueda en anchura), o null. */
  const salidaHacia = (desde, hasta) => {
    if (!desde || !hasta || desde === hasta || !GRAFO[desde]) return null;
    const prev = { [desde]: null }, cola = [desde];
    while (cola.length) {
      const z = cola.shift();
      for (const s of GRAFO[z] || []) {
        const v = s[2];
        if (!v || v in prev) continue;
        prev[v] = { z, s };
        if (v === hasta) {
          let paso = prev[v];
          while (paso.z !== desde) paso = prev[paso.z];
          return paso.s;
        }
        cola.push(v);
      }
    }
    return null;
  };
  const alcanza = (desde, hasta) => desde === hasta || !!salidaHacia(desde, hasta);
  const origen = S => { const c = S.currentInterior; return c ? { x: c.area.x, y: c.area.y } : { x: 0, y: 0 }; };
  // la salida, donde está de verdad (si alguien la movió en el Taller): la del área con el mismo nombre, la más cercana
  const dondeSalida = (S, s) => {
    const o = origen(S), c = S.currentInterior;
    let x = s[0], y = s[1];
    if (c && s[3]) {
      const a = c.area, todas = [];
      (a.exits || []).forEach(e => { if (e.to === s[3]) todas.push([e.x - a.x + e.w / 2, e.y - a.y + e.h / 2]); });
      (a.portals || []).forEach(q => { if (q.to === s[3]) todas.push([q.x - a.x, q.y - a.y + 10]); });
      let md = 160;
      todas.forEach(([qx, qy]) => { const d = Math.hypot(qx - x, qy - y); if (d < md) { md = d; x = qx; y = qy; } });
    }
    return { x: o.x + x, y: o.y + y };
  };

  // ------------------------------------------------------------------ a dónde
  const marca = S => {
    const q = S._questMark;
    if (!q || !q.visible || !q.active) return null;
    const c = S.currentInterior;
    if (c) { const a = c.area; if (q.x < a.x || q.y < a.y - 80 || q.x > a.x + a.w || q.y > a.y + a.h) return null; }
    return { x: q.x, y: q.y + 46 };
  };
  /** El lugar del objetivo: {zona, x, y} (x null = el lugar entero) o null. */
  const metaAhora = S => {
    const M = window.CK_MINIMAPA, aqui = zonaAqui(S);
    let m = null;
    try { m = M && M.meta ? M.meta(S.story) : null; } catch (e) {}
    if (m) m = { zona: alias(m.zona), x: m.x, y: m.y };
    const txt = textoObjetivo();
    if (!txt) return m;
    const partes = txt.split(/\s+·\s+/);
    const antes = partes.slice(1).find(p => /^antes\b/i.test(p.trim()));
    const segs = antes ? [antes, partes[0]] : [partes[0]];
    for (const seg of segs) {
      const l = lugarEn(seg);
      if (!l) continue;
      if (m && m.zona === l.z) return m;
      if (m && M && M.Z && M.Z[m.zona] && norm(seg).includes(norm(M.Z[m.zona].n))) return m;
      if (alcanza(aqui, l.z) || l.z === aqui) return { zona: l.z, x: null, y: null };
    }
    return m;
  };
  /** A dónde vuela la luciérnaga ahora: {x, y, fin} en el mundo (fin = es el objetivo, no una salida) o null. */
  const destino = S => {
    if (!S || !S.player || !S.story || S._gameMode !== 'campaign') return null;
    const mk = marca(S);
    if (mk) return { x: mk.x, y: mk.y, fin: true, por: 'marca' };
    const m = metaAhora(S), aqui = zonaAqui(S);
    if (!m) return null;
    if (m.zona === aqui) {
      if (m.x == null) return null;
      const o = origen(S);
      return { x: o.x + m.x, y: o.y + m.y, fin: true, por: 'mapa' };
    }
    const s = salidaHacia(aqui, m.zona);
    if (!s) return null;
    const d = dondeSalida(S, s);
    return { x: d.x, y: d.y, fin: false, por: 'salida', va: s[2], zona: m.zona };
  };

  // ------------------------------------------------------------------ cuándo
  const peleando = S => {
    try {
      const B = window.CK_BARRAS, j = B && B.activa && B.activa(); if (j && j.active && !j.isDead) return true;
      if (S._ckBat) return true;
      const p = S.player;
      return !!(S.enemies && S.enemies.getChildren().some(e => e.active && !e.isDead && !e._ckAliado &&
        (e.state === 'chase' || e.isAttacking) && Math.hypot(e.x - p.x, e.y - p.y) < 340));
    } catch (e) { return false; }
  };
  const libre = S => !!(prendida && S._gameMode === 'campaign' && S.story && S.player && S.player.body && !S.isDead && !S.dialogOpen &&
    !S._ckEscena && !S._overlay && !S.isGamePaused && !S._doorTransition && !S._ckCargando && !S._ckLlegando && !S.studioOn &&
    !(window.CK_ARREGLOS_AMIGO && CK_ARREGLOS_AMIGO.enLlegada(S)) && !document.querySelector('#ck-elige-caja'));

  // ------------------------------------------------------------------ la luciérnaga
  const PROF = 24000, VEL = 150, TRECHO = 320;
  const polvo = (S, x, y) => {
    const d = S.add.rectangle(Math.round(x), Math.round(y), 2, 2, Math.random() < 0.5 ? 0xffe39a : 0xfff4d0, 0.85).setDepth(PROF - 1).setBlendMode(Phaser.BlendModes.ADD);
    S.tweens.add({ targets: d, alpha: 0, y: d.y - Phaser.Math.Between(4, 9), x: d.x + Phaser.Math.Between(-3, 3), duration: Phaser.Math.Between(520, 760), onComplete: () => d.destroy() });
  };
  const aro = (S, x, y) => {
    const g = S.add.graphics().setDepth(Math.round(y) - 2).setBlendMode(Phaser.BlendModes.ADD), o = { t: 0 };
    S.tweens.add({ targets: o, t: 1, duration: 900, ease: 'Quad.easeOut', onUpdate: () => {
      g.clear(); g.lineStyle(2, 0xffd86b, 0.55 * (1 - o.t)); g.strokeEllipse(x, y, 16 + 40 * o.t, 6 + 14 * o.t);
      g.lineStyle(1, 0xfff1c4, 0.35 * (1 - o.t)); g.strokeEllipse(x, y, 8 + 22 * o.t, 3 + 8 * o.t);
    }, onComplete: () => g.destroy() });
  };
  const soltar = (S, d) => {
    d = d || destino(S);
    if (!d) return false;
    const p = S.player, b = p.body, x0 = b.center.x, y0 = b.bottom - 2;
    if (Math.hypot(d.x - x0, d.y - y0) < 110) return false;
    let ruta = null;
    try { ruta = S.navPath ? S.navPath(x0, y0, d.x, d.y, 40000) : null; } catch (e) { ruta = null; }
    if (!ruta || !ruta.length) ruta = [[d.x, d.y]];
    const pts = [[x0, y0], ...ruta];
    // largo acumulado
    const acc = [0];
    for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = acc[acc.length - 1];
    if (total < 30) return false;
    const largo = Math.min(TRECHO, total), llega = largo >= total - 4;
    const en = s => {
      let i = 1; while (i < acc.length - 1 && acc[i] < s) i++;
      const t = (s - acc[i - 1]) / Math.max(1, acc[i] - acc[i - 1]);
      const ax = pts[i - 1][0], ay = pts[i - 1][1], bx = pts[i][0], by = pts[i][1];
      return { x: ax + (bx - ax) * t, y: ay + (by - ay) * t, dx: (bx - ax), dy: (by - ay) };
    };
    const glow = S.add.circle(x0, y0, 7, 0xffd86b, 0.16).setDepth(PROF).setBlendMode(Phaser.BlendModes.ADD);
    const mid = S.add.circle(x0, y0, 3, 0xffcf4d, 0.6).setDepth(PROF);
    const core = S.add.rectangle(x0, y0, 2, 2, 0xfff8e0, 1).setDepth(PROF + 1);
    const partes = [glow, mid, core];
    partes.forEach(o => o.setAlpha(0));
    const o = { s: 0, a: 0 }, fase = Math.random() * 6.28, dura = largo / VEL * 1000;
    let ultPolvo = 0;
    const pintar = () => {
      const q = en(o.s), n = Math.hypot(q.dx, q.dy) || 1, nx = -q.dy / n, ny = q.dx / n;
      const t = S.time.now / 1000, lado = Math.sin(t * 5.2 + fase) * 5, alto = 16 + Math.sin(t * 3.1 + fase) * 3;
      const x = Math.round(q.x + nx * lado), y = Math.round(q.y + ny * lado - alto);
      const fl = 0.8 + 0.2 * Math.sin(t * 17 + fase);
      glow.setPosition(x, y).setAlpha(o.a * 0.9 * fl); mid.setPosition(x, y).setAlpha(o.a * fl); core.setPosition(x, y).setAlpha(o.a);
      if (S.time.now - ultPolvo > 45 && o.a > 0.3) { ultPolvo = S.time.now; polvo(S, x + Phaser.Math.Between(-1, 1), y + 2); }
      return { x, y };
    };
    S.tweens.add({ targets: o, a: 1, duration: 260 });
    S.tweens.add({ targets: o, s: largo, duration: dura, ease: 'Sine.easeInOut', onUpdate: pintar, onComplete: () => {
      const q = en(largo);
      if (llega && d.fin) { aro(S, q.x, q.y); }
      S.tweens.add({ targets: o, a: 0, duration: 420, onUpdate: pintar, onComplete: () => partes.forEach(x => x.destroy()) });
    } });
    return true;
  };

  // ------------------------------------------------------------------ cada cuadro
  const u0 = P.update;
  P.update = function () {
    const r = u0.apply(this, arguments);
    try {
      if (this._gameMode !== 'campaign' || !this.story || !this.player || !this.player.body) return r;
      const G = this._ckGuia || (this._ckGuia = { prox: 0, rafaga: 0, obj: '', zona: '', quieto: 0, px: 0, py: 0 }), now = this.time.now;
      const obj = textoObjetivo(), zona = zonaAqui(this);
      if (obj !== G.obj || zona !== G.zona) { G.obj = obj; G.zona = zona; G.rafaga = now + 30000; G.prox = Math.min(G.prox || 1e15, now + 1200); }
      const b = this.player.body;
      if (Math.hypot(b.center.x - G.px, b.bottom - G.py) > 3) { G.px = b.center.x; G.py = b.bottom; G.quieto = now; }
      if (now < G.prox) {
        if (now - G.quieto > 3000 && G.quietoAv !== G.quieto && G.prox - now > 1500) { G.quietoAv = G.quieto; G.prox = now + 300; }   // quieto: sale pronto (una vez por cada vez que se queda quieto)
        return r;
      }
      if (!libre(this) || peleando(this)) { G.prox = now + 1500; return r; }
      const d = destino(this);
      const salio = d && soltar(this, d);
      const quieto = now - G.quieto > 3000;
      G.prox = now + (now < G.rafaga ? 3500 : quieto ? 5000 : 9000);
      if (salio) {
        const f = this.story.flags = this.story.flags || {};
        if (!f.guia_aviso) { f.guia_aviso = 1; this.time.delayedCall(1600, () => nota('La luciérnaga dorada te muestra por dónde seguir tu objetivo (se apaga en Opciones)')); son('ck_cristal', 0.12, { rate: 2 }); }
      }
    } catch (e) { if (!P._ckGuiaAv) { P._ckGuiaAv = 1; console.warn('[guia]', e); } }
    return r;
  };

  // ------------------------------------------------------------------ en Opciones
  const css = document.createElement('style');
  css.textContent = `.ck-guia { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; margin: 6px 0 4px; }
.ck-guia button { min-width: 140px; }
.ck-guia button.on { outline: 3px solid #fcd34d; outline-offset: 2px; filter: brightness(1.15); }
.ck-guia-txt { text-align: center; margin: 2px 0 8px; opacity: .85; font-size: 14px; }`;
  document.head.appendChild(css);
  const pintarOp = () => {
    document.querySelectorAll('.ck-guia button').forEach(b => b.classList.toggle('on', (b.dataset.g === 'si') === prendida));
    const t = document.querySelector('.ck-guia-txt');
    if (t) t.textContent = prendida ? 'Una luciérnaga dorada vuela cada tanto hacia tu objetivo' : 'Sin luciérnaga: el camino está en el mapa (M)';
  };
  const armar = () => {
    if (document.querySelector('.ck-guia')) return;
    const vol = [...document.querySelectorAll('.options-section-divider')].find(d => /VOLUMEN/.test(d.textContent));
    if (!vol) return;
    const sep = document.createElement('div'); sep.className = 'options-section-divider'; sep.innerHTML = '<span>✦ GUÍA DE MISIÓN ✦</span>';
    const fila = document.createElement('div'); fila.className = 'ck-guia';
    fila.innerHTML = '<button class="dev-btn" data-g="si">LUCIÉRNAGA</button><button class="dev-btn" data-g="no">APAGADA</button>';
    const txt = document.createElement('p'); txt.className = 'ck-guia-txt';
    vol.parentNode.insertBefore(sep, vol); vol.parentNode.insertBefore(fila, vol); vol.parentNode.insertBefore(txt, vol);
    fila.querySelectorAll('button').forEach(b => { b.onclick = () => { prendida = b.dataset.g === 'si'; try { localStorage.setItem(CLAVE, prendida ? 'si' : 'no'); } catch (e) {} pintarOp(); }; });
    pintarOp();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', armar); else armar();

  window.CK_GUIA = { GRAFO, destino, soltar: S => soltar(S), metaAhora, lugarEn, salidaHacia, prendida: () => prendida,
    poner: v => { prendida = !!v; try { localStorage.setItem(CLAVE, prendida ? 'si' : 'no'); } catch (e) {} pintarOp(); } };
})();
