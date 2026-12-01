'use strict';
/* Arreglos de las notas del 24/11, tanda 12b (notas_para_corregir (7).json): San Roque y el reino en llamas, y la expulsión.
   El número de la nota del dueño va entre paréntesis. En su propio archivo (con su comentario): ck_capitulo3.js v11 (1, 6, 19,
   20, 21), ck_cuarentena.js v5 (9), ck_pixelfx.js v5 (4) y ck_pruebas_eventos.js v10 (18). Acá va lo nuevo:
   - (5, 8) Desde el reino en llamas (Capítulo 3, después del ritual) el Bosque de la Frontera y San Roque se unen por el este:
     la salida del oeste del Bosque lleva al camino del este de San Roque (antes, al Camino al Castillo) y en San Roque ya no
     están la barricada ni el soldado del paso: por ahí se vuelve al Bosque.
   - (6) La llegada a San Roque en llamas: Bruno viene detrás del héroe, la cámara muestra a los demonios cazando a la gente y
     Bruno manda a salvarla ("si salvamos quince, San Roque sigue vivo"); después se queda peleando en el puente.
   - (18) Desde la expulsión hasta el ritual, dos caballeros negros de Gaspar cuidan el puente alzado del castillo y no dejan
     pasar ("¡Atrás! Órdenes de Sir Gaspar").
   - (2) Las grietas de donde trepan los demonios son de pixelfx (el cráter al rojo que se abre y late, y otras más chicas que
     se esparcen alrededor) y en los lugares en llamas caen rayos rojos del cielo (pixelfx).
   - (3) Las casas que arden: cada fuego tiene llamas de pixelfx, brasas que suben y humo.
   Va después de ck_notas_arreglos_7.js. Borrar su línea de index.html lo saca.
   (25/11, v2, notas 15 y 30 de notas_para_corregir (8).json):
   - (30, "este lado del mapa nos lleva a San Roque, arreglá eso"): la salida del oeste del Bosque de la Frontera vuelve a
     llevar al Camino al Castillo, siempre. San Roque sigue llevando al Bosque por el este.
   - (15, "acá este NPC nos debería dejar pasar ahora con el estandarte"): en el Capítulo 2, con el estandarte de Bruno, el
     camino del este de San Roque también se abre: el soldado ve el estandarte, se hace a un lado ("El estandarte del
     Capitán. Pasá.") y por ahí se baja al Bosque de la Frontera. */
