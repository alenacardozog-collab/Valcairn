'use strict';
/* El castillo en guerra (Capítulo 3, c3 = 5: el patio, el jardín, la muralla y el patio de armas) (30/11, notas 14 a 24 de
   notas_para_corregir (11).json):
   - (18) "los demonios no aparecen cuando entramos: ya están peleando, como si la batalla llevara rato": cada lugar arma, al
     entrar, soldados del Rey peleando contra demonios y caballeros negros. Nadie sale de una grieta: todos ya están en su lugar,
     trabados en pelea (ck_capitulo3_castillo.js v4 pide acá dónde va cada uno).
   - (23) "los caballeros negros son traidores… nos atacan a nosotros y a los demonios también": en cada lugar hay caballeros
     negros de Gaspar (el enemigo "mercenario") que pelean contra todos: los soldados, el héroe y los demonios (y los demonios
     contra ellos). Cuentan para dejar el lugar libre. Soldados, demonios y traidores se gritan cosas ("¡Traidores!", "¡Por el oro
     de Gaspar!", "…carne fresca…").
   - (24) Los soldados del castillo (también los lanceros de la escalinata del patio, que antes eran de adorno) pelean y pueden
     morir: el que cae en esta instancia queda en el piso.
   - (19, 20, 22) Más caos: fuego por todos lados (llamas de pixelfx en el piso y lo que arde), brasas, humo, meteoros que caen en
     el patio, el jardín y el patio de armas, y los demonios que van rompiendo y prendiendo fuego lo que encuentran. Más
     enemigos en cada lugar. La música es otra: "de pelea pero aventurera" (assets/Music/guerra_castillo.mp3, ElevenLabs).
   - (16) LA MURALLA: el paisaje de fondo es el video del dueño (el cielo corrompido, meteoros, rayos y el bosque en llamas),
     en bucle y con el mismo paralaje que la imagen (ck_muro_video_arte.js). Desde que el castillo arde hasta el final del
     Capítulo 3. Si el video no se puede mostrar, la imagen de siempre teñida de rojo.
   - (15) EL FINAL DE LA MURALLA: al limpiarla, el muro tiembla y sale BRASAGOR, EL GÓLEM DE BRASA (el Flame Golem del pack del
     dueño, en grande, con su presentación) con más demonios. A la mitad de su vida (o al rato), escena: todo se frena, salen
     demonios por todos lados, caen soldados, la cámara se cierra sobre el héroe ("Son… demasiados"), silencio… y un cuerno:
     llega el Capitán Bruno con refuerzos por la torre del oeste, con música épica (assets/Music/refuerzos.mp3) y "¡VALCAIRN! ¡A
     MÍ, MUCHACHOS!". La pelea sigue con ellos. Al caer todos, Bruno manda al héroe al Gran Salón y se va con sus hombres a ayudar
     a la gente encerrada. Recién ahí la muralla queda libre (story.flags.cg_muro).
   - (14) El Capitán Bruno no está en el patio de armas en esta instancia (ck_notas_arreglos_15.js).
   (30/11, v2, notas de notas_para_corregir (12).json):
   - (2, 3, 6, 7, 8) "todo continúa en caos después de la pelea, es un momento de tensión, la música no puede ser tranquila":
     un lugar ya libre (y todo el castillo hasta el final del Capítulo 3) sigue ardiendo: las llamas no se apagan, siguen las
     brasas, el humo y algún meteoro lejano, quedan soldados de guardia que gritan cosas, y la música es otra, tensa
     (assets/Music/castillo_tension.mp3, ElevenLabs). Los sonidos del lugar los pone ck_atmosferas.js.
   - (5) el gólem: se lo oye trepar por el muro (raspones de piedra y golpes que se acercan, el muro tiembla, cae polvo del
     borde), asoma por encima de las almenas, salta desde afuera y cae en el medio: la onda empuja a todos (soldados,
     demonios y el héroe) y recién ahí sale su tarjeta.
   - (4) Bruno: con una música más emocionante (assets/Music/refuerzos_epica.mp3), grita desde la torre, salta al medio de
     los demonios (la onda los tira para atrás), pega dos golpes y se queda peleando ahí. La oscuridad de los costados de
     "Son… demasiados" se va del todo cuando llega (antes quedaba un óvalo negro).
   - Los golpes de los soldados aliados (acá y en cualquier pelea) ya no tiran números amarillos: los números son para los
     golpes del héroe.
   Va después de ck_capitulo3_castillo.js. Borrar su línea de index.html (y la de ck_muro_video_arte.js) vuelve al castillo de antes. */
/* (01/12, v3, notas 7, 8 y 9 de notas_para_corregir (13).json, en la muralla):
   - (9) "el gólem sale de detrás de la muralla, entre la muralla y el video del fondo" y (8) "de acá sale, detrás; luego se asoma
     y luego salta, sale de cámara y cae en el centro": el gólem trepa por afuera a la izquierda del portón y va dibujado DETRÁS
     del muro (entre la imagen de la muralla y el video del cielo), así que sólo se ve lo que asoma por encima de las almenas
     (antes salía delante del portón, entero). Asoma, ruge, se agacha y salta: sube y sale por arriba de la cámara; la cámara va
     al medio, crece su sombra en el piso y cae ahí, con la onda que empuja a todos.
   - (7) "centrá la cámara en esta animación, con la viñeta en nuestro personaje" ("Son… demasiados"): la cámara se centra en
     el héroe y el centro de la viñeta lo sigue a él en cada cuadro (antes quedaba en el medio de la pantalla y, contra el borde
     del mapa, el héroe quedaba fuera de la luz). */
/* (04/12, v4, nota 15 de notas_para_corregir (17): "cuando llega Bruno, que suena el cuerno y lo vemos antes de dar el salto,
   suena una pequeña música épica; luego el foley del salto y el impacto, y luego el grito '¡a mí, soldados de Valcairn!': eso lo
   dice luego de que entra en la batalla"): el cuerno; mientras se lo ve en la torre, en silencio de pelea, una música épica
   corta (ck_bruno_llega, ElevenLabs); el salto con su impulso y el aire (ck_salto_aire); al caer el golpe, la onda y recién ahí
   la música de los refuerzos; pega sus dos golpes y grita "¡A MÍ, SOLDADOS DE VALCAIRN!"; entra la tropa y habla. */
