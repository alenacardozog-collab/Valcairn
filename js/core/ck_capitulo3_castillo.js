'use strict';
/* Capítulo 3, segunda parte: el castillo (23/11, mensaje del dueño: "cuando limpiamos las zonas de la infestación de los
   demonios tenemos que volver al castillo y éste ya nos deja entrar; es cuando el rey está escondido en su habitación.
   Tenemos que limpiar el castillo también en todas las instancias: patio, jardín, muro y patio de armas. La herrería y la
   panadería están cerradas porque se ocultaron los aldeanos allí. Luego pasamos al salón del trono donde aparece el último
   boss demonio de esta instancia, que es el que tiene caballo, y vemos caballeros negros derrotados en el salón y el
   consejero del rey nos pide ayuda; derrotamos a los enemigos y el consejero nos da las gracias. Podemos tener la opción de
   derrotarlo o dejarlo ir humillado: si decidimos pelear, lo derrotamos de un golpe en una escena épica pero chistosa.
   Luego, al entrar a la habitación del rey, éste se sorprende de vernos, dice que somos su más fiel guerrero pero ya no le
   creemos nada; nos dice que nos dará lo que queramos y nos da el cristal que nos permite ir al reino de los demonios.
   Aparece el mago del castillo y nos dice que vayamos a su biblioteca; ahí él hace el ritual y nos manda, y luego pasa todo
   lo de la mazmorra de los demonios").
   - c3 = 4 (el reino quedó limpio, ck_capitulo3.js v8): el portón del castillo se abre. Adentro, el castillo arde: el patio,
     el jardín, la muralla y el patio de armas tienen demonios (c3 = 5); cada lugar queda libre al vencerlos a todos (los
     vencidos no vuelven). La herrería y la cocina (la panadería del castillo) están trancadas: adentro está la gente.
   - Con los cuatro libres se abre el Gran Salón: caballeros negros caídos por el piso, Sir Gaspar acorralado pidiendo
     ayuda, demonios y MORVANE, el Caballero Negro (el del caballo), con su presentación. Al vencerlos, Gaspar agradece y se
     elige: DERROTARLO (de un solo golpe: una escena épica… y ridícula) o DEJARLO IR (humillado). (c3 = 6)
   - En los Aposentos del Rey: el Rey, escondido, se sorprende, adula ("mi más fiel guerrero"), ofrece lo que sea y da el
     CRISTAL DEL PORTAL. Entra el Maestre Eloy: "vení a mi biblioteca". (c3 = 7)
   - En la Biblioteca, con T a Eloy: el ritual (un círculo de runas y un portal de pixelfx) y el héroe pasa a la Mazmorra del
     Sello (c3 = 8). De ahí sigue lo de la mazmorra (ck_mazmorra_sello.js, ck_mazmorra_final.js).
   - Mientras dura (c3 4 a 7) la gente no anda por el patio, el jardín, la muralla ni el patio de armas (los guardias que
     quedan pelean con los demonios), y en el Gran Salón no están el Rey en el trono ni la corte (c3 4 a 8).
   - Las escenas del salón y de la biblioteca pasan en el medio de la sala: si el héroe quedó contra la puerta, un fundido
     corto lo acerca. El cartel de la elección espera lo que haga falta (va fuera de la escena, con el héroe quieto).
   Va después de ck_capitulo3.js, ck_consejero.js, ck_reino_criaturas.js y ck_capitulo3_arte.js. Borrar su línea de
   index.html deja el castillo cerrado al final del reino (como antes: "Fin de la primera parte").
   (30/11, v5, nota 9 de notas_para_corregir (12).json) el Rey y la gente de las escenas del Gran Salón y de los aposentos
   se miden contra una persona (CK_HUMANA), no contra el héroe: con Urso salían un 38 % más grandes.
   (03/12, v6, pedido del dueño: "el cartel de toma de decisiones… hacelo más acorde a la estética del juego") la elección de
   qué hacer con Sir Gaspar usa la ventana nueva de ck_notas_arreglos_10.js v4 (la misma que la del Rey); sin ese archivo,
   la de antes. */
/* (29/11) Gaspar no jura "por el amor del Roble" (el reino es Valcairn): "¡Por San Roque!". */
/* (30/11, v4, notas 9 y 10 de notas_para_corregir (11).json):
   - Los aposentos: "este personaje no es el diseño de Eloy, ponele el que hicimos; además atraviesa la pared; recordá que la
     cámara siga los eventos importantes": el Maestre Eloy es el de su dibujo (ck_eloy_monje.js), entra por la puerta de abajo
     y camina por el piso libre hasta el Rey, con la cámara siguiéndolo; después la cámara vuelve a los dos.
   - La biblioteca: "que sea más largo el rito del portal… que tarde en crearse el portal y luego nos mandemos": Eloy recita,
     las runas giran y se encienden de a poco, la luz se junta en el medio con tres latidos, el portal se abre despacio, Eloy
     grita "¡Ahora!" y el héroe salta adentro.
   - El Gran Salón (nota 13): Gaspar rodeado con sus últimos cuatro caballeros negros; los demonios los matan uno por uno;
     Gaspar llora a sus hombres; Morvane sale del fuego junto al trono, ve al héroe ("…Nos falta uno."), Gaspar: "¡Ese no!…
     …Bueno. A él sí"; Morvane se acerca con la cámara encima, sale su cartel, ruge y empieza la pelea (los demonios y
     Morvane de verdad salen donde estaban los de la escena).
   - Los cuatro lugares (nota 18): con ck_castillo_guerra.js los demonios ya están ahí, peleando, al entrar (sin grietas ni
     aparecer de a uno), y la muralla espera su final propio antes de quedar libre. */
/* (04/12, notas 8, 9, 10, 11 y 12 de notas_para_corregir (17)): en el Gran Salón, Morvane aparta a Sir Gaspar de un manotazo
   cuando viene por el héroe (Gaspar cae a un costado, ck_empujon); en los aposentos la charla es otra: el Rey no sabe cómo
   recuperar a su hija pero tiene un cristal más, lo da, entra Eloy y explica que es el Cristal del Portal; la música de la
   escena queda fija (tensa con el Rey, de misterio con Eloy). La música del castillo sitiado la pone ck_notas_17.js. */
