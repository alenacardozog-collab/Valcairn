'use strict';
/* Misiones y eventos en el panel de PRUEBAS (F4) (22/11, pedido del dueño: "quiero que la sección de pruebas añadas para
   probar eventos del juego como misiones específicas incluyendo sus cinemáticas, como la batalla del capitán Bruno y eso,
   así también puedo hacer notas sobre qué cambiar y qué modificar").
   Una parte nueva arriba del panel, MISIONES Y EVENTOS: se elige un momento de la historia (por capítulo) y "Probar":
   - Arranca una PARTIDA DE PRUEBA (la misma de "Probar un mapa": mientras dura NO SE GUARDA NADA, ni la historia, ni las
     ranuras, ni Urso libre, ni los logros) con la historia puesta justo antes de ese momento (el paso y las banderas que hacen falta),
     nivel 8 (todas las ranuras), 6 corazones, pociones y monedas, y el árbol de habilidades que ya tenías.
   - Lleva al héroe al lugar (de noche si el evento es de noche) y el evento sale solo como en la campaña: la cinemática al
     entrar, o se le habla al personaje (si hace falta hablar, el héroe queda delante y la charla arranca sola). En
     algunos se ayuda un poco: en la Fortaleza se saca a la guardia para que Grushak hable enseguida.
   - Con N se anota como siempre (ck_notas_prueba.js): la nota queda con el mapa y el lugar.
   - "Volver a la práctica" (en PROBAR UN MAPA, abajo) termina la prueba.
   Lo que se puede probar está en EVENTOS (cada uno: capítulo, nombre, qué pasa, la historia, a dónde va y qué hace al
   llegar). Necesita ck_panel_pruebas.js. Borrar su línea de index.html lo saca.
   (23/11, v2) Brumavieja y el Cementerio Real rehechos (la capilla con el diario, el Gran Esqueleto al salir, el Nigromante en el
   Cementerio Real) y los textos de las batallas, la Fosa y la Fortaleza con sus cinemáticas nuevas.
   (23/11, v3) El Capítulo 3 rehecho: el campamento, la emboscada y el ritual, los cuatro lugares del reino en orden, el castillo
   (patio, Gran Salón, aposentos y biblioteca) y la mazmorra con Azrath en el Abismo (con el número de paso nuevo).
   (23/11, v4) El Cementerio Real con las tumbas y las reliquias: dos eventos en vez del Nigromante de antes (las tumbas, y
   las cuatro reliquias ya halladas para ponerlas en el círculo).
   (23/11, v5) El Rey y la llave del portón del norte, el portón con cadena y la emboscada del Norte del Roble (en vez de la de
   Brumavieja de noche).
   (23/11, v6) La emboscada y el ritual del Capítulo 3, al día con ck_capitulo3.js v9 (sólo el texto del evento).
   (23/11, v7) El Camino al Castillo y el castillo infestado, al día con ck_notas_arreglos_5.js y _6.js (sólo el texto).
   (24/11, v8) Dos eventos nuevos del final (ck_final.js): la vuelta con Elia y el juicio del Rey con el FIN.
   (24/11, v9) El medallón de Gorak y el hombre lobo (ck_lobo_medallon.js): trece momentos del Capítulo 2, de la enfermería al
   Sendero por la fuerza; el de Urso queda dentro de esa misión (paso 12).
   (24/11, v10) Los eventos van con los cierres de la historia (sin "todo abierto").
   (24/11, v11) Dos eventos nuevos del Capítulo 2: el patio de la Fortaleza (el medallón se parte, la palanca) y el contingente
   de la Fortaleza (ck_patio_mecanismos.js v2, ck_notas_arreglos_9.js).
   (24/11, v12) Las reliquias de los reyes ahora están en el Bosque Embrujado (ck_reliquias_bosque.js): un evento nuevo para
   buscarlas allá, y los dos del Cementerio Real al día (la voz dice dónde están; el Nigromante sale con su aura).
   (24/11, v13) El final rehecho (ck_final.js v3, ck_final_creditos.js, ck_reino_en_paz.js, ck_azrath_abismo.js): Azrath con
   sus tres partes, el portal de Eloy en la sala del Sello, la vuelta con Bruno, el juicio con el salón lleno y la elección
   (dos eventos: el destierro y el rey humillado), y el reino en paz después del FIN (dos eventos, uno por cada elección).
   (29/11, v14) La emboscada del cruce antes del portón del Bosque, y un evento nuevo: los que rezan en la capilla (los
   acertijos y el Códice).
   (29/11, v15) Siete eventos nuevos entre el Capítulo 1 y el 2 (ck_entre_capitulos.js): el trono con el cristal verde, el
   Norte del Roble en paz, Elia en San Roque, la muralla, Bruno y el Rey, el campamento y el portón, y Gaspar con la marcha.
   Malakar: la descripción con la escena nueva de su muerte (ck_mazmorra_final.js v4).
   (29/11, v16) La muralla con Elia arranca en el patio de verdad del castillo (castle.courtyard) y sube a castle.walls; las
   batallas de Gorvak y de Bruno herido con las cuentas nuevas (200 y 378, ck_batalla_orca.js v7).
   (30/11, v17) El Nigromante sellado en los momentos del Capítulo 1 en adelante (boss_necromancer y el cristal verde: así llega
   la Runa del Hueso) y un evento nuevo: "Afuera del Pueblo Orco: Elia y la vuelta al Rey" (ck_cierre_cap2.js). */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const escena = () => window.activeGameScene || (window.game && game.scene && game.scene.scenes.find(s => s.startCampaign));
  const DIA = 300000, NOCHE = 0.74, MANANA = 0.32;
  const PP = () => window.CK_PANEL_PRUEBAS;
  const vivo = e => e && e.active && !e.isDead;
  const copia = o => JSON.parse(JSON.stringify(o || {}));

  // ------------------------------------------------------------------ la historia de cada momento
  // banderas de una partida nueva con el prólogo hecho, y con el Capítulo 1 terminado
  const PROLOGO = { v2: 1, intro: true, festejo: true, guia: true, entrenado: true, dash: 1, limos: 'hecho' };
  // (los libros de la historia ya leídos y el resumen del capítulo ya visto: si no, se abren solos encima del evento)
  const LEIDOS = { lb_sello: 1, lb_codice: 1 };
  const CAP1 = Object.assign({}, PROLOGO, { boss_necromancer: 1, cristales: { verde: true }, bruma_vecinos: 1, bruma_noche: 1, aby_interrumpe: true, rey_gesto: true, key: true, libro_sello: true, codice: 1, codice_ok: 1, epilogo: 1, fin_visto: true, lecturas: LEIDOS });
  const CAP2 = Object.assign({}, CAP1, { c2: 9, grushak: 1, batalla_orca: { n: 480, g: 1, fin: 1, escaleras: 1 }, col: { capturado: true, ronda: 3, libre: true }, cristales: { verde: true, rojo: true, entregados: true }, expulsado: true });
  const con = (base, mas) => Object.assign(copia(base), copia(mas));
  // (v9) después de la batalla de Bruno (paso 5): la base de los momentos del medallón
  const B5 = con(CAP1, { c2: 5, batalla_orca: { n: 480, g: 1, fin: 1, escaleras: 1 } });
  // (v3) el reino limpio (los cuatro lugares del Capítulo 3) y el castillo limpio (sus cuatro lugares)
  const INF_LIMPIO = { 'ed_san_roque.main': { g: [], m: [], s: 20, x: 0, ok: true }, 'ed_camino_al_castillo.main': { g: [], m: [], s: 0, x: 0, ok: true },
    village: { g: [], m: [], s: 20, x: 0, ok: true }, 'ed_campos_del_roble.main': { g: [], m: [], s: 20, x: 0, ok: true } };
  const CASTILLO_LIMPIO = { patio: { m: [], ok: true }, jardin: { m: [], ok: true }, muro: { m: [], ok: true }, armas: { m: [], ok: true } };
  // hablar con alguien de la historia (STORY_NPCS): el héroe queda delante y arranca la charla
  const hablar = (id, ms) => S => S.time.delayedCall(ms || 700, () => {
    try {
      if (typeof STORY_NPCS === 'undefined') return;
      const z = S.currentZoneKey(), n = STORY_NPCS.find(q => q.id === id && q.zone === z && q.x > -9000);
      if (!n) return;
      const c = S.currentInterior, ox = c ? c.area.x : 0, oy = c ? c.area.y : 0;
      poner(S, ox + n.x, oy + n.y + Math.min(26, (n.r || 40) * 0.5));
      S.time.delayedCall(250, () => { if (!S.dialogOpen && !S._ckEscena) S.interact(); });
    } catch (e) { console.warn('[pruebas eventos]', e); }
  });
  const poner = (S, x, y) => { try { S._areaSwitchHold = false; if (S.placePlayerFeetAt) S.placePlayerFeetAt(x, y); else S.player.body.reset(x, y); } catch (e) {} };
  // (v13) las siete runas ya descifradas (si no, el cartel de la runa sale encima de las escenas del final)
  const RUNAS_TODAS = { hueso: 1, lava: 1, reyes: 1, sangre: 1, fragua: 1, luz: 1, pilar: 1 };
  const enArea = (x, y) => S => { const c = S.currentInterior; if (c) poner(S, c.area.x + x, c.area.y + y); };
  // en la mazmorra: la llegada por el portal ya pasó; cuando no hay escena, el héroe a la arena del Sello
  const alSello = S => { const t0 = S.time.now, ev = S.time.addEvent({ delay: 200, loop: true, callback: () => { if (S._ckEscena && S.time.now - t0 < 15000) return; ev.remove(); enArea(720, 230)(S); } }); };
  const sinGuardia = S => S.time.delayedCall(1500, () => {
    (S.enemies ? S.enemies.getChildren().slice() : []).forEach(e => { if (vivo(e) && !e._c2Jefe && e.zone === S.currentZoneKey()) try { if (e.hpBar) e.hpBar.destroy(); e.destroy(); } catch (er) {} });
  });

  // [capítulo, nombre, qué pasa / cómo se prueba, historia {step, flags}, adónde (como en PROBAR UN MAPA), zona de llegada, noche, al llegar]
  const EVENTOS = [
    { c: 'Capítulo 1', n: 'El arranque: la fiesta del pueblo y la taberna', d: 'De noche en la aldea: fogón, fuegos artificiales, el tabernero los lleva a la taberna, el brindis, pasa la noche y Pipo despierta al héroe y lo guía hasta el Rey (son varias escenas seguidas: para cortarlas, "Volver a la práctica").',
      h: { step: 0, flags: { v2: 1 } }, ir: '_aldea', z: 'village', noche: true,
      luego: S => S.time.delayedCall(600, () => { try { const I = window.CK_INTRO, PR = window.CK_PROLOGO; if (PR && PR.trasIntro) PR.trasIntro(S, (I && I.despertar) || (() => {})); } catch (e) { console.warn(e); } }) },
    { c: 'Capítulo 1', n: 'El entrenamiento con el Capitán Bruno', d: 'En el Patio de Armas: Bruno lo lleva al campo de práctica (golpes, combo, paso rápido, correr, limos y la charla final).',
      h: { step: 1, flags: { v2: 1, intro: true, festejo: true, guia: true } }, ir: '@castle:training', z: 'castle.training', luego: hablar('captain', 900) },
    { c: 'Capítulo 1', n: 'La noche de los limos (la Limo madre)', d: 'De noche en el Camino al Castillo: tres oleadas de limos y la Limo madre; al final Pipo trae el mensaje de Bruno.',
      h: { step: 2, flags: con(PROLOGO, { limos: 'pendiente' }) }, ir: 'camino_al_castillo', z: 'ed_camino_al_castillo.main', noche: true, luego: S => S.time.delayedCall(500, () => enArea(640, 420)(S)) },
    { c: 'Capítulo 1', n: 'Los aldeanos desaparecidos (Campos del Roble)', d: 'Juana, Nina y Don Rufino en los Campos: se habla con T a cada uno (la marca dorada sobre el más cercano).',
      h: { step: 2, flags: con(PROLOGO) }, ir: 'campos_del_roble', z: 'ed_campos_del_roble.main' },
    // (23/11, v5) el Rey después de los desaparecidos y la emboscada en el Norte del Roble (ck_norte_roble.js, ck_brumavieja.js v2)
    // (29/11) la emboscada del cruce va antes del portón al Bosque (nota 5 de notas_para_corregir (9).json; ck_brumavieja.js v3, ck_norte_roble.js v3)
    { c: 'Capítulo 1', n: 'El Rey y la llave del portón del norte', d: 'Con los tres desaparecidos a salvo: Bruno manda a contarle al Rey; el Rey da la llave del portón del norte y el permiso de investigar. Después, Bruno y el Maestre Eloy como siempre.',
      h: { step: 3, flags: con(PROLOGO, { desap: { juana: 1, nico: 1, rufino: 1 } }) }, ir: 'salon_del_trono_3', z: 'ed_salon_del_trono_3.main', luego: hablar('king', 1200) },
    { c: 'Capítulo 1', n: 'La emboscada del Norte del Roble', d: 'Les habló antes de tener la llave y vuelve con la llave del Rey: en el cruce, Marta, Ciro y Doña Inés se acercan ("Quedate con nosotros…"), se transforman en esqueletos y suben seis más. Recién después se abre el portón al Bosque.',
      h: { step: 4, flags: con(PROLOGO, { desap: { juana: 1, nico: 1, rufino: 1 }, rey_norte: true, bruma_vecinos: { bv_marta: true } }) }, ir: 'norte_del_roble', z: 'ed_norte_del_roble.main',
      luego: S => S.time.delayedCall(700, () => enArea(800, 480)(S)) },
    { c: 'Capítulo 1', n: 'El portón del norte (cadena y candado)', d: 'En el Norte del Roble, con la llave del Rey y la emboscada del cruce ya hecha: al acercarse al portón la cadena se abre y se pasa al Bosque Embrujado (sin la llave o antes de la emboscada, no se pasa).',
      h: { step: 3, flags: con(PROLOGO, { desap: { juana: 1, nico: 1, rufino: 1 }, rey_norte: true, h: 'eloy', bruma_vecinos: 1, bruma_noche: 1 }) }, ir: 'norte_del_roble', z: 'ed_norte_del_roble.main', luego: S => S.time.delayedCall(600, () => enArea(743, 200)(S)) },
    { c: 'Capítulo 1', n: 'Aby interrumpe (vuelta a la aldea)', d: 'Después de la emboscada del Norte del Roble: al volver a la aldea llega Aby corriendo (si jugás con Aby, la escena la hace Lancent).',
      h: { step: 5, flags: con(PROLOGO, { bruma_vecinos: 1, bruma_noche: 1 }) }, ir: '_aldea', z: 'village' },
    // (23/11, v2) Brumavieja y el Cementerio Real rehechos (ck_brumavieja_historia.js, notas 33 a 35)
    { c: 'Capítulo 1', n: 'La capilla: los muertos y el diario de Varek (Brumavieja)', d: 'Al acercarse a la capilla los muertos se levantan a cuidarla; vencidos, la puerta cede (T para entrar) y adentro brilla el diario de Varek.',
      h: { step: 5, flags: con(PROLOGO, { bruma_vecinos: 1, bruma_noche: 1, aby_interrumpe: true, libro_sello: true, lecturas: { lb_sello: 1 } }) }, ir: '@ruins', z: 'ruins.village',
      luego: S => S.time.delayedCall(600, () => { const c = window.CK_CAPILLA || { x: 522, y: 220 }; enArea(c.x, c.y + 170)(S); }) },
    // (29/11) los que rezan en la capilla: los acertijos y el Códice (ck_capilla_acertijos.js, nota 7 de notas_para_corregir (9).json)
    { c: 'Capítulo 1', n: 'Los que rezan: los acertijos y el Códice (capilla)', d: 'Adentro de la capilla de Brumavieja: tres fantasmas delante del altar dicen un acertijo cada uno; se contesta en orden (si se erra, desde el principio) y aparece el Códice de las Brumas sobre la piedra del altar.',
      h: { step: 5, flags: con(PROLOGO, { bruma_vecinos: 1, bruma_noche: 1, aby_interrumpe: true, libro_sello: true, lecturas: { lb_sello: 1 }, bv: { capilla: true } }) }, ir: 'capilla_brumavieja', z: 'ed_capilla_brumavieja.main' },
    { c: 'Capítulo 1', n: 'El Gran Esqueleto (al salir de la capilla)', d: 'Con el diario leído, al salir de la capilla el Gran Esqueleto sube de la tierra frente a la escalinata (con el doble de vida) y lleva la llave del Cementerio Real.',
      h: { step: 5, flags: con(PROLOGO, { bruma_vecinos: 1, bruma_noche: 1, aby_interrumpe: true, libro_sello: true, lecturas: { lb_sello: 1, lb_diario_varek: 1 }, bv: { capilla: true, libro: true } }) },
      ir: '@ruins', z: 'ruins.village', luego: S => S.time.delayedCall(300, () => { const c = window.CK_CAPILLA || { x: 522, y: 220 }; enArea(c.x, c.y)(S); }) },
    // (23/11, v4) el Cementerio Real con las tumbas y las cuatro reliquias (ck_brumavieja_historia.js v3, nota 5)
    { c: 'Capítulo 1', n: 'El Cementerio Real: la voz de Varek y el círculo', d: 'Sin bestias, la voz de Varek (que se burla y dice dónde escondió las reliquias de los reyes: dos en el Bosque Embrujado, una bajo el banco de Aldemar y una en la capilla de Brumavieja) y el círculo grabado del piso que titila. Sin las cuatro reliquias, el círculo no responde.',
      h: { step: 6, flags: con(PROLOGO, { bruma_vecinos: 1, bruma_noche: 1, aby_interrumpe: true, key: true, libro_sello: true, lecturas: { lb_sello: 1, lb_diario_varek: 1 }, bv: { capilla: true, libro: true } }) },
      ir: 'cementerio_real', z: 'ed_cementerio_real.main', luego: S => S.time.delayedCall(600, () => enArea(718, 530)(S)) },
    { c: 'Capítulo 1', n: 'Las reliquias de los reyes (Bosque Embrujado)', d: 'Después de oír a Varek: los lugares echan chispas verdes. En el Bosque: T en el tocón hueco (arañitas y la corona) y pisar el centro del anillo de hongos (esqueletos y murciélagos; el anillo). Las otras dos (29/11): en el Cementerio, T en el banco roto de Aldemar (Sir Rodrik, el guardián; la espada) y en la capilla de Brumavieja, T en el banco del medio (el nene fantasma; el sonajero). Cada reliquia se junta pasándole por encima.',
      h: { step: 6, flags: con(PROLOGO, { bruma_vecinos: 1, bruma_noche: 1, aby_interrumpe: true, key: true, libro_sello: true, lecturas: { lb_sello: 1, lb_diario_varek: 1 }, bv: { capilla: true, libro: true, voz1: true } }) },
      ir: 'bosque_embrujado', z: 'ed_bosque_embrujado.main' },
    { c: 'Capítulo 1', n: 'El Nigromante (las cuatro reliquias en el círculo)', d: 'Con las cuatro reliquias: al pisar el círculo cada una se enciende y vuela a la estatua de su rey, las estatuas largan un rayo verde al centro, la voz grita, tres rayos y el Nigromante con seis esqueletos. Primera parte: el aura lo hace inmortal, se queda en el medio y le giran cuatro estelas; las reliquias de las estatuas se rompen a golpes (cada una le saca un octavo y apaga una estela). Con las cuatro rotas: media vida, se mueve, pega de cerca, las manos de la tumba y el golpe de tierra. Al sellarlo, el cristal verde queda en el piso.',
      h: { step: 6, flags: con(PROLOGO, { bruma_vecinos: 1, bruma_noche: 1, aby_interrumpe: true, key: true, libro_sello: true, lecturas: { lb_sello: 1, lb_diario_varek: 1 }, bv: { capilla: true, libro: true, voz1: true, halladas: { corona: 1, anillo: 1, espada: 1, sonajero: 1 } } }) },
      ir: 'cementerio_real', z: 'ed_cementerio_real.main', luego: S => S.time.delayedCall(900, () => enArea(719, 450)(S)) },

    // (29/11, v15) entre el Capítulo 1 y el 2 (ck_entre_capitulos.js): del trono a la marcha
    { c: 'Capítulo 2', n: 'Entre capítulos: el Salón del Trono (con el cristal verde)', d: 'Con el Nigromante sellado y el cristal verde juntado: "…se terminó", el cartel negro y en el Salón del Trono el héroe le cuenta al Rey; Eloy se lleva el Códice; "¿y Elia?", un guardia: "otra vez subió al norte, a San Roque"; "por ahora quedás libre". Después, la pantalla del fin del Capítulo 1.',
      h: { step: 7, flags: con(PROLOGO, { bruma_vecinos: 1, bruma_noche: 1, aby_interrumpe: true, rey_gesto: true, key: true, libro_sello: true, codice: 1, boss_necromancer: 1, cristales: { verde: true }, lecturas: LEIDOS }) }, ir: 'cementerio_real', z: 'ed_cementerio_real.main' },
    { c: 'Capítulo 2', n: 'Entre capítulos: el Norte del Roble en paz', d: 'Después del trono: cuatro vecinos de vuelta en sus casas (la lavandera, el del santito, el leñador, la del pozo) y limos y murciélagos que salen de a poco, hasta cuatro a la vez.',
      h: { step: 8, flags: con(CAP1, { c2: 1, ic: 1 }) }, ir: 'norte_del_roble', z: 'ed_norte_del_roble.main' },
    { c: 'Capítulo 2', n: 'Entre capítulos: Elia en San Roque', d: 'La princesa anda por San Roque (del pozo al puente); con T habla del reino, de cómo se lo imagina y de lo ingenuo que sos, y te pide que la acompañes: te sigue.',
      h: { step: 8, flags: con(CAP1, { c2: 1, ic: 1 }) }, ir: 'san_roque', z: 'ed_san_roque.main', luego: hablar('ic_elia', 1500) },
    { c: 'Capítulo 2', n: 'Entre capítulos: la muralla con Elia', d: 'Con Elia siguiéndote, al entrar al Patio del Castillo: "subí conmigo a la muralla"; en la muralla (la del paisaje) la cámara sube a las montañas y al valle; Elia habla de la grandeza y los peligros, de su padre obsesionado con un poder y del tesoro vacío, y se va; un soldado: te esperan en el trono.',
      h: { step: 8, flags: con(CAP1, { c2: 1, ic: 2 }) }, ir: '@castle:courtyard', z: 'castle.courtyard' },
    { c: 'Capítulo 2', n: 'Entre capítulos: Bruno y el Rey (el trono)', d: 'En el Salón del Trono: Bruno le cuenta al Rey que los orcos se mueven raro; el Rey lo manda a la frontera; Bruno te pide que vayas al campamento.',
      h: { step: 8, flags: con(CAP1, { c2: 1, ic: 4 }) }, ir: 'salon_del_trono_3', z: 'ed_salon_del_trono_3.main' },
    { c: 'Capítulo 2', n: 'Entre capítulos: el campamento y el portón del este', d: 'En el Bosque de la Frontera: Bruno junto al fogón del campamento; al asomarte al portón del este la cámara muestra el otro lado (cenizas y estandartes de los clanes).',
      h: { step: 8, flags: con(CAP1, { c2: 1, ic: 5 }) }, ir: 'bosque_de_la_frontera', z: 'ed_bosque_de_la_frontera.main', luego: S => S.time.delayedCall(900, () => enArea(1080, 424)(S)) },
    { c: 'Capítulo 2', n: 'Entre capítulos: Gaspar, el secuestro y la marcha', d: 'En el campamento: llega Sir Gaspar con caballeros negros (secuestraron a la princesa, el Rey la quiere viva); Bruno pide ayuda; los caballeros negros no van; Bruno forma a los suyos y marchan: la batalla del Sendero Orco.',
      h: { step: 8, flags: con(CAP1, { c2: 1, ic: 6 }) }, ir: 'bosque_de_la_frontera', z: 'ed_bosque_de_la_frontera.main', luego: hablar('ic_bruno', 1200) },
    { c: 'Capítulo 2', n: 'La batalla con el Capitán Bruno (Sendero Orco)', d: 'La línea entra marchando, Bruno arenga, la horda se junta del otro lado de la grieta, "¡por Valcairn y por el Rey!", los soldados tienden las escaleras y empieza la batalla. Arriba, la cuenta de orcos caídos.',
      h: { step: 8, flags: con(CAP1, { c2: 4, batalla_orca: { n: 0, g: 0, fin: 0 } }) }, ir: 'sendero_orco', z: 'ed_sendero_orco.main' },
    { c: 'Capítulo 2', n: 'La batalla: Gorvak y sus legiones (Afueras)', d: 'Con 200 orcos caídos: Bruno al frente, "¡alto!", la horda se abre para Gorvak, que salta sobre la línea y voltea a todos; su presentación y la pelea. Las catapultas orcas tiran piedras (la sombra marca dónde caen).',
      h: { step: 8, flags: con(CAP1, { c2: 4, batalla_orca: { n: 200, g: 0, fin: 0, escaleras: 1 } }) }, ir: 'afueras_orcas', z: 'ed_afueras_orcas.main' },
    { c: 'Capítulo 2', n: 'La batalla: Bruno cae herido (retirada)', d: 'A 378 orcos caídos: vencé dos más y Bruno cae herido; retirada.',
      h: { step: 8, flags: con(CAP1, { c2: 4, batalla_orca: { n: 378, g: 1, fin: 0, escaleras: 1 } }) }, ir: 'afueras_orcas', z: 'ed_afueras_orcas.main' },
    // (24/11, v9) el medallón de Gorak y el hombre lobo (ck_lobo_medallon.js)
    { c: 'Capítulo 2', n: 'El medallón de Gorak (la enfermería)', d: 'De noche, en la enfermería del Patio de Armas: el Padre Oswin cura a Bruno, llega Gorak (su informante) y te da el medallón de los mensajeros del Caudillo; salís con Bruno al patio del castillo y se va a ver al Rey.',
      h: { step: 8, flags: con(B5, { lb: 1 }) }, ir: '@castle:training', z: 'castle.training', noche: true },
    { c: 'Capítulo 2', n: 'La fiesta en la taberna y el medallón robado', d: 'De noche en la Taberna del Roble: Juana, Nina y Don Rufino te agradecen, el brindis, la payada y alguien con capucha en el rincón; a la mañana el medallón no está.',
      h: { step: 8, flags: con(B5, { lb: 3, medallon: true }) }, ir: 'taberna_2', z: 'ed_taberna_2.main', noche: true },
    { c: 'Capítulo 2', n: 'El tabernero: el lobo en dos patas', d: 'A la mañana: el tabernero cuenta del forastero con capucha y de lo que vio Doña Rosa al alba.',
      h: { step: 8, flags: con(B5, { lb: 4, medallon: false }) }, ir: 'taberna_2', z: 'ed_taberna_2.main', luego: hablar('tabernero', 1200) },
    { c: 'Capítulo 2', n: 'Bruno en el patio del castillo (el estandarte)', d: 'Las pistas (la lavandera de la aldea, el soldado del puente) y Bruno en el patio: el intruso de los hombres bestia en San Roque; al irte, "¡esperá!": el estandarte de la guardia.',
      h: { step: 8, flags: con(B5, { lb: 5, medallon: false }) }, ir: '@castle:courtyard', z: 'castle.courtyard', luego: hablar('bruno_lb', 1200) },
    { c: 'Capítulo 2', n: 'San Roque: el aldeano asustado', d: 'Recién pasó algo con hocico, corriendo en dos patas y con algo en las patas: se fue para el camino de la frontera.',
      h: { step: 8, flags: con(B5, { lb: 6, medallon: false, estandarte: true }) }, ir: 'san_roque', z: 'ed_san_roque.main', luego: hablar('lb_roque', 1200) },
    { c: 'Capítulo 2', n: 'El campamento: el lobo salta la empalizada', d: 'En el campamento del Bosque de la Frontera: la capucha camina hacia el portón, se revela, salta la empalizada y el sargento te frena hasta ver el estandarte.',
      h: { step: 8, flags: con(B5, { lb: 7, medallon: false, estandarte: true, lb_paso: 1 }) }, ir: 'bosque_de_la_frontera', z: 'ed_bosque_de_la_frontera.main' },
    { c: 'Capítulo 2', n: 'Tierras Orcas: el lobo huye y atacan los orcos', d: 'El lobo cruza corriendo y se va al norte; suena el cuerno y seis orcos atacan. Al vencerlos: elegí el camino.',
      h: { step: 8, flags: con(B5, { lb: 8, medallon: false, estandarte: true, lb_paso: 1 }) }, ir: 'tierras_orcas', z: 'ed_tierras_orcas.main' },
    { c: 'Capítulo 2', n: 'La elección: el aviso antes de ir por la fuerza', d: 'Junto a la salida del este de las Tierras: al pasar sale el aviso (si seguís, no hay misión del medallón). "Seguir por la fuerza" o "Volver".',
      h: { step: 8, flags: con(B5, { lb: 9, medallon: false, estandarte: true, lb_paso: 1 }) }, ir: 'tierras_orcas', z: 'ed_tierras_orcas.main', luego: S => S.time.delayedCall(700, () => enArea(880, 136)(S)) },
    { c: 'Capítulo 2', n: 'El Claro: la manada contra los orcos', d: 'El lobo entra a la cueva; llegan los orcos que te seguían; un rugido y la manada se les tira encima; después la manada va por vos.',
      h: { step: 8, flags: con(B5, { lb: 9, medallon: false, estandarte: true, lb_paso: 1 }) }, ir: 'claro_de_las_bestias', z: 'ed_claro_de_las_bestias.main' },
    { c: 'Capítulo 2', n: 'La cueva: el lobo se pierde en la oscuridad', d: 'En las Galerías: el lobo mira atrás, aúlla y se pierde en lo oscuro, hacia la guarida.',
      h: { step: 8, flags: con(B5, { lb: 11, medallon: false, estandarte: true, lb_paso: 1 }) }, ir: 'cueva_galerias', z: 'ed_cueva_galerias.main' },
    { c: 'Capítulo 2', n: 'La Fosa: el lobo devuelve el medallón', d: 'Con Garra Negra vencido y Urso libre: un ruido detrás del nido, el lobo sale temblando y te devuelve el medallón.',
      h: { step: 8, flags: con(B5, { lb: 12, medallon: false, estandarte: true, lb_paso: 1, oso: 3, oso_llave: 1, oso_garra: 1 }) }, ir: 'cueva_fosa', z: 'ed_cueva_fosa.main', luego: S => S.time.delayedCall(700, () => enArea(470, 420)(S)) },
    { c: 'Capítulo 2', n: 'Con el medallón: los orcos te dejan pasar', d: 'En el Sendero Orco con el medallón: los orcos miran, alguno dice algo, y nadie ataca (igual en las Afueras y el Pueblo, hasta Gorak).',
      h: { step: 8, flags: con(B5, { lb: 13, medallon: true, estandarte: true, lb_paso: 1 }) }, ir: 'sendero_orco', z: 'ed_sendero_orco.main' },
    { c: 'Capítulo 2', n: 'Por la fuerza: el Sendero en pie de guerra', d: 'Sin el medallón: la tropa del Sendero (siete); no se pasa a las Afueras hasta limpiarlo (igual las Afueras y el Pueblo).',
      h: { step: 8, flags: con(B5, { lb: 20, lbc: 'fuerza', medallon: false, estandarte: true, lb_paso: 1 }) }, ir: 'sendero_orco', z: 'ed_sendero_orco.main' },
    { c: 'Capítulo 2', n: 'Urso: la jaula y Garra Negra (la Fosa)', d: 'Con la llave de hueso: T en la jaula, Urso sale, el rugido lejano y los pasos; los ojos de Garra Negra entre las sombras, el dash, el aullido y su cartel; se pelea con Urso al lado.',
      h: { step: 8, flags: con(CAP1, { c2: 5, batalla_orca: { n: 480, g: 1, fin: 1, escaleras: 1 }, oso: 2, oso_llave: 1, lb: 12, estandarte: true, lb_paso: 1 }) }, ir: 'cueva_fosa', z: 'ed_cueva_fosa.main', luego: S => S.time.delayedCall(700, () => enArea(226, 640)(S)) },
    // (24/11, v11, notas 25 a 30 de notas_para_corregir (7).json) el patio rehecho y el contingente de la Fortaleza
    { c: 'Capítulo 2', n: 'El patio de la Fortaleza: el medallón se parte', d: 'Con el medallón: los orcos no atacan; T con los guardias de la puerta grande: el medallón se resbala y se parte, trancan la puerta, abajo una tropa ve la puerta del cuartel trancada y sale a buscarte. Hay que romper la barricada del paso, la valla del rincón y la cornamenta: detrás, la palanca.',
      h: { step: 8, flags: con(CAP1, { c2: 6, batalla_orca: { n: 480, g: 1, fin: 1, escaleras: 1 }, lb: 13, medallon: true, estandarte: true, fo: {}, col: { capturado: false, ronda: 0, libre: false } }) }, ir: 'patio_fortaleza_orca', z: 'ed_patio_fortaleza_orca.main' },
    { c: 'Capítulo 2', n: 'La Fortaleza: el contingente de jinetes y huargos', d: 'En la Fortaleza Orca: un contingente de jinetes orcos, huargos y orcos en la entrada; la escalera del trono queda cerrada ("¡Primero, mis guerreros!") hasta limpiarlo; después, Grushak habla y te capturan.',
      h: { step: 8, flags: con(CAP1, { c2: 6, batalla_orca: { n: 480, g: 1, fin: 1, escaleras: 1 }, fo: { alarma: 1, buscan: 1, escondite: 1, abierta: 1 }, col: { capturado: false, ronda: 0, libre: false } }) }, ir: 'fortaleza_orca', z: 'ed_fortaleza_orca.main' },
    { c: 'Capítulo 2', n: 'La Fortaleza: Grushak te captura', d: 'En la Fortaleza Orca (se saca a la guardia sola): Grushak, parado delante del trono, habla, muestra a la princesa y te rodean sus orcos.',
      h: { step: 8, flags: con(CAP1, { c2: 6, batalla_orca: { n: 480, g: 1, fin: 1, escaleras: 1 } }) }, ir: 'fortaleza_orca', z: 'ed_fortaleza_orca.main', luego: sinGuardia },
    { c: 'Capítulo 2', n: 'El Coliseo: las tres rondas', d: 'Grushak en la tribuna con Elia; presenta a Gorvak, después a Ulrak y Colmillo y después a Kragmor.',
      h: { step: 8, flags: con(CAP1, { c2: 6, batalla_orca: { n: 480, g: 1, fin: 1, escaleras: 1 }, col: { capturado: true, ronda: 0, libre: false } }) }, ir: 'coliseo_orco', z: 'ed_coliseo_orco.main' },
    { c: 'Capítulo 2', n: 'El Coliseo: Grushak salta a la arena', d: 'Después de la tercera ronda: Grushak se enfurece, salta de la tribuna y pelea; al caer, sus últimas palabras.',
      h: { step: 8, flags: con(CAP1, { c2: 6, batalla_orca: { n: 480, g: 1, fin: 1, escaleras: 1 }, col: { capturado: true, ronda: 3, libre: false } }) }, ir: 'coliseo_orco', z: 'ed_coliseo_orco.main' },
    { c: 'Capítulo 2', n: 'Afuera del Pueblo Orco: Elia y la vuelta al Rey', d: 'Al salir del coliseo: Elia no se entiende (habla la lengua rara), pantalla negra y el Gran Salón: el Rey se enoja y la manda a sus aposentos; sigue la expulsión.',
      h: { step: 8, flags: con(CAP1, { c2: 8, grushak: 1, escolta: true, batalla_orca: { n: 480, g: 1, fin: 1, escaleras: 1 }, col: { capturado: true, ronda: 3, libre: true }, cristales: { verde: true, rojo: true } }) }, ir: 'tierras_orcas', z: 'ed_tierras_orcas.main' },
    { c: 'Capítulo 2', n: 'La expulsión (el Rey y Sir Gaspar)', d: 'Al hablarle al Rey con el capítulo cerrado: Gaspar pide las piedras, los mercenarios te rodean y te echan del castillo.',
      h: { step: 8, flags: con(CAP1, { c2: 8, grushak: 1, batalla_orca: { n: 480, g: 1, fin: 1, escaleras: 1 }, col: { capturado: true, ronda: 3, libre: true }, cristales: { rojo: true } }) }, ir: 'salon_del_trono_3', z: null, luego: hablar('king', 1200) },

    // (23/11, v3) el Capítulo 3 rehecho (ck_capitulo3.js v8, ck_capitulo3_castillo.js, ck_mazmorra_lava.js)
    { c: 'Capítulo 3', n: 'El campamento de Bruno', d: 'Bruno espera en el camino del Bosque de la Frontera y habla del Rey traidor; al terminar la charla, de noche, sigue la emboscada.',
      h: { step: 8, flags: con(CAP2, { c3: 1 }) }, ir: 'bosque_de_la_frontera', z: 'ed_bosque_de_la_frontera.main', luego: hablar('bruno_c3', 2200) },
    { c: 'Capítulo 3', n: 'La emboscada y el ritual del monolito', d: 'De noche junto al fogón: los caballeros negros de Gaspar salen de las carpas y voltean a los soldados; se pelea con Bruno hasta caer (32 s) mientras los soldados de la cuarentena pelean y caen; atados, el ritual: la verde, la roja y la gema de la corona se juntan, el monolito despierta (cinco latidos), el portal se lleva a Elia, la columna de luz, el claro en llamas y las tres oleadas desde portales del campamento.',
      h: { step: 8, flags: con(CAP2, { c3: 2 }) }, ir: 'bosque_de_la_frontera', z: 'ed_bosque_de_la_frontera.main', noche: true },
    { c: 'Capítulo 3', n: 'El reino en llamas: San Roque (el primero)', d: 'Llegan con Bruno (la cámara muestra a los demonios cazando a la gente): Gromm, los demonios y unos 40 vecinos que corren a las casas; hay que salvar 15 y con 26 muertos se vuelve a entrar al pueblo.',
      h: { step: 8, flags: con(CAP2, { c3: 3, infierno: true }) }, ir: 'san_roque', z: 'ed_san_roque.main' },
    { c: 'Capítulo 3', n: 'El reino en llamas: el Camino al Castillo', d: 'Con San Roque limpio: cada soldado de Bruno sale a pelear con un demonio (la cámara lo recorre), tres caballeros negros pelean frente al portón (alzado) y Fauces sale en el cruce de abajo.',
      h: { step: 8, flags: con(CAP2, { c3: 3, infierno: true, inf: { 'ed_san_roque.main': { g: [], m: [], s: 20, x: 0, ok: true } } }) }, ir: 'camino_al_castillo', z: 'ed_camino_al_castillo.main' },
    { c: 'Capítulo 3', n: 'El reino en llamas: la Aldea', d: 'Con San Roque y el Camino limpios: Seravel, los demonios y los 20 vecinos.',
      h: { step: 8, flags: con(CAP2, { c3: 3, infierno: true, inf: { 'ed_san_roque.main': { g: [], m: [], s: 20, x: 0, ok: true }, 'ed_camino_al_castillo.main': { g: [], m: [], s: 0, x: 0, ok: true } } }) }, ir: '_aldea', z: 'village' },
    { c: 'Capítulo 3', n: 'El reino en llamas: los Campos (el último)', d: 'Con los otros tres limpios: Taurax, el último jefe, y los 20 vecinos. Al terminar, el portón del castillo se abre.',
      h: { step: 8, flags: con(CAP2, { c3: 3, infierno: true, inf: { 'ed_san_roque.main': { g: [], m: [], s: 20, x: 0, ok: true }, 'ed_camino_al_castillo.main': { g: [], m: [], s: 0, x: 0, ok: true }, village: { g: [], m: [], s: 20, x: 0, ok: true } } }) }, ir: 'campos_del_roble', z: 'ed_campos_del_roble.main' },
    { c: 'Capítulo 3', n: 'El castillo infestado (el patio)', d: 'El portón abierto: el patio, el jardín, la muralla y el patio de armas tienen demonios (cartel "CASTILLO n/4"); la primera vez, la gente del patio corre a la cocina y a la herrería, que quedan trancadas; los lanceros de la escalinata bajan a pelear.',
      h: { step: 8, flags: con(CAP2, { c3: 4, infierno: true, inf: INF_LIMPIO }) }, ir: '@castle:courtyard', z: 'castle.courtyard' },
    { c: 'Capítulo 3', n: 'El Gran Salón: Gaspar y Morvane', d: 'Los caballeros negros caídos, Gaspar pide ayuda, Morvane y su escolta; al vencerlos se elige: derrotarlo de un golpe o dejarlo ir humillado.',
      h: { step: 8, flags: con(CAP2, { c3: 5, infierno: true, inf: INF_LIMPIO, castillo: CASTILLO_LIMPIO }) }, ir: 'salon_del_trono_3', z: 'ed_salon_del_trono_3.main' },
    { c: 'Capítulo 3', n: 'Los aposentos del Rey: el cristal del portal', d: 'El Rey escondido se sorprende, adula, da el cristal del portal y entra el Maestre Eloy.',
      h: { step: 8, flags: con(CAP2, { c3: 6, infierno: true, inf: INF_LIMPIO, castillo: CASTILLO_LIMPIO, gaspar_fin: 'derrotado' }) }, ir: 'aposentos_del_rey', z: 'ed_aposentos_del_rey.main' },
    { c: 'Capítulo 3', n: 'La biblioteca: el ritual de Eloy', d: 'Con el cristal: T a Eloy, el anillo de runas, el portal y la columna de luz, y a la Mazmorra del Sello.',
      h: { step: 8, flags: con(CAP2, { c3: 7, infierno: true, inf: INF_LIMPIO, castillo: CASTILLO_LIMPIO, gaspar_fin: 'derrotado', cristales: { rojo: true, entregados: true, portal: true } }) }, ir: 'biblioteca', z: 'ed_biblioteca.main', luego: hablar('eloy', 1500) },
    { c: 'Capítulo 3', n: 'La Mazmorra del Sello: Malakar', d: 'En la arena del Sello: la luz late, Elia grita en su domo y aparece Malakar, el Brujo del Sello. Al vencerlo: Elia avisa que él no era el peligro, sus últimas palabras, te levanta con un rayo violeta, todo tiembla y se borra, y en el Abismo la voz de Azrath antes de la pelea.',
      h: { step: 8, flags: con(CAP2, { c3: 8, infierno: true, mz: { llego: 1, portalCerrado: 1, reja: 1, bal: 1 } }) }, ir: 'mazmorra_sello', z: 'ed_mazmorra_sello.main', luego: alSello },
    { c: 'Capítulo 3', n: 'La Mazmorra del Sello: Azrath en el Abismo', d: 'Con Malakar vencido: un destello y Azrath, el Rey Demonio, en una isla de roca en medio de un mar de lava. A dos tercios de vida se tira a la lava: tres corazones de lava en la isla (rompelos), el rayo que barre y las bolas de fuego; después la furia (carga, aliento, garras de lava) y el eclipse a un cuarto de vida.',
      h: { step: 8, flags: con(CAP2, { c3: 8, infierno: true, mz: { llego: 1, bal: 1, portalCerrado: 1, reja: 1, brujo: 1 } }) }, ir: 'mazmorra_sello', z: 'ed_mazmorra_sello.main', luego: alSello },
    // (24/11, v8) el final del juego (ck_final.js); (v13) rehecho
    { c: 'Final', n: 'El final: el portal de Eloy (la sala del Sello)', d: 'Con Azrath vencido y Elia libre: en la sala del Sello se abre un portal azul, sale el Maestre Eloy, charlan y cruzan los tres; se aparece en el Camino al Castillo.',
      h: { step: 8, flags: con(CAP2, { c3: 8, infierno: true, inf: INF_LIMPIO, castillo: CASTILLO_LIMPIO, gaspar_fin: 'perdonado', cristales: { rojo: true, entregados: true, portal: true }, mz: { llego: 1, bal: 1, reja: 1, brujo: 1, demonio: 1, final: 1 }, runas: RUNAS_TODAS }) }, ir: 'mazmorra_sello', z: 'ed_mazmorra_sello.main', luego: S => S.time.delayedCall(400, () => enArea(720, 236)(S)) },
    { c: 'Final', n: 'El final: la vuelta con Eloy y Bruno', d: 'Del portal de Eloy salen Elia y Eloy; Bruno llega desde el portón con dos soldados, hablan del reino y deciden juzgar al Rey en el Gran Salón.',
      h: { step: 8, flags: con(con(CAP2, { c3: 8, infierno: true, inf: INF_LIMPIO, castillo: CASTILLO_LIMPIO, gaspar_fin: 'perdonado', cristales: { rojo: true, entregados: true, portal: true }, mz: { llego: 1, bal: 1, reja: 1, brujo: 1, demonio: 1, final: 1 }, runas: RUNAS_TODAS }), { fin_eloy: true }) }, ir: 'camino_al_castillo', z: 'ed_camino_al_castillo.main' },
    { c: 'Final', n: 'El final: la vuelta por el portal de Oswin (la de antes)', d: 'Si se volvió por el portal de Oswin (sin el de Eloy): Elia sale detrás, Bruno los recibe en el portón y Elia pide a su padre en el Gran Salón.',
      h: { step: 8, flags: con(CAP2, { c3: 8, infierno: true, inf: INF_LIMPIO, castillo: CASTILLO_LIMPIO, gaspar_fin: 'perdonado', cristales: { rojo: true, entregados: true, portal: true }, mz: { llego: 1, bal: 1, reja: 1, brujo: 1, demonio: 1, final: 1 }, runas: RUNAS_TODAS }) }, ir: 'camino_al_castillo', z: 'ed_camino_al_castillo.main' },
    { c: 'Final', n: 'El final: el juicio del Rey y el FIN', d: 'En el Gran Salón lleno de soldados y vecinos que gritan y opinan: traen al Rey; Elia te pregunta qué hacer con él (destierro o vagar humillado); Bruno grita por la reina, el héroe es nombrado Caballero de Valcairn; el epílogo, el FIN, los créditos con la canción y el resumen.',
      h: { step: 8, flags: con(CAP2, { c3: 9, infierno: true, inf: INF_LIMPIO, castillo: CASTILLO_LIMPIO, gaspar_fin: 'derrotado', fin_eloy: true, cristales: { rojo: true, entregados: true, portal: true }, mz: { llego: 1, bal: 1, reja: 1, brujo: 1, demonio: 1, final: 1 }, runas: RUNAS_TODAS }) }, ir: 'salon_del_trono_3', z: 'ed_salon_del_trono_3.main' },
    { c: 'Final', n: 'Después del FIN: el reino en paz (el rey humillado)', d: 'El reino en paz: el viejo rey, de mendigo, anda por la Aldea pidiendo pan; los pasos a la frontera orca y al Bosque Embrujado, cerrados; criaturas comunes en los senderos.',
      h: { step: 8, flags: con(CAP2, { c3: 9, infierno: true, inf: INF_LIMPIO, castillo: CASTILLO_LIMPIO, gaspar_fin: 'derrotado', cap3_fin: true, final_juego: true, fin_juego_visto: true, rey_destino: 'humillado', mz: { llego: 1, bal: 1, reja: 1, brujo: 1, demonio: 1, final: 1 }, runas: RUNAS_TODAS }) }, ir: '_aldea', z: 'village' },
    { c: 'Final', n: 'Después del FIN: el reino en paz (el rey desterrado)', d: 'El viejo rey desterrado, de mendigo, junto al camino del Bosque de la Frontera porque en la frontera no lo dejan pasar.',
      h: { step: 8, flags: con(CAP2, { c3: 9, infierno: true, inf: INF_LIMPIO, castillo: CASTILLO_LIMPIO, gaspar_fin: 'perdonado', cap3_fin: true, final_juego: true, fin_juego_visto: true, rey_destino: 'destierro', mz: { llego: 1, bal: 1, reja: 1, brujo: 1, demonio: 1, final: 1 }, runas: RUNAS_TODAS }) }, ir: 'bosque_de_la_frontera', z: 'ed_bosque_de_la_frontera.main' }
  ];

  // ------------------------------------------------------------------ probar
  const st = { ev: 0, corriendo: null };
  const aplicar = (S, ev) => {
    const viejo = S.story || {}, h = copia(ev.h);
    // lo demás de la partida queda (el árbol de habilidades, las mejoras de la tienda…); la historia, el nivel y la vida, los del evento
    const s = Object.assign(copia(viejo), { step: h.step || 0, count: 0, xp: 0, level: 8, coins: Math.max(viejo.coins || 0, 300), maxHealth: 6, inv: { potion: 3, elixir: 1 }, flags: h.flags || {} });
    s.up = Object.assign({ atk: 0, sta: 0, hp: 0 }, viejo.up || {});      // (sin esto, el daño de la tienda queda NaN)
    S.story = s; S.maxHealth = s.maxHealth; S.health = S.maxHealth;
    S.maxStamina = 100 + (s.level - 1) * 5 + (s.up.sta || 0) * 20; S.stamina = S.maxStamina;
    S.dayClock = (Math.floor((S.dayClock || 0) / DIA) + 1) * DIA + (ev.noche ? NOCHE : MANANA) * DIA;
    try { S.updateObjective && S.updateObjective(); S.updateHUD && S.updateHUD(); } catch (e) {}
  };
  const llegar = (S, ev, n) => {
    const t0 = S.time.now, ok = () => !S._doorTransition && S.player && (!ev.z ? S.time.now - t0 > 2600 : S.currentZoneKey && S.currentZoneKey() === ev.z);
    const ev2 = S.time.addEvent({ delay: 120, loop: true, callback: () => {
      if (st.corriendo !== n) { ev2.remove(); return; }
      if (S.time.now - t0 > 20000) { ev2.remove(); return; }
      if (!ok()) return;
      ev2.remove();
      if (ev.noche) S.dayClock = Math.floor((S.dayClock || 0) / DIA) * DIA + NOCHE * DIA;
      try { S.createFloatingText(S.player.x, S.player.y - 56, 'PRUEBA · ' + ev.n, 0xfde68a); } catch (e) {}
      try { ev.luego && ev.luego(S); } catch (e) { console.warn('[pruebas eventos]', e); }
    } });
  };
  const probar = (S, i) => {
    const ev = EVENTOS[i], P = PP(); if (!ev || !P || !S) return;
    // (con una escena andando, la escena vieja podría seguir sola en el medio de la nueva)
    if (S._ckEscena) { try { S.createFloatingText(S.player.x, S.player.y - 50, 'Esperá que termine la escena (o "Volver a la práctica")', 0xfca5a5); } catch (e) {} return; }
    const n = st.corriendo = (st.corriendo || 0) + 1;
    P.st.prueba = true;
    // (24/11, v10, nota 18 del dueño: "después de que el Rey nos expulsa no podemos entrar al castillo: el puente queda elevado")
    // los eventos van con los cierres de la historia puestos (sin "todo abierto"), así se ven como en la partida
    P.st.libre = false;
    const seguir = () => {
      if (st.corriendo !== n) return;
      try { if (S._ckEscena) S._ckEscena = false; if (S.dialogOpen && S.closeDialog) S.closeDialog(); } catch (e) {}
      aplicar(S, ev);
      P.irMapa(S, ev.ir);
      llegar(S, ev, n);
    };
    if (S._gameMode !== 'campaign') {
      S._ckPruebaArranca = true;
      try { S.startCampaign(); } finally { S._ckPruebaArranca = false; }
      S.time.delayedCall(1400, () => {
        try { if (S.endIntro) S.endIntro(); } catch (e) {}
        document.querySelectorAll('.ck-intro,#ck-intro').forEach(el => el.remove());
        S.time.delayedCall(300, seguir);
      });
    } else seguir();
  };
  // en la prueba tampoco quedan Urso libre ni los logros para siempre (eso se guarda aparte de la partida)
  const set0 = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) {
    try { const P = PP(); if (st.corriendo && P && P.st.prueba && /oso_libre|ck_logros/.test(k)) return; } catch (e) {}
    return set0.apply(this, arguments);
  };
  const c0 = MainGameScene.prototype.startCampaign;
  MainGameScene.prototype.startCampaign = function () { if (!this._ckPruebaArranca) st.corriendo = null; return c0.apply(this, arguments); };

  // ------------------------------------------------------------------ la parte del panel
  const opc = (lista, sel) => lista.map(([v, t]) => `<option value="${v}" ${String(v) === String(sel) ? 'selected' : ''}>${t}</option>`).join('');
  const html = () => {
    const caps = []; EVENTOS.forEach((e, i) => { let g = caps.find(x => x[0] === e.c); if (!g) caps.push(g = [e.c, []]); g[1].push([i, e.n]); });
    const e = EVENTOS[st.ev] || {};
    return `<h3>MISIONES Y EVENTOS</h3><select id="ckpe-ev">${caps.map(([c, l]) => `<optgroup label="${c}">${opc(l, st.ev)}</optgroup>`).join('')}</select>
      <div class="nota">${e.d || ''}${e.noche ? ' (de noche)' : ''}</div>
      <div class="fila"><button data-pe="probar">Probar</button></div>
      <div class="nota">Partida de prueba con la historia justo antes de ese momento: no se guarda nada. Con N anotás lo que haya que cambiar. "Volver a la práctica" está abajo, en PROBAR UN MAPA.</div>`;
  };
  const poner2 = p => {
    if (!p || p.querySelector('#ckpe')) return;
    const d = document.createElement('div'); d.id = 'ckpe'; d.innerHTML = html();
    const info = p.querySelector('#ckpp-info'); if (info && info.nextSibling) p.insertBefore(d, info.nextSibling); else p.appendChild(d);
    const s = d.querySelector('#ckpe-ev'); if (s) s.addEventListener('change', () => { st.ev = +s.value; const q = d.parentNode; d.remove(); poner2(q); });
    d.querySelectorAll('[data-pe]').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation();
      const S = escena(); if (!S || !S.player) return;
      if (b.dataset.pe === 'probar') probar(S, st.ev);
      try { b.blur(); S.game.canvas.focus(); } catch (er) {}
    }));
  };
  const mirarPanel = () => {
    const p = document.getElementById('ckpp');
    if (!p) { setTimeout(mirarPanel, 500); return; }
    poner2(p);
    new MutationObserver(() => { if (!p.querySelector('#ckpe')) poner2(p); }).observe(p, { childList: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mirarPanel); else mirarPanel();
  window.CK_PRUEBAS_EVENTOS = { EVENTOS, st, probar, aplicar };
})();