(function () {
  if (typeof MainGameScene === 'undefined' || typeof ENEMY_TYPES === 'undefined') return;
  const P = MainGameScene.prototype;
  const zona = S => (S && S.currentZoneKey && S.currentZoneKey()) || '';
  const st = S => (S && S._gameMode === 'campaign' && S.story) || null;
  const fl = s => (s && (s.flags = s.flags || {})) || {};
  const c3 = s => (s && s.flags && s.flags.c3) || 0;
  const area = S => S && S.currentInterior && S.currentInterior.area;
  const vivo = e => e && e.active && !e.isDead;
  const R = (a, b) => a + Math.random() * (b - a);
  const UNO = l => l[Math.floor(Math.random() * l.length)];
  const son = (k, v, o) => { try { return typeof sfx !== 'undefined' && sfx.fx(k, v, o); } catch (e) { return false; } };
  const E = () => window.CK_ESCENA;
  const C3 = () => window.CK_CASTILLO_C3;
  const pies = S => { const p = S.player; return p.body ? { x: p.body.center.x, y: p.body.bottom } : { x: p.x, y: p.y }; };
  const nombre = S => { const h = (typeof HEROES !== 'undefined' && (HEROES[S.playerHero] || HEROES.soldier)) || { name: 'HÉROE' }; return h.name.charAt(0) + h.name.slice(1).toLowerCase(); };
  const MURO = 'castle.walls';

  // ================================================================== los lugares
  // soldados del Rey (tipo, x, y), más enemigos (se suman a los de ck_capitulo3_castillo.js) y cuántos fuegos
  const LUG = {
    'castle.courtyard': { sold: [['templar', 360, 300], ['lancer', 610, 340], ['templar', 700, 240], ['archer', 420, 382]], mas: ['mercenario', 'mercenario', 'mercenario', 'demonio_garra', 'demonio_menor', 'demonio_lancero'], fuegos: 12, meteoros: true },
    'ed_jardin_real.main': { sold: [['templar', 300, 262], ['lancer', 520, 300], ['archer', 760, 380], ['templar', 600, 420]], mas: ['mercenario', 'mercenario', 'demonio_garra', 'demonio_lava', 'demonio_menor'], fuegos: 14, meteoros: true, rompen: true },
    'castle.walls': { sold: [['templar', 380, 330], ['lancer', 560, 380], ['archer', 300, 292], ['templar', 700, 300]], mas: ['mercenario', 'mercenario', 'demonio_garra', 'demonio_murcielago'], fuegos: 8, esc: 1.75 },
    'castle.training': { sold: [['templar', 420, 300], ['lancer', 300, 220], ['archer', 640, 440], ['templar', 560, 220]], mas: ['mercenario', 'mercenario', 'mercenario', 'demonio_garra', 'demonio_sangre', 'demonio_tridente'], fuegos: 12, meteoros: true }
  };
  // más enemigos en la lista de cada lugar (las casillas nuevas también cuentan para dejarlo libre)
  const sumar = () => {
    const L = C3() && C3().LUGARES; if (!L || sumar.ya) return;
    sumar.ya = true;
    Object.keys(LUG).forEach(z => { if (L[z]) L[z].bichos = L[z].bichos.concat(LUG[z].mas.filter(t => ENEMY_TYPES[t] || t === 'mercenario')); });
  };
  const activa = (S, z) => { const s = st(S); if (!s || c3(s) !== 5 || !LUG[z || zona(S)]) return false; const C = C3(); return !(C && C.est && C.est(s, z || zona(S)).ok); };
  // (v2, notas 2, 3, 6, 7 y 8) ya libre, pero el castillo sigue en guerra hasta el final del Capítulo 3
  const tras = (S, z) => {
    z = z || zona(S); const s = st(S); if (!s || !LUG[z]) return false;
    const n = c3(s), f = fl(s); if (n < 5 || n > 8 || f.cap3_fin) return false;
    if (S._cgMuro && S._cgMuro.fase) return false;
    return !activa(S, z);
  };

  // ================================================================== el gólem de la muralla
  const GOLEM = 'golem_brasa';
  (function () {
    const ART = window.CK_MZ_FINAL_ARTE || {};
    if (!ART.golem_infierno_idle || ENEMY_TYPES[GOLEM]) return;
    window.GAME_ASSETS_BASE64 = window.GAME_ASSETS_BASE64 || {};
    ['idle', 'walk', 'attack1', 'attack2', 'hurt', 'death'].forEach(a => { window.GAME_ASSETS_BASE64[GOLEM + '_' + a] = ART['golem_infierno_' + a]; });
    ENEMY_TYPES[GOLEM] = { name: 'Brasagor, el Gólem de Brasa', frames: { idle: 6, walk: 12, attack1: 9, attack2: 9, hurt: 4, death: 6 }, hp: 60, speed: 46, dmg: 2, reach: 64,
      cd: 2300, hitAt: 420, xp: 260, coins: 70, scale: 1.9, boss: true, summon: { type: 'demonio_menor', every: 13000, max: 3 },
      sfx: ['ck_piedra_pesada', 'ck_piedra', 'ck_derrumbe', 0.6] };
  })();
  const presentarGolem = S => {
    try {
      const PR = window.CK_PRESENTACIONES, A = window.CK_PRES_ARTE; if (!PR || !PR.ELENCO || !A) return;
      if (!PR.POR_ID.cg_golem) {
        const c = { id: 'cg_golem', nombre: 'BRASAGOR', titulo: 'El Gólem de Brasa', etiqueta: 'Jefe', lado: 'enemigo', dialogo: null, tipos: [GOLEM], fuente: 'orco', tema: 'golpe',
          colores: ['#fff0c0', '#ff7a2a', '#6a1408'], contorno: '#140402', banda: ['#1c0604', '#5a1408'], acento: '#ff6a1a', resp: 'ck_derrumbe' };
        PR.ELENCO.push(c); PR.POR_ID.cg_golem = c; PR.POR_TIPO[GOLEM] = c;
        // su retrato: el primer cuadro quieto, agrandado
        if (A.retratos && !A.retratos.cg_golem && S.textures.exists(GOLEM + '_idle')) {
          const fr = S.textures.get(GOLEM + '_idle').get(0), im = fr.source.image, cv = document.createElement('canvas');
          cv.width = 200; cv.height = 200; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
          g.drawImage(im, fr.cutX + 10, fr.cutY + 10, 80, 80, 0, 0, 200, 200);
          A.retratos.cg_golem = cv.toDataURL();
        }
      }
      const pf = (fl(S.story).presentados = fl(S.story).presentados || {});
      if (!pf.cg_golem && PR.mostrar) { pf.cg_golem = 1; PR.mostrar(S, 'cg_golem'); }
    } catch (e) { console.warn('[castillo en guerra] presentación', e); }
  };

  // ================================================================== soldados que pelean (y pueden morir)
  const DICEN_SOLD = ['¡Traidores!', '¡Por Valcairn!', '¡Malditos perros de Gaspar!', '¡No retrocedan!', '¡Cubran el portón!', '¡Aguanten, que el héroe está acá!', '¡Ni un paso atrás!'];
  const DICEN_NEGRO = ['¡Por el oro de Gaspar!', '¡Acá no hay rey que pague: sólo nosotros!', '¡Fuera, soldaditos!', '¡Primero los bichos, después ustedes!', '¡El castillo es nuestro!'];
  const DICEN_DEM = ['…carne… carne fresca…', '¡El Amo los quiere a todos!', 'Ssss… traidores o leales… arden igual.', '¡Más! ¡Más almas!', 'Grrr… ¡quemen todo!'];
  const soldado = (S, g, x, y, esc, muere) => {
    const a = area(S), key = 'g_' + g + '_idle'; if (!a || !S.textures.exists(key)) return null;
    const sp = S.add.sprite(a.x + x, a.y + y, key).setOrigin(0.5, 0.61).setScale(esc).setDepth(a.y + y);
    if (S.anims.exists(key)) sp.play(key);
    const act = { type: 'walker', sprite: sp, pts: [[a.x + x, a.y + y, 600000], [a.x + x + 1, a.y + y, 600000]], i: 0, wait: 0, speed: 34, idle: key,
      walk: 'g_' + g + '_walk', lines: DICEN_SOLD.slice(0, 3), talkAt: 0, moving: false, role: S.actorRole ? S.actorRole(key) : 'guard', hp: 10, maxHp: 10,
      _ckAliado: true, _cgSold: true, _cgMuere: muere !== false };
    (a.actors = a.actors || []).push(act);
    if (S.currentInterior && Array.isArray(S.currentInterior.objects)) S.currentInterior.objects.push(sp);
    return act;
  };
  // los guardias que eran de adorno (personas quietas del mapa) pasan a pelear
  const despertarGuardias = (S, esc) => {
    const a = area(S); if (!a) return;
    const usados = new Set((a.actors || []).map(t => t.sprite));
    S.children.list.slice().forEach(o => {
      if (!o || !o.active || !o.visible || o.type !== 'Sprite' || usados.has(o) || !o.texture || !/^g_(templar|lancer|archer)_idle$/.test(o.texture.key)) return;
      if (o.x < a.x || o.x > a.x + (a.w || 960) || o.y < a.y || o.y > a.y + (a.h || 600) || o._cgVisto) return;
      o._cgVisto = true;
      const g = o.texture.key.split('_')[1], x = o.x - a.x, y = o.y - a.y;
      // su choque de pie (16 × 8) se saca: ahora se mueve
      try {
        (S.interiorObstacles ? S.interiorObstacles.getChildren() : []).slice().forEach(z => {
          const b = z.body; if (!b) return;
          if (Math.abs(b.center.x - o.x) < 5 && Math.abs(b.bottom - o.y) < 6 && b.width <= 18 && b.height <= 10) z.destroy();
        });
      } catch (e) {}
      o.setVisible(false);
      const act = soldado(S, g, x, y, Math.abs(o.scaleX) || esc, true);
      if (act) act.sprite.setFlipX(o.flipX);
    });
    (a.actors || []).forEach(t => { if (t && (t.role === 'guard' || t.role === 'archer') && t._ckAliado) t._cgMuere = true; });
  };
  // en esta pelea los golpes entre soldados, demonios y traidores no tiran números (eran decenas flotando, no son del héroe)
  const sinNumeros = (S, fn) => {
    const propio = Object.prototype.hasOwnProperty.call(S, 'createFloatingText'), cf = S.createFloatingText;
    S.createFloatingText = function (x, y, t) { return /^[-+]?\d/.test(String(t)) ? null : cf.apply(this, arguments); };
    try { return fn(); } finally { if (propio) S.createFloatingText = cf; else delete S.createFloatingText; }
  };
  // (v2) tampoco los golpes de los soldados aliados (en cualquier pelea): los números son para los golpes del héroe
  const deAliado = (S, x, y) => {
    if (typeof x !== 'number' || typeof y !== 'number') return false;
    const p = S.player; if (p && Math.abs(p.x - x) < 1.5 && Math.abs(p.y - y) < 1.5) return false;
    const a = area(S);
    return !!(a && (a.actors || []).some(t => t && t._ckAliado && t.sprite && Math.abs(t.sprite.x - x) < 14 && t.sprite.y - y > -12 && t.sprite.y - y < 30));   // (la flecha sale 22 px arriba)
  };
  const de0 = P.damageEnemy;
  if (de0) P.damageEnemy = function (enemy, amount, sx, sy) {
    if ((this._ckGolpeAjeno && enemy && enemy._cgBando) || deAliado(this, sx, sy)) { const args = arguments; return sinNumeros(this, () => de0.apply(this, args)); }
    return de0.apply(this, arguments);
  };
  const nh0 = P.npcTakeHit;
  P.npcTakeHit = function (a) {
    const args = arguments;
    const r = nh0 ? ((a && (a._cgSold || a._ckAliado) && activa(this)) ? sinNumeros(this, () => nh0.apply(this, args)) : nh0.apply(this, args)) : undefined;
    try {
      if (a && a._cgMuere && a.down && !a._cgMuerto && activa(this)) {
        a._cgMuerto = true; a.downUntil = Infinity; a.lines = [];
        if (a.sprite && a.sprite.active) a.sprite.setTint(0x8a8f99);
      }
    } catch (e) {}
    return r;
  };

  // ================================================================== dónde va cada enemigo: trabado en pelea
  const libre = (S, x, y) => !S.navIsFree || S.navIsFree(x, y, true);
  const aliados = S => ((area(S) || {}).actors || []).filter(t => t && t._ckAliado && !t.down && t.sprite && t.sprite.active);
  const lejosDelHeroe = (S, x, y) => { const p = pies(S); return Math.hypot(x - p.x, y - p.y) > 140; };
  const poner = (S, z, t, marcar) => {
    const a = area(S); if (!a) return null;
    preparar(S, z);
    const L = aliados(S); let x = null, y = null;
    S._cgRR = (S._cgRR || 0) + 1;
    for (let k = 0; k < 30 && x === null; k++) {
      let cx, cy;
      if (L.length && k < 18) { const al = L[(S._cgRR + k) % L.length]; const an = R(0, Math.PI * 2), d = R(26, 60); cx = al.sprite.x + Math.cos(an) * d; cy = al.sprite.y + Math.sin(an) * d * 0.6; }
      else { cx = a.x + R(0.12, 0.88) * (a.w || 640); cy = a.y + R(0.25, 0.88) * (a.h || 480); }
      if (libre(S, cx, cy) && lejosDelHeroe(S, cx, cy)) { x = cx; y = cy; }
    }
    if (x === null) return null;
    let e = null;
    const ya = S._ckPermitirBestias; S._ckPermitirBestias = true;
    try { e = S.spawnEnemy(x, y, t); } catch (er) { e = null; } finally { S._ckPermitirBestias = ya; }
    if (!e) return null;
    if (marcar) marcar(e);
    e._cgZ = z; e._cgBando = t === 'mercenario' ? 'negro' : 'demonio';
    e._ckSinSusto = true;
    // ya están peleando: el soldado más cercano o, si no hay, el héroe
    const al = L.sort((p, q) => Math.hypot(p.sprite.x - x, p.sprite.y - y) - Math.hypot(q.sprite.x - x, q.sprite.y - y))[0];
    if (al) { e._target = al; if (!al.fight) al.fight = { enemy: e }; }
    e.state = 'chase';
    return e;
  };

  // ================================================================== traidores contra demonios (y al revés)
  const doble = e => (window.CK_CLARO_ORCOS && CK_CLARO_ORCOS.doble) ? CK_CLARO_ORCOS.doble(e) : null;
  const bandos = S => {
    const z = zona(S); if (!activa(S, z) || !S.enemies) return;
    const now = S.time.now; if (now < (S._cgBandoT || 0)) return; S._cgBandoT = now + 650;
    const todos = S.enemies.getChildren().filter(e => vivo(e) && e._cgBando && !e.isAttacking);
    const p = pies(S);
    todos.forEach(e => {
      if (Math.hypot(e.x - p.x, e.y + 26 - p.y) < 110) return;            // con el héroe cerca, el juego decide (va por él)
      const g = e._target; if (g && g.sprite && g.sprite.active && !g.down && Math.random() < 0.7) return;
      const otro = e._cgBando === 'negro' ? 'demonio' : 'negro';
      let m = null, md = e._cgBando === 'negro' ? 280 : 170;
      todos.forEach(o => { if (o._cgBando !== otro) return; const d = Math.hypot(o.x - e.x, o.y - e.y); if (d < md) { md = d; m = o; } });
      if (m && (e._cgBando === 'negro' || Math.random() < 0.5)) { const d = doble(m); if (d) { e._target = d; if (e.state !== 'chase' && e.state !== 'alerting') e.state = 'chase'; return; } }
      // si no, el soldado más cercano
      const al = aliados(S).sort((q, r) => Math.hypot(q.sprite.x - e.x, q.sprite.y - e.y) - Math.hypot(r.sprite.x - e.x, r.sprite.y - e.y))[0];
      if (al && Math.hypot(al.sprite.x - e.x, al.sprite.y - e.y) < 260) { e._target = al; if (!al.fight) al.fight = { enemy: e }; if (e.state !== 'chase' && e.state !== 'alerting') e.state = 'chase'; }
    });
  };
  // lo que se matan entre ellos casi no le da nada al héroe (y sigue contando para dejar libre el lugar)
  const ed0 = P.onEnemyDefeated;
  P.onEnemyDefeated = function (enemy, def) {
    try {
      if (this._ckGolpeAjeno && enemy && enemy._cgBando && def) {
        if (enemy._ckXp0 !== undefined) enemy._ckXp0 = 0;
        arguments[1] = Object.assign({}, def, { xp: 0, coins: 0 });
      }
    } catch (e) {}
    return ed0 ? ed0.apply(this, arguments) : undefined;
  };
  // los gritos
  const DICEN_TRAS = ['¡Hay heridos acá! ¡Traigan vendas!', '¡Agua! ¡Que el fuego no llegue a la armería!', 'Todavía se oyen allá adentro…',
    '¡Al Gran Salón! ¡Gaspar está ahí!', 'No bajen la guardia: siguen saliendo de algún lado.', '¿Oyeron eso? …Viene de adentro.', 'Aguanten. Esto no terminó.'];
  const gritos = S => {
    const z = zona(S);
    if (tras(S, z)) {                                    // (v2) después de la pelea: los que quedan de guardia
      const now = S.time.now; if (now < (S._cgGritoT || 0) || S._ckEscena || S.dialogOpen) return;
      S._cgGritoT = now + R(6500, 11000);
      const e = E(), vista = S.cameras.main.worldView, al = aliados(S).filter(t => Phaser.Geom.Rectangle.Contains(vista, t.sprite.x, t.sprite.y));
      if (e && e.globo && al.length) e.globo(S, UNO(al).sprite, UNO(DICEN_TRAS), 2000);
      return;
    }
    if (!activa(S, z) && !(S._cgMuro && S._cgMuro.fase)) return;
    const now = S.time.now; if (now < (S._cgGritoT || 0) || S._ckEscena || S.dialogOpen) return;
    S._cgGritoT = now + R(3200, 5600);
    const e = E(); if (!e || !e.globo) return;
    const vista = S.cameras.main.worldView, en = o => o && o.active && Phaser.Geom.Rectangle.Contains(vista, o.x, o.y);
    const r = Math.random();
    if (r < 0.4) { const al = aliados(S).filter(t => en(t.sprite)); if (al.length) { e.globo(S, UNO(al).sprite, UNO(DICEN_SOLD), 1800); return; } }
    const bs = S.enemies ? S.enemies.getChildren().filter(o => vivo(o) && o._cgBando && en(o)) : [];
    const negros = bs.filter(o => o._cgBando === 'negro'), dems = bs.filter(o => o._cgBando === 'demonio');
    if (r < 0.72 && negros.length) e.globo(S, UNO(negros), UNO(DICEN_NEGRO), 1800);
    else if (dems.length) e.globo(S, UNO(dems), UNO(DICEN_DEM), 1800);
  };

  // ================================================================== el caos: fuego, brasas, humo, meteoros
  const pfx = (S, k, x, y, o) => { const V = window.CK_VFX; if (!V || !V.fx) return null; S._ckPedCrea = (S._ckPedCrea || 0) + 1; try { return V.fx(S, k, x, y, o || {}); } finally { S._ckPedCrea--; } };
  const caos = S => {
    const z = zona(S), Lg = LUG[z], a = area(S); if (!Lg || !a) return;
    const C = S._cg = { z, objs: [], fuegos: [], brasaT: 0, meteoroT: S.time.now + R(2500, 4500), rompeT: S.time.now + 5000 };
    for (let i = 0, n = 0; i < 80 && n < Lg.fuegos; i++) {
      const x = a.x + R(0.06, 0.94) * (a.w || 640), y = a.y + R(0.2, 0.95) * (a.h || 480);
      if (!libre(S, x, y) && Math.random() < 0.7) continue;            // casi todos en el piso; alguno sobre lo que arde
      const p = pies(S); if (Math.hypot(x - p.x, y - p.y) < 70) continue;
      const f = pfx(S, 'pfx_llama', x, y, { escala: R(0.7, 1.4), prof: Math.round(y) });
      if (!f) break;
      try { f.anims.setProgress(Math.random()); f.anims.timeScale = R(0.85, 1.2); } catch (e) {}
      C.fuegos.push(f); C.objs.push(f); n++;
      if (S.currentInterior && Array.isArray(S.currentInterior.objects)) S.currentInterior.objects.push(f);
    }
  };
  const brasa = (S, x, y) => {
    const c = S.add.rectangle(x + R(-6, 6), y - R(4, 16), R(1.5, 3), R(1.5, 3.5), UNO([0xffb04a, 0xff6a1a, 0xffe08a]), 1).setBlendMode(Phaser.BlendModes.ADD).setDepth(Math.round(y) + 40);
    S.tweens.add({ targets: c, y: c.y - R(30, 70), x: c.x + R(-14, 14), alpha: 0, duration: R(700, 1400), onComplete: () => c.destroy() });
  };
  const humo = (S, x, y) => {
    const c = S.add.circle(x + R(-4, 4), y - R(10, 20), R(4, 7), 0x2a2224, 0.35).setDepth(Math.round(y) + 41);
    S.tweens.add({ targets: c, y: c.y - R(40, 80), x: c.x + R(-10, 16), scale: R(2, 3.4), alpha: 0, duration: R(1600, 2600), onComplete: () => c.destroy() });
  };
  const vivirCaos = (S, dt) => {
    const C = S._cg; if (!C || C.z !== zona(S)) return;
    const enTras = tras(S), on = activa(S) || (S._cgMuro && S._cgMuro.fase) || enTras;
    C.fuegos.forEach(f => { if (f.active) f.setAlpha(on ? 1 : 0.35); });
    if (!on) return;
    const now = S.time.now;
    C.brasaT -= dt;
    if (C.brasaT <= 0 && C.fuegos.length) {
      C.brasaT = 90;
      const f = UNO(C.fuegos); if (f && f.active) { brasa(S, f.x, f.y); if (Math.random() < 0.35) humo(S, f.x, f.y); }
    }
    const Lg = LUG[C.z], IV = window.CK_INFIERNO_VIVO;
    if (Lg.meteoros && IV && IV.meteoro && now > C.meteoroT && !S._ckEscena && !S.dialogOpen) {
      C.meteoroT = now + (enTras ? R(9000, 16000) : R(3800, 7000));   // (v2) después de la pelea, alguno suelto
      const cam = S.cameras.main.worldView;
      for (let k = 0; k < 12; k++) {
        const x = cam.x + R(60, cam.width - 60), y = cam.y + R(70, cam.height - 40);
        if (libre(S, x, y)) { try { IV.meteoro(S, x, y); } catch (e) {} break; }
      }
    }
    // (19) los demonios van rompiendo y prendiendo fuego lo que encuentran
    if (Lg.rompen && !enTras && now > C.rompeT && S.enemies) {
      C.rompeT = now + R(4500, 7500);
      const d = UNO(S.enemies.getChildren().filter(e => vivo(e) && e._cgBando === 'demonio') || []);
      if (d) {
        const x = d.x + R(-16, 16), y = (d.body ? d.body.bottom : d.y + 20) + R(-4, 4);
        son('ck_derrumbe', 0.35, { rate: R(1, 1.3) });
        for (let i = 0; i < 6; i++) brasa(S, x, y);
        const f = pfx(S, 'pfx_llama', x, y, { escala: R(0.6, 0.9), prof: Math.round(y) });
        if (f) { C.fuegos.push(f); C.objs.push(f); if (S.currentInterior && Array.isArray(S.currentInterior.objects)) S.currentInterior.objects.push(f); }
      }
    }
  };

  // ================================================================== (16) el paisaje de la muralla: el video corrompido
  const corrupto = S => { const s = st(S), f = fl(s), n = c3(s); return !!s && n >= 4 && n <= 8 && !f.cap3_fin && zona(S) === MURO; };
  let urlVideo = null;
  const videoURL = () => {
    if (urlVideo !== null) return urlVideo;
    urlVideo = '';
    try {
      const d = window.CK_MURO_VIDEO; if (!d) return urlVideo;
      const bin = atob(d.split(',')[1]), u8 = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      urlVideo = URL.createObjectURL(new Blob([u8], { type: 'video/webm' }));
    } catch (e) { urlVideo = ''; }
    return urlVideo;
  };
  const muroVideo = S => {
    const M = S._ckMuro, on = !!(M && M.on && M.capas && M.capas[0] && corrupto(S));
    const img = M && M.capas && M.capas[0] && M.capas[0].img;
    if (!on) {
      if (S._cgVid) { try { S._cgVid.destroy(); } catch (e) {} S._cgVid = null; }
      if (img && img._cgTinte) { img.clearTint(); img._cgTinte = false; }
      return;
    }
    // sin video (o mientras carga): la imagen de siempre, teñida de rojo
    if (!img._cgTinte) { img.setTint(0xd06a5a, 0xd06a5a, 0x9a3a30, 0x9a3a30); img._cgTinte = true; }
    if (!S._cgVid && videoURL() && S.add.video && !S._cgVidMal) {
      try {
        const v = S.add.video(img.x, img.y).setOrigin(0, 0).setDepth(6.705);
        v.on('error', () => { S._cgVidMal = true; try { v.destroy(); } catch (e) {} S._cgVid = null; });
        v.on('created', () => { try { v.setDisplaySize(958, 534); } catch (e) {} });
        v.loadURL(urlVideo, true);
        v.setLoop(true);
        v.play(true);
        S._cgVid = v;
        // con el mismo paralaje que la imagen: se acomoda justo después de que ck_patio_muro.js la mueve
        const cb = () => { if (v.active && img.active) v.setPosition(img.x, img.y); };
        S.cameras.main.on('followupdate', cb);
        v.once('destroy', () => { try { S.cameras.main.off('followupdate', cb); } catch (e) {} });
      } catch (e) { S._cgVidMal = true; S._cgVid = null; }
    }
    const v = S._cgVid;
    if (v && v.active) {
      v.setPosition(img.x, img.y);
      if (v.width > 1 && (v.displayWidth !== 958 || v.displayHeight !== 534)) { try { v.setDisplaySize(958, 534); } catch (e) {} }
      const listo = v.width > 1 && v.isPlaying && v.isPlaying();
      img.setVisible(!listo);
      if (listo) [M.nubes, M.humo, M.aves].forEach(L => (L || []).forEach(o => { const s = o.img || o; if (s && s.setVisible) s.setVisible(false); }));
    }
  };

  // ================================================================== (15) el final de la muralla: el gólem, superados y Bruno
  const enFase = e => vivo(e) && (e._cgFase || e.type === GOLEM);
  const golem = S => S.enemies && S.enemies.getChildren().find(e => vivo(e) && e.type === GOLEM);
  const ponerFase = (S, t, x, y) => {
    let e = null; const ya = S._ckPermitirBestias; S._ckPermitirBestias = true;
    try { e = S.spawnEnemy(x, y, t); } catch (er) { e = null; } finally { S._ckPermitirBestias = ya; }
    if (e) { e.zone = MURO; e._cgFase = true; e._cgBando = 'demonio'; e._ckSinSusto = true; e.state = 'chase'; }
    return e;
  };
  const grieta = (S, x, y) => { try { const N8 = window.CK_NOTAS_8; if (N8 && N8.grietaPfx) N8.grietaPfx(S, x, y); } catch (e) {} };
  // (v2) la escala con la que pelea un bicho en este mapa (la de su tipo, por la del mapa)
  const fac = S => { try { const EM = window.CK_ESCALA_MAPAS; return EM && EM.factor ? EM.factor(S) || 1 : 1; } catch (e) { return 1; } };
  // (v2) polvo y piedritas que caen
  const polvo = (S, x, y, n) => {
    for (let i = 0; i < (n || 8); i++) {
      const c = S.add.rectangle(x + R(-26, 26), y + R(-6, 4), R(1.5, 3.5), R(1.5, 3.5), UNO([0x8a7a6a, 0x6a5a4a, 0xb0a090]), 1).setDepth(y + 60);
      S.tweens.add({ targets: c, y: c.y + R(18, 46), x: c.x + R(-8, 8), alpha: 0, duration: R(500, 900), ease: 'Quad.easeIn', onComplete: () => c.destroy() });
    }
    const h = S.add.circle(x, y, R(10, 16), 0x9a8a7a, 0.35).setDepth(y + 59);
    S.tweens.add({ targets: h, scale: R(2, 3), alpha: 0, y: y - 10, duration: 900, onComplete: () => h.destroy() });
  };
  // (v2) la onda del golpe: un anillo que se abre y empuja a todos los que estén cerca (soldados, bichos y el héroe)
  const onda = (S, x, y, radio, color) => {
    const g = S.add.graphics().setDepth(y + 80).setBlendMode(Phaser.BlendModes.ADD);
    const o = { r: 8, a: 0.9 };
    S.tweens.add({ targets: o, r: radio, a: 0, duration: 520, ease: 'Cubic.easeOut', onUpdate: () => { g.clear(); g.lineStyle(5, color || 0xffb050, o.a); g.strokeEllipse(x, y, o.r * 2, o.r * 1.2); }, onComplete: () => g.destroy() });
    polvo(S, x, y, 14);
  };
  const empujar = (S, x, y, radio, salvo) => {
    const lejos = (ox, oy, d) => { const an = Math.atan2(oy - y, ox - x), k = Math.max(26, (radio - d) * 0.7 + 24); for (let f = 1; f > 0.2; f -= 0.2) { const nx = ox + Math.cos(an) * k * f, ny = oy + Math.sin(an) * k * f * 0.8; if (libre(S, nx, ny)) return { x: nx, y: ny }; } return null; };
    (S.enemies ? S.enemies.getChildren() : []).forEach(e => {
      if (!vivo(e) || e === salvo) return;
      const d = Math.hypot(e.x - x, e.y - y); if (d > radio) return;
      const q = lejos(e.x, e.y, d); if (!q) return;
      e.setVelocity && e.setVelocity(0, 0);
      S.tweens.add({ targets: e, x: q.x, y: q.y, duration: 380, ease: 'Cubic.easeOut', onComplete: () => { try { e.body && e.body.reset(e.x, e.y); } catch (er) {} } });
      e.setTintFill && e.setTintFill(0xffffff); S.time.delayedCall(90, () => { try { e.clearTint(); } catch (er) {} });
    });
    aliados(S).forEach(t => {
      const sp = t.sprite, d = Math.hypot(sp.x - x, sp.y - y); if (d > radio) return;
      const q = lejos(sp.x, sp.y, d); if (!q) return;
      S.tweens.add({ targets: sp, x: q.x, y: q.y, angle: { from: (q.x > sp.x ? 1 : -1) * 25, to: 0 }, duration: 420, ease: 'Cubic.easeOut' });
      if (t.pts) t.pts = [[q.x, q.y, 600000], [q.x + 1, q.y, 600000]];
    });
    const p = pies(S), d = Math.hypot(p.x - x, p.y - y);
    if (d < radio && S.placePlayerFeetAt) {
      const q = lejos(p.x, p.y, d);
      if (q) { const o = { x: p.x, y: p.y }; S.tweens.add({ targets: o, x: q.x, y: q.y, duration: 380, ease: 'Cubic.easeOut', onUpdate: () => { try { S.placePlayerFeetAt(o.x, o.y); } catch (er) {} } }); }
      S.cameras.main.shake(260, 0.01);
    }
  };
  // (v2) un actor que salta en arco de donde está a (x, y) del mundo
  const saltar = (S, sp, x, y, alto, ms) => new Promise(r => {
    const x0 = sp.x, y0 = sp.y, o = { t: 0 };
    S.tweens.add({ targets: o, t: 1, duration: ms, ease: 'Linear', onUpdate: () => { const t = o.t; sp.setPosition(x0 + (x - x0) * t, y0 + (y - y0) * t - Math.sin(Math.PI * t) * alto); sp.setDepth(sp.y + 200); }, onComplete: () => { sp.setDepth(y); r(); } });
  });
  // (v2, nota 5) el final de la muralla: el gólem trepa por afuera, asoma por las almenas, salta al medio y empuja a todos
  const GOLEM_X = 480, ALMENAS = 238, CAE = 372;
  // (v3, notas 8 y 9) asoma a la izquierda del portón, por encima del borde de las almenas, dibujado entre el video del cielo
  // (prof. 6,705) y la imagen de la muralla (7): el muro lo tapa y sólo se ve lo que sobresale
  const ASOMA_X = 325, BORDE = 172, DETRAS = 6.75;
  const faseB = S => {
    const e = E(), a = area(S); if (!e || !a) return;
    S._cgMuro = { fase: 'B', t0: S.time.now };
    e.correr(S, async () => {
      const cam = S.cameras.main;
      await e.camara(S, 400, 250, 800);
      // se lo oye trepar por afuera: raspones de piedra y golpes que se acercan; el muro tiembla y cae polvo de las almenas
      son('ck_golem_trepa', 0.75);
      for (let i = 0; i < 4; i++) { cam.shake(300, 0.002 + i * 0.002); polvo(S, a.x + ASOMA_X + R(-60, 60), a.y + BORDE + 6, 6); await e.esperar(560); }
      const al = aliados(S).sort((p, q) => Math.abs(p.sprite.x - a.x - ASOMA_X) - Math.abs(q.sprite.x - a.x - ASOMA_X))[0];
      if (al) e.globo(S, al.sprite, '¡Algo trepa por el muro!', 1700);
      son('ck_golem_trepa', 1, { rate: 0.9 });
      for (let i = 0; i < 3; i++) { cam.shake(320, 0.006 + i * 0.002); polvo(S, a.x + ASOMA_X + R(-30, 30), a.y + BORDE + 6, 8); await e.esperar(480); }
      // asoma por detrás de la muralla: entre el muro y el cielo, se ve sólo lo que sobresale de las almenas
      const esc = ((ENEMY_TYPES[GOLEM] && ENEMY_TYPES[GOLEM].scale) || 1.9) * fac(S);
      const g0 = e.actor(S, GOLEM + '_idle', ASOMA_X, BORDE + 200, { escala: esc, anim: GOLEM });
      g0.setDepth(DETRAS);
      const md = e.medir ? e.medir(g0.frame) : null, altoV = Math.max(40, (md ? md.pie - md.cab : 0.6) * g0.displayHeight);
      g0.y = a.y + BORDE + altoV + 8;                                    // todo escondido detrás del muro
      g0.setFlipX(pies(S).x < g0.x);
      // un borde de brasa alrededor (contra el cielo oscuro se perdía): una copia encendida, apenas más grande, detrás
      const brillo = S.add.sprite(g0.x, g0.y, g0.texture.key, g0.frame.name).setOrigin(g0.originX, g0.originY).setScale(g0.scaleX * 1.06, g0.scaleY * 1.04)
        .setFlipX(g0.flipX).setTintFill(0xff7a30).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.7).setDepth(DETRAS - 0.01);
      const pegar = () => { if (!g0.active || !brillo.active) return; brillo.setPosition(g0.x, g0.y + 2).setFrame(g0.frame.name).setVisible(g0.visible); };
      S.events.on('postupdate', pegar);
      S.tweens.add({ targets: brillo, alpha: { from: 0.5, to: 0.95 }, yoyo: true, repeat: -1, duration: 420 });
      const sinBrillo = () => { try { S.events.off('postupdate', pegar); S.tweens.killTweensOf(brillo); brillo.destroy(); } catch (er) {} };
      son('ck_piedra_pesada', 0.9) || son('ck_derrumbe', 0.6);
      await new Promise(r => S.tweens.add({ targets: g0, y: a.y + BORDE + altoV * 0.42, duration: 1600, ease: 'Sine.easeOut', onUpdate: () => { if (Math.random() < 0.15) polvo(S, g0.x + R(-30, 30), a.y + BORDE + 4, 3); }, onComplete: r }));
      cam.shake(400, 0.008);
      son('az_rugido', 0.85, { rate: 0.75 }) || son('ck_demonio_rugido', 0.9, { rate: 0.5 });
      g0.setTint(0xffd0a0); S.time.delayedCall(160, () => g0.active && g0.clearTint());
      await e.esperar(900);
      // se agacha y salta: sube y se va por arriba de la cámara
      await new Promise(r => S.tweens.add({ targets: g0, y: g0.y + 10, duration: 200, ease: 'Quad.easeIn', onComplete: r }));
      son('ck_golem_salto', 1);
      polvo(S, g0.x, a.y + BORDE + 4, 12);
      const arriba = cam.worldView.y - 30;
      await new Promise(r => S.tweens.add({ targets: g0, y: arriba, duration: 560, ease: 'Quad.easeOut', onComplete: r }));
      g0.setVisible(false); sinBrillo();
      // la cámara va al medio y crece su sombra donde va a caer
      const lx = a.x + GOLEM_X, ly = a.y + CAE;
      const sombra = S.add.ellipse(lx, ly, 90, 30, 0x000000, 0.45).setDepth(ly - 2).setScale(0.25).setAlpha(0.2);
      S.tweens.add({ targets: sombra, scale: 1, alpha: 0.55, duration: 1150, ease: 'Quad.easeIn' });
      await e.camara(S, GOLEM_X, CAE - 60, 650);
      await e.esperar(250);
      // cae desde arriba de la cámara, ya delante de todo
      g0.setFlipX(pies(S).x < lx);
      g0.setPosition(lx, cam.worldView.y - 40).setDepth(ly + 200).setVisible(true);
      await new Promise(r => S.tweens.add({ targets: g0, y: ly, duration: 420, ease: 'Quad.easeIn', onComplete: r }));
      g0.setDepth(ly);
      try { sombra.destroy(); } catch (er) {}
      son('ck_derrumbe_pesado', 1) || son('ck_derrumbe', 0.9);
      son('ck_onda_choque', 0.9);
      S.cameras.main.shake(800, 0.022);
      S.cameras.main.flash(260, 255, 120, 40);
      grieta(S, a.x + GOLEM_X, a.y + CAE);
      onda(S, a.x + GOLEM_X, a.y + CAE, 190, 0xff8a3a);
      empujar(S, a.x + GOLEM_X, a.y + CAE, 190);
      // el de verdad, con los pies donde cayó
      const g = ponerFase(S, GOLEM, a.x + GOLEM_X, a.y + CAE);
      if (g) {
        g._rcJefe = true; g.setAlpha(1); S.tweens.killTweensOf(g); g.setFlipX(g0.flipX);
        try { const dy = (a.y + CAE) - g.body.bottom; g.y += dy; g.body.reset(g.x, g.y); } catch (er) {}
      }
      g0.destroy();
      await e.esperar(500);
      [[330, 300, 'demonio_garra'], [630, 300, 'demonio_garra'], [380, 440, 'demonio_lancero'], [580, 440, 'demonio_sabueso']].forEach(([x, y, t], i) => S.time.delayedCall(i * 180, () => { grieta(S, a.x + x, a.y + y); if (ENEMY_TYPES[t]) ponerFase(S, t, a.x + x, a.y + y); }));
      await e.esperar(700);
      presentarGolem(S);                                     // recién ahí, su tarjeta
      const PR = window.CK_PRESENTACIONES;
      for (let i = 0; i < 60 && PR && PR.activa && PR.activa(); i++) await e.esperar(100);
      e.seguir(S);
    }).then(() => { S._cgMuro.t1 = S.time.now; (S.enemies ? S.enemies.getChildren() : []).filter(enFase).forEach(x => S.alertEnemy && S.alertEnemy(x)); });
  };
  const faseC = S => {
    const e = E(), a = area(S); if (!e || !a) return;
    S._cgMuro.fase = 'C';
    const cam = S.cameras.main;
    let vin = null, sigueVin = null;
    const sinSeguir = () => { if (sigueVin) { try { S.events.off('postupdate', sigueVin); } catch (er) {} sigueVin = null; } };
    // (v3, nota 7) para centrar al héroe aunque esté contra el borde del mapa, la cámara va sin sus límites mientras dura la
    // viñeta (lo de afuera queda en lo oscuro); antes de volver a ponerlos, un paneo corto a donde ellos la dejan (sin saltos)
    let bordes = null;
    const sinBordes = () => { try { if (cam.useBounds && !bordes) { const b = cam.getBounds(); bordes = { x: b.x, y: b.y, w: b.width, h: b.height }; cam.removeBounds(); } } catch (er) {} };
    const conBordes = async ms => {
      if (!bordes) return;
      const B = bordes, v = cam.worldView, cx = v.centerX, cy = v.centerY;
      const tx = Phaser.Math.Clamp(cx, B.x + v.width / 2, B.x + B.w - v.width / 2), ty = Phaser.Math.Clamp(cy, B.y + v.height / 2, B.y + B.h - v.height / 2);
      if (ms && (Math.abs(tx - cx) > 1 || Math.abs(ty - cy) > 1)) await e.camara(S, tx - a.x, ty - a.y, ms);
      try { cam.setBounds(B.x, B.y, B.w, B.h); } catch (er) {}
      bordes = null;
    };
    e.correr(S, async () => {
      const p = pies(S), px = p.x - a.x, py = p.y - a.y;
      // salen demonios por todos lados, alrededor del héroe
      son('ck_demonio_rugido', 1, { rate: 0.7 });
      for (let i = 0; i < 9; i++) {
        const an = (i / 9) * Math.PI * 2 + R(-0.2, 0.2), d = R(95, 150);
        let x = a.x + px + Math.cos(an) * d, y = a.y + py + Math.sin(an) * d * 0.6;
        if (!libre(S, x, y)) { x = a.x + px + Math.cos(an) * d * 0.6; y = a.y + py + Math.sin(an) * d * 0.36; }
        if (!libre(S, x, y)) continue;
        S.time.delayedCall(i * 120, () => { grieta(S, x, y); ponerFase(S, UNO(['demonio_garra', 'demonio_menor', 'demonio_lancero', 'demonio_sabueso']), x, y); });
      }
      sinBordes();
      await e.camara(S, px, py - 14, 600);
      // caen soldados
      const al = aliados(S);
      al.slice(0, 2).forEach((t, i) => S.time.delayedCall(300 + i * 400, () => { try { t.hp = 0; S.npcTakeHit(t, 9, { x: t.sprite.x + 10, y: t.sprite.y }); } catch (er) {} }));
      if (al[2]) e.globo(S, al[2].sprite, '¡Nos superan! ¡Son demasiados!', 2000);
      try { if (cam.postFX) { vin = cam.postFX.addVignette(0.5, 0.5, 0.9, 0); S.tweens.add({ targets: vin, strength: 0.6, radius: 0.42, duration: 1600 }); } } catch (er) { vin = null; }
      // (v3, nota 7) el centro de la viñeta va sobre el héroe en cada cuadro (contra el borde del mapa la cámara no lo centra)
      sigueVin = () => {
        try {
          const v = cam.worldView, p = S.player; if (!vin || !p || !v.width) return;
          vin.x = Phaser.Math.Clamp((p.x - v.x) / v.width, 0.08, 0.92); vin.y = Phaser.Math.Clamp((p.y - 12 - v.y) / v.height, 0.08, 0.92);
        } catch (er) {}
      };
      S.events.on('postupdate', sigueVin); sigueVin();
      cam.zoomTo(cam.zoom * 1.3, 1600, 'Sine.easeInOut');
      await e.esperar(1200);
      son('ck_latido_abismo', 0.9) || son('ck_derrumbe', 0.4, { rate: 0.5 });
      await e.esperar(700);
      await e.globo(S, S.player, 'Son… demasiados.', 2000);
      // silencio
      S._cgSilencio = true; try { music.stopAll && music.stopAll(); } catch (er) {}
      await e.esperar(1100);
      son('ck_latido_abismo', 0.6, { rate: 0.9 });
      await e.esperar(900);
      // un cuerno
      son('ck_cuerno_valcairn', 1) || son('ck_cuerno_orco', 0.9, { rate: 1.3 });
      await e.esperar(900);
      await e.globo(S, S.player, '¿Ese cuerno…?', 1700);
      // (v2, nota 4) llega Bruno con refuerzos por la torre del oeste: grita, salta al medio de los demonios y pelea
      cam.zoomTo(cam.zoom / 1.3, 900, 'Sine.easeInOut');
      await e.esperar(900);
      await conBordes(450);
      // (v2) la oscuridad de los costados se va del todo (antes quedaba un óvalo negro durante toda la llegada)
      try { if (vin) { const v0 = vin; vin = null; S.tweens.add({ targets: v0, strength: 0, radius: 1.4, duration: 700, onComplete: () => { sinSeguir(); try { cam.postFX.remove(v0); } catch (er) {} } }); } } catch (er) {}
      // (04/12, nota 15) todavía sin la música de pelea: mientras lo vemos en la torre suena una música épica corta
      await e.camara(S, 170, 290, 900);
      const PU = { x: 92, y: 272 }, esc = 1.2 * fac(S);
      const bruno = e.actor(S, 'g_knight_idle', PU.x, PU.y, { escala: esc, anim: 'g_knight' });
      const tropa = [['templar', 0], ['lancer', 1], ['templar', 2], ['archer', 3], ['lancer', 4], ['templar', 5]].map(([g, i]) => { const s2 = e.actor(S, 'g_' + g + '_idle', PU.x, PU.y, { escala: esc, anim: 'g_' + g }); s2.setAlpha(0); s2._cgG = g; return s2; });
      bruno.setAlpha(0); S.tweens.add({ targets: bruno, alpha: 1, duration: 300 });
      son('ck_bruno_llega', 0.95) || son('ck_fanfarria', 0.8);
      await e.caminar(S, bruno, 150, 292, 150);
      bruno.setFlipX(false);
      son('ck_paso_armadura', 0.5);
      await e.esperar(1300);
      // a dónde salta: entre el héroe y el montón de demonios más cerca de él
      const dem = (S.enemies ? S.enemies.getChildren() : []).filter(enFase).filter(d => d.type !== GOLEM);
      const p2 = pies(S);
      let cx = p2.x, cy = p2.y;
      if (dem.length) { const cer = dem.sort((u, v) => Math.hypot(u.x - p2.x, u.y - p2.y) - Math.hypot(v.x - p2.x, v.y - p2.y)).slice(0, 4); cx = cer.reduce((m, d) => m + d.x, 0) / cer.length; cy = cer.reduce((m, d) => m + d.y + 10, 0) / cer.length; }
      let LX = (p2.x + cx) / 2, LY = (p2.y + cy) / 2;
      if (Math.hypot(LX - p2.x, LY - p2.y) < 40) { LX = p2.x - 50; LY = p2.y + 6; }
      for (let k = 0; k < 12 && !libre(S, LX, LY); k++) { LX += R(-30, 30); LY += R(-20, 20); }
      e.camara(S, LX - a.x, LY - a.y - 30, 650);
      // el salto: el impulso y el silbido en el aire; al caer, el golpe y la onda; recién ahí entra la música de los refuerzos
      son('ck_bruno_salto', 1); son('ck_salto_aire', 0.8);
      await saltar(S, bruno, LX, LY, 120, 760);
      S.cameras.main.shake(500, 0.014);
      S.cameras.main.flash(220, 255, 230, 160);
      son('ck_aterriza', 1); son('ck_onda_choque', 0.85); son('ck_derrumbe', 0.35, { rate: 1.3 });
      onda(S, LX, LY, 150, 0xffe08a);
      empujar(S, LX, LY, 150);
      S._cgSilencio = false; S._cgRefuerzos = true;
      try { S._zoneMusic = 'refuerzos_epica'; S.playZoneMusic('refuerzos_epica'); } catch (er) {}
      // pega dos golpes ahí mismo
      const golpe = async () => {
        const k = S.anims.exists('g_knight_attack') ? 'g_knight_attack' : S.anims.exists('g_knight_attack1') ? 'g_knight_attack1' : null;
        const cer = (S.enemies ? S.enemies.getChildren() : []).filter(d => vivo(d) && d.type !== GOLEM && Math.hypot(d.x - bruno.x, d.y - bruno.y) < 110);
        const blanco = cer[0];
        if (blanco) bruno.setFlipX(blanco.x < bruno.x);
        if (k) bruno.play(k);
        son('sword_swing1', 0.8);
        await e.esperar(260);
        S._ckGolpeAjeno = true;
        try { cer.slice(0, 3).forEach(d => { try { S.damageEnemy(d, 4, bruno.x, bruno.y); } catch (er) {} }); } finally { S._ckGolpeAjeno = false; }
        if (cer.length) son('sword_hit', 0.8);
        await e.esperar(300);
        if (bruno.active && S.anims.exists('g_knight_idle')) bruno.play('g_knight_idle');
      };
      await golpe(); await golpe();
      // (nota 15) el grito, ya adentro de la pelea
      bruno.setFlipX(false);
      son('ck_refuerzos_grito', 1) || son('ck_ejercitos_carga', 0.9);
      S.cameras.main.shake(300, 0.004);
      await e.globo(S, bruno, '¡A MÍ, SOLDADOS DE VALCAIRN!', 1600);
      // la tropa entra corriendo detrás de él
      const dest = [[LX - 60, LY - 30], [LX - 40, LY + 34], [LX - 90, LY + 6], [LX + 50, LY - 36], [LX + 40, LY + 40], [LX - 120, LY - 20]]
        .map(([x, y]) => (libre(S, x, y) ? [x - a.x, y - a.y] : [LX - a.x + R(-40, 40), LY - a.y + R(-30, 30)]));
      son('ck_hurra_soldados', 0.8);
      const corren = tropa.map((s2, i) => new Promise(r => S.time.delayedCall(i * 160, async () => { S.tweens.add({ targets: s2, alpha: 1, duration: 250 }); await e.caminar(S, s2, dest[i][0], dest[i][1], 150); r(); })));
      await Promise.all(corren);
      await e.dialogo(S, 'Capitán Bruno', ['¡Que ni una de estas bestias ponga una garra en el castillo!'], 'g_knight_idle');
      // pasan a ser soldados que pelean (Bruno no muere y se queda en el medio)
      S._cgBruno = soldado(S, 'knight', bruno.x - a.x, bruno.y - a.y, esc, false);
      if (S._cgBruno) { S._cgBruno.hp = S._cgBruno.maxHp = 30; S._cgBruno.lines = ['¡Aguanten!', '¡Por Valcairn!']; S._cgBruno.sprite._ck15Deja = true; S._cgBruno.sprite.setFlipX(bruno.flipX); }
      tropa.forEach(s2 => { const t = soldado(S, s2._cgG, s2.x - a.x, s2.y - a.y, esc, true); if (t) { t.hp = t.maxHp = 9; t._cgTropa = true; } });
      [bruno].concat(tropa).forEach(s2 => { try { s2.destroy(); } catch (er) {} });
      await e.camara(S, px, py - 30, 700);
      e.seguir(S);
    }).then(() => {
      sinSeguir();
      if (bordes) { try { cam.setBounds(bordes.x, bordes.y, bordes.w, bordes.h); } catch (er) {} bordes = null; }
      try { if (vin) cam.postFX.remove(vin); } catch (er) {}
      (S.enemies ? S.enemies.getChildren() : []).filter(enFase).forEach(x => S.alertEnemy && S.alertEnemy(x));
    });
  };
  const faseD = S => {
    const e = E(), a = area(S); if (!e || !a) return;
    S._cgMuro.fase = 'D';
    e.correr(S, async () => {
      const b = S._cgBruno && S._cgBruno.sprite;
      if (b && b.active) {
        if (S._cgBruno.down) { S._cgBruno.down = false; b.clearTint(); b.setAlpha(1); }
        await e.camara(S, b.x - a.x, b.y - a.y - 30, 800);
        await e.dialogo(S, 'Capitán Bruno', ['…Limpio. Bien peleado, ' + nombre(S) + '.',
          'Gaspar se encerró en el Gran Salón con esa cosa a caballo. Ese es tuyo.',
          'Yo me llevo a los muchachos: en la cocina y en la herrería hay gente encerrada. ¡Vamos!'], 'g_knight_idle');
        // se van por la torre del oeste
        const sale = (sp, ms) => new Promise(r => S.time.delayedCall(ms, async () => { try { sp._ckAnim = sp._ckAnim || 'g_knight'; await e.caminar(S, sp, 92, 272, 120); S.tweens.add({ targets: sp, alpha: 0, duration: 250 }); } catch (er) {} r(); }));
        const tropa = ((area(S) || {}).actors || []).filter(t => t._cgSold && !t.down && t.sprite && t.sprite.active && t._cgTropa);
        const L = [sale(b, 0)].concat(tropa.filter(t => t !== S._cgBruno).map((t, i) => { t.sprite._ckAnim = t.walk ? t.walk.replace(/_walk$/, '') : 'g_templar'; return sale(t.sprite, 200 + i * 160); }));
        await Promise.all(L);
        [S._cgBruno].concat(tropa).forEach(t => { if (!t) return; try { t.sprite.setVisible(false); t.down = true; t.downUntil = Infinity; } catch (er) {} });
      }
      e.seguir(S);
    }).then(() => {
      const f = fl(S.story); f.cg_muro = 1; S.saveStory && S.saveStory();
      S._cgRefuerzos = false;
      try { const n = S.musicForZone(zona(S)); S._zoneMusic = n; S.playZoneMusic(n); } catch (er) {}
      try { C3() && C3().comprobar && C3().comprobar(S, MURO); } catch (er) {}
      S._cgMuro = null;
    });
  };
  const muroCuadro = S => {
    if (zona(S) !== MURO) { if (S._cgMuro) { S._cgMuro = null; S._cgRefuerzos = false; S._cgSilencio = false; } return; }
    const s = st(S); if (!s || c3(s) !== 5 || fl(s).cg_muro) return;
    const M = S._cgMuro;
    if (!M) {
      // (volvió a la muralla con todos los de antes vencidos: arranca el final)
      const C = C3(); if (!C || !C.est || !C.LUGARES) return;
      const e3 = C.est(s, MURO); if (e3.ok || S._ckEscena || S.dialogOpen) return;
      const L = C.LUGARES[MURO]; if (L && e3.m.length >= L.bichos.filter(t => ENEMY_TYPES[t]).length && S.time.now > (S._cgMuroT || 0)) { S._cgMuroT = S.time.now + 2000; faseB(S); }
      return;
    }
    if (S._ckEscena || S.dialogOpen) return;
    const g = golem(S);
    if (M.fase === 'B' && M.t1) {
      if ((g && g.hp <= g.maxHp * 0.55) || (S.time.now - M.t1 > 35000) || !g) faseC(S);
    } else if (M.fase === 'C' && S._cgBruno) {
      const quedan = S.enemies.getChildren().filter(enFase).length;
      if (!quedan) faseD(S);
    }
  };

  // ================================================================== enganches
  // (una vez por lugar: al entrar, o cuando el castillo empieza a arder estando ya en el patio)
  const preparar = (S, z) => {
    const a = area(S); if (!a || !LUG[z] || S._cgPrep === a || zona(S) !== z) return;
    S._cgPrep = a;
    const Lg = LUG[z], esc = Lg.esc || 1.2;
    despertarGuardias(S, esc);
    Lg.sold.forEach(([g, x, y]) => soldado(S, g, x, y, esc, true));
    caos(S);
    // la música de la guerra
    S.time.delayedCall(200, () => { try { if (zona(S) === z) { const n = S.musicForZone(z); S._zoneMusic = n; S.playZoneMusic(n); } } catch (e) {} });
  };
  // (v2) un lugar ya libre: sigue ardiendo, quedan dos soldados de guardia y la música es la tensa
  const prepararTras = (S, z) => {
    const a = area(S); if (!a || !LUG[z] || S._cgPrep === a || zona(S) !== z) return;
    S._cgPrep = a;
    const Lg = LUG[z], esc = Lg.esc || 1.2;
    Lg.sold.slice(0, 2).forEach(([g, x, y]) => { const t = soldado(S, g, x, y, esc, false); if (t) { t.lines = DICEN_TRAS.slice(0, 3); t._cgGuardia = true; } });
    caos(S);
    S.time.delayedCall(200, () => { try { if (zona(S) === z) { const n = S.musicForZone(z); S._zoneMusic = n; S.playZoneMusic(n); } } catch (e) {} });
  };
  const antesDeLibre = (S, z) => {
    if (z !== MURO) return true;
    const f = fl(st(S)); if (f.cg_muro) return true;
    if (!S._cgMuro && zona(S) === MURO) faseB(S);
    return false;
  };
  const mz0 = P.musicForZone;
  P.musicForZone = function (key) {
    try {
      if (this._cgRefuerzos && key === MURO) return 'refuerzos_epica';
      if (this._cgMuro && key === MURO) return 'guerra_castillo';
      if (activa(this, key)) return 'guerra_castillo';
      if (tras(this, key)) return 'castillo_tension';                 // (v2) nunca la del castillo en paz
    } catch (e) {}
    return mz0.apply(this, arguments);
  };
  const pz0 = P.playZoneMusic;
  if (pz0) P.playZoneMusic = function (n) {
    if (this._cgSilencio) return;
    if (this._cgRefuerzos && zona(this) === MURO && n !== 'refuerzos_epica' && n !== 'creditos_valcairn') { this._zoneMusic = 'refuerzos_epica'; return pz0.call(this, 'refuerzos_epica'); }
    return pz0.apply(this, arguments);
  };
  const as0 = P.onAreaShown;
  P.onAreaShown = function () {
    const r = as0 ? as0.apply(this, arguments) : undefined;
    try {
      const S = this, z = zona(S);
      sumar();
      if (S._cgVid) { try { S._cgVid.destroy(); } catch (e) {} S._cgVid = null; }
      S._cg = null; S._cgPrep = null;
      if (LUG[z] && activa(S, z)) preparar(S, z);
      else if (LUG[z] && tras(S, z)) prepararTras(S, z);
    } catch (e) { console.warn('[castillo en guerra]', e); }
    return r;
  };
  const u0 = P.update;
  P.update = function (time, delta) {
    const r = u0.apply(this, arguments);
    try {
      const S = this; if (!S.player || !st(S)) return r;
      if (zona(S) === MURO || S._cgVid) muroVideo(S);
      if (S._cg) { vivirCaos(S, delta || 16); bandos(S); gritos(S); }
      // (v2) el lugar acaba de quedar libre: a los 2,5 s entra la música tensa (no la del castillo en paz)
      const z = zona(S), era = LUG[z] ? (activa(S, z) ? 'a' : tras(S, z) ? 't' : '') : '';
      if (era !== S._cgEra) {
        const antes = S._cgEra; S._cgEra = era;
        if (antes === 'a' && era === 't') S.time.delayedCall(2500, () => { try { if (zona(S) === z && tras(S, z) && !S._ckEscena) { const n = S.musicForZone(z); if (n !== S._zoneMusic) { S._zoneMusic = n; S.playZoneMusic(n); } } } catch (e) {} });
      }
      muroCuadro(S);
    } catch (e) { if (!P._cgAv) { P._cgAv = 1; console.warn('[castillo en guerra]', e); } }
    return r;
  };
  window.CK_CASTILLO_GUERRA = { LUG, poner, antesDeLibre, activa, tras, faseB, faseC, faseD, soldado, muroVideo, corrupto, GOLEM };
})();
