'use strict';
/* El final del juego (24/11, pedido del dueño: "hoy nos ponemos con eso para terminarlo"; elegido: "Elia lo juzga" y "seguir
   jugando" después del FIN).
   1. LA VUELTA (Camino al Castillo, Capítulo 3 paso 8 con la Mazmorra terminada): el héroe sale del portal de Oswin, Elia sale
      detrás; Bruno, en el portón, los recibe. Elia pide al Rey en el Gran Salón → paso 9.
   2. EL JUICIO (Gran Salón, paso 9): Elia frente al trono; traen al Rey Aldric entre dos guardias; Eloy y Bruno a los costados.
      Elia lo despoja de la corona y lo destierra; Bruno grita "¡Larga vida a la reina Elia!"; Elia nombra al héroe Caballero
      (o Dama) de Valcairn; Eloy cuenta que el Sello duerme otra vez. Queda flags.cap3_fin: el rojo se apaga en todo el reino.
   3. EL EPÍLOGO: textos sobre negro (San Roque, Bruno, Eloy, Gaspar según lo que se eligió, el viejo Rey) y la pantalla de FIN
      con el resumen de la partida y los créditos. "Seguir jugando": el héroe queda en el Gran Salón, con la reina Elia en el
      estrado (se le puede hablar), y el reino en paz para recorrer.
   Si se corta en el medio (se cierra el juego), al volver: con el paso 9 sin terminar se va directo al Gran Salón y el juicio
   empieza de nuevo. Después del final, en el Gran Salón ya no está el Rey: está Elia; la Reina Elara (su madre) y la corte
   vuelven, y en la puerta hay guardias del reino en lugar de los mercenarios. El objetivo dice que el reino está en paz.
   Va después de ck_capitulo3_castillo.js y de ck_mazmorra_final.js. Borrar su línea de index.html lo saca.
   v2 (24/11, revisión final): EL FINAL GUARDA SOLO. La partida se guarda únicamente en los carteles (ck_partidas.js v2) y
   el último cartel antes del final es el de la Mazmorra del Sello: sin esto, si se cerraba el juego después del FIN había
   que volver a pelear contra Malakar y Azrath. Ahora se guarda la ranura dos veces, siempre en el Gran Salón:
   · al terminar la vuelta (paso 9): si se corta en el medio, al CONTINUAR se aparece en el Gran Salón y el juicio empieza
     de nuevo;
   · al mostrarse el FIN: al CONTINUAR se sigue con el reino en paz y la reina Elia en el estrado.
   En una partida de prueba (PRUEBAS, F4) no se escribe nada.
   También en v2: el resumen del FIN muestra los logros ganados (de CK_LOGROS) en lugar de la experiencia.
   v3 (24/11, pedido del dueño: "luego de eso Eloy abre un portal y nos regresa a la princesa y a nosotros al castillo y llega
   Bruno y nos habla, luego hablamos de confrontar al rey y que reciba su castigo; en el final el salón del trono tiene
   soldados y aldeanos viendo el juicio y opinando, la nueva reina nos otorga qué hacer con el rey: si desterrarlo o dejarlo
   humillado vagando por el reino"):
   · EL PORTAL DE ELOY: vencido Azrath y libre Elia, en la sala del Sello se abre un portal azul y sale el Maestre Eloy
     (sintió que el Sello se cerraba y abrió un paso desde la biblioteca). Charla corta y se cruza: se aparece en el Camino
     al Castillo, delante del castillo (flags.fin_eloy). El portal de Oswin sigue abajo por si se corta.
   · LA VUELTA: salen Elia y Eloy; Bruno llega corriendo desde el portón con dos soldados y habla (cómo está el reino, el
     Rey encerrado, la gente juntándose en la plaza, alguna broma con Eloy) y entre todos deciden enfrentar al Rey: un juicio
     en el Gran Salón, a la vista de todos.
   · EL JUICIO: el salón lleno: soldados a los costados de la alfombra y aldeanos detrás, que gritan y opinan (con sus
     globitos) cuando entra el Rey, mientras habla y al final. Elia le pregunta al héroe qué hacer con él: "Que se vaya del
     reino" (destierro) o "Que se quede, sin corona, vagando por el reino" (humillado); queda en flags.rey_destino y cambia
     lo que dicen la reina, la gente, el epílogo y el mundo después del final (ck_reino_en_paz.js).
   · Después del epílogo, los créditos y el resumen de ck_final_creditos.js si está (si no, el cartel de FIN de antes). */
/* (29/11) la princesa de la corte se llama Elia (ck_mapas_nuevos.js v5): se reconoce con los dos nombres. */
/* (29/11, v6, nota 1 de notas_para_corregir (10).json: "en la cinemática la cámara sigue a Elia y luego cuando viene hacia
   nosotros también; cuando nos nombre caballero de Valcairn hacé que sea más emocionante y dramático"):
   - En el juicio la cámara sigue a Elia cuando camina hasta el Rey y cuando baja hasta el héroe.
   - EL NOMBRAMIENTO: "¡Silencio!", el salón se calla; la cámara se acerca despacio, todo se oscurece alrededor y queda una luz
     sobre los dos; el héroe se arrodilla; la espada de la reina brilla y toca el hombro derecho, el izquierdo y la frente, cada
     toque con su campanada y su razón (la frontera, la lealtad, el Sello); "Levantate, Sir…": el héroe se pone de pie en un
     estallido de luz dorada, fanfarria y ovación, los soldados levantan las armas y la gente grita su nombre. */
/* (30/11, v7, notas 1 y 3 de notas_para_corregir (11).json): "Volver al reino" deja al héroe en el Gran Salón (si algo lo
   mandaba a la taberna de El Roble, vuelve al salón) y el juicio tiene ocho vecinos más mirando y opinando. */
