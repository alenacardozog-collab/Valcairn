'use strict';
/* El final de la Mazmorra del Sello (14/11, nota 142 del dueño: "al otro lado encontramos a la princesa pricionera en un domo
   de energia, y aparece el walocck q este es el ayudante del demonio peleamos contra el y luego aparece el demonio").
   - Arriba, en el altar del Sello, Elia (la princesa del castillo) está encerrada en un DOMO DE ENERGÍA (ya no en la jaula).
   - Al entrar a la arena después de las baldosas: escena. La luz del Sello late, Elia grita y en una nube violeta aparece
     MALAKAR, EL BRUJO DEL SELLO (el Warlock del pack de demonios del dueño): hechizos que caen donde estás (como el Nigromante), diablillos que llama y,
     cada tanto, desaparece en humo y aparece en otro lado de la arena.
   - Al caer el brujo, el Sello se raja del todo y sale AZRATH, EL SEÑOR DEL SELLO (el Demon_E del mismo pack, grande): zarpazos que se
     avisan, LLUVIA DE FUEGO (marcas en el piso donde caen brasas) y ONDA DE FUEGO (un aro que se abre: hay que saltarlo
     con el dash o alejarse).
   - Al vencerlo: el domo se rompe, Elia sale y habla; abajo, en la llegada, vuelve a abrirse el portal de Oswin, que lleva
     al Camino al Castillo (story.flags.mz.final).
   Presentaciones (retratos de PixelLab) y música de jefe demonio (jefe_demonio, de ck_jefes_pelea.js).
   Va después de ck_mazmorra_runas.js y ck_mazmorra_final_arte.js. Borrar su línea de index.html deja a Elia en la jaula.
   (29/11, v4, pedido del dueño: "al derrotar a Malakar… la princesa nos dice que él no era del que debemos preocuparnos,
   Malakar con su último aliento nos levita con un poder y todo empieza a temblar y sale borroso, luego aparecemos en el
   abismo, escuchamos la voz del rey demonio y tenemos un diálogo, y luego saltamos a la pelea; dale más dramatismo"):
   - LA MUERTE DE MALAKAR: queda de rodillas donde cayó. El Sello late (un latido grave), Elia avisa que él no era el
     peligro, el brujo dice sus últimas palabras y con su último aliento te levanta del piso con un rayo violeta: el héroe
     flota, todo tiembla cada vez más, caen piedras del techo, la imagen se pone borrosa y se cierra en negro mientras
     Malakar se deshace. En negro, otro latido; al abrir los ojos, el Abismo.
   - EN EL ABISMO, la primera vez: "…¿Dónde estoy?", dos latidos con la lava encendida, y la VOZ (sin verlo): un diálogo con
     él antes de que suba de la lava. Después sube, habla y ruge, y empieza la pelea. Si caés y volvés, sólo sube y pelea.
   (29/11, v5, nota 3 de notas_para_corregir (10).json: "ajustá la dificultad de los jefes finales, siento que se derrotan
   fácilmente, que aguanten más") Malakar con 55 de vida (antes 30) y Azrath con 90 (antes 48); la dificultad y el nivel
   del héroe los suben encima como a todos los jefes. Los corazones de lava de Azrath aguantan 7 golpes (ck_azrath_abismo.js v3). */
/* (30/11, v6, notas 5 y 6 de notas_para_corregir (11).json):
   - "Malakar aparece muy encima de nosotros, dale espacio": sale delante del domo (y 168, antes 200) y, si el héroe entró
     muy adentro, retrocede unos pasos antes de que aparezca.
   - "Que este personaje (Azrath) entre con más drama: partículas de fuego empiecen a juntarse en el medio y de un impact frame
     de fuego aparezca el demonio": brasas que llegan de todos lados y se juntan en una bola que crece y late, el cuadro de
     impacto (pantalla blanca con su silueta negra, después negra con la silueta de fuego) y ahí está, enorme, con un anillo
     de fuego que estalla alrededor. */
/* (04/12, notas 3 y 6 de notas_para_corregir (17)): al llegar a la arena primero se habla con Elia (desde su domo) y después
   salen chispas que se juntan y aparece Malakar; la muerte de Azrath es larga: "¡No! ¡Esto no termina así!", se eleva sobre la
   lava, titila entre fuego y blanco cada vez más rápido y estalla en brasas (az_flota, az_estalla); un silencio, su cartel y
   la luz se lleva todo de vuelta a la sala del Sello (ck_abismo_vuelta). Después, como antes, el domo y Elia. */
