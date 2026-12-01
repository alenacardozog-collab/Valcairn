'use strict';
/* Entre el Capítulo 1 y el 2 (29/11, pedido del dueño: "después de vencer al nigromante… el personaje recoge el diamante, y
   luego en cinemática aparecemos en la sala del trono comentándole al rey que la zona quedó liberada, luego esa zona queda
   cerrada, y el norte del roble vuelve a tener aldeanos normales, y salen limos y murciélagos solamente para farmear algo;
   luego del evento desbloqueamos el camino hacia San Roque que el rey nos comenta, pregunta dónde está su hija y un guardia
   dice que otra vez subió al norte, el rey nos libera por ahora; luego podemos ir a buscar a la princesa que deambula en San
   Roque, nos contará cosas del reino y cómo ella se lo imagina y que desearía que dejáramos de ser tan ingenuos; luego la
   acompañamos de vuelta al castillo, nos hará acompañarla hasta los muros del castillo donde en cinemática hablará sobre la
   grandeza y los peligros, dice que su padre está obsesionado con un poder misterioso y ha despilfarrado recursos
   importantes, luego dice que se tendrá que ir y se irá; un soldado se acerca y nos dice que nuestra presencia es requerida
   en el trono; vamos y el capitán Bruno está hablando con el rey: los orcos están haciendo movimientos extraños, el rey lo
   manda a la frontera para vigilar, luego nos dice que lo acompañemos; vamos al campamento del capitán Bruno, exploramos un
   poco y vemos el panorama; luego una cinemática: llega la mano derecha del rey con algunos de sus soldados, diciendo que
   alguien ha secuestrado a la hija del rey y que el rey exige que se la regresen con vida, necesita que sus soldados más
   leales marchen y la recuperen; el capitán Bruno se pone manos a la obra y nos pide ayuda, luego le dice a los caballeros
   negros si van a ayudar y ellos dicen que no, que tienen otras cosas que hacer; luego Bruno reúne soldados y marchan hacia
   las tierras orcas desde el campamento, ahí es cuando aparecemos en la batalla de la frontera orca y todo lo demás
   continúa igual").
   Paso del interludio en story.flags.ic (el Capítulo 2 queda en c2 = 1 mientras dura; al marchar pasa a 4, la batalla):
   - (al juntar el cristal verde, paso 7) EL SALÓN DEL TRONO: el héroe le cuenta al Rey; Eloy se lleva el Códice (si lo
     tenés); el premio de siempre; "¿y Elia?", un guardia: "otra vez subió al norte, a San Roque"; "por ahora quedás libre".
     Se cierra el Capítulo 1 (paso 8, la pantalla de fin) y el Bosque Embrujado queda tapado por la niebla (ck_zonas_cerradas).
   - ic 1: SAN ROQUE se abre (antes, el camino del Camino al Castillo está cerrado por orden del Rey). Elia anda por la aldea
     (del pozo al puente); con T habla del reino y de lo ingenuo que sos, y pide que la acompañes.
   - ic 2: te sigue (dice cosas del reino por el camino). Al llegar al Patio del Castillo: "subí conmigo a la muralla".
   - ic 3: LA MURALLA: la grandeza y los peligros, su padre obsesionado con un poder y el tesoro vacío; se va. Un soldado:
     te esperan en el trono.
   - ic 4: EL TRONO: Bruno con el Rey (los orcos se mueven raro); el Rey lo manda a la frontera; Bruno te pide que vayas.
   - ic 5: EL CAMPAMENTO (Bosque de la Frontera): Bruno junto al fogón del campamento del Rey; al asomarte al portón del este,
     la cámara muestra el otro lado. ic 6: hablá con Bruno → llega Sir Gaspar con caballeros negros: secuestraron a la
     princesa; Bruno pide ayuda; los caballeros negros no van; Bruno forma a sus soldados y marchan → la batalla del Sendero
     Orco (c2 = 4), como siempre.
   - EL NORTE DEL ROBLE, del salón del trono hasta el Capítulo 3: cuatro vecinos normales (con T charlan) y limos y
     murciélagos que salen de a poco (hasta cuatro a la vez) para juntar experiencia.
   - Mientras la princesa anda afuera (del trono hasta que vuelve, paso 8 del Capítulo 2) no está en la corte del Salón del
     Trono (ck_mapas_nuevos.js la ponía junto al trono). La pantalla del fin del Capítulo 1 ya no manda a ver al Rey
     (ck_fin_capitulo.js v3). En PRUEBAS (F4), siete eventos nuevos (ck_pruebas_eventos.js v15).
   Las charlas sugieren; el cartel de objetivo dice qué hacer. Partidas guardadas en el Capítulo 2, pasos 1 a 3 (el camino
   viejo: Rey → Bruno → mercader), pasan al interludio desde San Roque.
   Va después de ck_capilla_acertijos.js. Borrar su línea de index.html deja el camino viejo. (Nuevo: v1.)
   (29/11, v2, notas_para_corregir (10).json, notas 5 a 9, y el pedido de los cierres de capítulo):
   - La muralla es la de verdad: del Patio del Castillo (castle.courtyard) se sube a castle.walls, la que tiene el paisaje de
     fondo; la cámara sube despacio a las montañas y al valle mientras Elia habla del reino (antes iba al mapa suelto del
     Taller, sin paisaje y con la gente chica).
   - La gente de las escenas, Elia cuando te sigue, Bruno del campamento y los vecinos van al tamaño del héroe en cada mapa.
   - En la marcha, los guardias corren el portón de estacas cuando pasan los soldados (ck_cuarentena.js).
   - Después del trono, la pantalla negra "Capítulo 2 · La Frontera Orca" (ck_notas_arreglos_14.js) en vez de la tarjeta del
     fin del Capítulo 1; en la marcha ya no sale otra vez el título. Los carteles negros llevan la clase ck-cartel-negro:
     mientras están, el héroe no pega ni camina.
   (30/11, v3, notas 9 y 10 de notas_para_corregir (12).json: "Elia está gigante", "este npc también") la gente de las
   escenas se mide contra una persona (CK_HUMANA), no contra Urso; Elia, en los mapas del Taller, a la medida de la gente
   (CK_ESCALA_MAPAS.aldeano), sin pelearse cada cuadro con ck_escala_mapas.js. */