(function () {
  if (typeof MainGameScene === 'undefined' || !window.CK_CAPITULO3) return;
  const P = MainGameScene.prototype, C3 = window.CK_CAPITULO3;
  const E = () => window.CK_ESCENA;
  const R = (a, b) => a + Math.random() * (b - a);
  const UNO = a => a[Math.floor(Math.random() * a.length)];
  const fl = s => (s.flags = s.flags || {});
  const c3 = s => (s && s.flags && s.flags.c3) || 0;
  const zonaDe = S => (S.currentZoneKey && S.currentZoneKey()) || '';
  const area = S => (S.currentInterior ? S.currentInterior.area : { x: 0, y: 0, w: 640, h: 640 });
  const pies = S => { const b = S.player && S.player.body; return b ? { x: b.center.x, y: b.bottom } : { x: S.player.x, y: S.player.y }; };
  const vivo = e => e && e.active && !e.isDead;
  const sonar = (k, v, o) => { try { return typeof sfx !== 'undefined' && sfx.fx(k, v, o); } catch (e) { return false; } };
  const nombre = S => { const h = (typeof HEROES !== 'undefined' && (HEROES[S.playerHero] || HEROES.soldier)) || { name: 'HÉROE' }; return h.name.charAt(0) + h.name.slice(1).toLowerCase(); };
  const libre = () => !!(window.CK_LIBRE && window.CK_LIBRE());
  window.CK_CAPITULO3_CASTILLO = true;   // (ck_capitulo3.js: el portón se abre y Bruno no corta la historia)

  // ------------------------------------------------------------------ los lugares del castillo
  const LUGARES = {
    'castle.courtyard': { n: 'El patio', k: 'patio', bichos: ['demonio_lancero', 'demonio_garra', 'demonio_sabueso', 'demonio_bruja', 'demonio_escudo', 'demonio_garra', 'demonio_menor', 'demonio_menor'] },
    'ed_jardin_real.main': { n: 'El jardín', k: 'jardin', bichos: ['demonio_bruja', 'demonio_coagulo', 'demonio_garra', 'demonio_lava', 'demonio_bruja', 'demonio_coagulo', 'demonio_menor'] },
    'castle.walls': { n: 'La muralla', k: 'muro', bichos: ['demonio_arquero', 'demonio_murcielago', 'demonio_arquero', 'demonio_murcielago', 'demonio_lancero', 'demonio_menor'] },
    'castle.training': { n: 'El patio de armas', k: 'armas', bichos: ['demonio_escudo', 'demonio_lancero', 'demonio_tridente', 'demonio_escudo', 'demonio_sangre', 'demonio_tridente', 'demonio_menor'] }
  };
  const ORDEN = Object.keys(LUGARES);
  const SALON = 'ed_salon_del_trono_3.main', APOSENTOS = 'ed_aposentos_del_rey.main', BIBLIO = 'ed_biblioteca.main';
  // (v4) el Maestre Eloy con su dibujo (ck_eloy_monje.js) y la puerta de los aposentos (la salida de abajo)
  const ELOY = S => { const k = window.CK_ELOY && window.CK_ELOY.tex; return k && S.textures.exists(k) ? k : (S.textures.exists('npc6_villager') ? 'npc6_villager' : 'npc1_villager'); };
  const PUERTA_AP = { x: 201, y: 366 };
  const est = (s, z) => { const f = fl(s), c = f.castillo || (f.castillo = {}), k = LUGARES[z].k; return c[k] || (c[k] = { m: [], ok: false }); };
  const libres = s => ORDEN.filter(z => est(s, z).ok).length;
  const enCastillo = s => { const n = c3(s); return n >= 4 && n <= 5 && !fl(s).cap3_fin; };
  const OBJ = {
    4: 'El portón del castillo se abrió: entrá',
    5: s => `Limpiá el castillo de demonios: el patio, el jardín, la muralla y el patio de armas (${libres(s)}/4)` + (libres(s) >= 4 ? ' · el Gran Salón se abrió' : ''),
    6: 'El Rey se escondió en sus aposentos (por el Gran Salón)',
    7: 'El Maestre Eloy te espera en la biblioteca (por el Gran Salón)',
    8: 'La Mazmorra del Sello: rescatá a la princesa Elia'
  };
  const paso = (S, n, txt) => {
    const f = fl(S.story); f.c3 = n;
    if (txt) S.createFloatingText(S.player.x, S.player.y - 46, txt, 0xfde68a);
    S.createFloatingText(S.player.x, S.player.y - 64, '✦ NUEVO OBJETIVO ✦', 0xfde68a);
    sonar('quest_done', 0.6);
    S.updateObjective(); S.saveStory();
  };
  const objs = S => (S._ccObj = S._ccObj || []);
  const limpiarObjs = S => { (S._ccObj || []).forEach(o => { try { if (o && o.active) o.destroy(); } catch (e) {} }); S._ccObj = []; };
  const hud = S => {
    let h = document.getElementById('ck-c3-hud');
    const z = zonaDe(S), L = LUGARES[z], s = S.story;
    if (!L || c3(s) !== 5) { if (h && S._ccHud) { h.style.display = 'none'; S._ccHud = false; } return; }
    if (!h) {
      h = document.createElement('div'); h.id = 'ck-c3-hud';
      h.style.cssText = 'position:absolute;top:12px;left:50%;transform:translateX(-50%);z-index:60;pointer-events:none;font-family:"CK Grenze",Georgia,serif;' +
        'color:#ffe4c8;background:rgba(40,6,4,.78);border:1px solid #c2410c;border-radius:6px;padding:4px 12px;font-size:14px;letter-spacing:.06em;text-shadow:0 1px 2px #000;white-space:nowrap';
      (document.getElementById('game-wrapper') || document.body).appendChild(h);
    }
    const e3 = est(s, z), quedan = L.bichos.length - e3.m.length;
    h.textContent = e3.ok ? '✔ ' + L.n.toUpperCase() + ' · LIBRE · CASTILLO ' + libres(s) + '/4' : '🔥 ' + L.n.toUpperCase() + ' · DEMONIOS ' + quedan + ' · CASTILLO ' + libres(s) + '/4';
    h.style.borderColor = e3.ok ? '#65a30d' : '#c2410c'; h.style.display = ''; S._ccHud = true;
  };

  // ------------------------------------------------------------------ los demonios de cada lugar
  const lugarLibre = (S, cerca) => {
    const a = area(S), p = pies(S), w = a.w || 640, h = a.h || 480;
    for (let k = 0; k < 60; k++) {
      const x = a.x + R(0.12, 0.88) * w, y = a.y + R(0.2, 0.88) * h;
      if (Math.hypot(x - p.x, y - p.y) < (cerca ? 90 : 150)) continue;
      if (S.navIsFree && !S.navIsFree(x, y, true)) continue;
      if (S.navPath && !S.navPath(p.x, p.y, x, y, 4000, true)) continue;
      return { x, y };
    }
    return null;
  };
  const armar = S => {
    const z = zonaDe(S), L = LUGARES[z], s = S.story;
    if (!L || c3(s) !== 5) return;
    const e3 = est(s, z);
    S._ccCapa = e3.ok ? 0.3 : 0.85;
    hud(S);
    if (e3.ok) return;
    const IV = window.CK_INFIERNO_VIVO; if (IV && IV.texturas) IV.texturas(S);
    // (v4, nota 18: "los demonios no aparecen cuando entramos: ya están peleando, como si la batalla llevara rato") con
    // ck_castillo_guerra.js todos ya están en su lugar, peleando con los soldados, al terminar de entrar
    const G = window.CK_CASTILLO_GUERRA;
    if (G && G.poner) {
      L.bichos.forEach((t, i) => {
        const k = 'c' + i; if (e3.m.indexOf(k) >= 0 || !ENEMY_TYPES[t]) return;
        G.poner(S, z, t, e => { if (!e) return; e.zone = z; e._ccSlot = k; e._ccZ = z; e._ckSinSusto = true; });
      });
      return;
    }
    L.bichos.forEach((t, i) => {
      const k = 'c' + i; if (e3.m.indexOf(k) >= 0 || !ENEMY_TYPES[t]) return;
      S.time.delayedCall(600 + i * R(260, 480), () => {
        if (zonaDe(S) !== z) return;
        const q = lugarLibre(S); if (!q) return;
        const marcar = e => { if (!e) return; e.zone = z; e._ccSlot = k; e._ccZ = z; e._ckSinSusto = true; };
        if (IV && IV.grieta && S._ckiv) IV.grieta(S, q.x, q.y, t, 700, marcar);
        else marcar(S.spawnEnemy(q.x, q.y, t));
      });
    });
  };
  // ("la herrería y la panadería están cerradas porque se ocultaron los aldeanos allí") mientras dura esto (c3 4 a 7) la gente
  // no anda por el patio, el jardín, la muralla ni el patio de armas: está encerrada. Los guardias que quedan pelean con los
  // demonios (como los soldados del Camino). Se llama al llegar y cada tanto (la rutina de la gente podía volver a mostrarlos).
  const gente = S => {
    const z = zonaDe(S), n = c3(S.story); if (!LUGARES[z] || n < 4 || n > 7) return;
    const ok = est(S.story, z).ok;
    (S.campaignNPCs || []).forEach(p => { const sp = p && p.sprite; if (sp && sp.active && sp.visible) { sp.setVisible(false); p._ccOculto = true; } });
    (((S.currentInterior || {}).area || {}).actors || []).forEach(a => {
      if (!a || !a.sprite || !a.sprite.active) return;
      if (a.role === 'guard' || a.role === 'archer') { if (!ok) a._ckAliado = true; return; }
      if (a.sprite.visible) { a.sprite.setVisible(false); a._ccOculto = true; }
    });
  };
  // El Gran Salón mientras dura esto (c3 4 a 8): el Rey se escondió en sus aposentos y la corte huyó. Se sacan el Rey del trono
  // y la corte que pone ck_mapas_nuevos.js (la Reina, la princesa Elia, Lady Mirena, los guardias y el paje, con sus charlas);
  // cualquier otra persona del mapa queda oculta y callada. Al volver con el capítulo terminado, todo vuelve a estar.
  const vaciarSalon = S => {
    const n = c3(S.story); if (zonaDe(S) !== SALON || n < 4 || n > 8 || fl(S.story).cap3_fin) return;
    const k = S._ckRey; if (k) { [k.sentado, k.de_pie, k.cartel].forEach(o => { try { if (o) o.destroy(); } catch (e) {} }); S._ckRey = null; }
    (S._ckCorte || []).forEach(o => { try { if (o) o.destroy(); } catch (e) {} }); S._ckCorte = null;
    const a = area(S); if (!a) return;
    a.talkers = (a.talkers || []).filter(t => !t.ck);
    a.actors = (a.actors || []).filter(t => { if (!t.ck) return true; try { if (t.sprite) t.sprite.destroy(); } catch (e) {} return false; });
    a.actors.forEach(t => { if (t.sprite && t.sprite.active && t.sprite.visible) { t.sprite.setVisible(false); t._ccOculto = true; t.lines = []; } });
  };
  const comprobar = (S, z) => {
    const L = LUGARES[z], s = S.story; if (!L || c3(s) !== 5) return;
    const e3 = est(s, z); if (e3.ok || e3.m.length < L.bichos.filter(t => ENEMY_TYPES[t]).length) return;
    // (v4) la muralla tiene un final propio (ck_castillo_guerra.js: el gólem, los demonios que los superan y Bruno con refuerzos)
    const G = window.CK_CASTILLO_GUERRA; if (G && G.antesDeLibre && G.antesDeLibre(S, z) === false) return;
    e3.ok = true; S.saveStory(); S.updateObjective(); hud(S);
    S._ccCapa = 0.3;
    S.time.delayedCall(800, () => {
      if (!S.player) return;
      sonar('quest_done', 0.7, { rate: 0.9 });
      const n = libres(s);
      S.showZoneTitle(L.n + ': libre de demonios', n >= 4 ? 'El Gran Salón se abrió' : 'Castillo ' + n + ' de 4');
    });
  };

  // ------------------------------------------------------------------ el Gran Salón: Gaspar, los caballeros caídos y Morvane
  const MORVANE = 'demonio_j_caballero';
  const CAIDOS = [[150, 260, true], [196, 330, false], [300, 300, true], [356, 250, false], [120, 380, false], [380, 360, true]];
  // (v4, nota 13 de notas_para_corregir (11).json: "cuando entremos acá una cinemática nos hace ver a Sir Gaspar rodeado, los
  // demonios acaban con los soldados negros de Gaspar, luego el demonio a caballo nos ve y dice 'nos falta uno', y Gaspar dice
  // 'ese no… bueno, a él', y luego el caballero demonio se acerca, aparece su cartel y empieza la pelea")
  const MERCS = [[200, 176, false], [280, 176, true], [212, 214, false], [268, 216, true]];
  const ESCOLTA = [[128, 214, 'demonio_lancero'], [352, 218, 'demonio_lancero'], [150, 286, 'demonio_escudo'], [330, 288, 'demonio_escudo']];
  const salon = async S => {
    const e = E(), s = S.story, f = fl(s); if (!e || S._ccSalon) return;
    if (c3(s) !== 5 || libres(s) < 4 || f.gaspar_fin) return;
    S._ccSalon = true;
    const a = area(S), k = (window.CK_HUMANA ? CK_HUMANA(S) : Math.abs(S.player.scaleY)) / 1.2, p0 = pies(S), hx = p0.x - a.x, hy = p0.y - a.y;
    S._ccCapa = 0.7;
    // los caballeros negros que ya cayeron antes de que llegaras
    const tex = S.textures.exists('mercenario_death') ? 'mercenario_death' : 'g_axeman_death';
    const tirado = (x, y, fx) => {
      if (!S.textures.exists(tex)) return null;
      const sp = S.add.sprite(a.x + x, a.y + y, tex, Math.max(0, S.textures.get(tex).frameTotal - 2)).setOrigin(0.5, 0.6).setScale(1.2 * k).setFlipX(fx).setDepth(a.y + y - 6).setTint(0xb0a0a0);
      objs(S).push(sp); return sp;
    };
    CAIDOS.slice(3).forEach(([x, y, fx]) => tirado(x, y, fx));
    const G = window.CK_GASPAR;
    const gaspar = S._ccGaspar = G ? G.poner(S, a.x + 240, a.y + 150, { escala: 1.2 * k }) : null;
    if (gaspar) { gaspar._ckAnim = 'ck_gaspar'; objs(S).push(gaspar); if (S._ckGasparSp && S._ckGasparSp !== gaspar) S._ckGasparSp.setVisible(false); }
    // los que le quedan, alrededor de Gaspar, y los demonios que los rodean
    const mk = S.textures.exists('mercenario_idle') ? 'mercenario' : 'g_axeman';
    const mercs = MERCS.map(([x, y, fx]) => { const m = e.actor(S, mk + '_idle', x, y, { escala: 1.2 * k, anim: mk }); m.setFlipX(fx); objs(S).push(m); return m; });
    const dems = ESCOLTA.map(([x, y, t]) => {
      if (!S.textures.exists(t + '_idle')) return null;
      const d = e.actor(S, t + '_idle', x, y, { escala: ((ENEMY_TYPES[t] && ENEMY_TYPES[t].scale) || 1.2) * k, anim: t }); d.setFlipX(x > 240); d._ccT = t; objs(S).push(d); return d;
    });
    const mvk = S.textures.exists(MORVANE + '_idle') ? MORVANE + '_idle' : null;
    const morv = mvk ? e.actor(S, mvk, 240, 92, { escala: ((ENEMY_TYPES[MORVANE] && ENEMY_TYPES[MORVANE].scale) || 1.55) * k, anim: MORVANE }) : null;
    if (morv) { morv.setAlpha(0); objs(S).push(morv); }
    const pegar = async (d, m) => {
      if (!d || !m || !m.active) return;
      await e.caminar(S, d, m.x - a.x + (d.x < m.x ? -20 : 20), m.y - a.y + 2, 120);
      d.setFlipX(m.x < d.x);
      if (S.anims.exists(d._ccT + '_attack1')) d.play(d._ccT + '_attack1', true);
      await e.esperar(260);
      sonar('sword_hit', 0.6, { rate: 0.8 }); sonar('knight_hurt', 0.5);
      m.setTint(0xff5555); S.cameras.main.shake(140, 0.004);
      await e.esperar(120);
      m.clearTint();
      if (S.anims.exists(mk + '_death')) m.play(mk + '_death', true); else m.setAngle(90);
      sonar('knight_death', 0.55, { rate: 0.9 + Math.random() * 0.2 });
      m.setTint(0xb0a0a0);
      if (S.anims.exists(d._ccT + '_idle')) d.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => { if (d.active) d.play(d._ccT + '_idle', true); });
    };
    let ok = false;
    try {
      ok = await e.correr(S, async () => {
        await e.camara(S, 240, 184, 900);
        if (gaspar) { gaspar.setTint(0xd8c0c0); S.tweens.add({ targets: gaspar, x: gaspar.x + 2, duration: 80, yoyo: true, repeat: 7 }); }
        sonar('ck_demonio_rugido', 0.6, { rate: 0.8 });
        await e.dialogo(S, 'Sir Gaspar', ['¡Atrás! ¡Atrás, bestias del infierno!', '¡Muchachos, cúbranme! ¡Les pago el doble! ¡El triple!'], 'ck_gaspar_idle');
        // los demonios terminan con los últimos caballeros negros
        for (let i = 0; i < mercs.length; i++) { const d = dems[i % dems.length] || dems.find(Boolean); await pegar(d, mercs[i]); await e.esperar(220); }
        await e.dialogo(S, 'Sir Gaspar', ['¡No! ¡Mis hombres! ¡Pagué por esos hombres!'], 'ck_gaspar_idle');
        // Morvane sale del fuego, junto al trono
        if (morv) {
          sonar('ck_demonio_rugido', 0.95, { rate: 0.6 }); S.cameras.main.shake(700, 0.008); S.cameras.main.flash(260, 255, 60, 30);
          await e.camara(S, 240, 140, 600);
          S.tweens.add({ targets: morv, alpha: 1, duration: 600 });
          sonar('ck_paso_armadura', 0.6, { rate: 0.7 });
          await e.caminar(S, morv, 240, 118, 40);
          await e.esperar(500);
          // nos ve
          await e.camara(S, (hx + 240) / 2, (hy + 118) / 2 - 20, 900);
          morv.setFlipX(hx < 240);
          await e.dialogo(S, 'Morvane, el Caballero Negro', ['…Nos falta uno.'], mvk);
          await e.camara(S, 240, 160, 600);
          if (gaspar) { gaspar.setFlipX(hx < 240); }
          await e.dialogo(S, 'Sir Gaspar', ['¡Ese no! Ese es… es…', '…Bueno. A él sí. ¡A él, a él! ¡Llévenselo a él!'], 'ck_gaspar_idle');
          await e.globo(S, S.player, '…Gracias, Gaspar.', 1700);
          // se acerca, con la cámara encima
          const sigue = S.time.addEvent({ delay: 30, loop: true, callback: () => { if (morv.active) S.cameras.main.centerOn(morv.x, morv.y - 30); } });
          sonar('ck_paso_armadura', 0.6, { rate: 0.6 });
          const yMv = Math.max(170, Math.min(hy - 90, 260));
          // (04/12, nota 11 de notas (17): "cuando el caballero viene a por nosotros empuja a Sir Gaspar a un costado de manera
          // brusca") Gaspar está en el medio del camino: Morvane llega, lo aparta de un manotazo y Gaspar cae a un costado
          if (gaspar && gaspar.active && yMv > gaspar.y - a.y - 12) {
            await e.caminar(S, morv, 240, gaspar.y - a.y - 16, 50);
            if (S.anims.exists(MORVANE + '_attack1')) morv.play(MORVANE + '_attack1', true);
            await e.esperar(180);
            const lado = hx < 240 ? 1 : -1, g0 = { x: gaspar.x, y: gaspar.y };
            sonar('ck_empujon', 0.95) || sonar('ck_golpe_drama', 0.5, { rate: 1.4 });
            sonar('sp_morvane_armadura', 0.5, { rate: 1.2 });
            S.cameras.main.shake(240, 0.007);
            gaspar.setTint(0xffb0a0);
            S.tweens.add({ targets: gaspar, x: g0.x + lado * 54, y: g0.y + 8, angle: lado * 78, duration: 360, ease: 'Quad.easeOut',
              onComplete: () => { sonar('ck_cuerpo_tirado', 0.75); sonar('ck_f_armadura', 0.4, { rate: 1.3 }); if (gaspar.active) gaspar.clearTint(); } });
            e.globo(S, gaspar, '¡¡Aaay!!', 900);
            await e.esperar(500);
            if (S.anims.exists(MORVANE + '_idle')) morv.play(MORVANE + '_idle', true);
            e.globo(S, gaspar, '…Me rompió la capa. La de seda.', 1700);
            S.time.delayedCall(2600, () => { if (gaspar.active) S.tweens.add({ targets: gaspar, angle: 0, y: g0.y + 4, duration: 400, ease: 'Back.easeOut' }); });
          }
          sonar('ck_paso_armadura', 0.6, { rate: 0.6 });
          await e.caminar(S, morv, 240, yMv, 50);
          sigue.remove();
          // su cartel
          const PR = window.CK_PRESENTACIONES;
          try {
            const pf = (fl(s).presentados = fl(s).presentados || {});
            if (PR && PR.mostrar && PR.POR_ID && PR.POR_ID.rc_caballero && !pf.rc_caballero) {
              pf.rc_caballero = 1; PR.mostrar(S, 'rc_caballero');
              for (let i = 0; i < 60 && PR.activa && PR.activa(); i++) await e.esperar(100);
            }
          } catch (er) {}
          sonar('ck_demonio_rugido', 1, { rate: 0.55 }); S.cameras.main.shake(800, 0.012); S.cameras.main.flash(220, 255, 60, 30);
          await e.esperar(500);
        }
      });
    } catch (er) { ok = false; }
    // la pelea: los de verdad salen donde estaban los de la escena
    const ponerReal = (t, x, y) => {
      if (zonaDe(S) !== SALON || !ENEMY_TYPES[t]) return null;
      const en = S.spawnEnemy(x, y - 20, t);
      if (en) { en.zone = SALON; en._ccSalon = true; en._ckSinSusto = true; }
      return en;
    };
    dems.forEach(d => { if (!d) return; const en = ponerReal(d._ccT, d.x, d.y); try { d.destroy(); } catch (er) {} return en; });
    if (morv) { const j = ponerReal(MORVANE, morv.x, morv.y); if (j) j._rcJefe = true; try { morv.destroy(); } catch (er) {} }
    else if (ENEMY_TYPES[MORVANE]) { const j = ponerReal(MORVANE, a.x + 240, a.y + 230); if (j) j._rcJefe = true; }
    if (!ok || zonaDe(S) !== SALON) { S._ccSalon = false; }
    S._ccPelea = { t0: S.time.now };
    if (window.CK_MUSICA_MOMENTOS) window.CK_MUSICA_MOMENTOS.fijar(S, 'boss');
    (S.enemies ? S.enemies.getChildren() : []).filter(x => vivo(x) && x._ccSalon).forEach(x => S.alertEnemy && S.alertEnemy(x));
  };
  const peleaSalonCuadro = S => {
    const P2 = S._ccPelea; if (!P2 || P2.fin || zonaDe(S) !== SALON) return;
    // Gaspar se cubre (no lo atacan: está detrás del trono)
    const quedan = (S.enemies ? S.enemies.getChildren() : []).filter(x => vivo(x) && x._ccSalon).length;
    if (quedan === 0 && S.time.now - P2.t0 > 3000) { P2.fin = true; S.time.delayedCall(1200, () => gracias(S)); }
  };

  // ------------------------------------------------------------------ la elección (un cartel con dos botones)
  const CSS = `#ck-elige{position:absolute;left:50%;bottom:22%;transform:translateX(-50%);z-index:9000;display:flex;gap:14px;font-family:'CK Grenze',Grenze,Georgia,serif}
#ck-elige button{min-width:220px;padding:10px 18px 8px;background:rgba(14,10,8,.92);color:#f6f0e4;border:1px solid #b0263f;box-shadow:0 0 0 1px #000,0 6px 0 rgba(0,0,0,.45);
  font:700 19px 'CK Grenze',Grenze,Georgia,serif;letter-spacing:.06em;cursor:pointer;border-radius:0}
#ck-elige button.sel,#ck-elige button:hover{background:#3a0f1c;border-color:#e2b04a;color:#ffe9b0}
#ck-elige small{display:block;font:600 12px 'CK Grenze',Grenze,Georgia,serif;letter-spacing:.12em;color:#c9a978;margin-top:3px}
#ck-elige-tit{position:absolute;left:50%;bottom:calc(22% + 70px);transform:translateX(-50%);z-index:9000;font:700 15px 'CK Grenze',Grenze,Georgia,serif;letter-spacing:.24em;color:#e2b04a;text-shadow:0 2px 0 #000;text-transform:uppercase;white-space:nowrap}`;
  const elegir = (S, titulo, ops) => (window.CK_NOTAS_10 && window.CK_NOTAS_10.elegir ? window.CK_NOTAS_10.elegir(S, titulo, ops) : elegirViejo(S, titulo, ops));   // (v6)
  const elegirViejo = (S, titulo, ops) => new Promise(r => {
    if (!document.getElementById('ck-elige-css')) { const st = document.createElement('style'); st.id = 'ck-elige-css'; st.textContent = CSS; document.head.appendChild(st); }
    const host = document.getElementById('game-wrapper') || document.body;
    const t = document.createElement('div'); t.id = 'ck-elige-tit'; t.textContent = titulo;
    const box = document.createElement('div'); box.id = 'ck-elige';
    let sel = 0, listo = false;
    const bs = ops.map((o, i) => { const b = document.createElement('button'); b.innerHTML = o.t + '<small>' + (i + 1) + ' · ' + o.d + '</small>'; b.onclick = () => fin(i); box.appendChild(b); return b; });
    const pintar = () => bs.forEach((b, i) => b.classList.toggle('sel', i === sel));
    const tecla = ev => {
      if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') { sel = 0; pintar(); }
      else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') { sel = ops.length - 1; pintar(); }
      else if (ev.key === '1' || ev.key === '2') fin(+ev.key - 1);
      else if (ev.key === 'Enter' || ev.key === 't' || ev.key === 'T' || ev.key === ' ') fin(sel);
      else return;
      ev.preventDefault(); ev.stopPropagation();
    };
    const fin = i => { if (listo) return; listo = true; window.removeEventListener('keydown', tecla, true); box.remove(); t.remove(); S._overlay = null; sonar('ui_click', 0.8); r(i); };
    host.appendChild(t); host.appendChild(box); pintar();
    S._overlay = 'ck_elige';
    setTimeout(() => window.addEventListener('keydown', tecla, true), 250);
    window.CK_ELEGIR_ACTUAL = fin;           // (para las pruebas)
  });

  // ------------------------------------------------------------------ Gaspar agradece; se elige
  const gracias = async S => {
    const e = E(), a = area(S), g = S._ccGaspar, f = fl(S.story);
    if (window.CK_MUSICA_MOMENTOS) window.CK_MUSICA_MOMENTOS.fijar(S, null);
    await e.correr(S, async () => {
      // se encuentran en el medio del salón: si el héroe quedó contra la puerta de abajo (o un costado), un fundido corto lo
      // trae (si no, la cámara topa con el borde y el diálogo tapa a los dos)
      const pm = pies(S), mx = Phaser.Math.Clamp(pm.x - a.x, 130, (a.w || 480) - 150), my = Phaser.Math.Clamp(pm.y - a.y, 230, (a.h || 600) - 200);
      if (Math.abs(pm.x - a.x - mx) > 6 || Math.abs(pm.y - a.y - my) > 6) {
        const cam = S.cameras.main;
        await new Promise(r => { cam.fadeOut(260, 0, 0, 0); S.time.delayedCall(300, r); });
        S.placePlayerFeetAt(a.x + mx, a.y + my);
        await e.camara(S, mx + 19, my - 30, 10);
        cam.fadeIn(300, 0, 0, 0);
      } else await e.camara(S, mx + 19, my - 30, 500);
      if (g && g.active) { g.clearTint(); await e.caminar(S, g, mx + 38, my, 70); g.setFlipX(true); }
      S.player.setFlipX(false);
      await e.dialogo(S, 'Sir Gaspar', ['Gracias… gracias. Te debo la vida, elegido.', 'Yo… yo sólo cumplía órdenes, ¿entendés? El Rey quería abrir esa piedra. Yo nada más… traje las piedras.',
        'Dejame ir. Me voy del reino esta misma noche y nunca más me ves.'], 'ck_gaspar_idle');
    });
    // la elección va fuera de la escena (CK_ESCENA.correr se suelta sola a los 90 s y el cartel puede esperar lo que haga falta):
    // el héroe queda quieto igual, con las franjas puestas
    S._ckEscena = true; document.body.classList.add('ck-escena'); if (e.franjas) e.franjas(true);
    if (S.player.setVelocity) S.player.setVelocity(0, 0);
    const eleccion = await elegir(S, '¿Qué hacés con Sir Gaspar?', [{ t: '⚔ Derrotarlo', d: 'que pague lo que hizo' }, { t: '🕊 Dejarlo ir', d: 'humillado, sin nada' }]);
    S._ckEscena = false;
    await e.correr(S, async () => { if (eleccion === 0) await unGolpe(S, g); else await humillado(S, g); });
    f.gaspar_fin = eleccion === 0 ? 'derrotado' : 'perdonado';
    S._ccPelea = null; S._ccCapa = 0.35;
    paso(S, 6, eleccion === 0 ? 'SIR GASPAR, DE UN GOLPE' : 'SIR GASPAR SE FUE');
    S.showZoneTitle('Los aposentos del Rey', 'Se escondió detrás de esa puerta');
  };
  /** DERROTARLO: la escena épica… y ridícula. Gaspar desenvaina con floritura, todo se pone lento, un solo tajo, él vuela
      girando, aterriza de cabeza, el yelmo rueda y quedan estrellitas. */
  const unGolpe = async (S, g) => {
    const e = E(), cam = S.cameras.main, a = area(S);
    if (!g || !g.active) return;
    await e.dialogo(S, 'Sir Gaspar', ['¡¿Qué?! ¡¿Así me pagás?!', 'Muy bien. ¡Que el reino entero vea cómo pelea un verdadero caballero! ¡EN GUARDIA!'], 'ck_gaspar_idle');
    // la floritura: gira la espada, pose, el viento le mueve la capa
    g.play('ck_gaspar_attack', true); S.tweens.add({ targets: g, angle: { from: -8, to: 8 }, duration: 160, yoyo: true, repeat: 3 });
    sonar('sword_swing2', 0.7, { rate: 0.8 }); await e.esperar(400); sonar('sword_swing2', 0.7, { rate: 1.1 }); await e.esperar(400);
    g.setAngle(0); g.play('ck_gaspar_idle', true);
    e.globo(S, g, '¡Ja! ¡JA!', 1000);
    // se pone lento: zoom, franjas, un latido
    const z0 = cam.zoom;
    S.tweens.add({ targets: cam, zoom: z0 * 1.35, duration: 700, ease: 'Sine.easeInOut' });
    cam.pan((S.player.x + g.x) / 2, (S.player.y + g.y) / 2 - 20, 700, 'Sine.easeInOut');
    sonar('ck_latido', 0.8) || sonar('thunder_strike', 0.3, { rate: 0.5 });
    await e.esperar(1100);
    // el tajo: el héroe cruza como un rayo, estela y corte en X
    const x0 = S.player.x, xg = g.x;
    for (let i = 0; i < 5; i++) {
      const c = S.add.sprite(x0 + (xg - x0) * i / 5, S.player.y, S.player.texture.key, S.player.frame.name).setOrigin(S.player.originX, S.player.originY)
        .setScale(S.player.scaleX, S.player.scaleY).setFlipX(S.player.flipX).setTintFill(0xffffff).setAlpha(0.5 - i * 0.08).setDepth(S.player.depth - 1);
      objs(S).push(c); S.tweens.add({ targets: c, alpha: 0, duration: 500, delay: i * 40, onComplete: () => c.destroy() });
    }
    S.player.x = xg + 46; S.player.setFlipX(true);
    if (S.player.body) S.player.body.reset(S.player.x, S.player.y);
    sonar('sword_hit', 1, { rate: 0.6 }); sonar('ck_habilidad', 0.6);
    const vx = window.CK_VFX; if (vx) { vx.fx(S, 'pfx_corte_x', g.x, g.y - 20, { escala: 1.4, prof: 27600 }); vx.fx(S, 'pfx_critico_blanco', g.x, g.y - 22, { escala: 1.2, prof: 27601 }); }
    // el cuadro de impacto: todo blanco y quieto un instante
    cam.flash(160, 255, 255, 255);
    S.tweens.timeScale = 0.05; S.anims.globalTimeScale = 0.05;
    await e.esperar(650);
    S.tweens.timeScale = 1; S.anims.globalTimeScale = 1;
    S.tweens.add({ targets: cam, zoom: z0, duration: 500 });
    // vuela girando, aterriza de cabeza
    g.play('ck_gaspar_hurt', true); g.clearTint();
    const gx0 = g.x, gy0 = g.y, dest = { x: gx0 - 120, y: gy0 + 30 }, k = { t: 0 };
    sonar('ck_grito', 0.6, { rate: 1.5 });
    await new Promise(r => S.tweens.add({ targets: k, t: 1, duration: 1100, ease: 'Sine.easeInOut',
      onUpdate: () => { g.setPosition(gx0 + (dest.x - gx0) * k.t, gy0 + (dest.y - gy0) * k.t - Math.sin(k.t * Math.PI) * 120).setAngle(k.t * 900).setDepth(g.y + 40); }, onComplete: r }));
    g.setAngle(180); g.anims.stop();
    cam.shake(300, 0.01); sonar('bone_hit', 0.9, { rate: 0.6 });
    // el yelmo sale rodando
    const yelmo = S.add.circle(g.x, g.y + 8, 5, 0x2a2a34).setStrokeStyle(2, 0x8a8a99).setDepth(g.depth + 1); objs(S).push(yelmo);
    S.tweens.add({ targets: yelmo, x: g.x - 70, angle: 720, duration: 1200, ease: 'Quad.easeOut' });
    S.tweens.add({ targets: yelmo, y: g.y - 10, duration: 200, yoyo: true, ease: 'Quad.easeOut' });
    // las estrellitas
    const est = S.add.text(g.x, g.y + 18, '✦  ✦  ✦', { fontFamily: 'Georgia', fontSize: '14px', color: '#ffe08a', stroke: '#000', strokeThickness: 3 }).setOrigin(0.5).setDepth(27650); objs(S).push(est);
    S.tweens.add({ targets: est, angle: 360, duration: 1400, repeat: -1 });
    S.tweens.add({ targets: g, y: g.y + 2, duration: 160, yoyo: true, repeat: 6 });     // las piernas que patalean
    await e.esperar(900);
    e.globo(S, g, '…mi peinado…', 1800);
    await e.esperar(1600);
    await e.dialogo(S, nombre(S), ['…Un golpe. Uno.'], S.player.texture.key);
    await e.esperar(400);
    S._ccGasparTirado = true;
  };
  /** DEJARLO IR: se va… y se tropieza con su capa. */
  const humillado = async (S, g) => {
    const e = E(), a = area(S);
    if (!g || !g.active) return;
    await e.dialogo(S, nombre(S), ['Andate. Sin caballo, sin espada y sin oro.', 'Y que todo el reino sepa lo que hiciste.'], S.player.texture.key);
    await e.dialogo(S, 'Sir Gaspar', ['…', 'Esto… esto no termina acá.'], 'ck_gaspar_idle');
    g.play('ck_gaspar_walk', true); g.setFlipX(true);
    await e.caminar(S, g, g.x - a.x - 50, g.y - a.y + 30, 50);
    // se pisa la capa
    sonar('bone_hit', 0.6, { rate: 0.8 });
    S.tweens.add({ targets: g, angle: g.flipX ? -84 : 84, duration: 180 });
    await e.esperar(300);
    e.globo(S, g, '¡¡AY!!', 1100);
    await e.esperar(1200);
    S.tweens.add({ targets: g, angle: 0, duration: 260 });
    await e.esperar(400);
    e.globo(S, g, '…nadie vio eso.', 1400);
    g.play('ck_gaspar_walk', true);
    await e.caminar(S, g, 240, 470, 70);
    g.setVisible(false);
  };

  // ------------------------------------------------------------------ los aposentos: el Rey y el cristal; entra Eloy
  const aposentos = async S => {
    const e = E(), s = S.story, f = fl(s); if (!e || S._ccRey || c3(s) !== 6) return;
    S._ccRey = true;
    const a = area(S), k = (window.CK_HUMANA ? CK_HUMANA(S) : Math.abs(S.player.scaleY)) / 1.2, w = a.w || 400, h = a.h || 300;
    const rx = w * 0.62, ry = h * 0.5;
    const rey = S.add.sprite(a.x + rx, a.y + ry, 'king_idle').setOrigin(0.54, 0.61).setScale(1.2 * k).setDepth(a.y + ry).setFlipX(true);
    rey._ckAnim = 'kingprueba'; if (S.anims.exists('kingprueba_idle')) rey.play('kingprueba_idle'); objs(S).push(rey);
    // (04/12, notas 8 y 9 de notas (17): "ojo la música durante este evento"; "la conversa entre los 3: el rey nos dice que no
    // sabe cómo recuperar a su hija, pero que tiene un cristal más, ahí es que nos lo da, y luego llega Eloy y nos explica para
    // qué sirve") la música queda fija: tensa con el Rey, de misterio cuando Eloy explica el cristal
    S._n17Musica = 'castillo_tension';
    const ok = await e.correr(S, async () => {
      await e.camara(S, rx - 30, ry - 20, 800);
      S.tweens.add({ targets: rey, x: rey.x + 2, duration: 70, yoyo: true, repeat: 5 });
      sonar('ck_grito', 0.4, { rate: 1.4 });
      await e.dialogo(S, 'Rey Aldric', ['¡¿Quién anda ahí?! ¡Guardias! ¡GUARDIAS…!', '…¿Vos? ¡Ah! ¡Ah, sos vos! ¡' + nombre(S) + '! ¡Mi más fiel guerrero!',
        'Gaspar… Gaspar me engañó, ¿entendés? Todo fue cosa suya.'], 'king_idle');
      await e.globo(S, S.player, '¿Dónde está la princesa?', 1700);
      sonar('ck_suspiro', 0.5, { rate: 0.9 });
      await e.dialogo(S, 'Rey Aldric', ['…Se la llevaron. Abajo, al otro lado del Sello.', 'Y no sé cómo traerla de vuelta. No lo sé. Mandé hombres, mandé oro… nada vuelve de ahí.'], 'king_idle');
      await e.globo(S, S.player, '…', 1200);
      await e.dialogo(S, 'Rey Aldric', ['Pero tengo esto. Un cristal más… el último que me queda.', 'Tomá. No sé para qué sirve, pero es todo lo que tengo. Por ella.'], 'king_idle');
      // el cristal
      const c = S.add.star(rey.x - 16, rey.y - 30, 5, 4, 9, 0x8a1ab0).setStrokeStyle(2, 0x2a0638).setDepth(27600); objs(S).push(c);
      sonar('ck_cristal', 0.75) || sonar('heal', 0.5, { rate: 0.6 });
      S.tweens.add({ targets: c, angle: 360, duration: 1200 });
      await new Promise(r => S.tweens.add({ targets: c, x: S.player.x, y: S.player.y - 24, duration: 1000, ease: 'Sine.easeInOut', onComplete: r }));
      S.tweens.add({ targets: c, scale: 0.3, alpha: 0, duration: 300, onComplete: () => c.destroy() });
      S.createFloatingText(S.player.x, S.player.y - 60, '◆ UN CRISTAL ◆', 0xd08cff);
      sonar('potion_pick', 0.6, { rate: 0.8 });
      (f.cristales = f.cristales || {}).portal = true; S.saveStory();
      await e.esperar(800);
      // entra el Maestre Eloy (v4: con su dibujo, por la puerta de abajo y con la cámara siguiéndolo)
      sonar('door_open', 0.5) || sonar('ck_puerta', 0.5);
      const ek = ELOY(S);
      const eloy = E().actor(S, ek, PUERTA_AP.x, PUERTA_AP.y + 26, { escala: 1.3 * k });
      objs(S).push(eloy);
      const sigue = S.time.addEvent({ delay: 30, loop: true, callback: () => { if (eloy.active) S.cameras.main.centerOn(eloy.x, eloy.y - 20); } });
      await e.caminar(S, eloy, PUERTA_AP.x, PUERTA_AP.y - 46, 40);
      await e.caminar(S, eloy, rx - 70, ry + 46, 40);
      sigue.remove();
      await e.camara(S, rx - 40, ry - 10, 600);
      eloy.setFlipX(false);
      await e.dialogo(S, 'Maestre Eloy', ['Majestad.', '…Ese cristal. ¿Sabe lo que le acaba de dar?'], ek);
      await e.dialogo(S, 'Rey Aldric', ['¿Algo… útil?'], 'king_idle');
      S._n17Musica = 'cine_misterio';
      await e.dialogo(S, 'Maestre Eloy', ['Es una de las llaves del Sello: el Cristal del Portal. Con él se abre un paso al otro lado, adonde se llevaron a la princesa.',
        'Yo sé cómo abrirlo. Vení a mi biblioteca: ahí hago el ritual y te mando.', 'Pero del otro lado vas a estar solo. Y la princesa no tiene mucho tiempo.'], ek);
      S.createFloatingText(S.player.x, S.player.y - 60, '◆ CRISTAL DEL PORTAL ◆', 0xd08cff);
      sonar('quest_done', 0.7);
      await e.dialogo(S, 'Rey Aldric', ['¡Sí, sí, vayan! Tráiganla… y díganle que su padre… que su padre…'], 'king_idle');
      const sigue2 = S.time.addEvent({ delay: 30, loop: true, callback: () => { if (eloy.active) S.cameras.main.centerOn(eloy.x, eloy.y - 20); } });
      await e.caminar(S, eloy, PUERTA_AP.x, PUERTA_AP.y - 46, 55);
      await e.caminar(S, eloy, PUERTA_AP.x, PUERTA_AP.y + 26, 55);
      sigue2.remove();
      sonar('door_close', 0.4) || sonar('ck_puerta', 0.4);
      eloy.setVisible(false);
    });
    S.time.delayedCall(1700, () => { if (S._n17Musica === 'cine_misterio' || S._n17Musica === 'castillo_tension') S._n17Musica = null; });   // (que no asome 1 s el tema de la escena)
    S._ccRey = false;
    if (!ok) return;
    paso(S, 7, 'EL CRISTAL DEL PORTAL');
  };

  // ------------------------------------------------------------------ la biblioteca: el ritual de Eloy → la Mazmorra
  const ritualEloy = async S => {
    const e = E(); if (!e || S._ccEloy) return;
    S._ccEloy = true;
    const a = area(S), C = window.CK_CAPITULO3;
    // el ritual va en el medio de la sala, sobre la alfombra redonda (antes, donde estuviera el héroe: contra la puerta de
    // abajo quedaba medio fuera de cuadro)
    const cx = (a.w || 480) / 2, cy = (a.h || 400) * 0.6, p = { x: a.x + cx, y: a.y + cy };
    await e.correr(S, async () => {
      const cam = S.cameras.main;
      await new Promise(r => { cam.fadeOut(260, 0, 0, 0); S.time.delayedCall(300, r); });
      S.placePlayerFeetAt(p.x, p.y);
      await e.camara(S, cx, cy - 30, 10);
      cam.fadeIn(300, 0, 0, 0);
      const ek = ELOY(S);
      await e.dialogo(S, 'Maestre Eloy', ['Parate ahí, en el medio. No te muevas.', 'El cristal abre la puerta; yo la sostengo. Del otro lado vas a estar solo.',
        'Buscá a la princesa. Y si ves al que está detrás de todo esto… no lo mires a los ojos.'], ek);
      const vx = window.CK_VFX;
      const eloySp = (S.children.list || []).find(o => o && o.active && o.visible && o.texture && (o.texture.key === ek || /eloy/i.test(o.texture.key)) && o.type === 'Sprite');
      // (v4) el rito, más largo: Eloy recita, las runas se encienden de a poco, la luz se junta y el portal tarda en abrirse
      const recita = ['Ignis… porta… aperi…', 'Lo que el Sello cierra, la sangre del cristal lo abre…', '¡Aperi!'];
      if (vx) { const r = vx.fx(S, 'pfx_c3_runas', p.x, p.y + 4, { escala: 1.3, prof: p.y - 4, suma: true }); if (r) objs(S).push(r); }
      sonar('heal', 0.6, { rate: 0.7 });   /* (24/11) 'magic_cast' no existe: no sonaba */
      S.cameras.main.shake(900, 0.004);
      if (eloySp) e.globo(S, eloySp, recita[0], 1700); else S.createFloatingText(p.x, p.y - 60, recita[0], 0xd8c8ff);
      await e.esperar(1600);
      const luz = S.add.circle(p.x, p.y - 4, 4, 0xd8c8ff, 0.9).setDepth(27605).setBlendMode(Phaser.BlendModes.ADD); objs(S).push(luz);
      const halo = S.add.ellipse(p.x, p.y + 4, 20, 9, 0x9a6aff, 0.35).setDepth(p.y - 3).setBlendMode(Phaser.BlendModes.ADD); objs(S).push(halo);
      for (let i = 0; i < 3; i++) {
        if (vx) { const r = vx.fx(S, 'pfx_c3_runas', p.x, p.y + 4, { escala: 1.3 + i * 0.25, prof: p.y - 4, suma: true }); if (r) objs(S).push(r); }
        for (let j = 0; j < 14; j++) {
          const an = Math.random() * Math.PI * 2, d = 70 + Math.random() * 60;
          const q = S.add.rectangle(p.x + Math.cos(an) * d, p.y - 10 + Math.sin(an) * d * 0.6, 3, 3, 0xe8dcff, 1).setDepth(27606).setBlendMode(Phaser.BlendModes.ADD);
          S.tweens.add({ targets: q, x: p.x, y: p.y - 6, duration: 500 + Math.random() * 400, ease: 'Quad.easeIn', onComplete: () => q.destroy() });
        }
        S.tweens.add({ targets: luz, radius: 6 + i * 6, duration: 700, ease: 'Sine.easeOut' });
        S.tweens.add({ targets: halo, scaleX: 1.6 + i * 0.8, scaleY: 1.6 + i * 0.8, alpha: 0.4 + i * 0.12, duration: 700 });
        sonar('ck_latido_abismo', 0.35 + i * 0.15, { rate: 1.3 }) || sonar('heal', 0.4, { rate: 0.5 + i * 0.1 });
        S.cameras.main.shake(400, 0.003 + i * 0.002); S.cameras.main.flash(160, 180, 140, 255);
        if (eloySp && i === 1) e.globo(S, eloySp, recita[1], 1800);
        await e.esperar(1100);
      }
      if (eloySp) e.globo(S, eloySp, recita[2], 1200);
      sonar('ck_portal_abre', 0.7, { rate: 0.6 });
      const po = C && C.portalFx ? C.portalFx(S, p.x, p.y + 6, 0.9, p.y + 2) : null;
      luz.destroy(); halo.destroy();
      await e.esperar(1300);
      if (vx) { const c = vx.fx(S, 'pfx_c3_columna', p.x, p.y + 6, { escala: 1.1, prof: 27610, suma: true }); if (c) objs(S).push(c); }
      S.cameras.main.shake(700, 0.006);
      await e.esperar(900);
      await e.dialogo(S, 'Maestre Eloy', ['¡Ahora! ¡No lo voy a poder sostener mucho!'], ek);
      // salta adentro: un saltito y lo chupa el portal
      const y0 = S.player.y;
      await new Promise(r => S.tweens.add({ targets: S.player, y: y0 - 22, duration: 220, ease: 'Quad.easeOut', yoyo: true, onComplete: r }));
      S.tweens.add({ targets: S.player, alpha: 0, scaleX: S.player.scaleX * 0.2, scaleY: S.player.scaleY * 1.6, duration: 700, ease: 'Quad.easeIn' });
      sonar('ck_portal_abre', 0.9, { rate: 0.8 });
      S.cameras.main.flash(400, 200, 120, 255);
      await e.esperar(900);
    });
    S._ccEloy = false;
    S.tweens.killTweensOf(S.player); S.player.setAlpha(1);
    const k = S.player._ckEscVal || S.player.scaleX; S.player.setScale(Math.abs(S.player.scaleY) < 0.01 ? 1.2 : S.player.scaleX);
    paso(S, 8, 'LA MAZMORRA DEL SELLO');
    S.ckEntrar('mazmorra_sello');
  };
  if (typeof STORY_NPCS !== 'undefined') {
    const eloy = STORY_NPCS.find(n => n.id === 'eloy');
    if (eloy) {
      const l0 = eloy.lines;
      eloy.lines = (s, hero) => {
        if (c3(s) === 7) return ['El cristal… sí. Parate en el medio de la sala cuando estés listo, y hablame.'];
        if (c3(s) >= 8) return ['Que la luz te acompañe del otro lado, muchacho.'];
        return l0(s, hero);
      };
    }
  }

  // ------------------------------------------------------------------ enganches
  const sw0 = P.switchInteriorArea;
  P.switchInteriorArea = function (nombreA) {
    try {
      const s = this.story, n = c3(s);
      if (this._gameMode === 'campaign' && s && !libre() && n >= 4 && n <= 5 && !fl(s).cap3_fin) {
        const z = zonaDe(this);
        // la herrería y la cocina, trancadas: la gente se escondió ahí
        if ((nombreA === 'armory' || nombreA === 'kitchen') && /^castle\.courtyard$/.test(z)) {
          if (!this._ccTranca || this.time.now - this._ccTranca > 2600) {
            this._ccTranca = this.time.now;
            this.createFloatingText(this.player.x, this.player.y - 46, nombreA === 'armory' ? 'Trancado. Adentro: «¡No abran! ¡Hay demonios afuera!»' : 'Trancado. Huele a pan… y se oye llorar a un chico.', 0xfca5a5);
            sonar('door_locked', 0.6);
          }
          return;
        }
        // el Gran Salón, cerrado hasta limpiar el castillo
        if (nombreA === 'throne' && n === 5 && libres(s) < 4) {
          if (!this._ccTranca || this.time.now - this._ccTranca > 2600) {
            this._ccTranca = this.time.now;
            this.createFloatingText(this.player.x, this.player.y - 46, 'La puerta del Gran Salón no cede. Primero, el castillo (' + libres(s) + '/4).', 0xfca5a5);
          }
          return;
        }
      }
    } catch (e) {}
    const r = sw0.apply(this, arguments);
    try {
      const s = this.story;
      if (this._gameMode === 'campaign' && s && c3(s) === 4 && nombreA === 'courtyard') {
        const S = this;
        S.time.delayedCall(1200, () => {
          if (zonaDe(S) !== 'castle.courtyard' || c3(S.story) !== 4) return;
          paso(S, 5, 'EL CASTILLO ARDE');
          S.showZoneTitle('El castillo', 'Limpiá el patio, el jardín, la muralla y el patio de armas');
          armar(S);
        });
      }
    } catch (e) {}
    return r;
  };
  const al0 = P.onAreaShown;
  P.onAreaShown = function () {
    const r = al0 ? al0.apply(this, arguments) : undefined;
    try {
      const S = this; limpiarObjs(S); S._ccCapa = undefined; S._ccSalon = false; S._ccPelea = null; S._ccRey = false;
      if (S._gameMode !== 'campaign' || !S.story) return r;
      const z = zonaDe(S), n = c3(S.story);
      gente(S); vaciarSalon(S);
      S.time.delayedCall(LUGARES[z] && n === 5 && window.CK_CASTILLO_GUERRA ? 120 : 700, () => {   // (v4) con la guerra, enseguida
        if (zonaDe(S) !== z) return;
        try {
          gente(S); vaciarSalon(S);
          if (LUGARES[z] && n === 5) armar(S);
          else hud(S);
          if (z === SALON && n === 5 && libres(S.story) >= 4) S.time.delayedCall(300, () => salon(S));
          if (z === SALON && n >= 6 && S._ckGasparSp) S._ckGasparSp.setVisible(false);
          if (z === APOSENTOS && n === 6) S.time.delayedCall(400, () => aposentos(S));
        } catch (e) { console.warn('[castillo]', e); }
      });
    } catch (e) {}
    return r;
  };
  const ve0 = P.onEnemyDefeated;
  P.onEnemyDefeated = function (enemy) {
    const r = ve0 ? ve0.apply(this, arguments) : undefined;
    try {
      if (enemy && enemy._ccSlot && enemy._ccZ && LUGARES[enemy._ccZ]) {
        const e3 = est(this.story, enemy._ccZ);
        if (e3.m.indexOf(enemy._ccSlot) < 0) { e3.m.push(enemy._ccSlot); this.saveStory(); }
        hud(this); comprobar(this, enemy._ccZ);
      }
    } catch (e) {}
    return r;
  };
  const np0 = P.nearbyStoryNPC;
  P.nearbyStoryNPC = function () {
    const r = np0.apply(this, arguments);
    try {
      const n = this.story && c3(this.story);
      if (r && r.npc && r.npc.id === 'king' && zonaDe(this) === SALON && n >= 4 && n <= 8 && !fl(this.story).cap3_fin) return null;
    } catch (e) {}
    return r;
  };
  const ta0 = P.onTalked;
  P.onTalked = function (id) {
    try {
      const s = this.story;
      if (id === 'eloy' && c3(s) === 7 && zonaDe(this) === BIBLIO) { ritualEloy(this); return; }
      if (id === 'bruno_c3' && c3(s) === 4) {
        this.openDialog('Capitán Bruno', ['El portón está abierto. Adentro el castillo arde: el patio, el jardín, la muralla, el patio de armas.',
          'Dicen que la gente se encerró en la herrería y en la cocina. Y el Rey… el Rey se escondió en sus aposentos.', 'Entrá. Yo cuido el portón.'], null, 'g_knight_idle');
        return;
      }
    } catch (e) { console.warn('[castillo]', e); }
    return ta0.apply(this, arguments);
  };
  const ob0 = P.updateObjective;
  P.updateObjective = function () {
    const r = ob0.apply(this, arguments);
    try {
      const s = this.story, n = c3(s), t = document.querySelector('#ck-objective .ck-obj-text');
      if (t && n >= 4 && n <= 8 && OBJ[n] && !fl(s).cap3_fin) t.textContent = typeof OBJ[n] === 'function' ? OBJ[n](s) : OBJ[n];
    } catch (e) {}
    return r;
  };
  const up0 = P.update;
  P.update = function () {
    const r = up0.apply(this, arguments);
    try {
      const S = this, s = S.story;
      if (S._gameMode !== 'campaign' || !s || !S.player) return r;
      // el rojo del castillo (ck_capitulo3.js lo dibuja con su capa fija)
      if (S._ccCapa !== undefined && !S._ckiv) { if (window.CK_INFIERNO_VIVO && CK_INFIERNO_VIVO.est) CK_INFIERNO_VIVO.est(S); }
      if (S._ccCapa !== undefined) S._c3CapaFija = S._ccCapa;
      else if (S._c3CapaFijaCC) S._c3CapaFija = undefined;
      S._c3CapaFijaCC = S._ccCapa !== undefined;
      if (S._ccPelea) peleaSalonCuadro(S);
      if (S._ccHud && (!S._ccHudT || S.time.now - S._ccHudT > 600)) { S._ccHudT = S.time.now; hud(S); }
      if (!S._ccGenteT || S.time.now - S._ccGenteT > 700) { S._ccGenteT = S.time.now; gente(S); }
    } catch (e) { if (!P._ccErr) { P._ccErr = 1; console.warn('[castillo]', e); } }
    return r;
  };
  window.CK_CASTILLO_C3 = { LUGARES, ORDEN, est, libres, armar, salon, gracias, aposentos, ritualEloy, elegir, comprobar, hud };
})();