(function () {
  if (typeof MainGameScene === 'undefined' || !window.CK_MAZMORRA || !window.CK_MAZMORRA._t) return;
  const P = MainGameScene.prototype, MZ = window.CK_MAZMORRA, T = MZ._t, Z = MZ.Z;
  const ART = window.CK_MZ_FINAL_ARTE || {};
  const ADD = () => Phaser.BlendModes.ADD;
  const zona = S => (S.currentZoneKey ? S.currentZoneKey() : '');
  const aqui = S => !!(S && zona(S) === Z && S.currentInterior && S.currentInterior.area);
  const fl = S => MZ.fl(S);
  const guardar = S => { try { S.saveStory && S.saveStory(); } catch (e) {} };
  const son = (k, v, o) => { try { return typeof sfx !== 'undefined' && sfx.fx(k, v, o); } catch (e) { return false; } };
  const R = (a, b) => a + Math.random() * (b - a);
  const vivo = e => e && e.active && !e.isDead;
  const pies = S => ({ x: S.player.body ? S.player.body.center.x : S.player.x, y: S.player.body ? S.player.body.bottom : S.player.y });
  const E = () => window.CK_ESCENA;
  const BRUJO = 'brujo_sello', DEMONIO = 'demonio_sello';
  const N_BRUJO = 'Malakar, el Brujo del Sello', N_DEMONIO = 'Azrath, el Rey Demonio';
  const ALTAR = { x: 720, y: 150 }, DOMO = { x: 720, y: 128, rx: 30, ry: 40 }, CENTRO = { x: 720, y: 230 };
  const ARENA = [492, 120, 948, 292];
  const BRUJO_Y = 168;                                         // (v6) Malakar sale delante del domo (antes CENTRO.y - 30)

  // ================================================================== el brujo y el demonio (del pack del dueño: Warlock y Demon_E, hojas de 100 px)
  window.GAME_ASSETS_BASE64 = window.GAME_ASSETS_BASE64 || {};
  const hojas = (id, an) => an.forEach(a => { if (ART[id + '_' + a]) window.GAME_ASSETS_BASE64[id + '_' + a] = ART[id + '_' + a]; });
  if (typeof ENEMY_TYPES !== 'undefined' && ART.brujo_sello_idle && !ENEMY_TYPES[BRUJO]) {
    hojas(BRUJO, ['idle', 'walk', 'attack1', 'attack2', 'hurt', 'death']);
    // de cerca, el bastonazo (ataque 1); de lejos, el hechizo que cae donde estás (ataque 2), como el Nigromante
    ENEMY_TYPES[BRUJO] = { name: N_BRUJO, frames: { idle: 6, walk: 8, attack1: 7, attack2: 6, hurt: 4, death: 11 }, hp: 55, speed: 62, dmg: 1, reach: 46,
      cd: 2000, hitAt: 420, xp: 260, coins: 90, scale: 1.45, boss: true, meleeToo: true, rangedAnim: 'attack2', rangedHitAt: 380,
      sfx: ['necro_cast', 'wizard_hurt', 'ck_demonio_muere', 0.9], ranged: { key: 'necro_bolt', frames: 6, mode: 'drop', range: 320, radius: 26, fall: 520 },
      summon: { type: 'demonio_menor', every: 11000, max: 3 } };
  }
  const DEF_DEMONIO = { name: N_DEMONIO, frames: { idle: 6, walk: 8, attack1: 8, attack2: 8, hurt: 4, death: 4 }, hp: 90, speed: 64, dmg: 2, reach: 58,
    cd: 2100, hitAt: 360, xp: 600, coins: 250, scale: 2.0, boss: true, sfx: ['ck_demonio_rugido', 'beast_hurt', 'ck_demonio_muere', 0.7] };
  if (typeof ENEMY_TYPES !== 'undefined' && ART.demonio_sello_idle && !ENEMY_TYPES[DEMONIO]) {
    hojas(DEMONIO, ['idle', 'walk', 'attack1', 'attack2', 'hurt', 'death']);
    ENEMY_TYPES[DEMONIO] = Object.assign({}, DEF_DEMONIO);
  }
  const cargarDemonio = () => {};

  // ================================================================== presentaciones
  const presentar = () => {
    try {
      const PR = window.CK_PRESENTACIONES, A = window.CK_PRES_ARTE;
      if (!PR || !PR.ELENCO || !A || !A.retratos || PR.POR_ID.brujo) return;
      const nuevos = [
        { id: 'brujo', nombre: 'MALAKAR', etiqueta: 'Jefe', titulo: 'El Brujo del Sello', lado: 'enemigo', fuente: 'hueso', tema: 'niebla',
          dialogo: /^Malakar/, tipos: [BRUJO], colores: ['#f6e8ff', '#c05cff', '#7a0f2a'], contorno: '#12041c', banda: ['#12061c', '#3d1460'], acento: '#ff3a4a', resp: 'necro_cast' },
        { id: 'demonio', nombre: 'AZRATH', etiqueta: 'Jefe final', titulo: 'El Rey Demonio', lado: 'enemigo', fuente: 'orco', tema: 'golpe',
          dialogo: /^Azrath/, tipos: [DEMONIO], colores: ['#fff2b0', '#ff6a1f', '#8c0d0d'], contorno: '#1a0303', banda: ['#200404', '#6a0d0d'], acento: '#ff5a1f', resp: 'ck_demonio_rugido' }
      ];
      nuevos.forEach(c => { PR.ELENCO.push(c); PR.POR_ID[c.id] = c; c.tipos.forEach(t => { PR.POR_TIPO[t] = c; }); });
      if (ART.ret_brujo) A.retratos.brujo = ART.ret_brujo;
      if (ART.ret_demonio) A.retratos.demonio = ART.ret_demonio;
    } catch (e) { console.warn('[mazmorra final]', e); }
  };
  presentar(); window.addEventListener('load', presentar);

  // ================================================================== el domo y Elia
  const armar = S => {
    const M = S._mz, F = fl(S), a = M.a;
    M._fin = { t0: S.time.now };
    cargarDemonio(S);
    // fuera la jaula y el dibujo chico de la princesa
    try { if (M.ents.jaula) M.ents.jaula.setVisible(false); } catch (e) {}
    try { M.objs.forEach(o => { if (o && o.texture && /^(ckmzr_jaula_barras|ckc_princesa)$/.test(o.texture.key)) o.setVisible(false); }); } catch (e) {}
    try { M.objs.forEach(o => { if (o && o.texture && o.texture.key === 'ckmz_halo' && Math.abs(o.x - a.x - 720) < 2 && Math.abs(o.y - a.y - 132) < 2) o.setVisible(false); }); } catch (e) {}
    M.elia = null;
    if (F.final) return;                                        // ya salió: en el altar no queda nadie
    const key = S.textures.exists('npc8_villager') ? 'npc8_villager' : 'ckc_princesa';
    const el = S.add.sprite(a.x + ALTAR.x, a.y + ALTAR.y, key).setOrigin(0.5, 1).setScale(key === 'npc8_villager' ? 1.55 : 1.15).setDepth(a.y + 160);
    if (key === 'npc8_villager' && S.anims.exists('npc8_idle')) el.play('npc8_idle');
    const g = S.add.graphics().setDepth(a.y + 161).setBlendMode(ADD());
    const z = S.add.zone(a.x + DOMO.x, a.y + ALTAR.y - 6, DOMO.rx * 2, 16); S.physics.add.existing(z, true); S.interiorObstacles.add(z);
    M.objs.push(el, g, z);
    M._fin.elia = el; M._fin.domo = g; M._fin.domoZ = z;
  };
  const pintarDomo = (S, t) => {
    const M = S._mz, U = M._fin, g = U.domo; if (!g || !g.active) return;
    const a = M.a, cx = a.x + DOMO.x, cy = a.y + DOMO.y, k = U.romper ? U.romper.k : 1;
    g.clear(); if (k <= 0) return;
    const late = 0.75 + 0.25 * Math.sin(t / 260);
    g.fillStyle(0xd06aff, 0.12 * late * k).fillEllipse(cx, cy, DOMO.rx * 2, DOMO.ry * 2);
    g.lineStyle(2, 0xe8a0ff, 0.75 * late * k).strokeEllipse(cx, cy, DOMO.rx * 2, DOMO.ry * 2);
    g.lineStyle(1, 0xffd0ff, 0.35 * k);
    for (let i = 0; i < 6; i++) {                               // la trama de energía que gira
      const an = t / 900 + i * Math.PI / 3, x = cx + Math.cos(an) * DOMO.rx * 0.85, y = cy + Math.sin(an) * DOMO.ry * 0.3;
      g.lineBetween(x, cy - DOMO.ry * 0.92, x, cy + DOMO.ry * 0.92 * Math.abs(Math.cos(an)) * 0.2 + y - cy);
    }
    for (let i = 0; i < 4; i++) { const an = t / 400 + i * 1.7; g.fillStyle(0xfff0ff, 0.8 * k).fillRect(cx + Math.cos(an) * DOMO.rx - 1, cy + Math.sin(an * 1.3) * DOMO.ry - 1, 2, 2); }
  };

  // ================================================================== las escenas y las peleas
  const jefeVivo = (S, tipo) => S.enemies && S.enemies.getChildren().find(e => vivo(e) && e.type === tipo);
  const aparecerBrujo = S => {
    const M = S._mz, a = M.a, F = fl(S), es = E(), U = M._fin;
    if (U.escena) return; U.escena = 'brujo';
    const pelear = () => {
      if (!aqui(S) || jefeVivo(S, BRUJO)) return;
      const e = S.spawnEnemy(a.x + CENTRO.x, a.y + BRUJO_Y, BRUJO);
      if (e) { e._mz = true; e.zone = Z; e._tp = S.time.now + 7000; S.time.delayedCall(500, () => vivo(e) && S.alertEnemy(e)); }
      U.escena = null;
    };
    const humo = (x, y, n) => { for (let i = 0; i < (n || 22); i++) { const c = S.add.circle(x + R(-16, 16), y + R(-26, 6), R(3, 7), Math.random() < 0.6 ? 0x6a2a9a : 0x2a0f3a, 0.85).setDepth(y + 60);
      S.tweens.add({ targets: c, x: c.x + R(-30, 30), y: c.y - R(10, 40), scale: R(1.6, 2.6), alpha: 0, duration: R(600, 1100), onComplete: () => c.destroy() }); } };
    if (!es || !es.correr) { pelear(); return; }
    es.correr(S, async () => {
      // (v6) espacio: si el héroe quedó muy cerca del medio, retrocede hasta el borde de abajo de la arena
      try {
        const pf = pies(S), dy = (a.y + 272) - pf.y;
        if (dy > 4 && S.player) await new Promise(r => S.tweens.add({ targets: S.player, y: S.player.y + dy, duration: Math.min(700, 260 + dy * 6), ease: 'Sine.easeOut', onComplete: r }));
      } catch (er) {}
      await es.camara(S, 720, 190, 900);
      // (04/12, nota 6 de notas (17): "acá llegamos y encontramos a Elia y hablamos con ella; luego empiezan a salir chispas y
      // aparece Malakar") primero Elia, desde su jaula de luz; después las chispas que se juntan y el brujo
      if (U.elia && U.elia.active) {
        U.elia.setFlipX(S.player.x < U.elia.x);
        await es.dialogo(S, 'Princesa Elia', ['¿…Hay alguien ahí?', '¡' + nombre(S) + '! ¡Sos vos! ¿Te mandó mi padre?'], 'npc8_villager');
        await es.globo(S, S.player, 'Vine a sacarte de acá, Alteza.', 1800);
        await es.dialogo(S, 'Princesa Elia', ['No puedo salir: esta luz me encierra. Cada vez que la toco, las runas del piso se encienden más.',
          'Y no estoy sola. Hay alguien más acá abajo… lo escucho rezarle a la piedra.'], 'npc8_villager');
      }
      // las chispas: aparecen de la nada, chisporrotean y se juntan donde va a salir
      const cxB = a.x + CENTRO.x, cyB = a.y + BRUJO_Y;
      son('ck_chispas_magia', 0.85) || son('necro_cast', 0.5, { rate: 0.7 });
      const chispero = S.time.addEvent({ delay: 45, repeat: 40, callback: () => {
        for (let i = 0; i < 2; i++) {
          const an = R(0, Math.PI * 2), d = R(30, 90), c = S.add.rectangle(cxB + Math.cos(an) * d, cyB + 10 + Math.sin(an) * d * 0.5, R(1, 3), R(1, 3),
            Math.random() < 0.55 ? 0xd070ff : 0xff4a5a, 1).setDepth(cyB + 70).setBlendMode(ADD());
          S.tweens.add({ targets: c, x: cxB + R(-4, 4), y: cyB + R(-8, 14), alpha: { from: 1, to: 0.2 }, duration: R(380, 700), ease: 'Quad.easeIn', onComplete: () => c.destroy() });
        }
      } });
      S.cameras.main.shake(1400, 0.003);
      await es.esperar(700);
      if (U.elia) await es.globo(S, U.elia, '¡Cuidado! ¡Es él!', 1500, 50);
      await es.esperar(300);
      chispero.remove();
      S.cameras.main.shake(600, 0.006); son('ck_demonio_rugido', 0.5, { rate: 0.6 });
      S.cameras.main.flash(200, 200, 90, 255);
      son('ck_portal_abre', 0.6, { rate: 1.4 }) || son('necro_cast', 0.7);
      humo(a.x + CENTRO.x, a.y + BRUJO_Y + 30, 30);
      const k = S.textures.exists(BRUJO + '_idle') ? BRUJO + '_idle' : null;
      const b = k ? S.add.sprite(a.x + CENTRO.x, a.y + BRUJO_Y, k).setScale(ENEMY_TYPES[BRUJO].scale).setDepth(a.y + BRUJO_Y + 60).setAlpha(0) : null;
      if (b) { if (S.anims.exists(k)) b.play(k); b.setFlipX(S.player.x < b.x); S.tweens.add({ targets: b, alpha: 1, duration: 600 }); }
      await es.esperar(800);
      await es.dialogo(S, N_BRUJO, ['Así que el perro del Rey llegó hasta el Sello…', 'La sangre de la niña ya abrió la primera grieta. Cuando el domo se cierre del todo, el Amo despierta.', 'Y vos no vas a estar para verlo.'], BRUJO + '_idle');
      if (b) { humo(b.x, b.y + 30, 14); b.destroy(); }
      es.seguir(S);
    }).then(pelear).catch(pelear);
  };
  // el brujo se esfuma y aparece en otro lado de la arena
  const teletransporte = (S, b) => {
    const M = S._mz, a = M.a;
    let x = 0, y = 0;
    for (let i = 0; i < 12; i++) { x = a.x + R(ARENA[0] + 30, ARENA[2] - 30); y = a.y + R(ARENA[1] + 60, ARENA[3] - 10); if (!S.navIsFree || S.navIsFree(x, y)) break; }
    const puff = (px, py) => { for (let i = 0; i < 16; i++) { const c = S.add.circle(px + R(-12, 12), py + R(-20, 8), R(3, 6), 0x5a1f8a, 0.8).setDepth(py + 60);
      S.tweens.add({ targets: c, y: c.y - R(10, 30), scale: 2, alpha: 0, duration: R(500, 800), onComplete: () => c.destroy() }); } };
    puff(b.x, b.y + 20); son('necro_cast', 0.5, { rate: 1.3 });
    b.setAlpha(0);
    try { b.body.reset(x, y); } catch (e) { b.setPosition(x, y); }
    S.time.delayedCall(250, () => { if (!vivo(b)) return; puff(b.x, b.y + 20); S.tweens.add({ targets: b, alpha: 1, duration: 250 }); });
  };
  const aparecerDemonio = S => {
    const M = S._mz, a = M.a, es = E(), U = M._fin;
    if (U.escena === 'demonio') return; U.escena = 'demonio';
    cargarDemonio(S);
    const pelear = () => {
      if (!aqui(S) || jefeVivo(S, DEMONIO)) return;
      if (!ENEMY_TYPES[DEMONIO]) { S.time.delayedCall(300, pelear); return; }
      const e = S.spawnEnemy(a.x + CENTRO.x, a.y + CENTRO.y - 20, DEMONIO);
      if (e) { e._mz = true; e.zone = Z; e._esp = S.time.now + 6000; e._espN = 0; S.time.delayedCall(500, () => vivo(e) && S.alertEnemy(e)); }
      U.escena = null;
    };
    if (!es || !es.correr) { S.time.delayedCall(1500, pelear); return; }
    const F = fl(S), largo = !F.voz;
    es.correr(S, async () => {
      await es.esperar(largo ? 600 : 900);
      // (29/11, v4) la primera vez, antes de verlo, su voz
      if (largo && S.player) {
        S.player.setFlipX(false);
        await es.globo(S, S.player, '…¿Dónde estoy?', 1700);
        for (let i = 0; i < 2; i++) {
          son('ck_latido_abismo', 0.95) || son('ck_derrumbe', 0.4, { rate: 0.5 });
          S.cameras.main.flash(320, 140, 20, 0); S.cameras.main.shake(380, 0.003 + i * 0.002);
          await es.esperar(950);
        }
        await es.dialogo(S, 'Una voz desde la lava', ['…Por fin baja alguien que no tiembla.',
          'Mil años escuchando pasos sobre mi piedra. Reyes, brujos, ladrones… Todos bajaron a pedirme algo.',
          '¿Y vos, guerrero? ¿Qué viniste a buscar al fondo del mundo?'], null);
        await es.dialogo(S, nombre(S), ['A la princesa. Y a mandarte de vuelta a dormir.'], S.player.texture.key);
        son('az_risa', 0.95) || son('ck_demonio_rugido', 0.5, { rate: 0.75 });
        S.cameras.main.shake(900, 0.004);
        await es.dialogo(S, 'Una voz desde la lava', ['Je, je, je… Dormir. Mil años dormí, y nunca estuve solo.',
          'Arriba, en tu castillo, alguien me escucha desde hace mucho. ¿Quién creés que le abrió la puerta a mi brujo?',
          'Acercate a la orilla, perro del Rey… y mirá lo que tu reino despertó.'], null);
        F.voz = 1; guardar(S);
      }
      await es.camara(S, 720, 120, 900);
      for (let i = 0; i < 3; i++) { S.cameras.main.flash(180, 255, 40, 30); S.cameras.main.shake(350, 0.006 + i * 0.003); son('ck_derrumbe', 0.6 + i * 0.15); await es.esperar(520); }
      const k = S.textures.exists(DEMONIO + '_idle') ? DEMONIO + '_idle' : null;
      const cx = a.x + 720, cy = a.y + CENTRO.y - 20;
      const d = k ? S.add.sprite(cx, cy, k).setScale(DEF_DEMONIO.scale).setDepth(a.y + 250).setAlpha(0) : null;
      if (d && S.anims.exists(k)) d.play(k);
      await es.camara(S, 720, CENTRO.y - 40, 700);
      // (v6) las brasas llegan de todos lados y se juntan en el medio en una bola de fuego que crece y late
      const nucleo = S.add.circle(cx, cy - 30, 6, 0xffc060, 0.9).setDepth(a.y + 252).setBlendMode(Phaser.BlendModes.ADD);
      const halo = S.add.circle(cx, cy - 30, 14, 0xff4010, 0.35).setDepth(a.y + 251).setBlendMode(Phaser.BlendModes.ADD);
      son('ck_fuego_carga', 0.8) || son('fire_cast', 0.7, { rate: 0.6 });
      const brasa = () => {
        const an = R(0, Math.PI * 2), r0 = R(150, 260);
        const c = S.add.rectangle(cx + Math.cos(an) * r0, cy - 30 + Math.sin(an) * r0 * 0.7, R(2, 4), R(2, 4), Math.random() < 0.5 ? 0xffb040 : 0xff5a1a, 1).setDepth(a.y + 253).setBlendMode(Phaser.BlendModes.ADD);
        S.tweens.add({ targets: c, x: cx + R(-4, 4), y: cy - 30 + R(-4, 4), duration: R(520, 900), ease: 'Quad.easeIn', onComplete: () => c.destroy() });
      };
      for (let i = 0; i < 22; i++) {
        for (let j = 0; j < 4 + (i >> 2); j++) brasa();
        const t = (i + 1) / 22;
        nucleo.setRadius(6 + t * 26); halo.setRadius(14 + t * 54); halo.setAlpha(0.25 + t * 0.35 + Math.sin(i) * 0.05);
        if (i % 5 === 0) { S.cameras.main.shake(200, 0.002 + t * 0.006); son('ck_derrumbe', 0.3 + t * 0.4, { rate: 1.2 - t * 0.4 }); }
        await es.esperar(80);
      }
      son('az_rugido', 1) || son('ck_demonio_rugido', 1, { rate: 0.55 });
      // el cuadro de impacto: blanco con la silueta negra, negro con la silueta de fuego, y aparece
      const cam = S.cameras.main;
      const tapa = S.add.rectangle(0, 0, cam.width * 2, cam.height * 2, 0xffffff, 1).setOrigin(0, 0).setScrollFactor(0).setDepth(99990);
      nucleo.destroy(); halo.destroy();
      if (d) { d.setAlpha(1).setDepth(99991).setTintFill(0x000000); }
      cam.shake(500, 0.02);
      son('ck_golpe_drama', 1) || son('ck_pisoton_jefe', 1);
      await es.esperar(110);
      tapa.setFillStyle(0x140000, 1); if (d) d.setTintFill(0xffb347);
      await es.esperar(110);
      tapa.setFillStyle(0xffffff, 1); if (d) d.setTintFill(0x000000);
      await es.esperar(70);
      tapa.destroy();
      if (d) { d.clearTint(); d.setDepth(a.y + 250); }
      cam.flash(420, 255, 120, 30);
      try { T.chispas(S, cx, cy - 20, 60, 0xff6020, 150); } catch (e) {}
      const anillo = S.add.ellipse(cx, cy + 40, 40, 16, 0xff7a20, 0.7).setDepth(a.y + 249).setBlendMode(Phaser.BlendModes.ADD);
      S.tweens.add({ targets: anillo, scaleX: 9, scaleY: 9, alpha: 0, duration: 900, ease: 'Cubic.easeOut', onComplete: () => anillo.destroy() });
      S.cameras.main.shake(900, 0.014); son('ck_pisoton_jefe', 1) || son('ck_derrumbe_pesado', 0.9);
      await es.esperar(600);
      await es.dialogo(S, N_DEMONIO, largo
        ? ['Mirame bien. Soy lo último que vas a ver.', '¿El Reino me manda a un solo guerrero? Qué ofensa.', 'Primero tu alma. Después, la de la niña. Y después… tu reino entero.']
        : ['¿Otra vez vos? El Abismo tiene paciencia.', 'Primero tu alma. Después… la de ella.'], DEMONIO + '_idle');
      // (29/11, v4) el rugido que larga la pelea
      son('az_rugido', 1, { rate: 0.9 }) || son('ck_demonio_rugido', 1, { rate: 0.5 });
      S.cameras.main.flash(260, 255, 60, 20); S.cameras.main.shake(900, 0.016);
      try { T.chispas(S, a.x + 720, a.y + CENTRO.y - 30, 40, 0xff6020, 110); } catch (e) {}
      await es.esperar(700);
      if (d) d.destroy();
      es.seguir(S);
    }).then(pelear).catch(pelear);
  };
  const nombre = S => { const h = (typeof HEROES !== 'undefined' && (HEROES[S.playerHero] || HEROES.soldier)) || { name: 'HÉROE' }; return h.name.charAt(0) + h.name.slice(1).toLowerCase(); };

  // (29/11, v4) la muerte de Malakar: Elia avisa que él no era el peligro, el brujo te levanta con su último aliento, todo
  // tiembla y se pone borroso, y al abrir los ojos estás en el Abismo (ck_mazmorra_lava.js)
  const ultimoAliento = async (S, es, d) => {
    const M = S._mz, a = M.a, U = M._fin, cam = S.cameras.main, pl = S.player, hero = S.playerHero;
    const objs = [], evs = [];
    let blur = null, vin = null, y0 = pl.y, flota = false;
    const fuera = () => { if (!aqui(S) || !S._mz) throw new Error('fuera'); };
    const efectos = () => {
      evs.forEach(ev => { try { ev.remove(); } catch (e) {} }); evs.length = 0;
      objs.forEach(o => { try { S.tweens.killTweensOf(o); o.destroy(); } catch (e) {} }); objs.length = 0;
      try { if (blur) cam.postFX.remove(blur); if (vin) cam.postFX.remove(vin); } catch (e) {} blur = vin = null;
      if (flota) { flota = false; try { S.tweens.killTweensOf(pl); pl.y = y0; pl.clearTint(); if (pl.body) pl.body.enable = true; } catch (e) {} }
      S._ckEscenaAnim = false;
    };
    const puff = (x, y, n, col) => { for (let i = 0; i < n; i++) { const c = S.add.circle(x + R(-14, 14), y + R(-22, 6), R(3, 7), col || (Math.random() < 0.6 ? 0x6a2a9a : 0x2a0f3a), 0.85).setDepth(y + 60);
      S.tweens.add({ targets: c, x: c.x + R(-26, 26), y: c.y - R(10, 40), scale: R(1.6, 2.6), alpha: 0, duration: R(600, 1100), onComplete: () => c.destroy() }); } };
    try {
      // Malakar, de rodillas donde cayó (los primeros cuadros de su muerte, quietos)
      const kd = S.textures.exists(BRUJO + '_death') ? BRUJO + '_death' : null;
      const mk = kd ? S.add.sprite(d.x, d.y, kd, 2).setOrigin(d.ox, d.oy).setScale(d.sx || 1).setFlipX(d.flip).setDepth(d.y + 30).setAlpha(0) : null;
      if (mk) { objs.push(mk); S.tweens.add({ targets: mk, alpha: 1, duration: 500 }); }
      const cab = mk ? 18 * (d.sx || 1) : 40;
      const p0 = pies(S);
      await es.camara(S, (p0.x + d.x) / 2 - a.x, (p0.y + d.y) / 2 - a.y - 16, 800); fuera();
      son('sp_malakar_risa', 0.5, { rate: 0.7 });
      if (mk) await es.globo(S, mk, 'Je… je… je…', 1500, cab);
      // el Sello late
      son('ck_latido_abismo', 0.8) || son('ck_derrumbe', 0.4, { rate: 0.5 });
      cam.shake(600, 0.0025); cam.flash(240, 90, 20, 40);
      await es.esperar(700); fuera();
      if (U.elia && U.elia.active) { U.elia.setFlipX(pl.x < U.elia.x); await es.globo(S, U.elia, '¡Esperá! ¡No te acerques a él!', 1500, 50); }
      await es.dialogo(S, 'Princesa Elia', ['No bajes la guardia… Él no era del que teníamos que preocuparnos.',
        '¿No lo sentís? Debajo del Sello hay algo que respira… y está despierto.'], 'npc8_villager'); fuera();
      await es.dialogo(S, N_BRUJO, ['La niña tiene razón, perro del Rey…', 'Yo sólo era la llave. Y la llave ya giró.',
        'Con lo que me queda de aliento… te llevo ante el Amo. Que te conozca en persona.'], BRUJO + '_idle'); fuera();
      // el poder: un rayo violeta desde su mano y el héroe se levanta del piso
      son('sp_malakar_conjuro', 0.8, { rate: 0.8 }) || son('necro_cast', 0.7);
      son('ck_levitacion', 0.95) || son('magic_cast', 0.6, { rate: 0.5 });
      if (mk) { mk.setTint(0xe0b0ff); S.tweens.add({ targets: mk, alpha: 0.75, duration: 300, yoyo: true, repeat: -1 }); }
      const rayo = S.add.graphics().setBlendMode(ADD()).setDepth(29000); objs.push(rayo);
      const aura = S.add.ellipse(pl.x, pl.y, 34, 46, 0xb060ff, 0.18).setStrokeStyle(2, 0xe0b0ff, 0.8).setBlendMode(ADD()).setDepth(28990); objs.push(aura);
      S.tweens.add({ targets: aura, scaleX: 1.15, scaleY: 1.1, alpha: 0.6, duration: 260, yoyo: true, repeat: -1 });
      flota = true; y0 = pl.y;
      try { if (pl.body) pl.body.enable = false; } catch (e) {}
      S._ckEscenaAnim = true;
      if (S.anims.exists(hero + '_hurt')) pl.play(hero + '_hurt', true);
      pl.setTint(0xdcc0ff);
      const mano = () => mk ? { x: mk.x + (mk.flipX ? -8 : 8) * (d.sx || 1), y: mk.y - 6 * (d.sx || 1) } : { x: d.x, y: d.y };
      evs.push(S.time.addEvent({ delay: 40, loop: true, callback: () => {
        if (!pl.active) return;
        const m = mano(), hx = pl.x, hy = pl.y - 4;
        rayo.clear();
        for (const [w, al, col] of [[7, 0.18, 0xa040ff], [3, 0.55, 0xd090ff], [1, 0.95, 0xffffff]]) {
          rayo.lineStyle(w, col, al).beginPath().moveTo(m.x, m.y);
          for (let i = 1; i < 6; i++) { const t = i / 6; rayo.lineTo(m.x + (hx - m.x) * t + R(-3, 3), m.y + (hy - m.y) * t + R(-3, 3)); }
          rayo.lineTo(hx, hy).strokePath();
        }
        aura.setPosition(hx, hy);
        const c = S.add.rectangle(hx + R(-12, 12), y0 + R(-2, 4), R(1, 3), R(2, 4), Math.random() < 0.5 ? 0xc080ff : 0xffffff, 0.9).setBlendMode(ADD()).setDepth(28995);
        S.tweens.add({ targets: c, y: c.y - R(20, 50), alpha: 0, duration: R(500, 900), onComplete: () => c.destroy() });
      } }));
      await new Promise(r => S.tweens.add({ targets: pl, y: y0 - 26, duration: 1800, ease: 'Sine.easeInOut', onComplete: r })); fuera();
      S.tweens.add({ targets: pl, y: y0 - 31, duration: 650, ease: 'Sine.easeInOut', yoyo: true, repeat: -1 });
      es.globo(S, pl, '¡¿Qué…?! ¡No puedo moverme!', 1900);
      // todo tiembla, caen piedras del techo y la imagen se pone borrosa
      cam.shake(2600, 0.004); son('ck_derrumbe', 0.6);
      evs.push(S.time.addEvent({ delay: 90, loop: true, callback: () => {
        const v = cam.worldView, x = v.x + R(0, v.width), y = v.y - 6;
        const s = S.add.rectangle(x, y, R(2, 5), R(2, 5), Math.random() < 0.5 ? 0x4a3a44 : 0x2c2228, 1).setDepth(29010);
        S.tweens.add({ targets: s, y: y + R(v.height * 0.5, v.height), angle: R(-180, 180), duration: R(700, 1200), ease: 'Quad.easeIn', onComplete: () => { try { T.polvo(S, s.x, s.y, 3, 0x3a2a30); } catch (e) {} s.destroy(); } });
      } }));
      try {
        if (cam.postFX) {
          blur = cam.postFX.addBlur(1, 2, 2, 0); vin = cam.postFX.addVignette(0.5, 0.5, 0.9, 0);
          if (blur) S.tweens.add({ targets: blur, strength: 1.6, duration: 3600, ease: 'Quad.easeIn' });
          if (vin) S.tweens.add({ targets: vin, strength: 0.6, radius: 0.55, duration: 3600 });
        }
      } catch (e) { blur = vin = null; }
      await es.esperar(1300); fuera();
      if (U.elia && U.elia.active) es.globo(S, U.elia, '¡Soltalo! ¡SOLTALO!', 1500, 50);
      await es.esperar(900); fuera();
      cam.shake(2400, 0.009); son('ck_derrumbe_pesado', 0.8) || son('ck_derrumbe', 0.9);
      son('ck_demonio_rugido', 0.45, { rate: 0.45 });                      // de muy abajo
      // Malakar se deshace
      if (mk) { S.tweens.killTweensOf(mk); mk.setAlpha(1).clearTint(); if (S.anims.exists(BRUJO + '_death')) mk.play({ key: BRUJO + '_death', startFrame: 4 }); puff(mk.x, mk.y + 10, 24); }
      son('sp_malakar_muerte', 0.6, { rate: 0.85 });
      await es.esperar(1000); fuera();
      cam.flash(260, 200, 120, 255); cam.shake(1600, 0.016);
      await new Promise(r => { let ok = false; const f = () => { if (!ok) { ok = true; r(); } }; cam.once('camerafadeoutcomplete', f); cam.fadeOut(1100, 0, 0, 0); setTimeout(f, 1500); });
      fuera();
      // en negro: un latido… y el Abismo
      efectos();
      son('ck_latido_abismo', 1) || son('ck_derrumbe', 0.5, { rate: 0.4 });
      U.alAbismo = true;
      const A = window.CK_ABISMO;
      if (A && A.entrar) A.entrar(S);
      cam.startFollow(pl, true, 1, 1); cam.centerOn(pl.x, pl.y);
      await es.esperar(1500); fuera();
      cam.startFollow(pl, true, 0.09, 0.09);
      cam.fadeIn(1700, 0, 0, 0);
      await es.esperar(1500);
    } catch (e) {
      if (!(e && e.message === 'fuera')) console.warn('[mazmorra final, último aliento]', e);
      try { cam.resetFX(); } catch (er) {}
    } finally { efectos(); }
  };
  // los golpes especiales de Azrath
  const marca = (S, x, y, r, ms) => {
    const g = S.add.ellipse(x, y, r * 2, r * 1.24).setStrokeStyle(2, 0xff4020, 0.95).setFillStyle(0xff3010, 0.18).setDepth(y - 1);
    S.tweens.add({ targets: g, scaleX: 0.85, scaleY: 0.85, alpha: { from: 0.5, to: 1 }, duration: ms, onComplete: () => g.destroy() });
  };
  // (21/11, notas del dueño en el editor) las marcas sin borde (sólo el círculo rojo, tenue); pixelfx para la lluvia y la onda
  const marcaSuave = (S, x, y, r, ms) => {
    const g = S.add.ellipse(x, y, r * 2, r * 1.24, 0xff3010, 0.12).setDepth(y - 1);
    S.tweens.add({ targets: g, fillAlpha: 0.3, duration: ms, onComplete: () => g.destroy() });
    return g;
  };
  const pfx = (S, k, x, y, o) => { const V = window.CK_VFX; if (!V || !V.fx) return null; S._ckPedCrea = (S._ckPedCrea || 0) + 1; try { return V.fx(S, k, x, y, o || {}); } finally { S._ckPedCrea--; } };
  const brasa = (S, x, y, col) => { const c = S.add.rectangle(x, y, R(2, 4), R(2, 5), col, 1).setBlendMode(ADD()).setDepth(Math.round(y) + 8); S.tweens.add({ targets: c, y: y - R(6, 24), alpha: 0, duration: R(280, 560), onComplete: () => c.destroy() }); };
  const golpeFuego = (S, n) => { const pu = S.parryUntil; S.parryUntil = 0; try { S.damagePlayer(n); } catch (e) {} S.parryUntil = pu; };
  // (21/11) "las marcas en el piso que no tengan borde, sólo el círculo rojo con baja opacidad" y "proyectiles de fuego mejores,
  // más partículas y peso de caída, que estallen en el piso y dejen fuego unos segundos": meteoros de pixelfx que caen con su
  // estela y revientan; queda fuego 2,5 s (quema una vez si te parás encima)
  const lluvia = (S, e) => {
    e.isAttacking = true; e.setVelocity && e.setVelocity(0, 0);
    if (S.anims.exists(DEMONIO + '_attack1')) e.play(DEMONIO + '_attack1', true);
    son('ck_demonio_rugido', 0.6, { rate: 0.8 });
    const p = pies(S), pts = [[p.x, p.y]];
    for (let i = 0; i < 4; i++) pts.push([p.x + R(-120, 120), p.y + R(-70, 70)]);
    pts.forEach(([x, y]) => marcaSuave(S, x, y, 26, 1100));
    pts.forEach(([x, y], i) => {
      const golpe = 1100 + i * 90;
      S.time.delayedCall(golpe - 330, () => pfx(S, 'pfx_meteoro', x, y, { escala: 0.42, prof: Math.round(y) + 30 }));   // (su caída dura ~330 ms)
      S.time.delayedCall(golpe, () => {
        try { T.chispas(S, x, y, 14, 0xff6020, 40); T.polvo(S, x, y, 10, 0x3a2420); } catch (er) {}
        S.cameras.main.shake(120, 0.005);
        son('fireball', 0.45, { rate: 0.8 }) || son('ck_piedra', 0.4);
        const q = pies(S); if (!S.isDashing && Math.hypot((q.x - x) / 26, (q.y - y) / 16) < 1) golpeFuego(S, 1);
        // el fuego que queda
        const f = pfx(S, 'st_quemar', x, y + 2, { escala: 0.9, prof: Math.round(y) + 2 });
        let quemo = false; const t0 = S.time.now;
        const ev = S.time.addEvent({ delay: 120, loop: true, callback: () => {
          if (S.time.now - t0 > 2500) { ev.remove(); if (f && f.active) S.tweens.add({ targets: f, alpha: 0, duration: 300, onComplete: () => f.destroy() }); return; }
          brasa(S, x + R(-10, 10), y + R(-3, 3), [0xffb04a, 0xff6a1a, 0xffe08a][Math.floor(R(0, 3))]);
          const q2 = pies(S); if (!quemo && !S.isDashing && Math.hypot((q2.x - x) / 18, (q2.y - y) / 11) < 1) { quemo = true; golpeFuego(S, 1); }
        } });
      });
    });
    S.time.delayedCall(1700, () => { if (vivo(e)) { e.isAttacking = false; if (S.anims.exists(DEMONIO + '_idle')) e.play(DEMONIO + '_idle', true); } });
  };
  // (21/11) "la onda expansiva de partículas de fuego que se expanden y quitar la onda roja que sale del piso"
  const onda = (S, e) => {
    e.isAttacking = true; e.setVelocity && e.setVelocity(0, 0);
    if (S.anims.exists(DEMONIO + '_attack1')) e.play(DEMONIO + '_attack1', true);
    const cx = e.body.center.x, cy = e.body.bottom - 2;
    marcaSuave(S, cx, cy, 44, 650);
    son('ck_demonio_rugido', 0.8, { rate: 0.6 });
    S.time.delayedCall(650, () => {
      if (!vivo(e)) return;
      S.cameras.main.shake(400, 0.008); son('ck_pisoton_jefe', 0.9) || son('ck_derrumbe', 0.8);
      pfx(S, 'pfx_anillo_fuego', cx, cy, { escala: 1.3, prof: Math.round(cy) - 5 });
      const k = { r: 10 };
      let pego = false;
      S.tweens.add({ targets: k, r: 210, duration: 1000, ease: 'Sine.easeOut', onUpdate: () => {
        S._ckPedCrea = (S._ckPedCrea || 0) + 1;
        try { const n = Math.round(6 + k.r / 18); for (let i = 0; i < n; i++) { if (Math.random() > 0.6) continue; const a = R(0, Math.PI * 2); brasa(S, cx + Math.cos(a) * k.r, cy + Math.sin(a) * k.r * 0.62, [0xffb04a, 0xff6a1a, 0xffe08a, 0xff3a1a][Math.floor(R(0, 4))]); } } finally { S._ckPedCrea--; }
        const p = pies(S), d = Math.hypot(p.x - cx, (p.y - cy) / 0.62);
        if (!pego && !S.isDashing && Math.abs(d - k.r) < 10) { pego = true; golpeFuego(S, 1); }
      } });
      S.time.delayedCall(700, () => { if (vivo(e)) { e.isAttacking = false; if (S.anims.exists(DEMONIO + '_idle')) e.play(DEMONIO + '_idle', true); } });
    });
  };
  // el final: se rompe el domo, Elia sale y vuelve el portal
  // (04/12, nota 3 de notas (17): "al derrotar al rey demonio que sea más épico y la escena dure un poco más: que él diga
  // '¡noo, esto no termina así!', luego flote, empiece a titilar y explote en partículas de fuego; luego volvamos del abismo
  // en una transición acorde al momento") Azrath cae de rodillas, habla, se eleva sobre la lava, titila cada vez más rápido
  // entre blanco y fuego y estalla en brasas; un silencio, su cartel, y la luz se lo lleva todo: de vuelta en la sala del Sello.
  const muerteAzrath = (S, enemy) => {
    const es = E(), M = S._mz; if (!es || !es.correr || !M || !enemy) return Promise.resolve();
    const a = M.a, ab = window.CK_ABISMO, abismo = !!S._ckml;
    const d = { x: enemy.x, y: enemy.y, sx: enemy.scaleX, sy: enemy.scaleY, ox: enemy.originX, oy: enemy.originY, flip: !!enemy.flipX, dep: enemy.depth };
    S._mzAzFin = true;
    try { if (S._az) S._az.muerto = true; } catch (e) {}                         // su grito va en el estallido, no al caer
    try { enemy.setVisible(false); } catch (e) {}
    const k = S.textures.exists(DEMONIO + '_hurt') ? DEMONIO + '_hurt' : S.textures.exists(DEMONIO + '_idle') ? DEMONIO + '_idle' : null;
    const objs = [], cam = S.cameras.main, z0 = cam.zoom;
    // (el mismo cuadro en el que quedó: si no, el de dolor)
    let tk = k, tf = 0;
    try { if (enemy.texture && enemy.texture.key && enemy.texture.key !== '__MISSING') { tk = enemy.texture.key; tf = enemy.frame ? enemy.frame.name : 0; } } catch (e) {}
    const az = tk ? S.add.sprite(d.x, d.y, tk, tf).setOrigin(d.ox, d.oy).setScale(d.sx, d.sy).setFlipX(d.flip).setDepth(Math.max(d.dep, 20020)) : null;
    if (az) objs.push(az);
    const voz = (n, v, o) => { try { if (window.CK_AZRATH && CK_AZRATH.voz) return CK_AZRATH.voz(n, v, o); } catch (e) {} return son('az_' + n, v, o); };
    const brasa = (x, y, v, col, dur) => {
      const c = S.add.rectangle(x, y, R(1, 3.5), R(1, 3.5), col, 1).setDepth(20030).setBlendMode(ADD());
      const an = R(0, Math.PI * 2);
      S.tweens.add({ targets: c, x: x + Math.cos(an) * v, y: y + Math.sin(an) * v * 0.75 - R(0, v * 0.4), alpha: 0, angle: R(-180, 180), duration: dur, ease: 'Quad.easeOut', onComplete: () => c.destroy() });
    };
    const centro = () => ({ x: az ? az.getCenter().x : d.x, y: az ? az.getCenter().y : d.y - 40 });
    const fin = () => {
      objs.forEach(o => { try { S.tweens.killTweensOf(o); o.destroy(); } catch (e) {} });
      try { if (Math.abs(cam.zoom - z0) > 0.001) cam.setZoom(z0); } catch (e) {}
      S._mzAzFin = false;
      // de vuelta en la sala: la heroica (la de los villanos ya no), hasta que la escena de Elia elija la suya
      try { if (S._ckCine) { S._ckCine.mood = 'cine_heroico'; S._ckCine.t = S.time.now; } } catch (e) {}   // (que la escena que sigue no herede la de los villanos)
      if (S._n17Musica === 'silencio' || !S._n17Musica) { S._n17Musica = 'cine_heroico'; S.time.delayedCall(6000, () => { if (S._n17Musica === 'cine_heroico') S._n17Musica = null; }); }
      if (abismo && S._ckml && ab && ab.salir) { try { S._ckml.sale = true; ab.salir(S); } catch (e) {} }
    };
    return es.correr(S, async () => {
      const c0 = centro();
      await es.camara(S, c0.x - a.x, c0.y - a.y + 10, 700);
      // de rodillas, temblando
      voz('dolor', 1, { rate: 0.8 }); cam.shake(600, 0.006);
      if (az) { az.setTint(0xffb08a); S.tweens.add({ targets: az, x: az.x + 2, duration: 55, yoyo: true, repeat: 9 }); }
      await es.esperar(800);
      await es.dialogo(S, N_DEMONIO, ['¡No…! ¡NO!', '¡Esto no termina así! ¡Mil años de piedra… y un mortal…!'], DEMONIO + '_idle');
      // se eleva sobre la lava
      S._n17Musica = 'silencio';
      son('az_flota', 0.95) || son('ck_levitacion', 0.9, { rate: 0.7 });
      cam.zoomTo(z0 * 1.18, 2200, 'Sine.easeInOut');
      if (az) S.tweens.add({ targets: az, y: az.y - 30, duration: 2200, ease: 'Sine.easeInOut' });
      const sube = S.time.addEvent({ delay: 55, repeat: 40, callback: () => { const c = centro(); brasa(c.x + R(-40, 40), c.y + R(-10, 40), R(20, 50), Math.random() < 0.5 ? 0xff8a24 : 0xffc457, R(600, 1100)); } });
      cam.shake(2200, 0.003);
      await es.esperar(2100);
      // titila, cada vez más rápido
      son('ck_latido_abismo', 1);
      for (let i = 0; i < 16; i++) {
        if (az && az.active) { if (i % 2) az.setTintFill(i > 10 ? 0xffffff : 0xffd27a); else az.setTint(0xff5a1a); }
        if (i % 3 === 0) { const c = centro(); for (let j = 0; j < 6; j++) brasa(c.x, c.y, R(30, 70), 0xffe08a, R(250, 450)); }
        await es.esperar(Math.max(45, 170 - i * 9));
      }
      sube.remove();
      // estalla en fuego
      const c = centro();
      voz('muerte', 1); son('az_estalla', 1) || son('ck_explosion', 1, { rate: 0.7 }); son('ck_derrumbe_pesado', 0.55, { rate: 0.8 });
      cam.flash(700, 255, 210, 140); cam.shake(1000, 0.02);
      if (window.CK_LUZ && window.CK_LUZ.destello) try { window.CK_LUZ.destello([255, 150, 60], 1, 700); } catch (e) {}
      if (az) az.destroy();
      for (let i = 0; i < 110; i++) brasa(c.x + R(-10, 10), c.y + R(-14, 14), R(40, 170), [0xfff3c4, 0xffd27a, 0xff8a24, 0xff5a1a, 0xc0300c][i % 5], R(700, 1600));
      const onda = S.add.ellipse(c.x, c.y + 30, 30, 12).setStrokeStyle(3, 0xffb050, 1).setDepth(20029).setBlendMode(ADD()); objs.push(onda);
      S.tweens.add({ targets: onda, scaleX: 9, scaleY: 9, alpha: 0, duration: 900, ease: 'Quad.easeOut' });
      const nucleo = S.add.circle(c.x, c.y, 10, 0xfff3c4, 1).setDepth(20031).setBlendMode(ADD()); objs.push(nucleo);
      S.tweens.add({ targets: nucleo, radius: 70, alpha: 0, duration: 650, ease: 'Quad.easeOut' });
      // las brasas que quedan cayendo, y un silencio
      const cae = S.time.addEvent({ delay: 70, repeat: 30, callback: () => {
        const v = cam.worldView, x = v.x + R(0, v.width), y = v.y - 4;
        const b = S.add.rectangle(x, y, R(1, 2.5), R(1, 2.5), Math.random() < 0.5 ? 0xff8a24 : 0xffc457, 1).setDepth(20030).setBlendMode(ADD());
        S.tweens.add({ targets: b, y: y + R(80, 200), x: x + R(-20, 20), alpha: 0, duration: R(1400, 2400), onComplete: () => b.destroy() });
      } });
      await es.esperar(1600);
      if (S._mzTituloAz) { S._mzTituloAz = false; try { S.showZoneTitle('Azrath ha caído', 'El Rey Demonio vuelve a la oscuridad'); } catch (e) {} }
      cam.zoomTo(z0, 1600, 'Sine.easeInOut');
      await es.esperar(1700);
      cae.remove();
      // la vuelta: la luz se lo lleva todo
      if (abismo) {
        son('ck_abismo_vuelta', 0.95) || son('ck_portal_abre', 0.8, { rate: 0.5 });
        await es.globo(S, S.player, '…Se terminó.', 1400);
        await new Promise(r => { cam.fadeOut(1500, 255, 240, 214); S.time.delayedCall(1550, r); });
        fin();
        await es.esperar(500);
        cam.fadeIn(1400, 255, 240, 214);
        await es.esperar(1000);
      }
    }).then(fin, fin);
  };
  const finale = S => {
    const M = S._mz, a = M.a, F = fl(S), U = M._fin, es = E();
    if (U.escena === 'final' || F.final) return; U.escena = 'final';
    const cerrar = () => {
      F.final = 1; guardar(S);
      try { if (U.domoZ) { U.domoZ.body.enable = false; S.interiorObstacles.remove(U.domoZ); U.domoZ.destroy(); } } catch (e) {}
      M.portal.oculto = false; F.portalCerrado = 0;
      salida(S);
      S.showZoneTitle && S.showZoneTitle('El Sello ha caído', 'Elia está a salvo');
      try { T.nota('El portal de Oswin volvió a abrirse abajo, en la llegada: lleva de vuelta al Camino al Castillo'); } catch (e) {}
      S.updateObjective && S.updateObjective();
    };
    const romper = () => {
      U.romper = { k: 1 };
      son('ck_vidrio', 0.8) || son('magic_cast', 0.8, { rate: 0.6 });
      S.cameras.main.flash(300, 230, 160, 255);
      for (let i = 0; i < 26; i++) {
        const an = R(0, Math.PI * 2), x = a.x + DOMO.x + Math.cos(an) * DOMO.rx, y = a.y + DOMO.y + Math.sin(an) * DOMO.ry;
        const s = S.add.rectangle(x, y, R(2, 5), R(2, 4), 0xe8a0ff, 0.9).setDepth(a.y + 170).setBlendMode(ADD()).setAngle(R(0, 90));
        S.tweens.add({ targets: s, x: x + Math.cos(an) * R(20, 60), y: y + Math.sin(an) * R(10, 40) + 20, alpha: 0, duration: R(500, 900), onComplete: () => s.destroy() });
      }
      S.tweens.add({ targets: U.romper, k: 0, duration: 500 });
    };
    if (!es || !es.correr) { romper(); cerrar(); return; }
    es.correr(S, async () => {
      await es.esperar(1600);
      await es.camara(S, DOMO.x, DOMO.y + 20, 900);
      romper();
      await es.esperar(700);
      const el = U.elia;
      if (el && el.active) {
        const p = pies(S), tx = Math.max(a.x + 650, Math.min(a.x + 790, p.x + (p.x < el.x ? 26 : -26))), ty = a.y + 200;
        if (S.anims.exists('npc8_walk')) el.play('npc8_walk', true);
        el.setFlipX(tx < el.x);
        await new Promise(r => S.tweens.add({ targets: el, x: tx, y: ty, duration: 1200, onUpdate: () => el.setDepth(el.y), onComplete: r }));
        if (S.anims.exists('npc8_idle')) el.play('npc8_idle', true);
        el.setFlipX(S.player.x < el.x);
      }
      await es.dialogo(S, 'Princesa Elia', ['¡Lo venciste!… Pensé que me iba a quedar acá para siempre.',
        'Ese brujo repetía que mi sangre abre el Sello. Que alguien me trajo hasta acá a propósito… alguien del castillo.',
        'Sacame de acá. Hay alguien que tiene que dar muchas explicaciones.'], 'npc8_villager');
      es.seguir(S);
    }).then(cerrar).catch(cerrar);
  };
  // el portal de vuelta, en la llegada
  const salida = S => {
    const a = S.currentInterior && S.currentInterior.area; if (!a) return;
    a.exits = a.exits || [];
    if (!a.exits.some(e => e.to === 'mz_salida')) a.exits.push({ x: MZ.PORTAL.x - 30, y: MZ.PORTAL.y - 6, w: 60, h: 26, key: 'walk', to: 'mz_salida', hint: '◆ El portal de Oswin' });
  };
  const cambiar0 = P.switchInteriorArea;
  P.switchInteriorArea = function (nombre) {
    if (nombre === 'mz_salida' && !this._doorTransition && this.ckEntrar) {
      this.ckEntrar('camino_al_castillo', { x: 1189, y: 470 });
      this.time.delayedCall(1900, () => this.player && this.showZoneTitle && this.showZoneTitle('De vuelta en el Reino', 'Elia está a salvo'));
      return;
    }
    return cambiar0.apply(this, arguments);
  };

  // ================================================================== cada cuadro
  const u0 = P.update;
  P.update = function (time, delta) {
    const r = u0.apply(this, arguments);
    try {
      const S = this, M = S._mz;
      if (!M || !aqui(S) || !S.player || !S.gameStarted) return r;
      if (!M._fin) armar(S);
      const U = M._fin, F = fl(S), a = M.a, now = S.time.now;
      pintarDomo(S, now);
      if (F.final) { if (!U.salida) { U.salida = 1; salida(S); } return r; }
      const p = pies(S), q = { x: p.x - a.x, y: p.y - a.y };
      const enArena = q.x > ARENA[0] && q.x < ARENA[2] && q.y > ARENA[1] && q.y < ARENA[3];
      if (S.dialogOpen || S._ckEscena || S.isDead) return r;
      // las peleas, en orden: el brujo, el demonio, el final
      if (enArena && F.reja && !F.brujo && !U.escena && !jefeVivo(S, BRUJO)) aparecerBrujo(S);
      if (F.brujo && !F.demonio && !U.escena && !jefeVivo(S, DEMONIO) && enArena) aparecerDemonio(S);
      const b = jefeVivo(S, BRUJO);
      if (b && now > (b._tp || 0) && !b.isAttacking && b.state === 'chase') { b._tp = now + R(8000, 11000); teletransporte(S, b); }
      const d = jefeVivo(S, DEMONIO);
      if (d && now > (d._esp || 0) && !d.isAttacking && d.state === 'chase') {
        d._esp = now + (d.phase2 ? R(5000, 6500) : R(7000, 9000));
        (d._espN++ % 2 ? onda : lluvia)(S, d);
      }
    } catch (e) { if (!P._mzFinErr) { P._mzFinErr = 1; console.warn('[mazmorra final]', e); } }
    return r;
  };
  // al caer cada uno
  const ve0 = P.onEnemyDefeated;
  P.onEnemyDefeated = function (enemy) {
    const jefe = enemy && (enemy.type === BRUJO || enemy.type === DEMONIO) && aqui(this) ? enemy.type : null;
    this._mzJefeCae = jefe;
    let r;
    try { r = ve0 ? ve0.apply(this, arguments) : undefined; } finally { this._mzJefeCae = null; }
    try {
      if (jefe === BRUJO) {
        fl(this).brujo = 1; guardar(this);
        const S = this, U = S._mz && S._mz._fin, suelta = () => { if (S._mz && S._mz._fin && S._mz._fin.escena === 'muere') S._mz._fin.escena = null; };
        if (U) U.escena = 'muere';                               // el demonio sale después de sus últimas palabras
        const donde = { x: enemy.x, y: enemy.y, sx: enemy.scaleX, ox: enemy.originX, oy: enemy.originY, flip: !!enemy.flipX };
        this.time.delayedCall(1300, () => {
          if (!aqui(S)) { suelta(); return; }
          const es = E();
          // (29/11, v4) su último aliento: te levanta y te lleva al Abismo
          if (es && es.correr) es.correr(S, () => ultimoAliento(S, es, donde)).then(suelta).catch(suelta);
          else suelta();
        });
      }
      if (jefe === DEMONIO) {
        fl(this).demonio = 1; guardar(this);
        const S = this;
        // (04/12, nota 3) su muerte larga y la vuelta del Abismo; después el domo y Elia
        muerteAzrath(S, enemy).then(() => { if (aqui(S)) S.time.delayedCall(500, () => aqui(S) && finale(S)); });
      }
    } catch (e) { console.warn('[mazmorra final]', e); }
    return r;
  };
  // los carteles del juego que eran del Nigromante
  const zt0 = P.showZoneTitle;
  P.showZoneTitle = function (t, sub) {
    if (this._mzJefeCae === DEMONIO && t === 'El Nigromante ha caído') { this._mzTituloAz = true; return; }   // (nota 3) sale después de que estalla
    if (this._mzJefeCae && t === 'El Nigromante ha caído') {
      return zt0.call(this, this._mzJefeCae === BRUJO ? 'Malakar ha caído' : 'Azrath ha caído', this._mzJefeCae === BRUJO ? 'El Sello se raja del todo…' : 'El Rey Demonio vuelve a la oscuridad');
    }
    return zt0.apply(this, arguments);
  };
  const ft0 = P.createFloatingText;
  P.createFloatingText = function (x, y, txt) {
    if (txt === '¡LA NIEBLA SE CIERRA!' && aqui(this)) arguments[2] = jefeVivo(this, DEMONIO) ? '¡AZRATH ARDE DE FURIA!' : '¡EL BRUJO LLAMA AL SELLO!';
    return ft0.apply(this, arguments);
  };
  // el objetivo, adentro de la mazmorra
  const ob0 = P.updateObjective;
  P.updateObjective = function () {
    const r = ob0 ? ob0.apply(this, arguments) : undefined;
    try {
      if (!aqui(this)) return r;
      const F = fl(this), box = document.getElementById('ck-objective'), t = box && box.querySelector('.ck-obj-text'); if (!t) return r;
      const n = window.CK_MZ_RUNAS ? CK_MZ_RUNAS.ORDEN.filter(k => (CK_MZ_RUNAS.runas(this)[k] || 0) >= 1).length : 0;
      t.textContent = F.final ? 'Mazmorra del Sello: volvé con Elia por el portal de Oswin (abajo)'
        : F.brujo ? 'Mazmorra del Sello: vencé a Azrath, el Rey Demonio'
        : F.reja ? 'Mazmorra del Sello: subí por las baldosas hasta el Sello y rescatá a Elia'
        : `Mazmorra del Sello: reuní las siete runas del portón de huesos (${n}/7)`;
    } catch (e) {}
    return r;
  };
  const ms0 = P.onAreaShown;
  P.onAreaShown = function () { const r = ms0 ? ms0.apply(this, arguments) : undefined; try { if (aqui(this)) { cargarDemonio(this); this.time.delayedCall(400, () => this.updateObjective && this.updateObjective()); } } catch (e) {} return r; };
  window.CK_MZ_FINAL = { BRUJO, DEMONIO, aparecerBrujo, aparecerDemonio, finale, lluvia, onda, cargarDemonio };
})();