(function () {
  if (typeof MainGameScene === 'undefined' || typeof STORY_NPCS === 'undefined') return;
  const P = MainGameScene.prototype;
  const Z = id => 'ed_' + id + '.main';
  const ZSR = Z('san_roque'), ZNR = Z('norte_del_roble'), ZB = Z('bosque_de_la_frontera'), ZTRONO = Z('salon_del_trono_3');
  // (v2, notas 6 a 9 de notas_para_corregir (10).json) el patio y la muralla de verdad son castle.courtyard y castle.walls (con el
  // dibujo del Taller y el paisaje de fondo, ck_patio_muro.js); los mapas sueltos del Taller quedan sólo por si acaso
  const PATIOS = ['castle.courtyard', Z('patio_del_castillo')], MUROS = ['castle.walls', Z('muralla')];
  const enPatio = z => PATIOS.indexOf(z) >= 0, enMuro = z => MUROS.indexOf(z) >= 0;
  // (v2, notas 7 y 8: "no son los tamaños reales de los personajes, quedaron pequeños") la gente de las escenas va al tamaño del
  // héroe en cada mapa (en la muralla y el patio del castillo el héroe es más grande)
  // (30/11, v3, nota 9 de notas_para_corregir (12).json: el soldado de la muralla gigante) contra una persona, no contra Urso
  const kEsc = S => { const k = S && S.player ? (window.CK_HUMANA ? CK_HUMANA(S) : Math.abs(S.player.scaleX)) / 1.2 : 1; return Math.max(0.7, Math.min(2.2, k || 1)); };
  const R = (a, b) => a + Math.random() * (b - a);
  const UNO = l => l[Math.floor(Math.random() * l.length)];
  const E = () => window.CK_ESCENA;
  const son = (k, v, o) => { try { return typeof sfx !== 'undefined' && sfx.fx(k, v, o); } catch (e) { return false; } };
  const st = S => (S && S._gameMode === 'campaign' && S.story) || null;
  const fl = s => (s.flags = s.flags || {});
  const zona = S => (S && S.currentZoneKey ? S.currentZoneKey() : '');
  const area = S => S.currentInterior && S.currentInterior.area;
  const pies = S => { const b = S.player && S.player.body; return b ? { x: b.center.x, y: b.bottom } : { x: S.player.x, y: S.player.y }; };
  const LIBRE = () => !!(window.CK_LIBRE && CK_LIBRE());
  const nombre = S => { const h = (typeof HEROES !== 'undefined' && (HEROES[S.playerHero] || HEROES.soldier)) || { name: 'HÉROE' }; return h.name.charAt(0) + h.name.slice(1).toLowerCase(); };
  const ELOY = S => { const k = window.CK_ELOY && window.CK_ELOY.tex; return k && S.textures.exists(k) ? k : (S.textures.exists('npc6_villager') ? 'npc6_villager' : 'npc1_villager'); };
  const ic = s => (s && s.flags && s.flags.ic) || 0;
  const c2 = s => (s && s.flags && s.flags.c2) || 0;
  /** El interludio está en curso (del trono hasta la marcha). */
  const activo = s => !!s && ic(s) >= 1 && ic(s) < 7 && c2(s) < 4 && !fl(s).c3;
  /** El Norte del Roble en paz: desde el trono hasta el Capítulo 3. */
  const nortePaz = s => !!s && (ic(s) >= 1 || c2(s) >= 1) && !fl(s).c3 && !fl(s).infierno && !fl(s).expulsado;

  // ================================================================== piezas
  const OBJ = {
    1: 'Buscá a la princesa Elia en San Roque del Molle (desde el Camino al Castillo, por el borde de arriba, detrás del castillo)',
    2: 'Acompañá a la princesa Elia de vuelta al castillo (te sigue de cerca)',
    3: 'Acompañá a la princesa Elia a la muralla del castillo',
    4: 'Te esperan en el Salón del Trono del castillo',
    5: 'Andá al campamento del Capitán Bruno, en el Bosque de la Frontera (el camino del este, al lado del castillo)',
    6: 'Hablá con el Capitán Bruno, junto al fogón del campamento'
  };
  const OBJ_CAMPO = 'Recorré el campamento del Capitán Bruno y asomate al portón del este, a ver la frontera';
  const avanzar = (S, n) => {
    const s = st(S); if (!s) return;
    fl(s).ic = n;
    S.saveStory && S.saveStory();
    if (n < 7) {
      son('quest_done', 0.7) || son('book_clasp', 0.7);
      if (S.player) S.createFloatingText(S.player.x, S.player.y - 60, '✦ NUEVO OBJETIVO ✦', 0xfde68a);
    }
    S.updateObjective && S.updateObjective();
  };
  const pon = (S, objs, k, x, y, o) => {
    const e = E(); if (!e || !S.textures.exists(k)) return null;
    o = Object.assign({}, o || {}); o.escala = (o.escala || 1.3) * kEsc(S);
    const sp = e.actor(S, k, x, y, o); objs.push(sp); return sp;
  };
  /** Un actor que se arma al entrar al mapa: a los 300 ms se ajusta al tamaño del héroe (que puede cambiar al llegar). */
  const ajustar = (S, sp, base) => { if (!sp) return; const k = () => (window.CK_ESCALA_MAPAS && CK_ESCALA_MAPAS.aldeano ? CK_ESCALA_MAPAS.aldeano(S, sp) : null) || base * kEsc(S); sp.setScale(k()); S.time.delayedCall(300, () => sp.active && sp.setScale(k())); };   // (v3)
  const borrar = objs => { objs.forEach(o => { try { o.scene && o.scene.tweens.killTweensOf(o); o.destroy(); } catch (e) {} }); objs.length = 0; };
  const irse = (S, sp, x, y, vel) => E().caminar(S, sp, x, y, vel || 52).then(() => new Promise(r => { if (!sp.active) return r(); S.tweens.add({ targets: sp, alpha: 0, duration: 400, onComplete: () => { try { sp.destroy(); } catch (e) {} r(); } }); }));
  // el cartel negro con una frase (como el final del juego)
  const cartel = texto => {
    const d = document.createElement('div');
    d.className = 'ck-cartel-negro';                   // (v2) mientras está, el héroe no pega ni camina (ck_notas_arreglos_14.js)
    d.style.cssText = 'position:fixed;inset:0;z-index:99990;background:#000;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .6s;pointer-events:none';
    d.innerHTML = '<div style="font:italic 26px Grenze,Georgia,serif;color:#e8d8b0;text-align:center;padding:0 24px;max-width:760px;line-height:1.5"></div>';
    d.firstChild.textContent = texto;
    (document.fullscreenElement || document.getElementById('game-wrapper') || document.body).append(d);
    requestAnimationFrame(() => { d.style.opacity = '1'; });
    return d;
  };
  const quitarCartel = d => { if (!d) return; d.style.opacity = '0'; setTimeout(() => d.remove(), 700); };
  // otro mapa y, al llegar, lo que sigue (la escena corta al cambiar de zona, así que el viaje va entre escenas)
  const viajar = (S, mapa, pos, texto, luego) => {
    const d = texto ? cartel(texto) : null;
    S._icLlega = { z: Z(mapa), fn: luego, d, t: Date.now() };
    setTimeout(() => {
      let ok = false; try { ok = !!(S.ckEntrar && S.ckEntrar(mapa, pos)); } catch (e) { console.warn('[entre capítulos]', e); }
      if (!ok) { const L = S._icLlega; S._icLlega = null; if (L) { quitarCartel(L.d); try { L.fn && L.fn(); } catch (e) {} } }
    }, texto ? 1700 : 0);
  };

  // ================================================================== 1. EL SALÓN DEL TRONO (al juntar el cristal verde)
  const listoTrono = s => !!s && !ic(s) && !c2(s) && s.step === 7 && !!(fl(s).cristales && fl(s).cristales.verde) && !fl(s).epilogo;
  const alTrono = S => {
    if (S._icVa) return; S._icVa = true;
    const e = E();
    const sigue = () => viajar(S, 'salon_del_trono_3', { x: 240, y: 214 }, 'Esa misma tarde, en el castillo…', () => trono1(S));
    if (e && e.correr) e.correr(S, async () => { await e.globo(S, S.player, '…Se terminó. Por fin se terminó.', 2000); }).then(sigue).catch(sigue);
    else sigue();
  };
  const trono1 = async S => {
    const e = E(), s = st(S); if (!s) { S._icVa = false; return; }
    const f = fl(s), a = area(S), objs = [];
    try {
      if (!e || !a || zona(S) !== ZTRONO) return;
      const eloy = f.codice && !f.codice_ok ? pon(S, objs, ELOY(S), 168, 196, { escala: 1.3 }) : null;
      const sold = pon(S, objs, 'g_templar_idle', 318, 236, { escala: 1.2, anim: 'g_templar', flip: true });
      try { S.placePlayerFeetAt(a.x + 240, a.y + 214); S.player.setFlipX(false); } catch (er) {}
      await e.correr(S, async () => {
        await e.camara(S, 240, 160, 10);
        await e.esperar(600);
        await e.dialogo(S, 'Rey Aldric', ['Así que es cierto. Los vigías dicen que la niebla se levanta sobre Brumavieja.', '¿Y el que la traía?'], 'king_idle');
        await e.dialogo(S, nombre(S), ['Varek, el Nigromante. Ya no va a levantar a nadie más.', 'El cementerio, Brumavieja y el norte quedaron libres.'], S.player.texture.key);
        await e.dialogo(S, 'Rey Aldric', ['Entonces el norte vuelve a ser nuestro. Que los vecinos vuelvan a sus casas, que el Norte del Roble vuelva a tener fuego en las chimeneas.',
          'Y el Bosque Embrujado… que la niebla se lo quede. Nadie más pisa ese lugar.'], 'king_idle');
        if (eloy) {
          await e.caminar(S, eloy, 206, 206, 40);
          await e.dialogo(S, 'Maestre Eloy', ['¿Ese libro gris es el Códice? Dámelo. Despacio… no lo abras.',
            'Y esa piedra verde… Varek no buscaba hablar con los muertos: buscaba esto. Tengo mucho que leer.'], ELOY(S));
          f.codice_ok = true;
          son('book_clasp', 0.6);
          S.createFloatingText(S.player.x, S.player.y - 52, 'CÓDICE ENTREGADO', 0xc4b5fd);
          e.caminar(S, eloy, 168, 196, 40);
        }
        // el premio de siempre (100 monedas, experiencia, el cierre del capítulo)
        if (s.step === 7) { S._icPasa = true; try { f.codice_ok = f.codice_ok || !f.codice; S.onTalked('king'); } catch (er) { console.warn('[entre capítulos]', er); } finally { S._icPasa = false; } }
        await e.esperar(700);
        await e.dialogo(S, 'Rey Aldric', ['…¿Y Elia? ¿Dónde se metió mi hija? Le pedí que hoy estuviera acá.'], 'king_idle');
        if (sold) await e.caminar(S, sold, 284, 214, 44);
        await e.dialogo(S, 'Soldado de la guardia', ['Majestad… la princesa salió a caballo esta mañana.', 'Otra vez subió al norte, a San Roque del Molle.'], 'g_templar_idle');
        await e.dialogo(S, 'Rey Aldric', ['Otra vez… Esa chica me va a matar de un disgusto.',
          nombre(S) + ', por ahora quedás libre. Descansá, recorré el reino: el camino a San Roque vuelve a estar abierto.',
          'Y si de casualidad te cruzás con ella… no le digas que pregunté.'], 'king_idle');
        if (sold) e.caminar(S, sold, 318, 236, 44);
        await e.esperar(400);
      });
    } catch (er) { console.warn('[entre capítulos, trono]', er); }
    finally {
      borrar(objs);
      if (f.codice) f.codice_ok = true;
      f.epilogo = true;                          // (cierra el Capítulo 1: la pantalla del final y el Capítulo 2 en el paso 1)
      if (s.step < 8) s.step = 8;
      if (!c2(s)) f.c2 = 1;
      S._icVa = false;
      // (v2, pedido del dueño: los cierres de capítulo, una pantalla negra con "Capítulo 2" y se sigue) el Capítulo 2 empieza acá
      const C = window.CK_CAPITULO;
      if (C && C.pantalla) { f.ic = 1; S.saveStory && S.saveStory(); C.pantalla(S, 'Capítulo 2', 'La Frontera Orca').then(() => avanzar(S, 1)); }
      else avanzar(S, 1);
    }
  };

  // ================================================================== 2. SAN ROQUE: el camino se abre con el Rey; Elia anda por la aldea
  const sanRoqueAbierto = s => !s || c2(s) >= 1 || ic(s) >= 1 || !!fl(s).c3 || !!fl(s).expulsado || !!fl(s).infierno || LIBRE();
  const cambiar0 = P.switchInteriorArea;
  P.switchInteriorArea = function (nombreA) {
    try {
      const s = st(this);
      if (nombreA === 'sr_roque' && s && !this._doorTransition && !sanRoqueAbierto(s)) {
        if (!this._icAviso || this.time.now - this._icAviso > 2500) {
          this._icAviso = this.time.now;
          this.createFloatingText(this.player.x, this.player.y - 46, 'Un guardia: «A San Roque no se pasa. Órdenes del Rey»', 0xfca5a5);
        }
        try { if (this.player && this.player.body) this.player.body.reset(this.player.x, this.player.y + 16); } catch (e) {}
        return;
      }
    } catch (e) {}
    return cambiar0.apply(this, arguments);
  };
  const PASEO = [[690, 482], [880, 442], [1004, 428], [880, 442]];
  const ELIA = {
    id: 'ic_elia', name: 'Princesa Elia', face: 'npc8_villager', x: PASEO[0][0], y: PASEO[0][1], r: 36,
    lines: () => ['¿Vos sos el que mandó mi padre? …No, no me digas nada. Te mandó.',
      'Mirá este lugar. El molino, el pan, la gente que se saluda por el nombre. Así me imagino Valcairn: sin guardias en cada puerta, sin murallas entre el castillo y su gente.',
      'Allá arriba todo es oro y discursos. Acá viven de lo que siembran… y pagan lo que el castillo gasta.',
      'Todos creen que la niebla era el problema. Que con un brujo menos, el reino ya está a salvo.',
      'Sos valiente, eso se nota. Pero sos demasiado ingenuo. Ojalá dejes de serlo pronto: lo vas a necesitar.',
      'Bueno… si no vuelvo antes de la cena, mi padre manda al ejército entero a buscarme. ¿Me acompañás?']
  };
  Object.defineProperty(ELIA, 'zone', { configurable: true, get() { const S = window.activeGameScene, s = st(S); return s && ic(s) === 1 && S._icElia ? ZSR : '-'; } });
  STORY_NPCS.push(ELIA);
  const quitarElia = S => { if (S._icElia) { try { S._icElia.sp.destroy(); } catch (e) {} S._icElia = null; } };
  const ponerElia = S => {
    quitarElia(S);
    const s = st(S), a = area(S); if (!s || ic(s) !== 1 || zona(S) !== ZSR || !a || !E()) return;
    const sp = E().actor(S, 'npc8_villager', PASEO[0][0], PASEO[0][1], { escala: 1.3 }); ajustar(S, sp, 1.3);
    S._icElia = { sp, i: 0, espera: S.time.now + 2500, va: false };
  };
  const pasearElia = S => {
    const L = S._icElia, a = area(S); if (!L || !a || !L.sp.active) return;
    const sp = L.sp, p = pies(S), cerca = Math.hypot(p.x - sp.x, p.y - sp.y) < 70;
    if (cerca || S.dialogOpen || S._ckEscena) {
      if (L.va) { S.tweens.killTweensOf(sp); L.va = false; if (S.anims.exists('npc8_idle')) sp.play('npc8_idle', true); }
      if (cerca) sp.setFlipX(p.x < sp.x);
      L.espera = Math.max(L.espera, S.time.now + 1500);
    } else if (!L.va && S.time.now > L.espera) {
      L.i = (L.i + 1) % PASEO.length; L.va = true;
      E().caminar(S, sp, PASEO[L.i][0], PASEO[L.i][1], 26).then(() => { if (S._icElia === L) { L.va = false; L.espera = S.time.now + R(3000, 6000); } });
    }
    ELIA.x = sp.x - a.x; ELIA.y = sp.y - a.y;
  };

  // ================================================================== 3. LA ESCOLTA (Elia te sigue hasta el castillo)
  const FRASES = ['¿Siempre caminás tan rápido? Los caballeros del castillo van a paso de procesión.',
    'Ese molino muele el pan de medio reino. Y en el castillo nadie sabe cómo se llama el molinero.',
    'Mi padre dice que el pueblo no entiende de política. El pueblo entiende de hambre, que es peor.',
    'Mirá esos campos. Ahí está la riqueza de Valcairn, no en la sala del tesoro.',
    'Cuando sea reina voy a abrir las puertas del castillo los domingos. Ya vas a ver.',
    '¿Y vos de dónde sos? No, no me digas. Seguro de algún lugar donde no hay reyes.'];
  const RESP = ['Mm.', '…', 'Puede ser.', 'Eso no se lo digas a tu padre.', '¿Siempre hablás tanto?'];
  const quitarEsc = S => { if (S._icEsc) { try { S._icEsc.sp.destroy(); } catch (e) {} S._icEsc = null; } };
  const ponerEsc = S => {
    quitarEsc(S);
    const s = st(S); if (!s || ic(s) !== 2 || !S.player || !S.textures.exists('npc8_villager')) return;
    const p = pies(S);
    const sp = S.add.sprite(p.x - 24, p.y + 2, 'npc8_villager').setOrigin(0.5, 1).setScale(1.3 * kEsc(S)).setDepth(p.y);
    if (S.anims.exists('npc8_idle')) sp.play('npc8_idle');
    S._icEsc = { sp, habla: S.time.now + R(5000, 8000), camina: false };
  };
  const seguir = (S, time, delta) => {
    const L = S._icEsc; if (!L) return;
    const sp = L.sp; if (!sp.active || !S.player || !S.player.body) { S._icEsc = null; return; }
    if (L.quieto) return;
    const ke = (window.CK_ESCALA_MAPAS && CK_ESCALA_MAPAS.aldeano ? CK_ESCALA_MAPAS.aldeano(S, sp) : null) || 1.3 * kEsc(S); if (Math.abs(sp.scaleX - ke) > 0.01) sp.setScale(ke);   // (v2) al tamaño del héroe en cada mapa (v3: la medida de la gente)
    const b = S.player.body, dt = Math.min(50, delta || 16) / 1000, atras = S.facingDirection === 'left' ? 1 : -1;
    const tx = b.center.x + atras * 22, ty = b.bottom + 2, dx = tx - sp.x, dy = ty - sp.y, d = Math.hypot(dx, dy);
    if (d > 260) sp.setPosition(tx, ty);
    else if (d > 6) {
      const v = Math.min(d * 3.2, d > 60 ? 190 : 110) * dt;
      sp.x += dx / d * v; sp.y += dy / d * v;
      if (Math.abs(dx) > 1) sp.setFlipX(dx < 0);
      if (!L.camina && S.anims.exists('npc8_walk')) { sp.play('npc8_walk', true); L.camina = true; }
    } else if (L.camina) { L.camina = false; if (S.anims.exists('npc8_idle')) sp.play('npc8_idle', true); }
    sp.setDepth(sp.y - 0.5);
    if (time > L.habla && !S.dialogOpen && !S._ckEscena && E()) {
      L.habla = time + R(10000, 16000);
      E().globo(S, sp, UNO(FRASES), 3200, 40);
      if (Math.random() < 0.4) S.time.delayedCall(3500, () => S.player && E().globo(S, S.player, UNO(RESP), 1800));
    }
  };
  const empezarEscolta = S => {
    const L = S._icElia;
    avanzar(S, 2);
    if (L && L.sp && L.sp.active) { S.tweens.killTweensOf(L.sp); S._icEsc = { sp: L.sp, habla: S.time.now + 7000, camina: false }; S._icElia = null; }
    else ponerEsc(S);
  };
  // en el patio del castillo: "subí conmigo a la muralla"
  const alPatio = S => {
    if (S._icVa) return; S._icVa = true;
    const e = E(), L = S._icEsc;
    const sigue = () => { S._icVa = false; aLaMuralla(S); };
    if (e && e.correr && L) e.correr(S, async () => {
      L.sp.setFlipX(S.player.x < L.sp.x);
      await e.globo(S, L.sp, 'Antes de entrar… subí conmigo a la muralla. Quiero mostrarte algo.', 2800, 40);
    }).then(sigue).catch(sigue);
    else sigue();
  };

  // ================================================================== 4. LA MURALLA
  // (v2) desde el patio del castillo se sube a castle.walls (la muralla con el paisaje de fondo); si no, el mapa del Taller
  const aLaMuralla = S => {
    const c = S.currentInterior, pos = { x: 470, y: 268 };
    if (c && c.building && c.building.areas && c.building.areas.walls && !S._doorTransition) {
      S._icLlega = { z: 'castle.walls', fn: () => muralla(S), d: null, t: Date.now() };
      S.switchInteriorArea('walls', pos);
      return;
    }
    viajar(S, 'muralla', pos, null, () => muralla(S));
  };
  const muralla = async S => {
    const e = E(), s = st(S), a = area(S); if (!e || !s || !a || !enMuro(zona(S)) || S._icVa) return;
    S._icVa = true;
    if (ic(s) === 2) { fl(s).ic = 3; S.saveStory && S.saveStory(); }
    const objs = [];
    let el = S._icEsc && S._icEsc.sp;
    if (el && el.active) { S._icEsc = null; el._ckAnim = 'npc8'; objs.push(el); }
    else el = pon(S, objs, 'npc8_villager', 440, 272, { escala: 1.3 });
    try {
      await e.correr(S, async () => {
        await e.camara(S, 500, 236, 700);
        if (el) { await e.caminar(S, el, 530, 236, 34); el.setFlipX(false); }
        await e.esperar(400);
        // (v2, nota 9: "la cinemática donde nos muestra la belleza del reino") la cámara sube despacio al paisaje de detrás de las
        // almenas (castle.walls lo tiene de fondo) mientras Elia habla del reino
        const paisaje = enMuro(zona(S)) && zona(S) === 'castle.walls';
        if (paisaje) { son('ck_viento', 0.35) || son('wind', 0.35); await e.camara(S, 480, 40, 3200); await e.esperar(900); }
        await e.dialogo(S, 'Princesa Elia', ['Desde acá arriba Valcairn parece enorme, ¿no? Los campos, el río, el bosque… hasta las montañas del este.',
          'Mi abuelo decía que la grandeza de un reino se mide por lo que cuida, no por lo que guarda.',
          'Pero la grandeza atrae peligros. Los clanes del este miran estas murallas desde hace años… y no son los únicos que miran.'], 'npc8_villager');
        if (paisaje) await e.camara(S, 500, 226, 1800);
        if (el) el.setFlipX(S.player.x < el.x);
        await e.esperar(400);
        await e.dialogo(S, 'Princesa Elia', ['Mi padre ya no es el mismo. Está obsesionado con un poder del que no quiere hablar: pasa las noches con Sir Gaspar, encerrado con mapas viejos.',
          'Vació el tesoro. Lanzas, escudos negros, mercenarios… y para pagarlos les sacó el grano a las aldeas.',
          'Nadie se lo dice en la cara. Yo tampoco… todavía.'], 'npc8_villager');
        await e.dialogo(S, nombre(S), ['¿Por qué me contás esto a mí?'], S.player.texture.key);
        await e.dialogo(S, 'Princesa Elia', ['Porque vos todavía mirás las cosas de frente. No lo pierdas.',
          'Tengo que irme. Si nos ven juntos acá arriba, mañana lo sabe hasta la cocinera. Gracias por acompañarme.'], 'npc8_villager');
        if (el) { await irse(S, el, 92, 262, 50); el = null; }
        await e.esperar(700);
        const sold = pon(S, objs, 'g_templar_idle', 92, 266, { escala: 1.2, anim: 'g_templar' });
        son('ck_paso_armadura', 0.5);
        if (sold) { await e.caminar(S, sold, 420, 268, 70); sold.setFlipX(false); await e.globo(S, sold, '¡Ahí estás!', 1200); }
        await e.dialogo(S, 'Soldado de la guardia', ['¡Por fin te encuentro! Su Majestad requiere tu presencia en el Salón del Trono.', 'Ahora mismo, dijo. Y no estaba de buen humor.'], 'g_templar_idle');
        if (sold) await irse(S, sold, 92, 262, 70);
      });
    } catch (er) { console.warn('[entre capítulos, muralla]', er); }
    finally { borrar(objs); S._icVa = false; avanzar(S, 4); }
  };

  // ================================================================== 5. EL TRONO: Bruno y el Rey
  const trono2 = async S => {
    const e = E(), s = st(S), a = area(S); if (!e || !s || !a || zona(S) !== ZTRONO || S._icVa) return;
    S._icVa = true;
    const objs = [];
    const bruno = pon(S, objs, 'g_knight_idle', 240, 156, { escala: 1.2, anim: 'g_knight' });
    try { S.placePlayerFeetAt(a.x + 240, a.y + 330); S.player.setFlipX(false); } catch (er) {}
    try {
      await e.correr(S, async () => {
        await e.camara(S, 240, 150, 10);
        await e.esperar(700);
        await e.dialogo(S, 'Capitán Bruno', ['…tres puestos de vigía abandonados en una semana, Majestad.',
          'Las fogatas de los clanes se ven cada noche más cerca del río. Los orcos no se juntan así porque sí: alguien los está empujando.'], 'g_knight_idle');
        await e.dialogo(S, 'Rey Aldric', ['Entonces andá a la frontera, Capitán. Llevá a tus hombres al campamento del bosque y no les saques los ojos de encima.',
          'No quiero una guerra. Quiero saber qué traman.'], 'king_idle');
        await e.dialogo(S, 'Capitán Bruno', ['Como ordene, Majestad.'], 'g_knight_idle');
        await e.camara(S, 240, 250, 700);
        if (bruno) await e.caminar(S, bruno, 240, 292, 50);
        await e.dialogo(S, 'Capitán Bruno', [nombre(S) + '. Justo a quien quería ver.',
          'Unos ojos más en la frontera no me vendrían mal… y una espada como la tuya, menos.', 'Te espero en el campamento del bosque. No tardes.'], 'g_knight_idle');
        await e.dialogo(S, 'Rey Aldric', ['Andá con él. Y volvé entero: este reino no tiene tantos como vos.'], 'king_idle');
        if (bruno) { son('ck_paso_armadura', 0.4); await irse(S, bruno, 240, 560, 70); }
      });
    } catch (er) { console.warn('[entre capítulos, trono]', er); }
    finally { borrar(objs); S._icVa = false; avanzar(S, 5); }
  };

  // ================================================================== 6. EL CAMPAMENTO
  const BRUNO = { x: 884, y: 352 };           // en el caminito delante del fogón del campamento del Rey
  const BR = {
    id: 'ic_bruno', name: 'Capitán Bruno', face: 'g_knight_idle', x: BRUNO.x, y: BRUNO.y, r: 52,
    lines: s => ic(s) === 5
      ? ['Bienvenido al fin del mundo. Recorré el campamento, conocé a los muchachos.', 'Y asomate al portón del este. Quiero que veas con tus propios ojos lo que tenemos enfrente.']
      : ['¿Lo viste? Cenizas, estandartes y fogatas. Esto no es una patrulla: es un ejército juntándose.', 'Hay algo que no me cierra…']
  };
  Object.defineProperty(BR, 'zone', { configurable: true, get() { const S = window.activeGameScene, s = st(S); return s && (ic(s) === 5 || ic(s) === 6) ? ZB : '-'; } });
  STORY_NPCS.unshift(BR);                    // (antes que el arquero del fogón, que está al lado)
  const quitarBruno = S => { if (S._icBruno) { try { S._icBruno.destroy(); } catch (e) {} S._icBruno = null; } };
  const ponerBruno = S => {
    quitarBruno(S);
    const s = st(S); if (!s || (ic(s) !== 5 && ic(s) !== 6) || zona(S) !== ZB || !E()) return;
    S._icBruno = E().actor(S, 'g_knight_idle', BRUNO.x, BRUNO.y, { escala: 1.2, anim: 'g_knight', flip: true }); ajustar(S, S._icBruno, 1.2);
  };
  const PORTON = [1030, 350, 1150, 490];           // al asomarse al portón del este
  const panorama = async S => {
    const e = E(); if (!e || S._icVa) return;
    S._icVa = true;
    try {
      await e.correr(S, async () => {
        await e.camara(S, 1300, 400, 1800);
        son('ck_viento', 0.4) || son('wind', 0.4);
        await e.esperar(800);
        await e.globo(S, S.player, 'Así que esto es la frontera… Cenizas hasta donde se ve.', 2400);
        await e.camara(S, 1380, 330, 1400);
        await e.esperar(900);
        await e.globo(S, S.player, 'Esos estandartes… son de los clanes. Y están cerca.', 2200);
        e.seguir(S);
        await e.esperar(600);
      });
    } catch (er) {}
    finally { S._icVa = false; avanzar(S, 6); }
  };
  // (v2) el portón de estacas de ck_cuarentena.js, corrido como cuando lo abren por orden del Rey
  const abrirPorton = S => {
    try {
      const A = window.CK_CUARENTENA_ARTE, L = S._ckCuar || [], a = area(S); if (!A || !a) return;
      const arr = L.find(o => o && o.active && o.texture && o.texture.key === 'ck_cuar_arriba');
      const abj = L.find(o => o && o.active && o.texture && o.texture.key === 'ck_cuar_abajo');
      if (!arr || !abj) return;
      const H1 = arr.height, H2 = abj.height, y0 = abj.y;
      if (y0 > a.y + A.corte + 2) return;                        // ya está corrido
      S.cameras.main.shake(400, 0.003); son('bridge_move', 0.8, { rate: 0.8 });
      const o = { k: 0 };
      S.tweens.add({ targets: o, k: 1, duration: 1500, ease: 'Sine.easeInOut', onUpdate: () => {
        arr.setCrop(0, 0, arr.width, Math.max(1, H1 - Math.round(o.k * 64)));
        abj.y = y0 + Math.round(o.k * 52); abj.setCrop(0, 0, abj.width, Math.max(1, H2 - Math.round(o.k * 52)));
      }, onComplete: () => son('door_gate', 0.7, { rate: 0.8 }) });
    } catch (e) {}
  };
  // la cinemática grande: Gaspar, el secuestro, los caballeros negros y la marcha
  const animMerc = (S, que) => {
    const k = 'ckmn_' + que, tex = 'mercenario_' + que;
    if (S.anims.exists(k) || !S.textures.exists(tex)) return;
    const n = (typeof ENEMY_TYPES !== 'undefined' && ENEMY_TYPES.mercenario && ENEMY_TYPES.mercenario.frames[que]) || S.textures.get(tex).frameTotal - 1;
    S.anims.create({ key: k, frames: S.anims.generateFrameNumbers(tex, { start: 0, end: Math.max(0, n - 1) }), frameRate: que === 'walk' ? 10 : 6, repeat: -1 });
  };
  const marcha = async S => {
    const e = E(), s = st(S), a = area(S); if (!e || !s || !a || zona(S) !== ZB || S._icVa) return;
    S._icVa = true;
    const objs = [];
    let termino = false;
    try {
      const br = S._icBruno; if (br) { objs.push(br); S._icBruno = null; }
      try { const G = window.CK_GASPAR; G && G.texturas && G.texturas(S); G && G.animar && G.animar(S); } catch (er) {}
      animMerc(S, 'idle'); animMerc(S, 'walk');
      await e.correr(S, async () => {
        const p0 = pies(S);
        await e.camara(S, (p0.x - a.x + BRUNO.x) / 2, (p0.y - a.y + BRUNO.y) / 2 + 20, 600);
        son('ck_caballo', 0.6) || son('ck_paso_armadura', 0.6);
        if (br) await e.globo(S, br, '¿Y eso? Jinetes del castillo…', 1800);
        // Sir Gaspar y tres caballeros negros, por el camino del oeste
        const gas = pon(S, objs, 'ck_gaspar_idle', 560, 424, { escala: 1.2, anim: 'ck_gaspar' });
        const mercs = [[528, 410], [528, 440], [500, 425]].map(([x, y]) => pon(S, objs, 'mercenario_idle', x, y, { escala: 1.2, anim: 'ckmn' }));
        await e.camara(S, 760, 380, 900);
        son('ck_paso_armadura', 0.6, { rate: 0.9 });
        await Promise.all([gas && e.caminar(S, gas, 820, 352, 52)].concat(mercs.map((m, i) => m && e.caminar(S, m, 772 - (i === 2 ? 30 : 0), 340 + i * 26, 52))));
        if (gas) gas.setFlipX(false);
        mercs.forEach(m => m && m.setFlipX(false));
        await e.camara(S, 850, 330, 500);
        await e.dialogo(S, 'Sir Gaspar', ['¡Capitán Bruno! Traigo palabra del Rey.',
          'La princesa Elia desapareció esta tarde. Encontraron su capa rota junto al foso… y huellas de orcos en el barro.',
          'Alguien se llevó a la hija del Rey. Y Su Majestad exige que se la devuelvan con vida.',
          'Necesita a sus soldados más leales en marcha. Esta misma noche.'], 'ck_gaspar_idle');
        await e.globo(S, S.player, '¿Elia? Pero si recién estaba conmigo en la muralla…', 2400);
        if (br) br.setFlipX(true);
        await e.dialogo(S, 'Capitán Bruno', ['¿La princesa? …Por todos los santos.', '¡Sargento! ¡Que formen todos! ¡Lanzas, escudos y arqueros, ya!'], 'g_knight_idle');
        if (br) br.setFlipX(S.player.x < br.x);
        await e.dialogo(S, 'Capitán Bruno', [nombre(S) + ', te necesito a mi lado. Vos la viste hoy: si alguien la va a reconocer entre mil orcos, sos vos.'], 'g_knight_idle');
        if (br) br.setFlipX(true);
        await e.dialogo(S, 'Capitán Bruno', ['¿Y ustedes? Los hombres de Sir Gaspar pelean por el Rey, ¿o no?'], 'g_knight_idle');
        const m0 = mercs.find(Boolean);
        if (m0) await e.globo(S, m0, 'Je.', 900);
        await e.dialogo(S, 'Caballero negro', ['¿Por el Rey? Nosotros peleamos por el que paga.', 'Y hoy Sir Gaspar nos tiene otros trabajos. Suerte con los orcos, viejo.'], 'mercenario_idle');
        await e.dialogo(S, 'Sir Gaspar', ['Mis hombres cuidan el castillo, Capitán. Alguien tiene que hacerlo mientras ustedes… juegan a la guerra.'], 'ck_gaspar_idle');
        son('ck_paso_armadura', 0.5);
        const salen = [gas && irse(S, gas, 520, 424, 60)].concat(mercs.map((m, i) => m && irse(S, m, 500 - i * 10, 410 + i * 14, 60)));
        await e.esperar(900);
        if (br) await e.globo(S, br, '…Cuidar el castillo. Como cuidaron a la princesa.', 2400);
        await Promise.all(salen);
        // Bruno forma a los suyos
        const SOLD = [['g_templar', 760, 470], ['g_templar', 1000, 470], ['g_archer', 720, 300], ['g_templar', 990, 230], ['g_archer', 1040, 330], ['g_templar', 820, 480]];
        const fila = [[930, 392], [930, 424], [960, 408], [900, 408], [960, 440], [900, 440]];
        const sold = SOLD.map(([k, x, y]) => pon(S, objs, k + '_idle', x, y, { escala: 1.2, anim: k }));
        await e.camara(S, 900, 390, 700);
        son('ck_paso_armadura', 0.7, { rate: 0.95 });
        await Promise.all(sold.map((sp, i) => sp && e.caminar(S, sp, fila[i][0], fila[i][1], 64)));
        sold.forEach(sp => sp && sp.setFlipX(true));
        if (br) { await e.caminar(S, br, 860, 404, 50); br.setFlipX(false); }
        await e.dialogo(S, 'Capitán Bruno', ['¡Soldados de Valcairn! La hija del Rey está en manos de los clanes.', 'No sé quién la entregó, ni cómo. Pero sé quién la va a traer de vuelta.', '¡Marchamos a las Tierras Orcas!'], 'g_knight_idle');
        son('ck_grito_soldados', 0.7) || son('ck_murmullo', 0.5, { rate: 1.2 });
        sold.forEach((sp, i) => sp && S.time.delayedCall(i * 120, () => sp.active && e.globo(S, sp, UNO(['¡Por Valcairn!', '¡Por la princesa!', '¡Por el Rey!']), 1400)));
        await e.esperar(1600);
        // la marcha hacia el este: (v2, nota 5 de notas_para_corregir (10).json, "cuando atraviesan los soldados la puerta se
        // abre") los guardias corren el portón de estacas
        abrirPorton(S);
        await e.esperar(700);
        sold.forEach(sp => sp && sp.setFlipX(false));
        if (br) e.caminar(S, br, 1120, 410, 50);
        sold.forEach((sp, i) => sp && e.caminar(S, sp, fila[i][0] + 230, fila[i][1], 50));
        await e.camara(S, 1040, 410, 2200);
        await e.esperar(1400);                                     // (v2) que se los vea cruzar el portón
        S.cameras.main.fadeOut(1200, 0, 0, 0);
        await e.esperar(1300);
        termino = true;
      });
    } catch (er) { console.warn('[entre capítulos, campamento]', er); }
    finally {
      borrar(objs);
      S._icVa = false;
      const f = fl(s);
      f.ic = 7; f.c2 = Math.max(c2(s), 4);
      S.saveStory && S.saveStory();
      S.updateObjective && S.updateObjective();
      // a la batalla del Sendero Orco (ck_batalla_sendero.js y ck_cinematicas_c2.js siguen como siempre)
      viajar(S, 'sendero_orco', { x: 40, y: 262 }, 'Esa misma noche, la guardia del Capitán Bruno marchó hacia las tierras de los clanes…', () => {
        try { S.cameras.main.resetFX(); } catch (er) {}
        // (v2) "Capítulo 2" ya salió en la pantalla negra después del trono (ck_notas_arreglos_14.js)
      });
      if (!termino) try { S.cameras.main.resetFX(); } catch (er) {}
    }
  };

  // ================================================================== 7. EL NORTE DEL ROBLE, en paz
  const VECINOS = [
    { id: 'ic_v1', tex: 'npc5_villager', nom: 'Berta, la lavandera', x: 560, y: 602, flip: false,
      l: ['Volvimos la semana pasada. La casa estaba como la dejamos… menos el techo.', 'Dicen que fue un forastero el que levantó la niebla. ¿Vos sabés quién?'] },
    { id: 'ic_v2', tex: 'npc6_villager', nom: 'Don Anselmo', x: 846, y: 470, flip: false,
      l: ['Tres inviernos sin poder venir a rezarle al santito del cruce. Tres.', 'Al Bosque Embrujado no vuelve nadie. La niebla se quedó a vivir allá.'] },
    { id: 'ic_v3', tex: 'npc10_villager', nom: 'Rufo, el leñador', x: 318, y: 728, flip: true,
      l: ['Los limos salen de los charcos del pantano. Molestan, pero no muerden fuerte.', 'Y los murciélagos bajan del bosque viejo cuando oscurece. Si te sobran ganas de pelear, acá nunca falta con quién.'] },
    { id: 'ic_v4', tex: 'npc7_villager', nom: 'Lucía', x: 1128, y: 722, flip: true,
      l: ['El agua del pozo volvió a ser clara. ¡Clara!', 'Mi abuela dice que el Norte del Roble era el pueblo más lindo del reino. Lo va a volver a ser.'] }
  ];
  VECINOS.forEach(v => {
    const n = { id: v.id, name: v.nom, face: v.tex, x: v.x, y: v.y, r: 34, lines: () => v.l };
    Object.defineProperty(n, 'zone', { configurable: true, get() { const S = window.activeGameScene, s = st(S); return s && nortePaz(s) && S._icNR ? ZNR : '-'; } });
    STORY_NPCS.push(n);
  });
  const quitarNR = S => { (S._icNR || []).forEach(o => { try { o.destroy(); } catch (e) {} }); S._icNR = null; };
  const ponerNR = S => {
    quitarNR(S);
    const s = st(S); if (!s || !nortePaz(s) || zona(S) !== ZNR || !E()) return;
    S._icNR = [];
    VECINOS.forEach((v, i) => {
      if (!S.textures.exists(v.tex)) return;
      const sp = E().actor(S, v.tex, v.x, v.y, { escala: 1.3, flip: v.flip }); ajustar(S, sp, 1.3);
      S._icNR.push(sp);
      S.tweens.add({ targets: sp, angle: i % 2 ? 1.5 : -1.5, duration: 2400 + i * 300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    });
    S._icNRt = S.time.now + 3000;
  };
  const PUNTOS_NR = [[220, 520], [420, 560], [700, 640], [980, 560], [1240, 520], [1300, 680], [160, 680], [620, 330], [900, 330], [1180, 420]];
  const bestiasNR = S => {
    const a = area(S); if (!a || S.time.now < (S._icNRt || 0) || S._ckEscena || S.dialogOpen) return;
    S._icNRt = S.time.now + R(6000, 10000);
    const vivas = S.enemies ? S.enemies.getChildren().filter(e => e.active && !e.isDead && e._icNR).length : 0;
    if (vivas >= 4) return;
    const cam = S.cameras.main.worldView;
    const libres = PUNTOS_NR.map(([x, y]) => [a.x + x, a.y + y]).filter(([x, y]) => !Phaser.Geom.Rectangle.Contains(cam, x, y) && (!S.navIsFree || S.navIsFree(x, y)));
    if (!libres.length) return;
    const [x, y] = UNO(libres), tipo = Math.random() < 0.55 ? 'slime' : 'bat';
    if (typeof ENEMY_TYPES !== 'undefined' && !ENEMY_TYPES[tipo]) return;
    let e = null; try { e = S.spawnEnemy(x, y - 16, tipo); } catch (er) {}
    if (e) { e._icNR = true; e.zone = a.key; }
  };

  // ================================================================== lo que dicen el Rey, Bruno y el mercader mientras dura
  const REY = STORY_NPCS.find(n => n.id === 'king'), CAP = STORY_NPCS.find(n => n.id === 'captain'), MER = STORY_NPCS.find(n => n.id === 'mercader');
  if (REY) {
    const l0 = REY.lines;
    REY.lines = function (s, hero) {
      if (activo(s)) {
        const n = ic(s);
        if (n <= 3) return ['¿Todavía acá? Andá, recorré el reino. Te lo ganaste.', 'Y si ves a Elia por San Roque… no le digas que pregunté.'];
        return ['Bruno ya salió para el campamento del bosque. Andá con él.'];
      }
      return l0.apply(this, arguments);
    };
  }
  if (CAP) {
    const l0 = CAP.lines;
    CAP.lines = function (s, hero) {
      if (activo(s)) return ic(s) <= 3 ? ['El Rey te dio unos días. Aprovechalos: en este oficio el descanso dura poco.'] : ['¡Ya salgo para el campamento! Adelantate, que te alcanzo.'];
      return l0.apply(this, arguments);
    };
  }
  if (MER) {
    const l0 = MER.lines;
    MER.lines = function (s, hero) {
      if (s && ic(s) >= 7 && c2(s) >= 4 && c2(s) <= 8) return c2(s) >= 8
        ? ['¿Trajeron a la princesa de vuelta? Bendito sea. Yo sigo esperando que me devuelvan la carreta.']
        : ['Me quemaron la carreta en el camino del este. Dicen que los orcos llevaban a una muchacha de vestido fino… ¿será cierto lo de la princesa?'];
      if (activo(s)) return ['El bosque ya no es lo que era. De noche se escuchan tambores al este.'];
      return l0.apply(this, arguments);
    };
  }
  const tk0 = P.onTalked;
  P.onTalked = function (id) {
    try {
      const s = st(this);
      if (s && !this._icPasa) {
        if (id === 'ic_elia') { if (ic(s) === 1) empezarEscolta(this); return; }
        if (id === 'ic_bruno') { if (ic(s) === 6) { const S = this; S.time.delayedCall(250, () => marcha(S)); } return; }
        if (/^ic_v\d$/.test(id)) return;
        if (activo(s) && (id === 'king' || id === 'captain' || id === 'mercader')) return;
      }
    } catch (e) { console.warn('[entre capítulos]', e); }
    return tk0.apply(this, arguments);
  };
  const ob0 = P.updateObjective;
  P.updateObjective = function () {
    const r = ob0 ? ob0.apply(this, arguments) : undefined;
    try {
      const s = st(this); if (!activo(s)) return r;
      const t = document.querySelector('#ck-objective .ck-obj-text'); if (!t) return r;
      const n = ic(s);
      t.textContent = n === 5 && zona(this) === ZB ? OBJ_CAMPO : (OBJ[n] || t.textContent);
    } catch (e) {}
    return r;
  };

  // ================================================================== la princesa no está en la corte mientras anda afuera
  // (del trono hasta que vuelve, Capítulo 2 paso 8): la corte del salón (ck_mapas_nuevos.js) la ponía junto al trono
  const princesaFuera = s => !!s && (ic(s) >= 1 || c2(s) >= 1) && c2(s) < 8 && !fl(s).c3;
  const sinPrincesa = S => {
    const s = st(S), a = area(S); if (!princesaFuera(s) || zona(S) !== ZTRONO || !a) return;
    (S._ckCorte || []).forEach(o => { if (o && o.active && o.texture && o.texture.key === 'npc8_villager') o.setVisible(false); });
    a.talkers = (a.talkers || []).filter(t => !(t && Array.isArray(t.lines) && t.lines.some(l => /^Princesa Elia:/.test(l))));
  };

  // ================================================================== enganches
  const dibujar = S => { ponerElia(S); ponerBruno(S); ponerNR(S); sinPrincesa(S); if (st(S) && ic(st(S)) === 2) ponerEsc(S); else quitarEsc(S); };
  const ar0 = P.onAreaShown;
  P.onAreaShown = function () {
    const r = ar0 ? ar0.apply(this, arguments) : undefined;
    try {
      const S = this;
      dibujar(S);
      const L = S._icLlega;
      if (L && zona(S) === L.z) { S._icLlega = null; S.time.delayedCall(450, () => { quitarCartel(L.d); try { L.fn && L.fn(); } catch (e) { console.warn('[entre capítulos]', e); } }); }
      S.time.delayedCall(500, () => S.updateObjective && S.updateObjective());
    } catch (e) { console.warn('[entre capítulos]', e); }
    return r;
  };
  const al0 = P.onVillageShown;
  if (al0) P.onVillageShown = function () {
    const r = al0.apply(this, arguments);
    try { const S = this; quitarElia(S); quitarBruno(S); quitarNR(S); if (st(S) && ic(st(S)) === 2) ponerEsc(S); else quitarEsc(S); } catch (e) {}
    return r;
  };
  const u0 = P.update;
  P.update = function (time, delta) {
    const r = u0.apply(this, arguments);
    try {
      const S = this, s = st(S);
      if (!s || !S.player || !S.gameStarted) return r;
      // partidas en el camino viejo del Capítulo 2 (Rey → Bruno → mercader): al interludio, desde San Roque
      if (!ic(s) && c2(s) >= 1 && c2(s) <= 3 && !fl(s).c3) { fl(s).ic = 1; S.saveStory && S.saveStory(); S.updateObjective && S.updateObjective(); dibujar(S); }
      // un cartel que quedó colgado (si el viaje no llegó)
      if (S._icLlega && Date.now() - S._icLlega.t > 12000) { const L = S._icLlega; S._icLlega = null; quitarCartel(L.d); }
      const libre = !S.dialogOpen && !S._ckEscena && !S._doorTransition && !S._overlay && !S.isDead && !S._icVa && !S._icLlega;
      const z = zona(S), n = ic(s);
      if (listoTrono(s)) {
        if (!libre) S._icT0 = 0;
        else if (!S._icT0) S._icT0 = time;
        else if (time - S._icT0 > 2200) { S._icT0 = 0; alTrono(S); }
      }
      if (S._icElia) pasearElia(S);
      if (S._icEsc) seguir(S, time, delta);
      else if (n === 2 && !S._ckEscena && (S._icEscN = (S._icEscN || 0) + 1) % 60 === 0) ponerEsc(S);
      if (libre && activo(s)) {
        if ((n === 2 || n === 3) && enPatio(z)) alPatio(S);          // (3: la escena de la muralla quedó cortada)
        else if ((n === 2 || n === 3) && enMuro(z)) muralla(S);
        else if (n === 4 && z === ZTRONO) trono2(S);
        else if (n === 5 && z === ZB) {
          const a = area(S), p = pies(S), x = p.x - a.x, y = p.y - a.y;
          if (x > PORTON[0] && x < PORTON[2] && y > PORTON[1] && y < PORTON[3]) panorama(S);
        }
      }
      if (z === ZNR && S._icNR && nortePaz(s)) bestiasNR(S);
    } catch (e) { if (!P._icErr) { P._icErr = 1; console.warn('[entre capítulos]', e); } }
    return r;
  };

  window.CK_ENTRE_CAPITULOS = { activo, nortePaz, alTrono, trono1, muralla, trono2, panorama, marcha, OBJ, VECINOS, BRUNO };
})();