/* (30/11, v3, nota 4 de notas_para_corregir (11).json) los dos caballeros negros del puente sólo están desde la expulsión hasta
   el ritual y se paran donde estaban los dos lanceros del Rey al pie del puente (que se esconden mientras tanto); si la historia
   sigue (o se prueba otro momento con F4) se van y vuelven los lanceros. */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;
  const zona = S => (S && S.currentZoneKey && S.currentZoneKey()) || '';
  const area = S => (S && S.currentInterior ? S.currentInterior.area : null);
  const st = S => (S && S._gameMode === 'campaign' && S.story) || null;
  const R = (a, b) => a + Math.random() * (b - a);
  const UNO = a => a[Math.floor(Math.random() * a.length)];
  const E = () => window.CK_ESCENA;
  const VX = () => window.CK_VFX;
  const son = (k, v, o) => { try { return typeof sfx !== 'undefined' && sfx.fx(k, v, o); } catch (e) { return false; } };
  const c3 = s => (s && s.flags && s.flags.c3) || 0;
  const infierno = s => !!(s && s.flags && s.flags.infierno && !s.flags.cap3_fin);
  const fase3 = s => infierno(s) && c3(s) >= 3;
  const pies = S => { const b = S.player && S.player.body; return b ? { x: b.center.x, y: b.bottom } : { x: S.player.x, y: S.player.y }; };
  const ZSR = 'ed_san_roque.main', ZBF = 'ed_bosque_de_la_frontera.main', ZCAM = 'ed_camino_al_castillo.main';
  const tras = (S, ms, fn) => { const z = zona(S); S.time.delayedCall(ms, () => { if (zona(S) === z) { try { fn(S); } catch (e) { console.warn('[notas 8]', e); } } }); };
  const sacarZonas = (S, r) => {
    const a = area(S); if (!a || !S.interiorObstacles) return;
    S.interiorObstacles.getChildren().slice().forEach(z => {
      const b = z.body; if (!b || z.type !== 'Zone') return;
      const x0 = b.x - a.x, y0 = b.y - a.y, x1 = x0 + b.width, y1 = y0 + b.height;
      if (x0 >= r[0] - 1 && y0 >= r[1] - 1 && x1 <= r[2] + 1 && y1 <= r[3] + 1) { try { b.enable = false; S.interiorObstacles.remove(z); z.destroy(); } catch (e) {} }
    });
    S._navGrid = null;
  };

  // ------------------------------------------------------------------ (5, 8) San Roque ↔ el Bosque, por el este
  const SR_ESTE = { barricada: [1394, 364, 1440, 450], soldado: [1384, 408], charla: [1370, 405], llega: { x: 1400, y: 404 } };
  const BF_OESTE = { x: 36, y: 432 };
  // (v2) con el estandarte (Capítulo 2, antes de la expulsión) también se pasa
  const conEstandarte = s => !!(s && s.flags && s.flags.estandarte && (s.flags.c3 || 0) < 1);
  const abrirEste = S => {
    const a = area(S); if (!a) return;
    const est = !fase3(st(S)) && conEstandarte(st(S));
    (S._ckSrBarr || []).forEach(o => { try { o.destroy(); } catch (e) {} }); S._ckSrBarr = null;
    sacarZonas(S, SR_ESTE.barricada);
    S.children.list.slice().forEach(o => {
      if (o && o.active && o.texture && o.texture.key === 'g_templar_idle' && Math.abs(o.x - (a.x + SR_ESTE.soldado[0])) < 14 && Math.abs(o.y - (a.y + SR_ESTE.soldado[1])) < 40) {
        if (!est) { o.destroy(); return; }
        // (v2) el soldado se hace a un lado (arriba del camino) y queda mirando
        if (!o._ck8Corrido) { o._ck8Corrido = true; S.tweens.add({ targets: o, y: o.y - 46, duration: 700, ease: 'Sine.easeInOut', onUpdate: () => o.setDepth(o.y) }); S._ck8Soldado = o; }
      }
    });
    if (a.talkers) a.talkers = a.talkers.filter(t => !(Math.abs(t.x - (a.x + SR_ESTE.charla[0])) < 8 && Math.abs(t.y - (a.y + SR_ESTE.charla[1])) < 12) && !(Math.abs(t.x - SR_ESTE.charla[0]) < 8 && Math.abs(t.y - SR_ESTE.charla[1]) < 12));
    a.exits = a.exits || [];
    if (!a.exits.some(e => e.to === 'ck8_sr_bosque')) a.exits.push({ x: a.x + 1418, y: a.y + 366, w: 18, h: 80, key: 'walk', to: 'ck8_sr_bosque', hint: '▶ Bosque de la Frontera', hintAt: 0 });
  };
  const oesteBosque = S => {                                      // (v2: ya no se usa, ver la nota 30)
    const a = area(S); if (!a) return;
    (a.exits || []).forEach(e => { if (e.to === 'ck_frontera_camino') e.hint = '◀ San Roque'; });
  };
  const sw0 = P.switchInteriorArea;
  P.switchInteriorArea = function (nombre) {
    try {
      if (nombre === 'ck8_sr_bosque' && this.ckEntrar) { if (!this._doorTransition) this.ckEntrar('bosque_de_la_frontera', BF_OESTE); return; }
      // (v2, nota 30) la salida del oeste del Bosque ya no lleva a San Roque: vuelve al Camino, como siempre
    } catch (e) { console.warn('[notas 8]', e); }
    return sw0.apply(this, arguments);
  };
  // (v2, nota 15) el soldado del este de San Roque, al ver el estandarte
  const verEstandarte = S => {
    const o = S._ck8Soldado, s = st(S); if (!o || !o.active || !S.player || S._ck8Visto || S._ckEscena || S.dialogOpen || !conEstandarte(s)) return;
    if (Phaser.Math.Distance.Between(o.x, o.y, S.player.x, S.player.y) > 120) return;
    S._ck8Visto = true;
    const E0 = E(); if (E0 && E0.globo) E0.globo(S, o, '¡El estandarte del Capitán! Pasá.', 2200); else S.createFloatingText(o.x, o.y - 60, '¡El estandarte del Capitán! Pasá.', 0xfde68a);
  };

  // ------------------------------------------------------------------ (6) la llegada a San Roque en llamas, con Bruno
  const PUENTE_SR = { x: 1148, y: 404 };
  const brunoAliado = (S, x, y) => {
    const a = area(S), key = 'g_knight_idle'; if (!a || !S.textures.exists(key)) return null;
    a.actors = (a.actors || []).filter(t => { if (t._ck8Bruno) { try { t.sprite.destroy(); } catch (e) {} return false; } return true; });
    const sp = S.add.sprite(a.x + x, a.y + y, key).setOrigin(0.5, 0.61).setScale(1.2).setDepth(a.y + y);
    if (S.anims.exists(key)) sp.play(key);
    sp._ckAnim = 'g_knight';
    const act = { type: 'walker', sprite: sp, pts: [[a.x + PUENTE_SR.x, a.y + PUENTE_SR.y, 600000], [a.x + PUENTE_SR.x + 1, a.y + PUENTE_SR.y, 600000]], i: 0, wait: 0, speed: 40,
      idle: key, walk: 'g_knight_walk', lines: ['¡Por el puente no pasa ni uno!', '¡A las casas, rápido!', '¡Aguanten, que el héroe está con ustedes!'], talkAt: 0, moving: false,
      role: S.actorRole ? S.actorRole(key) : 'guard', hp: 12, maxHp: 12, _ckAliado: true, _ck8Bruno: true };
    a.actors.push(act);
    if (S.currentInterior && Array.isArray(S.currentInterior.objects)) S.currentInterior.objects.push(sp);
    return act;
  };
  const llegadaSR = S => {
    const e = E(), a = area(S); if (!e || !e.correr || !a) return;
    const p = pies(S), px = p.x - a.x, py = p.y - a.y;
    const desdeEste = px > 1200;
    const bx = desdeEste ? 1430 : px + 30, by = desdeEste ? 404 : py + 24;
    const B = brunoAliado(S, bx, by); if (!B) return;
    const b = B.sprite; B._ck8Escena = true; b.setFlipX(true);
    e.correr(S, async () => {
      son('ck_demonio_rugido', 0.6);
      await e.caminar(S, b, desdeEste ? 1370 : px + 26, desdeEste ? 410 : py + 4, 70);
      b.setFlipX(true);
      await e.globo(S, b, '¡Ahí está San Roque…!', 1500, 46);
      await e.camara(S, 760, 440, 1500);
      await e.esperar(2200);
      await e.camara(S, 600, 330, 1200);
      await e.esperar(1600);
      await e.camara(S, px, py - 20, 900);
      await e.dialogo(S, 'Capitán Bruno', [
        '¡Mirá eso! ¡Están cazando a la gente como a gallinas!',
        'Escuchame: los demonios no importan. La gente sí. Que lleguen a las casas: la posada, la capilla, todo lo que tenga puerta.',
        'Son unos cuarenta. Si salvamos quince, San Roque sigue vivo. Si se nos mueren demasiados… no queda pueblo que defender.',
        'Yo me quedo en el puente: por ahí no pasa ni uno más. ¡Andá, que te siguen los gritos!'
      ], 'g_knight_idle');
      e.seguir(S);
    }).then(() => { B._ck8Escena = false; });
  };

  // ------------------------------------------------------------------ (18) el puente alzado y los caballeros negros de Gaspar
  // (25/11, v2, nota 37: "estos caballeros negros no deberían estar en este punto") estaban parados en el agua del foso; con el
  // puente alzado cuidan el portón del otro lado, sobre la roca al pie de la puerta (y 359), a los costados; antes (1160, 396) y
  // (1220, 398). Los pies se miden en el cuadro (CK_ESCENA.medir)
  // (30/11, v3, nota 4 de notas_para_corregir (11).json: "quitá estos soldados negros de acá, sólo aparecen cuando nos echan del
  // castillo y reemplazan a los otros dos de abajo"): se paran donde están los dos lanceros del Rey al pie del puente
  // (ck_camino.js, 1153 y 1225, y 452) y esos dos se esconden mientras tanto; fuera de ese momento no hay ninguno
  const GUARDIAS_PUENTE = [[1153, 452], [1225, 452]];
  const lanceros = (S, ver) => {
    const a = area(S); if (!a) return;
    (S._ckCamino || []).forEach(o => {
      if (!o || !o.active || o.type !== 'Sprite' || !o.texture || o.texture.key !== 'g_templar_idle') return;
      if (GUARDIAS_PUENTE.some(([x, y]) => Math.abs(o.x - (a.x + x)) < 10 && Math.abs(o.y - (a.y + y)) < 30)) o.setVisible(ver);
    });
    (a.talkers || []).forEach(t => { if (Math.abs(t.x - (a.x + 1189)) < 6 && Math.abs(t.y - (a.y + 456)) < 6 || Math.abs(t.x - 1189) < 6 && Math.abs(t.y - 456) < 6) t.r = ver ? (t._ck8R || t.r) : (t._ck8R = t._ck8R || t.r, 0); });
  };
  const tocaPuente = s => { const n = c3(s); return n >= 1 && n <= 2 && !infierno(s); };
  const sacarGuardias = S => {
    (S._ck8Puente || []).forEach(o => { try { if (o && o._ck8Zona) o._ck8Zona.destroy(); if (o) o.destroy(); } catch (e) {} });
    S._ck8Puente = null; lanceros(S, true);
  };
  const DICEN = ['¡Atrás! Órdenes de Sir Gaspar: el castillo está cerrado.', 'El Rey no quiere verte ni en pintura. Volvé por donde viniste.',
    'Un paso más y te tiramos al foso, "héroe".', '¿Otra vez vos? Ya te echaron una vez.'];
  const guardiasPuente = S => {
    const s = st(S), a = area(S); if (!s || !a || zona(S) !== ZCAM) return;
    sacarGuardias(S);
    if (!tocaPuente(s)) return;
    lanceros(S, false);
    const k = S.textures.exists('mercenario_idle') ? 'mercenario' : 'g_axeman';
    S._ck8Puente = GUARDIAS_PUENTE.map(([x, y], i) => {
      if (!S.textures.exists(k + '_idle')) return null;
      const sp = S.add.sprite(a.x + x, a.y + y, k + '_idle').setOrigin(0.5, 0.6).setScale(1.2).setDepth(a.y + y).setFlipX(i === 1);
      const m = E() && E().medir ? E().medir(sp.frame) : null; if (m && m.pie < 0.97) sp.setOrigin(0.5, m.pie);
      if (S.anims.exists(k + '_idle')) sp.play(k + '_idle');
      const z = S.add.zone(sp.x, sp.y - 4, 14, 8); S.physics.add.existing(z, true); if (S.interiorObstacles) S.interiorObstacles.add(z);
      (a.objs = a.objs || []).push(sp, z); sp._ck8Zona = z;
      return sp;
    }).filter(Boolean);
    S._ck8PuenteT = 0;
  };
  const guardiasCada = S => {
    if (S._ck8Puente && !tocaPuente(st(S))) { sacarGuardias(S); return; }      // (v3) se terminó ese momento: no quedan
    const L = S._ck8Puente; if (!L || !L.length || !S.player || S.dialogOpen || S._ckEscena) return;
    const p = pies(S), a = area(S), now = S.time.now;
    if (now < (S._ck8PuenteT || 0)) return;
    const d = Math.hypot(p.x - (a.x + 1190), p.y - (a.y + 470));
    if (d > 70) return;
    S._ck8PuenteT = now + 4200;
    const g = L[Math.floor(Math.random() * L.length)];
    if (g && g.active && E() && E().globo) E().globo(S, g, UNO(DICEN), 2600, 46);
    son('ck_paso_armadura', 0.4);
  };

  // ------------------------------------------------------------------ (2) grietas y rayos con pixelfx
  const quieto = (S, k, x, y, o) => {      // un efecto de pixelfx que queda quieto en un cuadro (la grieta abierta)
    const V = VX(); if (!V || !V.listo) return null;
    const key = V.listo(S, k); if (!key) return null;
    const H = window.CK_PIXELFX_ARTE && CK_PIXELFX_ARTE.hojas && CK_PIXELFX_ARTE.hojas[k];
    const sp = S.add.sprite(x, y, key, 0);
    if (H) sp.setOrigin(H.ax / H.fw, H.ay / H.fh);
    sp.setScale(o.escala || 1).setDepth(o.prof !== undefined ? o.prof : 7.6).setAngle(o.giro || 0);
    if (o.relleno) sp.setTintFill(o.relleno); else if (o.tinte) sp.setTint(o.tinte);
    if (o.suma) sp.setBlendMode(Phaser.BlendModes.ADD);
    if (o.cuadro) sp.on('animationupdate', (an, fr) => { if (fr && fr.index >= o.cuadro && sp.anims) sp.anims.pause(); });
    sp.play({ key, repeat: 0, frameRate: (H ? H.fps : 20) * (o.vel || 1) });
    return sp;
  };
  // la grieta demoníaca: el cráter al rojo (pfx_crater_fuego) frenado en un cuadro caliente + un brillo que late,
  // y grietas más chicas que se abren alrededor (las oscuras de pfx_grieta_*). Se ven sobre el piso del Taller (prof 7).
  const grietaPfx = (S, x, y) => {
    const I = S._ckiv; const objs = I && I.objs ? I.objs : null;
    const esc = R(1.0, 1.2), giro = R(-10, 10);
    const g = quieto(S, 'pfx_crater_fuego', x, y + 2, { escala: esc, prof: 7.6, giro, cuadro: 10 });
    const brillo = quieto(S, 'pfx_crater_fuego', x, y + 2, { escala: esc, prof: 7.61, suma: true, giro, cuadro: 10 });
    if (brillo) { brillo.setAlpha(0.6); S.tweens.add({ targets: brillo, alpha: { from: 0.6, to: 0.1 }, yoyo: true, repeat: -1, duration: R(600, 900), delay: 700 }); }
    [g, brillo].forEach(o => o && objs && objs.push(o));
    for (let i = 0; i < 3; i++) {
      const an = R(0, Math.PI * 2), d = R(34, 56);
      S.time.delayedCall(350 + i * R(250, 420), () => {
        if (!S._ckiv) return;
        const qx = x + Math.cos(an) * d, qy = y + Math.sin(an) * d * 0.55;
        const q = i === 0
          ? quieto(S, 'pfx_crater_fuego', qx, qy, { escala: R(0.45, 0.6), prof: 7.58, giro: R(-30, 30), cuadro: 12 })
          : quieto(S, i === 1 ? 'pfx_grieta_media' : 'pfx_grieta_leve', qx, qy, { escala: R(0.9, 1.15), prof: 7.58, giro: R(-30, 30) });
        if (q) S._ckiv && S._ckiv.objs && S._ckiv.objs.push(q);
      });
    }
  };
  const parcheGrieta = () => {
    const IV = window.CK_INFIERNO_VIVO; if (!IV || IV._ck8 || typeof IV.grieta !== 'function') return;
    const g0 = IV.grieta;
    IV.grieta = function (S, x, y) {
      const r = g0.apply(this, arguments);
      try {
        const V = S._ckiv, ult = V && V.grietas && V.grietas[V.grietas.length - 1];
        if (ult && ult.g && Math.abs(ult.x - x) < 1 && Math.abs(ult.y - y) < 1) ult.g.setVisible(false);    // la de código: no
        grietaPfx(S, x, y);
      } catch (e) {}
      return r;
    };
    IV._ck8 = true;
  };
  parcheGrieta(); document.addEventListener('DOMContentLoaded', parcheGrieta);
  // los rayos rojos del cielo, en los lugares en llamas
  const rayoPfx = S => {
    const V = VX(); if (!V || !S.cameras) return;
    const v = S.cameras.main.worldView, x = v.x + R(40, v.width - 40), y = v.y + R(v.height * 0.35, v.height - 30);
    const s = V.fx(S, 'pfx_trueno', x, y, { escala: R(0.75, 0.95), tinte: 0xff5a3a, suma: true, prof: Math.round(y) + 40 });
    if (!s) return;
    S.time.delayedCall(260, () => {
      V.fx(S, 'pfx_trueno_onda', x, y, { escala: 0.55, tinte: 0xff7a4a, suma: true, prof: Math.round(y) + 2 });
      S.cameras.main.shake(180, 0.003);
      if (window.CK_LUZ && CK_LUZ.destello) CK_LUZ.destello([255, 90, 60], 0.35, 220);
      son('thunder_strike', 0.35, { rate: R(0.75, 0.95), minGap: 400 });
    });
  };

  // ------------------------------------------------------------------ (3) las casas que arden, con pixelfx
  const texBrasa = S => {
    const k = 'ck8_brasa'; if (S.textures.exists(k)) return k;
    const c = document.createElement('canvas'); c.width = 3; c.height = 3; const g = c.getContext('2d');
    g.fillStyle = '#ffb347'; g.fillRect(0, 0, 3, 3); g.fillStyle = '#fff0b0'; g.fillRect(1, 1, 1, 1);
    S.textures.addCanvas(k, c); return k;
  };
  const texHumo = S => {
    const k = 'ck8_humo'; if (S.textures.exists(k)) return k;
    const c = document.createElement('canvas'); c.width = 16; c.height = 16; const g = c.getContext('2d');
    const gr = g.createRadialGradient(8, 8, 1, 8, 8, 8); gr.addColorStop(0, 'rgba(40,30,30,0.7)'); gr.addColorStop(1, 'rgba(40,30,30,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 16, 16); S.textures.addCanvas(k, c); return k;
  };
  // (25/11, v2, nota 31 del dueño en San Roque: "haz las animaciones de fuego con pixelfx, estas llamas que sean más por código,
  // para que encajen mejor; las del piso están bien"; y después: "el fuego sobre las casas y demás, que se vea bien integrado,
  // que no se vea recortado ni genérico, tomate el tiempo necesario").
  // LAS LLAMAS POR CÓDIGO: lenguas de fuego de píxeles que crecen, se achican y se mecen solas, con pedacitos que se sueltan
  // de las puntas, en nueve fuegos distintos de tres tamaños, pintados con la paleta del fuego del juego (rojo oscuro, naranja,
  // amarillo, casi blanco en el corazón). La base es redondeada y apoya sobre unas
  // brasas con carbones (no termina en una línea recta). Las llamas dibujadas de antes (ckfv_llama_fuego: techos, parvas, las
  // que se propagan y las de los meteoritos) ya no se ven: siguen ahí, sin dibujarse, para dar la luz, el humo y propagarse.
  // Cada fuego es un grupo: el techo (o el piso) chamuscado debajo, un fuego grande y otro más chico al costado (de los nueve,
  // espejados o no, de distinto alto), el resplandor que tiñe alrededor y las chispas. Todo sigue a la llama de antes: crece con
  // ella, baja a brasas con ella y se va con ella (el chamuscado se apaga despacio).
  const LLAMA_V = () => (window.CK_FUEGOS_VIVOS && window.CK_FUEGOS_VIVOS.LLAMA) || 'ckfv_llama_fuego';
  const avivar = S => {
    const I = S._c3Inf; if (!I) return;
    if (!I._ck8Fuego) I._ck8Fuego = [];
    cubrir(S, true);
  };
  // ---- el fuego por código: lenguas de fuego (gotas que se afinan hacia la punta) que crecen, se achican y se mecen cada una a
  // su ritmo; la de más adentro es casi blanca y amarilla, después naranja y el borde rojo oscuro (más rojo cuanto más arriba);
  // de las puntas se sueltan pedacitos de llama que suben y se apagan. Nueve fuegos (3 chicos, 3 medianos, 3 grandes), cada
  // uno con sus lenguas, pintados en una sola hoja que se repinta 12 veces por segundo.
  const PAL_F = [null, [92, 18, 6, 235], [168, 36, 10, 255], [222, 70, 20, 255], [255, 122, 30, 255], [255, 180, 62, 255], [255, 228, 128, 255], [255, 248, 214, 255]];
  const CARBON = [[30, 8, 4], [52, 12, 5], [84, 18, 6], [122, 30, 8], [168, 46, 12]];
  const TAM = [[12, 18, 2], [18, 28, 3], [26, 38, 4]];                // chico, mediano, grande: ancho, alto y cuántas lenguas
  const motor = S => {
    if (S._ck8Motor && S.textures.exists('ck8_fuego_cod')) return S._ck8Motor;
    const vars = [], HM = 38;
    let x0 = 0;
    TAM.forEach(([W, H, n], t) => {
      for (let v = 0; v < 3; v++) {
        const lenguas = [];
        for (let k = 0; k < n; k++) {
          const centro = k === Math.floor(n / 2);
          const ch = t === 0;                                             // (las chicas, más anchas: si no, parecían pasto)
          lenguas.push({ bx: (n === 1 ? 0 : (k / (n - 1) - 0.5) * W * (ch ? 0.38 : 0.5)) + R(-1, 1), w: W * (centro || ch ? R(ch ? 0.3 : 0.26, ch ? 0.36 : 0.32) : R(0.17, 0.24)),
            h: H * (centro ? R(0.86, 0.96) : R(0.5, 0.74)), f1: R(2.2, 3.6), f2: R(4.5, 7), fase: R(0, 6.28), mece: R(0.6, 1.6) * (Math.random() < 0.5 ? -1 : 1) });
        }
        vars.push({ t, W, H, x0, px: new Uint8Array(W * H), lenguas, sueltas: [], coal: null });
        x0 += W + 1;
      }
    });
    const c = document.createElement('canvas'); c.width = x0; c.height = HM;
    if (S.textures.exists('ck8_fuego_cod')) S.textures.remove('ck8_fuego_cod');
    const tex = S.textures.addCanvas('ck8_fuego_cod', c), ctx = c.getContext('2d'), img = ctx.createImageData(x0, HM);
    vars.forEach((V, i) => {
      tex.add('f' + i, 0, V.x0, HM - V.H, V.W, V.H);
      // las brasas de la base: carbones alrededor de donde nace el fuego (laten despacio)
      V.coal = []; const mid = (V.W - 1) / 2;
      for (let y = V.H - 3; y < V.H; y++) for (let x = 0; x < V.W; x++) {
        const dx = Math.abs(x - mid), hw = mitad(V, y);
        if (dx > hw - 1 && dx <= hw + 2.4 - (V.H - 1 - y) * 0.9 && Math.random() < 0.85) V.coal.push([x, y, Math.floor(R(0, CARBON.length)), R(0, 6.28)]);
      }
    });
    const M = { vars, tex, ctx, img, HM, W: x0, t: R(0, 50), prox: 0 };
    vars.forEach(V => paso(V, M.t));
    pintarMotor(M);
    return (S._ck8Motor = M);
  };
  // el ancho de abajo: la base redondeada (como un cuenco), así no termina en una línea recta
  const mitad = (V, y) => { const b = V.H - 6; if (y < b) return V.W / 2; const t = (y - b) / 5; return (V.W * 0.42) * (1 - 0.55 * t * t); };
  const paso = (V, t) => {
    const { W, H, px, lenguas } = V, mid = (W - 1) / 2;
    px.fill(0);
    lenguas.forEach(L => {
      const alto = L.h * (0.82 + 0.12 * Math.sin(t * L.f1 + L.fase) + 0.06 * Math.sin(t * L.f2 + L.fase * 3));
      // de vez en cuando suelta un pedacito de llama por la punta
      if (Math.random() < 0.05 * (W / 18)) V.sueltas.push({ x: mid + L.bx + L.mece * 1.2 * Math.sin(t * 2 + L.fase), y: H - 1 - alto, vida: Math.floor(R(3, 6)), r: R(0.8, 1.4) });
      for (let y = H - 1; y >= 0; y--) {
        const v = (H - 1 - y) / alto; if (v > 1) break;
        const cx = mid + L.bx + L.mece * Math.sin(t * 2.1 + L.fase + v * 1.6) * v * v * 2.2;
        const hw = L.w * Math.pow(1 - v, 0.75) * (0.7 + 0.3 * Math.sin(Math.min(1, v * 2.2) * Math.PI / 2));
        if (hw <= 0.2) continue;
        for (let x = Math.max(0, Math.floor(cx - hw)); x <= Math.min(W - 1, Math.ceil(cx + hw)); x++) {
          const u = 1 - Math.abs(x + 0.5 - (cx + 0.5)) / hw; if (u <= 0) continue;
          // más frío arriba y en los bordes; abajo del todo se apaga hacia las brasas (sin el borde de abajo blanco y recto) y un
          // poco de ruido que cambia de a ratos rompe las franjas
          const ruido = ((Math.sin((x * 12.99 + y * 78.23 + Math.floor(t * 6) * 37.7) * 1.7) * 43758.5) % 1) * 0.05;
          const pie = v < 0.1 ? 0.72 + v * 2.8 : 1;
          const calor = (u * (1.05 - 0.58 * v) + ruido) * pie;
          const c = calor > 0.88 ? 7 : calor > 0.7 ? 6 : calor > 0.52 ? 5 : calor > 0.34 ? 4 : calor > 0.18 ? 3 : v > 0.7 ? 1 : 2;
          const o = y * W + x; if (c > px[o]) px[o] = c;
        }
      }
    });
    // los pedacitos sueltos: suben, se achican y se ponen rojos
    V.sueltas = V.sueltas.filter(q => {
      q.y -= 1.3; q.vida--; if (q.vida <= 0 || q.y < 0) return false;
      const c = q.vida > 3 ? 4 : q.vida > 1 ? 3 : 2, r = q.r * (q.vida / 5 + 0.4);
      for (let y = Math.floor(q.y - r); y <= Math.ceil(q.y + r); y++) for (let x = Math.floor(q.x - r * 0.7); x <= Math.ceil(q.x + r * 0.7); x++) {
        if (x < 0 || y < 0 || x >= W || y >= H || Math.hypot((x - q.x) / 0.7, y - q.y) > r + 0.2) continue;
        const o = y * W + x; if (c > px[o]) px[o] = c;
      }
      return true;
    });
  };
  const pintarMotor = M => {
    const D = M.img.data; D.fill(0);
    M.vars.forEach(V => {
      const { W, H, px, x0 } = V, oy = M.HM - H, mid = (W - 1) / 2;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const k = px[y * W + x]; if (!k) continue;
        if (Math.abs(x - mid) > mitad(V, y)) continue;
        const c = PAL_F[k], o = ((oy + y) * M.W + x0 + x) * 4; D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; D[o + 3] = c[3];
      }
      V.coal.forEach(([x, y, ci, f]) => {
        const o = ((oy + y) * M.W + x0 + x) * 4; if (D[o + 3]) return;
        const k = Math.max(0, Math.min(CARBON.length - 1, ci + Math.round(Math.sin(M.t * 2.3 + f)))), c = CARBON[k];
        D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; D[o + 3] = 255;
      });
    });
    M.ctx.putImageData(M.img, 0, 0); M.tex.refresh();
  };
  const correrMotor = (S, M) => {
    const now = S.time.now; if (now < M.prox) return;
    M.prox = now + 83; M.t += 0.083;                                     // 12 cuadros por segundo
    M.vars.forEach(V => paso(V, M.t));
    pintarMotor(M);
  };
  const texChamusca = (S, w) => {                       // mancha chamuscada irregular, más oscura en el medio, con borde punteado
    const key = 'ck8_ch_' + w; if (S.textures.exists(key)) return key;
    const h = Math.max(4, Math.round(w * 0.5)), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    const ruido = [0, 1, 2, 3, 4, 5].map(() => [R(0, 6.28), R(1.5, 3.5)]);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const nx = (x + 0.5) / w * 2 - 1, ny = (y + 0.5) / h * 2 - 1, an = Math.atan2(ny, nx);
      const borde = 0.78 + ruido.reduce((t, [fa, fr]) => t + Math.sin(an * fr + fa) * 0.045, 0);
      const d = Math.hypot(nx, ny) / borde; if (d > 1) continue;
      const pix = ((x * 7 + y * 13) % 5) / 5;                           // tramado para el borde (sin difuminado)
      if (d > 0.72 && pix > (1 - d) * 3.2) continue;
      g.fillStyle = d < 0.45 ? 'rgba(14,6,4,0.88)' : d < 0.75 ? 'rgba(28,12,7,0.7)' : 'rgba(46,20,10,0.48)';
      g.fillRect(x, y, 1, 1);
    }
    S.textures.addCanvas(key, c);
    return key;
  };
  const texResplandor = S => {
    const key = 'ck8_resplandor'; if (S.textures.exists(key)) return key;
    const c = document.createElement('canvas'); c.width = 64; c.height = 32; const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 16, 1, 32, 16, 32); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.setTransform(1, 0, 0, 0.5, 0, 8); g.fillStyle = gr; g.fillRect(0, -16, 64, 64);
    S.textures.addCanvas(key, c);
    return key;
  };
  // qué fuego (de los nueve) y a qué escala, para que se vea del alto de la llama de antes
  const tamDe = dh => (dh < 20 ? 0 : dh < 31 ? 1 : 2);
  const ponerLlama = (S, M, G, tam, fac, u, dy) => {
    const v = tam * 3 + Math.floor(Math.random() * 3), V = M.vars[v];
    const sp = S.add.image(G.f.x, G.f.y, 'ck8_fuego_cod', 'f' + v).setOrigin(0.5, 1 - 1.5 / V.H).setFlipX(Math.random() < 0.5);
    // el fuego da luz, no la recibe: una copia que suma, por encima del mapa de luz (si no, la noche roja lo apagaba)
    const em = S.add.image(G.f.x, G.f.y, 'ck8_fuego_cod', 'f' + v).setOrigin(0.5, 1 - 1.5 / V.H).setFlipX(sp.flipX).setBlendMode(Phaser.BlendModes.ADD).setDepth(27520);
    const q = { ll: sp, em, f: G.f, V, fac, u, dy, k: 1, fase: R(0, 6.28), chico: G.chico };
    G.fl.push(q); return q;
  };
  const armarFuego = (S, I, M, f, GR) => {
    const chico = f.alpha < 0.9;                                         // (los lugares ya limpios tienen brasas)
    const W0 = Math.max(10, Math.round((f.displayWidth || 30) * 0.85));
    // si ya hay otro fuego al lado (el fuego que se propaga por el mismo techo), comparten el chamuscado y el resplandor
    const junto = GR.some(G => G.f.active && Math.hypot(G.f.x - f.x, G.f.y - f.y) < G.W0 * 0.7);
    const G = { f, chico, W0, fl: [], t0: R(0, 6.28), tam: tamDe(f.displayHeight || 30) };
    if (!junto) {
      G.ch = S.add.image(f.x, f.y, texChamusca(S, Math.round(W0 * 1.6))).setOrigin(0.5, 0.45).setAlpha(0);
      S.tweens.add({ targets: G.ch, alpha: chico ? 0.4 : 0.55, duration: 1600 });
      G.gl = S.add.image(f.x, f.y, texResplandor(S)).setBlendMode(Phaser.BlendModes.ADD).setTint(0xff6a20).setAlpha(0);
    }
    const lado = Math.random() < 0.5 ? -1 : 1;
    ponerLlama(S, M, G, chico ? 0 : G.tam, chico ? 0.55 : R(0.92, 1.1), chico ? 0 : R(-0.06, 0.06), 0);
    if (!chico) ponerLlama(S, M, G, Math.max(0, G.tam - 1), R(0.55, 0.75), lado * R(0.28, 0.4), Math.random() < 0.5 ? -1 : 1.5);
    G.fl.forEach(q => I._ck8Fuego.push(q));
    [G.ch, G.gl].concat(G.fl.map(q => q.ll), G.fl.map(q => q.em)).forEach(o => o && I.objs.push(o));
    return G;
  };
  const cubrir = (S, ya) => {
    const I = S._c3Inf || S._ck8Inf; if (!I || !I._ck8Fuego) return;
    const M = motor(S); if (!M) return;
    const now = S.time.now, L = I._ck8Fuego, GR = I._ck8Grupos || (I._ck8Grupos = []);
    if (ya || now > (I._ck8CubreT || 0)) {
      I._ck8CubreT = now + 250;
      const iv = S._ckiv, lista = (I.fuegos || []).concat(S._c3FuegosClaro || [], iv && iv.llamas ? iv.llamas.map(q => q.s) : []);
      lista.forEach(f => {
        if (!f || !f.active || f._ck8 || !f.texture || f.texture.key !== LLAMA_V()) return;
        f._ck8 = true;
        f.setCrop(0, 0, 0, 0);            // no se dibuja (recortada a nada) pero sigue con su tamaño y su transparencia: da la luz
        GR.push(armarFuego(S, I, M, f, GR));
      });
    }
    if (GR.length) correrMotor(S, M);
    for (let g = GR.length - 1; g >= 0; g--) {
      const G = GR[g], f = G.f;
      if (!f.active || !G.fl[0].ll.active) {                              // se apagó: se van las llamas; el chamuscado, despacio
        G.fl.forEach(q => { try { q.ll.destroy(); q.em.destroy(); } catch (e) {} const ix = L.indexOf(q); if (ix >= 0) L.splice(ix, 1); });
        try { if (G.gl) G.gl.destroy(); } catch (e) {}
        if (G.ch && G.ch.active) S.tweens.add({ targets: G.ch, alpha: 0, duration: 6000, onComplete: () => G.ch.destroy() });
        GR.splice(g, 1); continue;
      }
      const dh = Math.max(1, f.displayHeight || 30), a = Math.min(1, f.alpha * 1.05), W = G.W0 * Math.min(1.6, Math.max(0.3, dh / 30));
      const d = f.depth, lat = 0.82 + 0.18 * Math.sin(now * 0.011 + G.t0) * Math.sin(now * 0.0047 + G.t0 * 2);
      if (G.ch) G.ch.setPosition(f.x, f.y).setDepth(d - 0.03).setScale(Math.max(0.6, Math.min(1.5, dh / 30)));
      if (G.gl) G.gl.setPosition(f.x, f.y - W * 0.3).setDepth(d + 0.025).setDisplaySize(W * 2.0, W * 1.05).setAlpha((G.chico ? 0.1 : 0.17) * lat * Math.max(0.4, a));
      G.fl.forEach((q, j) => {
        // del alto de la llama de antes (la lengua más alta llega a un 90 % de su cuadro)
        const s = Math.max(0.2, (dh * q.fac) / (q.V.H * 0.9));
        q.k = Math.max(0.35, dh / 26);
        q.ll.setPosition(f.x + q.u * W, f.y + q.dy).setScale(s).setDepth(d + 0.01 + (q.dy > 0 ? 0.004 : 0) - j * 0.0005).setAlpha(a);
        q.em.setPosition(q.ll.x, q.ll.y).setScale(s).setAlpha(0.42 * a * (0.9 + 0.1 * lat)).setVisible(q.ll.visible && !!S.cameras.main.worldView.contains(q.ll.x, q.ll.y - 10));
      });
    }
    for (let i = L.length - 1; i >= 0; i--) if (!L[i].ll.active) L.splice(i, 1);
  };
  const brasas = S => {
    const I = S._c3Inf || S._ck8Inf; if (!I || !I._ck8Fuego || !I._ck8Fuego.length) return;
    const now = S.time.now; if (now < (I._ck8T || 0)) return;
    I._ck8T = now + 110;
    const v = S.cameras.main.worldView;
    const cerca = I._ck8Fuego.filter(q => !q.chico && q.ll.active && Phaser.Geom.Rectangle.Contains(v, q.ll.x, q.ll.y));
    if (!cerca.length) return;
    const q = UNO(cerca), x = q.ll.x + R(-6, 6) * q.k, y = q.ll.y - R(8, 20) * q.k;
    if (Math.random() < 0.7) {
      const b = S.add.image(x, y, texBrasa(S)).setDepth(q.ll.depth + 0.02).setBlendMode(Phaser.BlendModes.ADD).setScale(R(0.6, 1.2));
      S.tweens.add({ targets: b, x: x + R(-14, 14), y: y - R(26, 60), alpha: 0, duration: R(900, 1500), ease: 'Sine.easeOut', onComplete: () => b.destroy() });
    } else {
      const kh = S.textures.exists('ckiv_humo') ? 'ckiv_humo' : texHumo(S);
      const h = S.add.image(x, y - 10, kh).setDepth(q.ll.depth + 0.03).setScale(R(0.35, 0.55)).setAlpha(0.5).setTint(kh === 'ckiv_humo' ? 0x3c2c28 : 0xffffff);
      S.tweens.add({ targets: h, x: x + R(-8, 18), y: y - R(40, 70), scale: R(0.9, 1.3), alpha: 0, duration: R(1600, 2400), ease: 'Sine.easeOut', onComplete: () => h.destroy() });
    }
  };

  // ------------------------------------------------------------------ enganches
  const a0 = P.onAreaShown;
  P.onAreaShown = function () {
    const S = this, z = zona(S), s = st(S);
    let primeraSR = false;
    try {
      const f = (s && s.flags) || {};
      primeraSR = !!s && z === ZSR && c3(s) === 3 && infierno(s) && !(f.inf && f.inf[ZSR] && !Array.isArray(f.inf[ZSR]) && f.inf[ZSR].llego);
    } catch (e) {}
    const r = a0 ? a0.apply(this, arguments) : undefined;
    try {
      S._ck8Puente = null; S._ck8RayoT = 0;
      S._ck8Soldado = null; S._ck8Visto = false;
      if (s && (fase3(s) || conEstandarte(s)) && z === ZSR) { abrirEste(S); tras(S, 400, abrirEste); tras(S, 1500, abrirEste); }
      if (z === ZCAM) tras(S, 300, guardiasPuente);
      if (s && z === ZSR && c3(s) === 3 && infierno(s)) {
        if (primeraSR) tras(S, 900, llegadaSR);
        else tras(S, 700, S2 => { const L = window.CK_CAPITULO3; if (!(L && L.limpia && L.limpia(S2.story, ZSR))) brunoAliado(S2, PUENTE_SR.x, PUENTE_SR.y); });
      }
      if (s && infierno(s)) { tras(S, 1200, avivar); tras(S, 3200, avivar); }
    } catch (e) { console.warn('[notas 8]', e); }
    return r;
  };
  const us0 = P.updateStory;
  P.updateStory = function () {
    const r = us0.apply(this, arguments);
    try {
      const S = this, z = zona(S);
      if (z === ZCAM) guardiasCada(S);
      if (z === ZSR && S._ck8Soldado) verEstandarte(S);
      if (S._c3Inf && S._c3Inf._ck8Fuego) { cubrir(S, false); brasas(S); }
      // (nota 31) el claro del monolito en llamas (Bosque de la Frontera, desde el ritual): sus fuegos, igual que los de los techos
      else {
        if (S._ck8Inf && S._ck8Inf.z !== z) { S._ck8Inf.objs.forEach(o => { try { o.destroy(); } catch (e) {} }); S._ck8Inf = null; }
        if (!S._c3Inf && (S._c3FuegosClaro || []).some(f => f && f.active)) {
          if (!S._ck8Inf) S._ck8Inf = { z, objs: [], fuegos: [], _ck8Fuego: [] };
          cubrir(S, false); brasas(S);
        }
      }
      const L = window.CK_CAPITULO3;
      if (L && L.enCaos && S.story && infierno(S.story) && L.enCaos(S) && !S._ckEscena && !S.dialogOpen) {
        const now = S.time.now;
        if (!S._ck8RayoT) S._ck8RayoT = now + R(4000, 8000);
        else if (now > S._ck8RayoT) { S._ck8RayoT = now + R(7000, 14000); rayoPfx(S); }
      }
    } catch (e) {}
    return r;
  };
  window.CK_NOTAS_8 = { abrirEste, llegadaSR, brunoAliado, grietaPfx, rayoPfx, avivar, SR_ESTE, BF_OESTE };
})();