/* (04/12, notas 0 y 2 de notas_para_corregir (17)): en la sala del Sello, antes del portal, Elia pregunta cómo salir, el héroe
   no sabe, aparecen partículas y el portal se abre de golpe con Eloy; en el Gran Salón, antes de aceptar, el héroe dice que
   hay alguien más que lo merece, la cámara va a Bruno ("¿Qué me miran?"), Elia lo llama, se arrodillan los dos y los nombra
   Caballeros Reales de Valcairn (los honores en plural, la sala aclama a ambos). */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;
  const zona = S => (S && S.currentZoneKey && S.currentZoneKey()) || '';
  const area = S => (S.currentInterior ? S.currentInterior.area : null);
  const st = S => (S && S._gameMode === 'campaign' && S.story) || null;
  const fl = s => (s.flags = s.flags || {});
  const c3 = s => (s && s.flags && s.flags.c3) || 0;
  const E = () => window.CK_ESCENA;
  const sonar = (k, v, o) => { try { if (typeof sfx !== 'undefined') return sfx.fx(k, v, o); } catch (e) {} return false; };
  const esc = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  const ZCAM = 'ed_camino_al_castillo.main', SALON = 'ed_salon_del_trono_3.main';
  const nombre = S => { const h = (typeof HEROES !== 'undefined' && (HEROES[S.playerHero] || HEROES.soldier)) || { name: 'HÉROE' }; return h.name.charAt(0) + h.name.slice(1).toLowerCase(); };
  const dama = S => S.playerHero === 'swordsman';
  const titulo = S => (dama(S) ? 'Dama ' : 'Sir ') + nombre(S);
  const mzFinal = s => !!(s && s.flags && s.flags.mz && s.flags.mz.final);
  const terminado = s => !!(s && s.flags && s.flags.cap3_fin);
  // (v2) guarda la ranura con el héroe en el Gran Salón, delante de la alfombra (el lugar va como lo guarda un cartel)
  const guardarFin = S => {
    try { const PA = window.CK_PARTIDAS; if (PA && PA.guardarAqui) return PA.guardarAqui(S, { zona: SALON, x: 240, y: 350 }); } catch (e) { console.warn('[final] guardar', e); }
    return false;
  };

  // (v3) el Maestre Eloy con su dibujo propio si está (ck_eloy_monje.js); si no, el de siempre
  const ELOY = S => { const k = window.CK_ELOY && window.CK_ELOY.tex; return k && S.textures.exists(k) ? k : (S.textures.exists('npc6_villager') ? 'npc6_villager' : 'npc1_villager'); };
  const destino = s => (s && s.flags && s.flags.rey_destino) || 'destierro';
  // (v3) un portal azul que gira (el de Eloy)
  // (v4) el puente levadizo del Camino (los pies, en píxeles del mapa): de la puerta del castillo a la orilla de este lado
  const PUENTE = { x: 1186, arriba: 352, abajo: 428 };
  // (v4, nota 33 del dueño: "haz el portal de Eloy con pixelfx, más partículas y más elaboración")
  // el portal: un remolino de píxeles (8 cuadros pintados por código, agrandados ×2), con el círculo de runas de pixelfx
  // en el piso, chispas que se lo tragan en espiral, motas que suben, chasquidos de energía en el borde y su luz
  const texPortal = S => {
    const k = 'ckfin_portal'; if (S.textures.exists(k)) return k;
    const W = 30, H = 46, N = 8, cv = document.createElement('canvas'); cv.width = W * N; cv.height = H;
    const g = cv.getContext('2d'), img = g.createImageData(W * N, H), D = img.data;
    const PAL = [[8, 10, 40], [16, 26, 92], [30, 52, 160], [58, 96, 224], [106, 156, 255], [168, 204, 255], [226, 238, 255], [255, 255, 255]];
    const rx = W / 2 - 1.5, ry = H / 2 - 1.5, cx = W / 2 - 0.5, cy = H / 2 - 0.5;
    for (let f = 0; f < N; f++) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry, r = Math.hypot(dx, dy); if (r > 1.04) continue;
      const an = Math.atan2(dy, dx), giro = f / N * Math.PI * 2;
      const brazo = Math.sin(an * 3 + r * 10 - giro * 1.0), brazo2 = Math.sin(an * 5 - r * 14 + giro * 2);
      let c;
      if (r > 0.94) c = ((x + y + f) % 3 === 0) ? 5 : 7;                                // el borde, claro y titilando
      else if (r > 0.84) c = brazo > 0 ? 5 : 4;                                            // el aro
      else if (r < 0.14) c = 7;                                                            // el ojo de luz del centro
      else if (r < 0.26) c = 6;
      else { c = 1 + Math.round((1 - r) * 2); if (brazo > 0.55) c += 2; if (brazo > 0.85) c += 1; if (brazo2 > 0.9 && r < 0.7) c = 6; }
      const q = PAL[Math.max(0, Math.min(7, c))], i = (y * W * N + f * W + x) * 4;
      D[i] = q[0]; D[i + 1] = q[1]; D[i + 2] = q[2]; D[i + 3] = 255;
    }
    // contorno oscuro de un píxel (que se recorte del fondo)
    const A = new Uint8Array(W * N * H); for (let i = 0; i < A.length; i++) A[i] = D[i * 4 + 3];
    for (let y = 0; y < H; y++) for (let x = 0; x < W * N; x++) {
      const i = y * W * N + x; if (A[i]) continue;
      if ((x % W > 0 && A[i - 1]) || (x % W < W - 1 && A[i + 1]) || (y > 0 && A[i - W * N]) || (y < H - 1 && A[i + W * N])) { D[i * 4] = 6; D[i * 4 + 1] = 8; D[i * 4 + 2] = 30; D[i * 4 + 3] = 255; }
    }
    g.putImageData(img, 0, 0);
    S.textures.addSpriteSheet(k, cv, { frameWidth: W, frameHeight: H });
    if (!S.anims.exists(k)) S.anims.create({ key: k, frames: S.anims.generateFrameNumbers(k, { start: 0, end: N - 1 }), frameRate: 12, repeat: -1 });
    return k;
  };
  const portalAzul = (S, x, y) => {
    const ADD = Phaser.BlendModes.ADD, V = window.CK_VFX, vfx = (k, px, py, o) => { try { return V && V.fx ? V.fx(S, k, px, py, o) : null; } catch (e) { return null; } };
    const PY = y - 40, vivos = [], evs = [];
    // el piso: runas que giran y un resplandor
    const runas = vfx('runas', x, y + 4, { escala: 0.7, tinte: 0x8ab8ff, suma: true, prof: y - 2 });
    if (runas) { runas.setScale(0.7, 0.42); vivos.push(runas); }
    const piso = S.add.ellipse(x, y + 2, 78, 22, 0x6a9cff, 0.28).setBlendMode(ADD).setDepth(y - 1);
    S.tweens.add({ targets: piso, scaleX: 1.15, alpha: 0.12, duration: 600, yoyo: true, repeat: -1 });
    // el halo y el remolino
    const halo = S.add.ellipse(x, PY, 96, 128, 0x6a9cff, 0.16).setBlendMode(ADD).setDepth(y + 1);
    S.tweens.add({ targets: halo, scaleX: 1.12, scaleY: 1.08, alpha: 0.26, duration: 700, yoyo: true, repeat: -1 });
    const k = texPortal(S), sp = S.add.sprite(x, PY, k, 0).setDepth(y + 2).setScale(0.2, 0.05);
    sp.play(k);
    const brillo = S.add.sprite(x, PY, k, 0).setDepth(y + 3).setBlendMode(ADD).setAlpha(0.35).setScale(2.1);
    brillo.play({ key: k, startFrame: 4 }); brillo.setVisible(false);
    S.tweens.add({ targets: sp, scaleX: 2, scaleY: 2, duration: 650, ease: 'Back.easeOut', onComplete: () => { if (!brillo.active) return; brillo.setVisible(true); S.tweens.add({ targets: brillo, alpha: { from: 0.15, to: 0.45 }, duration: 420, yoyo: true, repeat: -1 }); } });
    vivos.push(piso, halo, sp, brillo);
    // al abrirse: el estallido de maná y una onda
    vfx('carga', x, PY, { escala: 0.75, tinte: 0x9cc4ff, suma: true, prof: y + 4 });
    const onda = S.add.ellipse(x, y + 2, 20, 6).setStrokeStyle(2, 0xbcd8ff, 0.9).setDepth(y - 1).setBlendMode(ADD);
    S.tweens.add({ targets: onda, scaleX: 6, scaleY: 6, alpha: 0, duration: 700, onComplete: () => onda.destroy() });
    // chispas que se lo tragan en espiral (de afuera hacia el ojo del centro)
    const COL = [0xffffff, 0xd8e8ff, 0x9cc4ff, 0x6a9cff];
    evs.push(S.time.addEvent({ delay: 40, loop: true, callback: () => {
      if (!sp.active) return;
      const a0 = Math.random() * Math.PI * 2, r0 = 40 + Math.random() * 30, q = { t: 0 }, tam = Math.random() < 0.3 ? 3 : 2;
      const pz = S.add.rectangle(x, PY, tam, tam, COL[Math.floor(Math.random() * COL.length)], 1).setBlendMode(ADD).setDepth(y + 5);
      S.tweens.add({ targets: q, t: 1, duration: 500 + Math.random() * 350, ease: 'Quad.easeIn', onUpdate: () => {
        const an = a0 + q.t * 2.6, rr = r0 * (1 - q.t);
        pz.setPosition(Math.round(x + Math.cos(an) * rr), Math.round(PY + Math.sin(an) * rr * 1.45)); pz.setAlpha(0.4 + 0.6 * q.t);
      }, onComplete: () => pz.destroy() });
    } }));
    // motas que suben del piso
    evs.push(S.time.addEvent({ delay: 110, loop: true, callback: () => {
      if (!sp.active) return;
      const mx = x + (Math.random() - 0.5) * 70, my = y + (Math.random() - 0.5) * 10;
      const m = S.add.rectangle(Math.round(mx), Math.round(my), 1, 2, Math.random() < 0.5 ? 0xbcd8ff : 0xffffff, 1).setBlendMode(ADD).setDepth(y + 4);
      S.tweens.add({ targets: m, y: my - 30 - Math.random() * 40, alpha: 0, duration: 900 + Math.random() * 700, onComplete: () => m.destroy() });
    } }));
    // chasquidos de energía en el borde
    evs.push(S.time.addEvent({ delay: 650, loop: true, callback: () => {
      if (!sp.active || Math.random() < 0.35) return;
      const an = Math.random() * Math.PI * 2;
      vfx('pfx_carga_rayo', x + Math.cos(an) * 28, PY + Math.sin(an) * 44, { escala: 0.28, tinte: 0xbfd8ff, suma: true, prof: y + 6 });
    } }));
    // su luz, mientras está abierto
    const luz = () => { try { window.CK_LUZ && window.CK_LUZ.agregar({ x, y: PY, c: [140, 180, 255], r: 120, f: 1, ms: 2600, curva: 'cae' }); } catch (e) {} };
    luz(); evs.push(S.time.addEvent({ delay: 2000, loop: true, callback: () => sp.active && luz() }));
    const c = { x, y, active: true, destroy: () => cerrar() };
    let cerrado = false;
    const cerrar = () => {
      if (cerrado) return; cerrado = true; c.active = false;
      evs.forEach(ev => { try { ev.remove(); } catch (e) {} });
      vfx('carga', x, PY, { escala: 0.55, tinte: 0x9cc4ff, suma: true, prof: y + 4 });
      try { window.CK_LUZ && window.CK_LUZ.agregar({ x, y: PY, c: [190, 215, 255], r: 150, f: 1, ms: 500, curva: 'cae' }); } catch (e) {}
      S.tweens.add({ targets: [sp, brillo], scaleX: 0.05, scaleY: 0.05, angle: 160, duration: 420, ease: 'Back.easeIn' });
      S.tweens.add({ targets: vivos, alpha: 0, duration: 480, delay: 120, onComplete: () => vivos.forEach(o => { try { S.tweens.killTweensOf(o); o.destroy(); } catch (e) {} }) });
    };
    return { c, cerrar };
  };

  // ------------------------------------------------------------------ créditos (pedido: "Valcairn" en lugar de CastleKnight)
  // (03/12, v8, pedido del dueño: "es un juego de Alen Cardozo, como creador, director y guionista") la lista corta (la del
  // cierre del Capítulo 1 y el cartel de FIN de antes); los créditos completos del final están en ck_final_creditos.js v5
  // (v9: también Google Antigravity con Gemini 4 Neon y Argon, y los packs de itch.io)
  const AUTOR = 'Alen Cardozo';
  const CREDITOS = [
    ['Un juego de', AUTOR],
    ['Creación, dirección y guion', AUTOR],
    ['Hecho con', 'Phaser 3 y el Taller de Valcairn'],
    ['Programación', 'Claude (Anthropic) y Google Antigravity (Gemini 4 Neon y Argon)'],
    ['Arte', 'PixelLab, Google Flow y packs de pixel art de itch.io'],
    ['Música, voces y sonidos', 'ElevenLabs'],
    ['Letra', 'Grenze, de Omnibus-Type (licencia OFL)'],
    ['', 'Gracias por jugar']
  ];
  // la pantalla del Capítulo 1 usa la misma lista
  try {
    const FC = window.CK_FIN_CAPITULO;
    if (FC && Array.isArray(FC.CREDITOS)) { FC.CREDITOS.length = 0; CREDITOS.forEach(c => FC.CREDITOS.push(c)); }
  } catch (e) {}

  // ------------------------------------------------------------------ (v3) 0. el portal de Eloy, en la sala del Sello
  const eloyPortal = async S => {
    const e = E(), s = st(S), MZ = window.CK_MAZMORRA; if (!e || !s || !MZ || S._ckFinEloy) return;
    if (S._ckEscena) { S._ckFinEloyT = S.time.now + 1500; return; }
    S._ckFinEloy = true;
    const a = area(S), M = S._mz, el = M && M._fin && M._fin.elia && M._fin.elia.active ? M._fin.elia : null;
    const px = S.player.x - a.x, py = (S.player.body ? S.player.body.bottom : S.player.y) - a.y;
    const ox = Math.max(600, Math.min(840, px + (px < 720 ? 96 : -96))), oy = Math.max(190, Math.min(270, py - 4));
    let eloy = null, por = null;
    const ok = await e.correr(S, async () => {
      await e.camara(S, ox - (ox - px) / 2, oy - 40, 700);
      // (04/12, nota 2 de notas (17): "acá Elia pregunta 'ahora cómo salimos' y decimos que no sabemos; de repente partículas
      // empiezan a aparecer, y se abre el portal en una y aparece Eloy")
      if (el) { el.setFlipX(S.player.x < el.x); await e.dialogo(S, 'Princesa Elia', ['¿Y ahora? ¿Cómo salimos de acá?'], 'npc8_villager'); }
      await e.globo(S, S.player, '…No lo sé.', 1600);
      await e.esperar(600);
      sonar('ck_particulas_portal', 0.9) || sonar('heal', 0.5, { rate: 0.7 });
      const PX = a.x + ox, PY = a.y + oy - 40;
      const motas = S.time.addEvent({ delay: 50, repeat: 34, callback: () => {
        for (let i = 0; i < 2; i++) {
          const an = Math.random() * Math.PI * 2, d = 26 + Math.random() * 60;
          const q = S.add.rectangle(PX + Math.cos(an) * d, PY + Math.sin(an) * d * 0.8, 2, 2, Math.random() < 0.5 ? 0xd8e8ff : 0x8ab8ff, 0).setDepth(PY + 120).setBlendMode(Phaser.BlendModes.ADD);
          S.tweens.add({ targets: q, fillAlpha: 1, duration: 200 });
          S.tweens.add({ targets: q, x: PX + (q.x - PX) * 0.15, y: PY + (q.y - PY) * 0.15 - 4, duration: 900 + Math.random() * 500, ease: 'Sine.easeIn', onComplete: () => q.destroy() });
        }
      } });
      await e.esperar(900);
      if (el) e.globo(S, el, '¿Qué es eso…?', 1300);
      await e.esperar(900);
      motas.remove();
      por = portalAzul(S, a.x + ox, a.y + oy);
      sonar('ck_portal_abre', 0.85, { rate: 0.9 }); S.cameras.main.flash(320, 150, 190, 255); S.cameras.main.shake(300, 0.004);
      await e.esperar(1100);
      eloy = e.actor(S, ELOY(S), ox, oy - 2, { escala: 1.3 });
      eloy.setAlpha(0); S.tweens.add({ targets: eloy, alpha: 1, duration: 500 });
      await e.esperar(500);
      await e.caminar(S, eloy, ox + (px < ox ? -34 : 34), oy + 8, 40);
      eloy.setFlipX(S.player.x < eloy.x);
      await e.dialogo(S, 'Maestre Eloy', ['¡Alteza! ¡' + nombre(S) + '! ¡Por todos los tomos de la biblioteca, están vivos!',
        'Cuando el Sello se cerró, sentí el hueco en la magia y abrí un paso desde la biblioteca. No dura mucho.'], ELOY(S));
      await e.dialogo(S, 'Princesa Elia', ['¿Maestre Eloy? ¿Usted sabe abrir portales?'], 'npc8_villager');
      await e.dialogo(S, 'Maestre Eloy', ['Sé leer, Alteza. Que no es lo mismo… pero ayuda.', 'Rápido: del otro lado está el castillo. Y Bruno, que no duerme desde que se fueron.'], ELOY(S));
      // cruzan: Eloy, Elia y el héroe
      await e.caminar(S, eloy, ox, oy - 2, 50);
      S.tweens.add({ targets: eloy, alpha: 0, duration: 300 });
      if (el) { el._ckAnim = el._ckAnim || 'npc8'; await e.caminar(S, el, ox, oy - 2, 55); S.tweens.add({ targets: el, alpha: 0, duration: 300 }); }
      sonar('ck_portal_abre', 0.5, { rate: 1.3 });
      await e.esperar(300);
      S.cameras.main.fadeOut(500, 200, 220, 255);
      await e.esperar(600);
    });
    S._ckFinEloy = false;
    if (!st(S)) return;
    if (!ok) { try { if (por) por.cerrar(); if (eloy) eloy.destroy(); } catch (er) {} return; }
    const f = fl(s); f.fin_eloy = true; S.saveStory && S.saveStory();
    try { if (S.ckEntrar) S.ckEntrar('camino_al_castillo', { x: 1189, y: 470 }); } catch (er) { console.warn('[final]', er); }
    S.time.delayedCall(700, () => { try { S.cameras.main.fadeIn(500, 200, 220, 255); } catch (er) {} });
  };

  // ------------------------------------------------------------------ 1. la vuelta, en el Camino
  const vuelta = async S => {
    const e = E(), s = st(S); if (!e || !s || S._ckFinVuelta) return;
    if (fl(s).fin_eloy) return vueltaEloy(S);
    S._ckFinVuelta = true;
    const a = area(S), p = { x: S.player.x - a.x, y: S.player.y - a.y };
    let elia = null, bruno = S._c3Bruno && S._c3Bruno.active ? S._c3Bruno : null, propio = false;
    const ok = await e.correr(S, async () => {
      await e.camara(S, p.x, p.y - 30, 700);
      // Elia sale del portal detrás del héroe
      elia = e.actor(S, 'npc8_villager', p.x - 26, p.y + 4, { escala: 1.3 });
      elia.setAlpha(0); S.tweens.add({ targets: elia, alpha: 1, duration: 600 });
      S.cameras.main.flash(260, 200, 140, 255);
      sonar('ck_portal_abre', 0.5, { rate: 1.2 });
      await e.esperar(900);
      if (!bruno) { bruno = e.actor(S, 'g_knight_idle', p.x + 120, p.y - 30, { escala: 1.2, anim: 'g_knight' }); propio = true; }
      // (si quedó lejos, en el portón, se acerca desde un poco más allá: que no camine medio mapa)
      else if (Math.hypot(bruno.x - S.player.x, bruno.y - S.player.y) > 220) bruno.setPosition(S.player.x + 150, S.player.y - 20);
      bruno.setFlipX(bruno.x > S.player.x);
      await e.caminar(S, bruno, p.x + 44, p.y - 6, 70);
      bruno.setFlipX(true);
      await e.dialogo(S, 'Capitán Bruno', ['¡Alteza! ¡' + nombre(S) + '!', '…Pensé que no los volvía a ver. Cuando el portal se cerró, pensé lo peor.'], 'g_knight_idle');
      await e.dialogo(S, 'Princesa Elia', ['Bruno. ¿Dónde está mi padre?'], 'npc8_villager');
      await e.dialogo(S, 'Capitán Bruno', ['Encerrado en sus aposentos desde que se fueron. Mis hombres cuidan la puerta: no salió ni a comer.'], 'g_knight_idle');
      await e.dialogo(S, 'Princesa Elia', ['Traelo al Gran Salón. Y llamá al Maestre Eloy.', 'Esto se termina hoy.'], 'npc8_villager');
      e.globo(S, bruno, '¡A la orden, Alteza!', 1500);
      await e.esperar(900);
    });
    S._ckFinVuelta = false;
    if (!ok || !st(S)) return;
    const f = fl(s); f.c3 = 9; S.saveStory && S.saveStory(); S.updateObjective && S.updateObjective();
    guardarFin(S);   // (v2)
    try { if (elia && elia.active) elia.destroy(); if (propio && bruno && bruno.active) bruno.destroy(); } catch (er) {}
    alSalon(S, 'Esa misma tarde, en el Gran Salón…');
  };

  // (v3) la vuelta por el portal de Eloy: salen los tres, Bruno llega desde el portón y deciden enfrentar al Rey
  const vueltaEloy = async S => {
    const e = E(), s = st(S); if (!e || !s || S._ckFinVuelta) return;
    S._ckFinVuelta = true;
    const a = area(S), p = { x: S.player.x - a.x, y: S.player.y - a.y };
    let elia = null, eloy = null, bruno = null, s1 = null, s2 = null, por = null;
    // (v4, nota 35 del dueño: "acá el Capitán Bruno está dos veces"): el Bruno de siempre del portón se esconde mientras
    // llega el de la escena (y vuelve si se corta)
    const ocultos = [];
    try {
      const A = area(S);
      (A && A.actors || []).forEach(t => { const sp = t.sprite; if (sp && sp.active && sp.visible && sp.texture && /^g_knight/.test(sp.texture.key)) { sp.setVisible(false); ocultos.push(sp); } });
      if (S._c3Bruno && S._c3Bruno.active && S._c3Bruno.visible) { S._c3Bruno.setVisible(false); ocultos.push(S._c3Bruno); }
    } catch (er) {}
    const ok = await e.correr(S, async () => {
      await e.camara(S, p.x, p.y - 30, 600);
      por = portalAzul(S, a.x + p.x - 4, a.y + p.y + 2);
      elia = e.actor(S, 'npc8_villager', p.x - 4, p.y + 2, { escala: 1.3 }); elia.setAlpha(0);
      S.tweens.add({ targets: elia, alpha: 1, duration: 400 });
      await e.caminar(S, elia, p.x - 34, p.y + 6, 50);
      eloy = e.actor(S, ELOY(S), p.x - 4, p.y + 2, { escala: 1.3 }); eloy.setAlpha(0);
      S.tweens.add({ targets: eloy, alpha: 1, duration: 400 });
      await e.caminar(S, eloy, p.x + 30, p.y + 10, 46);
      por.cerrar(); sonar('ck_portal_abre', 0.4, { rate: 1.5 });
      await e.esperar(500);
      e.globo(S, eloy, '¡Funcionó! …digo, obvio que funcionó.', 1800);
      await e.esperar(1600);
      // Bruno sale corriendo del portón, con dos soldados, y bajan por el puente (v4: antes venían por el foso)
      const PU = { x: PUENTE.x, arriba: PUENTE.arriba, abajo: PUENTE.abajo };
      bruno = e.actor(S, 'g_knight_idle', PU.x, PU.arriba, { escala: 1.2, anim: 'g_knight' });
      s1 = e.actor(S, 'g_templar_idle', PU.x - 6, PU.arriba - 14, { escala: 1.2, anim: 'g_templar' });
      s2 = e.actor(S, 'g_templar_idle', PU.x + 6, PU.arriba - 26, { escala: 1.2, anim: 'g_templar' });
      [bruno, s1, s2].forEach(o => { o.setAlpha(0); S.tweens.add({ targets: o, alpha: 1, duration: 350 }); });
      e.globo(S, bruno, '¡ALTEZA!', 1200);
      sonar('ck_paso_armadura', 0.5, { rate: 1.2 });
      await Promise.all([e.caminar(S, bruno, PU.x, PU.abajo, 95), e.caminar(S, s1, PU.x, PU.abajo - 26, 90), e.caminar(S, s2, PU.x, PU.abajo - 50, 90)]);
      await Promise.all([e.caminar(S, bruno, p.x + 4, p.y - 34, 80), e.caminar(S, s1, PU.x - 2, PU.abajo - 8, 70), e.caminar(S, s2, PU.x + 2, PU.abajo - 32, 70)]);
      bruno.setFlipX(false); s1.setFlipX(false); s2.setFlipX(true);
      await e.dialogo(S, 'Capitán Bruno', ['¡Alteza! ¡' + nombre(S) + '! …Están vivos. Están vivos de verdad.',
        'Cuando el portal de Oswin se cerró pensé lo peor. Juntamos a los hombres para ir a buscarlos, pero no había por dónde.'], 'g_knight_idle');
      await e.dialogo(S, 'Princesa Elia', ['Estamos bien, Bruno. Gracias a ' + nombre(S) + '. Y al Maestre.'], 'npc8_villager');
      await e.dialogo(S, 'Capitán Bruno', ['¿Eloy? ¿Vos abriste un portal? Si el invierno pasado no podías abrir ni el frasco de miel.'], 'g_knight_idle');
      await e.dialogo(S, 'Maestre Eloy', ['Era un frasco encantado, Capitán. Y lo sabés.'], ELOY(S));
      e.globo(S, s1, '(je)', 900); await e.esperar(700);
      await e.dialogo(S, 'Princesa Elia', ['¿Y mi padre?'], 'npc8_villager');
      await e.dialogo(S, 'Capitán Bruno', ['Encerrado en sus aposentos desde que se fueron. Mis hombres cuidan la puerta: no salió ni a comer.',
        'Y afuera, Alteza… la gente sabe lo que pasó. San Roque, los campos, la aldea. Se están juntando en la plaza.'], 'g_knight_idle');
      await e.dialogo(S, 'Maestre Eloy', ['Si no se hace justicia, la van a hacer ellos. Y esa justicia no se detiene en la puerta del castillo.'], ELOY(S));
      await e.dialogo(S, 'Princesa Elia', ['Entonces que lo vean. Un juicio, en el Gran Salón, a la vista de todos.', 'Que entre quien quiera: soldados, vecinos, los de San Roque.'], 'npc8_villager');
      elia.setFlipX(S.player.x < elia.x);
      await e.dialogo(S, 'Princesa Elia', [nombre(S) + ': vos lo viste todo. El portal, la Mazmorra, lo que él dejó salir.', 'Quiero que estés a mi lado cuando lo enfrente.'], 'npc8_villager');
      await e.dialogo(S, 'Capitán Bruno', ['Voy por él. Si se resiste… bueno. No creo que se resista.', '¡Ustedes dos, conmigo! ¡A los aposentos del Rey!'], 'g_knight_idle');
      e.globo(S, s2, '¡Sí, Capitán!', 1200);
      // vuelven al castillo por el puente
      await Promise.all([e.caminar(S, s2, PU.x, PU.arriba - 20, 90), e.caminar(S, s1, PU.x, PU.arriba, 90), e.caminar(S, bruno, PU.x, PU.abajo - 4, 90)]);
      [s1, s2].forEach(o => S.tweens.add({ targets: o, alpha: 0, duration: 400 }));
      await e.caminar(S, bruno, PU.x, PU.arriba + 6, 90);
      S.tweens.add({ targets: bruno, alpha: 0, duration: 400 });
      await e.dialogo(S, 'Maestre Eloy', ['Vamos. Y Alteza… lo que decida hoy, lo va a recordar el reino por cien años.'], ELOY(S));
      await e.esperar(400);
    });
    S._ckFinVuelta = false;
    if (!ok || !st(S)) { ocultos.forEach(o => { try { if (o.active) o.setVisible(true); } catch (er) {} }); return; }
    const f = fl(s); f.c3 = 9; S.saveStory && S.saveStory(); S.updateObjective && S.updateObjective();
    guardarFin(S);
    try { [elia, eloy, bruno, s1, s2].forEach(o => o && o.active && o.destroy()); } catch (er) {}
    alSalon(S, 'Esa misma tarde, el Gran Salón se llenó de gente…');
  };

  // ------------------------------------------------------------------ al Gran Salón (con un cartel sobre negro)
  const cartel = (texto, ms) => new Promise(r => {
    const d = document.createElement('div');
    d.className = 'ck-final-cartel';
    d.style.cssText = 'position:fixed;inset:0;z-index:99990;background:#000;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .6s;pointer-events:none';
    d.innerHTML = `<div style="font:italic 26px Grenze,Georgia,serif;color:#e8d8b0;text-align:center;padding:0 24px;max-width:760px;line-height:1.5">${esc(texto)}</div>`;
    (document.fullscreenElement || document.getElementById('game-wrapper') || document.body).append(d);
    requestAnimationFrame(() => { d.style.opacity = '1'; });
    setTimeout(() => r(d), ms || 2200);
  });
  const quitar = d => { if (!d) return; d.style.opacity = '0'; setTimeout(() => d.remove(), 700); };
  const alSalon = async (S, texto) => {
    if (S._ckFinViaje) return;
    S._ckFinViaje = true;
    const d = await cartel(texto, 2200);
    try { if (S.ckEntrar) S.ckEntrar('salon_del_trono_3', { x: 240, y: 340 }); } catch (e) { console.warn('[final]', e); }
    setTimeout(() => { quitar(d); S._ckFinViaje = false; }, 1500);
  };

  // ------------------------------------------------------------------ 2. el juicio, en el Gran Salón
  // el salón vacío para la escena: sin el Rey del trono ni la corte (ck_mapas_nuevos.js), sin nadie más
  const vaciar = S => {
    const k = S._ckRey; if (k) { [k.sentado, k.de_pie, k.cartel].forEach(o => { try { if (o) o.destroy(); } catch (e) {} }); S._ckRey = null; }
    (S._ckCorte || []).forEach(o => { try { if (o) o.destroy(); } catch (e) {} }); S._ckCorte = null;
    const a = area(S); if (!a) return;
    a.talkers = (a.talkers || []).filter(t => !t.ck);
    a.actors = (a.actors || []).filter(t => { if (!t.ck) return true; try { if (t.sprite) t.sprite.destroy(); } catch (e) {} return false; });
    a.actors.forEach(t => { if (t.sprite && t.sprite.active && t.sprite.visible) { t.sprite.setVisible(false); t._ckFinOculto = true; t.lines = []; } });
  };
  // (v3) el público del juicio: soldados a los costados de la alfombra y vecinos detrás
  const PUBLICO = [
    ['g_templar_idle', 'g_templar', 150, 250, false], ['g_templar_idle', 'g_templar', 330, 250, true],
    ['g_knight_idle', 'g_knight', 146, 330, false], ['g_lancer_idle', 'g_lancer', 334, 330, true],
    ['g_archer_idle', 'g_archer', 150, 400, false], ['g_templar_idle', 'g_templar', 330, 400, true],
    ['npc1_villager', null, 104, 290, false], ['npc3_villager', null, 96, 360, false], ['npc5_villager', null, 108, 430, false],
    ['npc4_villager', null, 378, 290, true], ['npc10_villager', null, 386, 362, true], ['npc13_villager', null, 374, 432, true],
    ['npc7_villager', null, 60, 330, false], ['npc11_villager', null, 420, 330, true],
    // (30/11, v7, nota 3 de notas_para_corregir (11).json: "meté más NPC aldeanos que juzguen") ocho vecinos más, a los costados y atrás
    ['npc2_villager', null, 66, 262, false], ['npc12_villager', null, 64, 398, false], ['npc14_villager', null, 126, 468, false], ['npc9_villager', null, 92, 222, false],
    ['npc6_villager', null, 414, 262, true], ['npc2_villager', null, 418, 400, true], ['npc12_villager', null, 354, 468, true], ['npc14_villager', null, 390, 222, true]
  ];
  // (v6) el nombramiento: silencio, luz, la espada en los hombros y el estallido al levantarse
  // (04/12, nota 0 de notas (17)) con b2 (Bruno) el nombramiento es de los dos: se arrodillan juntos, los honores van en plural
  // y la sala los aclama a ambos como Caballeros Reales
  const nombrar = async (S, e, elia, sold, vec, dice, b2) => {
    const cam = S.cameras.main, pl = S.player, z0 = cam.zoom, sy0 = pl.scaleY, objs = [];
    const dos = !!(b2 && b2.active), by0 = dos ? b2.scaleY : 1;
    const mx = dos ? (pl.x + b2.x) / 2 : pl.x, my = dos ? (pl.y + b2.y) / 2 : pl.y;
    let vin = null;
    try {
      dice(sold, '¡Silencio en la sala!', 1300);
      await e.esperar(900);
      // se apaga el salón alrededor y queda una luz sobre los dos
      try { if (cam.postFX) { vin = cam.postFX.addVignette(0.5, 0.5, 0.9, 0); S.tweens.add({ targets: vin, strength: 0.55, radius: 0.5, duration: 1800 }); } } catch (er) { vin = null; }
      const luz = S.add.ellipse((elia.x + mx) / 2, (elia.y + my) / 2, dos ? 150 : 120, 110, 0xfff0c0, 0).setBlendMode(Phaser.BlendModes.ADD).setDepth(pl.y + 40);
      objs.push(luz); S.tweens.add({ targets: luz, fillAlpha: 0.16, duration: 1500 });
      cam.stopFollow(); cam.pan((elia.x + mx) / 2, (elia.y + my) / 2 - 12, 1600, 'Sine.easeInOut');
      cam.zoomTo(z0 * 1.3, 1800, 'Sine.easeInOut');
      sonar('ck_tela', 0.4) || sonar('sword_swing2', 0.25, { rate: 0.5 });
      // el héroe se arrodilla
      S._ckEscenaAnim = true;
      S.tweens.add({ targets: pl, scaleY: sy0 * 0.84, duration: 420, ease: 'Quad.easeOut' });
      if (dos) { S.tweens.add({ targets: b2, scaleY: by0 * 0.84, duration: 420, delay: 160, ease: 'Quad.easeOut' }); S.time.delayedCall(160, () => sonar('ck_paso_armadura', 0.5, { rate: 0.8 })); }
      await e.esperar(1500);
      // la espada de la reina: un destello que baja a cada hombro y a la frente
      sonar('sword_swing2', 0.5, { rate: 0.6 });
      const brillo = S.add.star(elia.x + 6, elia.y - 30, 4, 2, 7, 0xffffff, 1).setBlendMode(Phaser.BlendModes.ADD).setDepth(pl.y + 60);
      objs.push(brillo); S.tweens.add({ targets: brillo, angle: 360, duration: 1400, repeat: -1 });
      const toque = async (dx, dy, txt, quien) => {
        const q = quien || pl;
        await new Promise(r => S.tweens.add({ targets: brillo, x: q.x + dx, y: q.y + dy, duration: 650, ease: 'Sine.easeInOut', onComplete: r }));
        sonar('sword_hit', 0.35, { rate: 1.7 }) || sonar('ck_campana_lejos', 0.4);
        sonar('ck_campana_lejos', 0.35, { rate: 1.2 });
        cam.flash(160, 255, 240, 200);
        for (let i = 0; i < 10; i++) {
          const c = S.add.circle(brillo.x, brillo.y, 1.5, 0xfff3c4, 1).setBlendMode(Phaser.BlendModes.ADD).setDepth(pl.y + 61);
          const an = Math.random() * Math.PI * 2, d = 10 + Math.random() * 16;
          S.tweens.add({ targets: c, x: c.x + Math.cos(an) * d, y: c.y + Math.sin(an) * d, alpha: 0, duration: 600, onComplete: () => c.destroy() });
        }
        await e.dialogo(S, 'Reina Elia', [txt], 'npc8_villager');
      };
      if (dos) {
        await toque(7, -10, 'Por su valor en la frontera, cuando la línea de Valcairn no retrocedió ni un paso…');
        await toque(-7, -10, 'Por su lealtad, cuando el castillo les dio la espalda y ustedes no se la dieron al reino…', b2);
        await toque(0, -18, 'Y por cruzar el Sello y sostener el castillo, cuando nadie más se animó…', b2);
        await e.esperar(500);
        await e.dialogo(S, 'Reina Elia', ['…levántense, ' + titulo(S) + ' y Sir Bruno.', 'Caballeros Reales de Valcairn y protectores de la corona.'], 'npc8_villager');
        S.tweens.add({ targets: b2, scaleY: by0, duration: 380, delay: 120, ease: 'Back.easeOut' });
      } else {
        await toque(7, -10, 'Por tu valor en la frontera, cuando la línea de Bruno no retrocedió ni un paso…');
        await toque(-7, -10, 'Por tu lealtad, cuando el castillo te dio la espalda y vos no se la diste al reino…');
        await toque(0, -18, 'Y por cruzar el Sello, cuando nadie más se animó…');
        await e.esperar(500);
        await e.dialogo(S, 'Reina Elia', ['…levantate, ' + titulo(S) + '.', (dama(S) ? 'Dama' : 'Caballero') + ' de Valcairn y protector' + (dama(S) ? 'a' : '') + ' de la corona.'], 'npc8_villager');
      }
      // se levanta(n): luz dorada, fanfarria y ovación
      S.tweens.add({ targets: pl, scaleY: sy0, duration: 380, ease: 'Back.easeOut' });
      S.tweens.add({ targets: brillo, alpha: 0, duration: 300 });
      cam.flash(500, 255, 225, 140); cam.shake(500, 0.004);
      sonar('ck_fanfarria', 0.8) || sonar('ck_logro', 0.7) || sonar('quest_done', 0.8);
      sonar('ck_ovacion', 0.7);
      for (let i = 0; i < (dos ? 70 : 40); i++) {
        const qq = dos && i % 2 ? b2 : pl;
        const c = S.add.circle(qq.x, qq.y - 20, 1 + Math.random() * 2, Math.random() < 0.5 ? 0xffd77a : 0xfff3c4, 1).setBlendMode(Phaser.BlendModes.ADD).setDepth(pl.y + 61);
        const an = Math.random() * Math.PI * 2, d = 30 + Math.random() * 70;
        S.tweens.add({ targets: c, x: c.x + Math.cos(an) * d, y: c.y + Math.sin(an) * d * 0.7 - 10, alpha: 0, duration: 900 + Math.random() * 600, onComplete: () => c.destroy() });
      }
      S.createFloatingText(mx, my - 60, dos ? '✦ CABALLEROS REALES DE VALCAIRN ✦' : '✦ ' + (dama(S) ? 'DAMA' : 'CABALLERO') + ' DE VALCAIRN ✦', 0xfde68a);
      if (vin) S.tweens.add({ targets: vin, strength: 0, radius: 0.9, duration: 1200 });
      S.tweens.add({ targets: luz, fillAlpha: 0, duration: 1200 });
      cam.zoomTo(z0, 1400, 'Sine.easeInOut');
      dice(vec, '¡' + titulo(S).toUpperCase() + '!' + (dos ? ' ¡SIR BRUNO!' : ''), 1600);
      sold.forEach((o, i) => S.time.delayedCall(250 + i * 130, () => { if (!o.active) return; e.globo(S, o, i % 2 ? (dos ? '¡CABALLEROS REALES!' : '¡' + (dama(S) ? 'DAMA' : 'CABALLERO') + '!') : '¡POR VALCAIRN!', 1500); S.tweens.add({ targets: o, y: o.y - 5, duration: 140, yoyo: true, repeat: 1 }); }));
      vec.forEach((o, i) => S.time.delayedCall(400 + i * 150, () => { if (!o.active) return; S.tweens.add({ targets: o, y: o.y - 6, duration: 160, yoyo: true, repeat: 1 }); }));
      await e.esperar(2200);
      dice(vec, '¡Larga vida a la reina! ¡Y a ' + (dos ? 'sus caballeros' : dama(S) ? 'su dama' : 'su caballero') + '!', 1800);
      await e.esperar(1600);
    } finally {
      S._ckEscenaAnim = false;
      try { pl.setScale(pl.scaleX, sy0); } catch (er) {}
      try { if (dos && b2.active) b2.setScale(b2.scaleX, by0); } catch (er) {}
      try { if (vin) S.time.delayedCall(1300, () => { try { cam.postFX.remove(vin); } catch (er) {} }); } catch (er) {}
      try { S.time.delayedCall(1300, () => { if (Math.abs(cam.zoom - z0) > 0.001) cam.setZoom(z0); }); } catch (er) {}
      S.time.delayedCall(1300, () => objs.forEach(o => { try { o.destroy(); } catch (er) {} }));
    }
  };
  const juicio = async S => {
    const e = E(), s = st(S); if (!e || !s || S._ckFinJuicio) return;
    S._ckFinJuicio = true;
    vaciar(S);
    const a = area(S), objs = [];
    const pon = (k, x, y, o) => { if (!S.textures.exists(k)) return null; const sp = e.actor(S, k, x, y, o); objs.push(sp); return sp; };
    // la escena: Elia frente al trono, Eloy y Bruno a los costados; el héroe abajo, en la alfombra
    const elia = pon('npc8_villager', 240, 112, { escala: 1.3 });
    const eloy = pon(ELOY(S), 176, 200, { escala: 1.3 });
    const bruno = pon('g_knight_idle', 302, 200, { escala: 1.2, anim: 'g_knight', flip: true });
    const gente = PUBLICO.map(([k, an, x, y, flip]) => { const o = pon(k, x, y, Object.assign({ escala: k.startsWith('g_') ? 1.15 : 1.25 }, an ? { anim: an } : {})); if (o) o.setFlipX(flip); return o; });
    const sold = gente.slice(0, 6).filter(Boolean), vec = gente.slice(6).filter(Boolean);
    const dice = (lista, t, ms) => { const o = lista[Math.floor(Math.random() * lista.length)]; if (o) e.globo(S, o, t, ms || 1700); return o; };
    const murmullo = () => { sonar('ck_murmullo', 0.45, { rate: 0.95 + Math.random() * 0.1 }); };
    S.placePlayerFeetAt && S.placePlayerFeetAt(a.x + 240, a.y + 330);
    S.player.setFlipX(false);
    let rey = null, g1 = null, g2 = null;
    const ok = await e.correr(S, async () => {
      await e.camara(S, 240, 260, 10);
      S.cameras.main.fadeIn(500, 0, 0, 0);
      murmullo();
      dice(vec, 'Dicen que la princesa volvió del mismísimo infierno…', 1800);
      await e.esperar(900);
      dice(vec, '¡Y con ' + nombre(S) + '!', 1400);
      await e.esperar(1300);
      // traen al Rey
      rey = pon('king_idle', 240, 500, { escala: 1.2, anim: 'kingprueba' });
      g1 = pon('g_templar_idle', 214, 516, { escala: 1.2, anim: 'g_templar' });
      g2 = pon('g_templar_idle', 266, 516, { escala: 1.2, anim: 'g_templar', flip: true });
      sonar('ck_paso_armadura', 0.5, { rate: 0.9 });
      const entra = Promise.all([e.caminar(S, rey, 240, 262, 34), e.caminar(S, g1, 212, 276, 34), e.caminar(S, g2, 268, 276, 34)]);
      await e.esperar(700); dice(vec, '¡TRAIDOR!', 1300); sonar('ck_abucheo', 0.55);
      await e.esperar(800); dice(vec, '¡Quemaste San Roque!', 1500);
      await e.esperar(900); dice(vec, 'Ese era mi rey… ese era mi rey.', 1700);
      await e.esperar(700); dice(sold, '¡Silencio en la sala!', 1400);
      await entra;
      g2.setFlipX(true); g1.setFlipX(false);
      rey.setTint(0xd8d0d0);
      await e.camara(S, 240, 200, 700);
      await e.dialogo(S, 'Rey Aldric', ['Hija… ¡hija! Estás viva. Sabía que… yo nunca quise que…'], 'king_idle');
      await e.dialogo(S, 'Princesa Elia', ['Me tiraste al portal, padre. Con tus propias manos.'], 'npc8_villager');
      dice(vec, '¿¡A su propia hija!?', 1500); murmullo(); await e.esperar(1200);
      await e.dialogo(S, 'Rey Aldric', ['¡Era poder! Para el reino, para nosotros… Lo que hay del otro lado iba a obedecerme.'], 'king_idle');
      await e.dialogo(S, 'Maestre Eloy', ['Lo que hay del otro lado no obedece a nadie, Majestad.', 'Casi lo aprendemos todos a la fuerza.'], ELOY(S));
      await e.dialogo(S, 'Princesa Elia', ['Medio reino ardió por tu ambición. San Roque, la aldea, los campos… el claro del bosque todavía arde.'], 'npc8_villager');
      dice(vec, '¡Que lo cuelguen!', 1300); sonar('ck_abucheo', 0.4, { rate: 1.1 }); await e.esperar(700);
      dice(vec, '¡No! ¡Que decida la princesa!', 1500); await e.esperar(900);
      dice(vec, '¿Alguien trajo tomates?', 1400); await e.esperar(1100);
      dice(vec, 'Me los comí en el camino…', 1500); await e.esperar(1200);
      await e.dialogo(S, 'Rey Aldric', ['…¿Y qué vas a hacer? ¿Matar a tu propio padre?'], 'king_idle');
      e.globo(S, elia, '…', 1200); await e.esperar(1400);
      await e.dialogo(S, 'Princesa Elia', ['No. No voy a ser como vos.', 'Pero tampoco voy a decidir sola.'], 'npc8_villager');
      S.cameras.main.startFollow(elia, true, 0.08, 0.08);                    // (v6) la cámara la sigue
      await e.caminar(S, elia, 240, 196, 34);
      await e.dialogo(S, 'Princesa Elia', [nombre(S) + ': vos cruzaste el Sello por mí, cuando nadie más se animó. Vos viste lo que él dejó salir.', '¿Qué hacemos con él?'], 'npc8_villager');
      const N = window.CK_NOTAS_10;
      let el = 0;
      if (N && N.elegir) el = await N.elegir(S, '¿Qué hacemos con el Rey Aldric?', ['Que se vaya del reino (destierro)', 'Que se quede, sin corona, vagando por el reino']);
      const humillado = el === 1;
      fl(s).rey_destino = humillado ? 'humillado' : 'destierro';
      murmullo();
      if (humillado) {
        await e.dialogo(S, 'Princesa Elia', ['Entonces te quedás, padre. Sin corona, sin oro y sin nombre.',
          'Vas a caminar por los pueblos que mandaste quemar, y vas a mirar a cada uno a la cara.', 'Y el pan, lo vas a pedir. Como lo pidieron ellos.'], 'npc8_villager');
        dice(vec, '¡Que pida pan como pedimos nosotros!', 1700); await e.esperar(1000);
        dice(vec, 'Es peor que el destierro… y se lo merece.', 1700); await e.esperar(900);
        dice(sold, 'Le quito la capa, Alteza.', 1400); await e.esperar(700);
        // le sacan la capa de rey: queda gris y encorvado
        S.tweens.add({ targets: rey, scaleY: rey.scaleY * 0.92, duration: 600 }); rey.setTint(0x9c9488);
        sonar('ck_tela', 0.7) || sonar('sword_swing2', 0.4, { rate: 0.6 });
        e.globo(S, rey, '…', 1600); await e.esperar(1200);
      } else {
        await e.dialogo(S, 'Princesa Elia', ['Entonces así será. Aldric de Valcairn: la corona ya no tiene gema, y tampoco va a tener rey.',
          'Salís del reino al amanecer. Sin escolta, sin oro y sin nombre. Y no volvés nunca.'], 'npc8_villager');
        dice(vec, '¡Que no vuelva!', 1400); await e.esperar(900);
        dice(vec, 'Pobre viejo… — ¿Pobre? ¡Pobre mi granero!', 1900); await e.esperar(1100);
        e.globo(S, rey, '…', 1600); await e.esperar(1200);
      }
      // se lo llevan
      rey.setFlipX(true);
      const sale = Promise.all([e.caminar(S, rey, 240, 510, 30), e.caminar(S, g1, 214, 524, 30), e.caminar(S, g2, 266, 524, 30)]);
      await e.esperar(900); dice(vec, humillado ? '¡Andá a pedir, Aldric!' : '¡Al norte, y que el viento te lleve!', 1600);
      await sale;
      [rey, g1, g2].forEach(o => o && o.active && o.setVisible(false));
      await e.esperar(400);
      await e.camara(S, 240, 200, 600);
      e.globo(S, bruno, '¡LARGA VIDA A LA REINA ELIA!', 2200);
      S.createFloatingText(a.x + 302, a.y + 150, '¡LARGA VIDA A LA REINA ELIA!', 0xfde68a);
      sonar('quest_done', 0.6, { rate: 0.8 }); sonar('ck_ovacion', 0.6);
      sold.forEach((o, i) => S.time.delayedCall(300 + i * 140, () => o.active && e.globo(S, o, i % 2 ? '¡LARGA VIDA!' : '¡VIVA LA REINA!', 1500)));
      vec.forEach((o, i) => S.time.delayedCall(500 + i * 160, () => { if (!o.active) return; S.tweens.add({ targets: o, y: o.y - 6, duration: 160, yoyo: true, repeat: 1 }); }));
      await e.esperar(2400);
      // el héroe, nombrado (v6: con la cámara siguiendo a Elia, el salón en silencio y la espada)
      await e.dialogo(S, 'Reina Elia', ['Y vos. Cruzaste el Sello por mí, cuando nadie más se animó.'], 'npc8_villager');
      S.cameras.main.startFollow(elia, true, 0.08, 0.08);
      await e.caminar(S, elia, 240, 268, 30);
      elia.setFlipX(false);
      // (04/12, nota 0 de notas (17): "antes de aceptar decimos que no somos los únicos, que hay alguien más que merece; Elia dice
      // 'no podría estar más de acuerdo', la cámara apunta a Bruno y éste, confundido, dice '¿qué me miran?'; Elia: 'vos sabés,
      // frente a mí, soldado'; Bruno se para al lado nuestro, y ahí Elia nos da los honores en plural; la gente aclama y nos
      // nombra caballeros reales")
      let b2 = null;
      if (bruno && bruno.active) {
        await e.dialogo(S, nombre(S), ['Majestad… no fui ' + (dama(S) ? 'la única' : 'el único') + '.', 'Hay alguien más que lo merece tanto como yo.'], S.player.texture.key);
        await e.dialogo(S, 'Reina Elia', ['…No podría estar más de acuerdo.'], 'npc8_villager');
        S.cameras.main.stopFollow();
        murmullo();
        await e.camara(S, bruno.x - a.x, bruno.y - a.y - 20, 800);
        bruno.setFlipX(false); await e.esperar(350); bruno.setFlipX(true); await e.esperar(350);
        await e.globo(S, bruno, '¿…Qué? ¿Qué me miran?', 1800);
        await e.dialogo(S, 'Reina Elia', ['Vos sabés. Frente a mí, soldado.'], 'npc8_villager');
        dice(vec, '¡Bruno! ¡Bruno!', 1300);
        const lado = S.player.x - a.x > 240 ? -1 : 1, bx = S.player.x - a.x + lado * 30, byy = (S.player.body ? S.player.body.bottom : S.player.y) - a.y;
        sonar('ck_paso_armadura', 0.6, { rate: 0.9 });
        S.cameras.main.startFollow(bruno, true, 0.08, 0.08);
        await e.caminar(S, bruno, bx, byy, 46);
        S.cameras.main.stopFollow();
        bruno.setFlipX(bruno.x > elia.x);
        await e.camara(S, 240, (268 + byy) / 2 - 10, 700);
        b2 = bruno;
        await e.dialogo(S, 'Reina Elia', ['Arrodíllense. Los dos.'], 'npc8_villager');
      } else await e.dialogo(S, 'Reina Elia', ['Arrodillate.'], 'npc8_villager');
      await nombrar(S, e, elia, sold, vec, dice, b2);
      await e.dialogo(S, 'Maestre Eloy', ['El Sello está cerrado otra vez. Sin las tres llaves juntas, la puerta duerme.',
        'El rojo se va a ir apagando. Va a llevar tiempo… pero se va a apagar.'], ELOY(S));
      await e.dialogo(S, 'Capitán Bruno', ['Y si algo vuelve a salir de ahí abajo… esta vez nos va a encontrar despiertos.'], 'g_knight_idle');
      await e.esperar(500);
    });
    S._ckFinJuicio = false;
    if (!ok || !st(S)) { objs.forEach(o => { try { o.destroy(); } catch (er) {} }); return; }
    const f = fl(s); f.cap3_fin = true; f.c3 = 9; f.final_juego = true; S.saveStory && S.saveStory(); S.updateObjective && S.updateObjective();
    epilogo(S, objs);
  };

  // ------------------------------------------------------------------ 3. el epílogo y el FIN
  const TEXTOS = S => {
    const f = fl(S.story);
    return [
      'El rojo se apagó en tres días. En San Roque volvieron a sonar las campanas.',
      'Bruno juntó a los soldados que quedaban y empezó a levantar de nuevo la guardia del reino.',
      'El Maestre Eloy guardó el cristal del portal en lo más hondo de la biblioteca, donde nadie lo vaya a buscar.',
      f.gaspar_fin === 'derrotado' ? 'A Sir Gaspar lo despertaron dos días después, todavía con estrellitas. Lo mandaron a limpiar los establos.'
        : 'De Sir Gaspar nadie supo más. Dicen que cruzó la frontera orca a pie, tropezando con su propia capa.',
      destino(S.story) === 'humillado'
        ? 'Y el viejo rey se quedó. Camina de pueblo en pueblo con una capa remendada, pidiendo pan en las puertas que antes mandó quemar.'
        : 'Y del viejo rey sólo se sabe que una mañana de niebla tomó el camino del norte. Solo.',
      'Valcairn tenía una reina. Y la reina, ' + (dama(S) ? 'a su dama' : 'a su caballero') + '.'
    ];
  };
  // (v7, nota 1 de notas_para_corregir (11).json: "cuando le damos volver al reino aparecemos en El Roble, en la taberna"): al
  // cerrar el resumen el héroe tiene que quedar en el Gran Salón, delante de la reina; si algo lo mandó a otro lado (la
  // partida de prueba de F4 vuelve a su arranque), se lo trae de vuelta al salón
  const quedarEnSalon = S => {
    const ir = () => { try { if (S.player && zona(S) !== SALON && !S._doorTransition && S.ckEntrar) S.ckEntrar('salon_del_trono_3', { x: 240, y: 350 }); } catch (e) {} };
    S._ckFinVuelta = S.time.now;
    ir();
    [900, 2200, 4000].forEach(ms => S.time.delayedCall(ms, () => { if (S.time.now - (S._ckFinVuelta || 0) < 5000 && /^(village|ed_taberna_2\.main|ed_taberna_nueva\.main)$/.test(zona(S))) ir(); }));
  };
  const epilogo = async (S, objs) => {
    const negro = await cartel('', 900);
    objs.forEach(o => { try { o.destroy(); } catch (er) {} });
    // detrás del negro: el salón ya con la reina en el estrado (el juego sigue después del FIN)
    try { if (S.ckEntrar) S.ckEntrar('salon_del_trono_3', { x: 240, y: 330 }); } catch (e) {}
    const caja = negro.firstElementChild;
    for (const t of TEXTOS(S)) {
      caja.style.transition = 'opacity .7s'; caja.style.opacity = '0';
      await new Promise(r => setTimeout(r, 750));
      caja.textContent = t; caja.style.opacity = '1';
      await new Promise(r => setTimeout(r, 3600));
    }
    caja.style.opacity = '0';
    await new Promise(r => setTimeout(r, 800));
    // (v3) los créditos y el resumen (ck_final_creditos.js); si no está, el cartel de antes
    const CR = window.CK_CREDITOS;
    if (CR && CR.mostrar) { try { fl(S.story).fin_juego_visto = true; S.saveStory && S.saveStory(); guardarFin(S); } catch (er) {} CR.mostrar(S, { alCerrar: () => { quitar(negro); quedarEnSalon(S); }, negro }); }
    else finJuego(S, () => quitar(negro));
  };
  // (v2) en el FIN, los logros ganados en vez de la experiencia (que es la del nivel en curso y al final suele dar casi 0)
  const logros = () => { try { const L = window.CK_LOGROS; if (L && L.LOGROS && L.datos) return Object.keys(L.datos().hechos || {}).length + ' / ' + L.LOGROS.length; } catch (e) {} return ''; };
  const duracion = seg => { seg = Math.max(0, Math.round(seg || 0)); const h = Math.floor(seg / 3600), m = Math.floor((seg % 3600) / 60); return h ? `${h} h ${m} min` : `${m} min`; };
  const jugado = S => {
    try { const PA = window.CK_PARTIDAS, i = PA && PA.activa(); const slot = i !== null && i !== undefined ? PA.leer()[i] : null; return (slot && slot.tiempo || 0) + (S._ckJugado || 0); }
    catch (e) { return S._ckJugado || 0; }
  };
  const css = () => {
    if (document.getElementById('ck-finj-css')) return;
    const x = document.createElement('style'); x.id = 'ck-finj-css';
    x.textContent = `#ck-finj{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at center,rgba(24,16,6,.9),rgba(4,3,1,.98));
      opacity:0;transition:opacity 1s;padding:16px;box-sizing:border-box}
      #ck-finj.on{opacity:1}
      #ck-finj .c{width:min(640px,100%);max-height:calc(100vh - 32px);overflow:auto;box-sizing:border-box;padding:28px 30px 22px;background:linear-gradient(180deg,#3a2614,#1e1208);
        border:3px solid #b08a48;border-radius:8px;box-shadow:0 18px 60px rgba(0,0,0,.7);color:#f3e6c8;font:16px Grenze,Georgia,serif;text-align:center}
      #ck-finj h1{margin:0;font-size:56px;letter-spacing:6px;color:#ffd77a;text-shadow:0 2px 0 #6b4a1c,0 0 24px rgba(255,200,90,.35)}
      #ck-finj h2{margin:2px 0 4px;font-size:22px;color:#e8c98a;letter-spacing:2px}
      #ck-finj .sub{margin:2px 0 18px;color:#d9c39a;font-style:italic}
      #ck-finj .stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(92px,1fr));gap:10px;margin:0 0 18px}
      #ck-finj .stats div{background:rgba(0,0,0,.28);border:1px solid #6b5230;border-radius:6px;padding:8px 6px}
      #ck-finj .stats b{display:block;font-size:21px;color:#ffe9b0}
      #ck-finj .stats span{font-size:13px;color:#cdb68d}
      #ck-finj .cred{font-size:14px;line-height:1.6;color:#d9c39a;margin-bottom:18px;padding-top:12px;border-top:1px solid #6b5230}
      #ck-finj .cred i{color:#a8916a;font-style:normal}
      #ck-finj button{font:600 17px Grenze,Georgia,serif;color:#2a1a0a;background:linear-gradient(180deg,#ffd77a,#d9a441);border:2px solid #6b4a1c;border-radius:6px;padding:8px 22px;cursor:pointer}`;
    document.head.append(x);
  };
  const finJuego = (S, alCerrar) => {
    const s = S.story, f = fl(s);
    f.fin_juego_visto = true; S.saveStory && S.saveStory();
    css();
    const d = document.createElement('div'); d.id = 'ck-finj';
    const stat = (v, n) => `<div><b>${esc(v)}</b><span>${esc(n)}</span></div>`;
    d.innerHTML = `<div class="c">
      <h1>FIN</h1>
      <h2>VALCAIRN</h2>
      <div class="sub">${esc(titulo(S))}, ${dama(S) ? 'Dama' : 'Caballero'} de Valcairn. El reino está a salvo.</div>
      <div class="stats">${stat(duracion(jugado(S)), 'jugado')}${stat(f.bestias || S.kills || 0, 'bestias vencidas')}${stat(s.coins || 0, 'monedas')}${stat(s.level || 1, 'nivel')}${logros() ? stat(logros(), 'logros') : stat(s.xp || 0, 'experiencia')}</div>
      <div class="cred">${CREDITOS.map(([a, b]) => (a ? `<i>${esc(a)}:</i> ` : '') + esc(b)).join('<br>')}</div>
      <button type="button">Seguir jugando</button></div>`;
    (document.fullscreenElement || document.getElementById('game-wrapper') || document.body).append(d);
    S._overlay = 'fin';
    guardarFin(S);   // (v2) después de armar el resumen (el tiempo jugado ya está sumado)
    try { S.physics.pause(); } catch (e) {}
    sonar('quest_done', 0.7, { rate: 0.7 });
    requestAnimationFrame(() => d.classList.add('on'));
    const cerrar = () => {
      d.classList.remove('on'); setTimeout(() => d.remove(), 900);
      if (S._overlay === 'fin') S._overlay = null;
      try { S.physics.resume(); } catch (e) {}
      document.removeEventListener('keydown', tecla, true);
      if (alCerrar) alCerrar();
      S.time.delayedCall(900, () => S.player && S.showZoneTitle && S.showZoneTitle('Valcairn', 'El reino está en paz'));
    };
    const tecla = e => { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); cerrar(); } };
    d.querySelector('button').onclick = cerrar;
    document.addEventListener('keydown', tecla, true);
  };

  // ------------------------------------------------------------------ después del final: la reina en el Gran Salón
  const REY = typeof STORY_NPCS !== 'undefined' ? STORY_NPCS.find(n => n.id === 'king') : null;
  if (REY) {
    const d = Object.getOwnPropertyDescriptor(REY, 'zone'), z0 = d && d.get ? d.get : null;
    let zv = d && !d.get ? d.value : undefined;
    Object.defineProperty(REY, 'zone', { configurable: true,
      get() { const S = window.activeGameScene, s = st(S); if (s && (terminado(s) || c3(s) === 9)) return '-'; return z0 ? z0.call(REY) : zv; },
      set(v) { zv = v; } });
  }
  const BRUNO = typeof STORY_NPCS !== 'undefined' ? STORY_NPCS.find(n => n.id === 'bruno_c3') : null;
  if (BRUNO && typeof BRUNO.lines === 'function') {
    const l0 = BRUNO.lines;
    BRUNO.lines = (s, h) => terminado(s) ? ['¡' + (window.activeGameScene ? titulo(window.activeGameScene) : 'Elegido') + '! La guardia ya tiene veinte hombres nuevos.',
      'Todavía me cuesta decir "la reina". Pero le queda bien la corona, ¿no?'] : l0(s, h);
  }
  const corteNueva = S => {
    const a = area(S); if (!a) return;
    const k = S._ckRey; if (k) { [k.sentado, k.de_pie, k.cartel].forEach(o => { try { if (o) o.destroy(); } catch (e) {} }); S._ckRey = null; }
    // la princesa de la corte (npc8) pasa a ser la reina en el estrado; los mercenarios de la puerta, guardias del reino
    (S._ckCorte || []).forEach(o => {
      if (!o || !o.active || o.type !== 'Sprite') return;
      const kk = o.texture && o.texture.key;
      if (kk === 'npc8_villager') { o.setPosition(a.x + 240, a.y + 104).setDepth(a.y + 104).setFlipX(false); }
      else if (kk === 'g_axeman_idle' && S.textures.exists('g_templar_idle')) { o.setTexture('g_templar_idle'); if (S.anims.exists('g_templar_idle')) o.play('g_templar_idle'); }
    });
    (a.talkers || []).forEach(t => {
      if (!t.ck || !t.lines || !t.lines.length) return;
      const l = String(t.lines[0]);
      if (/^Reina Elara/.test(l)) t.lines = ['Reina Elara: Mi hija… la reina. Nunca pensé que lo vería tan pronto.', 'Reina Elara: Gracias por traérmela de vuelta.'];
      else if (/^Princesa (Lía|Elia)/.test(l)) { t.x = a.x + 240; t.y = a.y + 110; t.lines = ['Reina Elia: Valcairn te debe todo, ' + titulo(S) + '.', destino(S.story) === 'humillado' ? 'Reina Elia: A veces lo veo desde la torre, pidiendo en el camino. No sé si fui justa o cruel.' : 'Reina Elia: Mi padre tomó el camino del norte. No sé si quiero saber adónde.', 'Reina Elia: La frontera orca quedó cerrada. Si extrañás pelear, en los senderos siempre sale algo.']; }
      else if (/rey 👑|Su Majestad/.test(l)) t.lines = ['Inclinaos ante Su Majestad, la reina Elia.', 'La reina recibe a todos, hasta a los que vienen embarrados 👑'];
    });
  };

  // ------------------------------------------------------------------ enganches
  const ar0 = P.onAreaShown;
  P.onAreaShown = function () {
    const r = ar0 ? ar0.apply(this, arguments) : undefined;
    try {
      const S = this, s = st(S), z = zona(S); if (!s) return r;
      if (terminado(s)) { if (z === SALON) corteNueva(S); return r; }
      if (z === ZCAM && c3(s) === 8 && mzFinal(s)) S.time.delayedCall(1200, () => { if (zona(S) === ZCAM && c3(s) === 8) vuelta(S); });
      else if (c3(s) === 9) {
        if (z === SALON) { vaciar(S); S.time.delayedCall(500, () => { if (zona(S) === SALON && !terminado(s)) juicio(S); }); }
        // se cortó en el medio: directo al Gran Salón
        else S.time.delayedCall(1200, () => { if (c3(s) === 9 && !terminado(s) && zona(S) !== SALON && !S._doorTransition) alSalon(S, 'En el Gran Salón, Elia te espera…'); });
      }
    } catch (e) { console.warn('[final]', e); }
    return r;
  };
  // (v3) en la sala del Sello, con Elia libre: el portal de Eloy
  const up0 = P.update;
  P.update = function () {
    const r = up0.apply(this, arguments);
    try {
      const S = this, s = st(S), MZ = window.CK_MAZMORRA;
      if (s && MZ && !S._ckFinEloy && !S._ckEscena && !S.dialogOpen && !S._doorTransition && c3(s) === 8 && mzFinal(s) && !fl(s).fin_eloy && zona(S) === MZ.Z && S.player
        && S.time.now > (S._ckFinEloyT || 0)) {
        if (!S._ckFinEloyT) S._ckFinEloyT = S.time.now + 1800; else { S._ckFinEloyT = S.time.now + 1e9; eloyPortal(S); }
      }
      if (S._ckFinEloyT && (!MZ || zona(S) !== MZ.Z)) S._ckFinEloyT = 0;
    } catch (e) {}
    return r;
  };
  const ob0 = P.updateObjective;
  P.updateObjective = function () {
    const r = ob0 ? ob0.apply(this, arguments) : undefined;
    try {
      const s = st(this), t = document.querySelector('#ck-objective .ck-obj-text'); if (!s || !t) return r;
      if (terminado(s)) t.textContent = 'Valcairn está en paz. Recorré el reino: los secretos, los jefes que te falten y las criaturas de los senderos';   // (v3: la frontera orca, cerrada)
      else if (c3(s) === 9) t.textContent = 'El Gran Salón: Elia va a juzgar a su padre';
    } catch (e) {}
    return r;
  };
  window.CK_FINAL = { vuelta, vueltaEloy, eloyPortal, juicio, epilogo, finJuego, corteNueva, CREDITOS, TEXTOS, PUBLICO, portalAzul, ELOY };
})();
