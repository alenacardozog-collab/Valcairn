'use strict';
/* La Fortaleza y el Coliseo en la historia (10/11, pedido del dueño: "luego del pueblo veamos un patio de fortaleza orca, y
   luego en la fortaleza no pelearemos sino que será una zona para hablar con el jefe final, pero este nos captura con una
   legión de orcos y nos lleva a un coliseo"). Usa los mapas del Taller patio_fortaleza_orca y coliseo_orco y los jefes de
   ck_coliseo.js.
   - Pueblo Orco, portón del norte (abierto por Gorak, paso 6) → PATIO DE LA FORTALEZA (entra por la izquierda). La puerta
     grande del patio (arriba a la izquierda) → la FORTALEZA. Salir de la fortaleza vuelve al patio; salir del patio por la
     izquierda, al pueblo.
   - En la fortaleza (paso 6) Grushak ya no pelea: está sentado en su trono. Al acercarte habla; al terminar, una legión de
     orcos te rodea, la pantalla se apaga y despertás en el COLISEO.
   - En el coliseo: Grushak mira desde la tribuna con la princesa Elia (hija del Rey) encadenada a su lado. Tres rondas: Gorvak,
     Kragmor y Ulrak (entre ronda y ronda recuperás 2 corazones). Si caés, al volver seguís desde la ronda en que estabas.
     Después de la tercera, Grushak baja a la arena ("¡Lo haré yo mismo!") y es la pelea final (el mismo jefe de antes, con sus
     fases). Al vencerlo: paso 7, la princesa queda libre (T para hablarle) y se abre la reja de abajo, que vuelve a la fortaleza.
   - Guardado: story.flags.col = { capturado, ronda (0-3), libre }.
   (14/11, notas del dueño 127 y 130: "el orden de los jefes es, primero el orco del escudo, luego el lobo huargo y de ultimo
   el gorila, pero cada vez q vencemos uno vemos a el caudillo decir algo al respecto y presentar al siguiente, al final cuando
   derrotamos al tercero el se enfurece, en una cinematica y salta al campo para pelear, cuando muere nos tira algo q no
   entendemos, pero no tan explicito sobre la historia pero si sobre la princesa"; "aca es la princesa q esta aqui"):
   - Rondas: Gorvak (el del escudo, un 25 % más chico), Ulrak y Colmillo (el huargo) y Kragmor (el gorila).
   - Entre ronda y ronda, una escena: la cámara va a la tribuna y Grushak comenta la caída y presenta al que sigue.
   - Después de la tercera se enfurece: se para, ruge, salta de la tribuna a la arena (sombra que crece, golpe, temblor,
     polvo) y pelea. Al caer, malherido, unas últimas palabras sobre la princesa (las dice ck_capitulo3.js con el cristal rojo:
     su sangre "abre lo que está cerrado"); después ella queda libre.
   - En la Fortaleza, la chica de al lado del trono (el dibujo de la princesa del castillo) es la princesa Elia hasta que
     Grushak se la lleva al coliseo; después de la arena, en ese lugar está Mira (con otros colores, para no confundirlas).
   (15/11, notas del dueño 45-47):
   - FORTALEZA: los orcos de la guardia se quedan (antes se borraban); al limpiarlos, escena: Grushak desde el trono muestra
     a la princesa y llegan los orcos que te rodean y te capturan.
   - COLISEO: al llegar, escena: Grushak "ahora te tengo donde quería… quiero ver de qué estás hecho" y presenta a su primer
     guerrero, que sale por la reja de la IZQUIERDA con la cámara encima. Cada vez que cae uno, Grushak comenta y presenta al
     siguiente (también por la izquierda), cada vez con más énfasis. El Caudillo, un 20 % más grande.
   - AL FINAL: Grushak, malherido: "te vas a arrepentir de tu decisión… pero ganaste: por ley, te la podés llevar". Se abre
     la reja de abajo y se sale AFUERA DEL PUEBLO ORCO con la princesa, que te sigue hasta el castillo (ck_escolta_princesa.js).
   (23/11, v6, nota 25 del dueño: "Grushak parado, no sentado"): en la Fortaleza espera DE PIE delante del trono, con la
   animación quieta del jefe (la misma que en la arena), mirando hacia la entrada.
   (23/11, v7, nota: "Grushak aparece aquí"): parado en (770, 184), sobre la alfombra delante del trono.
   (24/11, v9, nota 24 de notas_para_corregir (7).json: "nos acorralan acá, hacé que los orcos que lleguen no atraviesen
   paredes"): los de la captura entran por la puerta de la fortaleza, por la escalera del trono y por el pasillo del este, y
   caminan por la grilla de caminos hasta su lugar alrededor del héroe (que también es un lugar libre, no adentro de una pared).
   Borrar su línea de index.html deja la pelea con Grushak en el trono, como antes.
   (30/11, v12) el contingente de orcos que rodea al héroe se mide contra una persona (CK_HUMANA), no contra Urso. */
/* (30/11, v11, nota 33 de notas_para_corregir (11).json: "al derrotar al caudillo y que nos diga eso, llega un contingente de
   orcos que nos rodea y llega Elia, dice que ganamos en buena ley y nos abren la puerta"): después de las palabras de Grushak
   entran ocho orcos por las dos rejas y rodean al héroe; Elia baja a la arena ("¡BASTA!"), les recuerda la ley de la arena y el
   orco de la guardia manda abrir la reja de abajo; los orcos se van. Elia queda donde terminó la escena. */
(function () {
  if (typeof MainGameScene === 'undefined' || typeof INTERIOR_LAYOUTS === 'undefined' || !window.CK_COLISEO) return;
  const P = MainGameScene.prototype, D = window.EDITOR_DATA;
  const PATIO = 'patio_fortaleza_orca', COL = 'coliseo_orco', FORT = 'fortaleza_orca', PUEBLO = 'pueblo_orco';
  if (!D || !D.mapas || !D.mapas[PATIO] || !D.mapas[COL] || !INTERIOR_LAYOUTS['ed_' + PATIO] || !INTERIOR_LAYOUTS['ed_' + COL]) return;
  const Z = { patio: 'ed_' + PATIO + '.main', col: 'ed_' + COL + '.main', fort: 'ed_' + FORT + '.main', pueblo: 'ed_' + PUEBLO + '.main' };
  const RONDAS = ['orc_campeon', 'cazador_ulrak', 'bestia_kragmor'];   // (14/11, nota 130) el del escudo, el huargo, el gorila
  const PUERTAS = [[356, 382], [1086, 374], [718, 322]];          // dónde aparece cada campeón (sin ck_coliseo_gradas.js)
  const REJAS = ['izq', 'der', 'arr'];                              // por qué reja entra cada uno (con ck_coliseo_gradas.js)
  const TRIBUNA = { x: 718, y: 128 }, TRONO_FORT = { x: 835, y: 178 }, GRUSHAK_PARADO = { x: 752, y: 179 };   // (24/11, v8, nota 23: parado delante del trono, no encima)
  // (25/11, v10, nota 26: "el caudillo está parado sobre la X que dibujé acá") los pies sobre la X del dueño, (751, 175), al pie
  // de la escalera de la alfombra; antes (770, 154)
  const LLEGA = { patio: { x: 40, y: 258 }, patioPuerta: { x: 214, y: 112 }, fort: { x: 140, y: 500 }, fortTrono: { x: 760, y: 250 }, pueblo: { x: 778, y: 50 }, col: { x: 718, y: 596 } };
  const fl = s => (s.flags = s.flags || {});
  const paso = s => (s && s.flags && s.flags.c2) || 0;
  const col = s => (fl(s).col = fl(s).col || { capturado: false, ronda: 0, libre: false });
  const zona = S => (S.currentZoneKey ? S.currentZoneKey() : '');
  const vivo = e => e && e.active && !e.isDead;
  const son = (k, v, o) => { try { return sfx.fx(k, v, o); } catch (e) { return false; } };
  const R = (a, b) => a + Math.random() * (b - a);

  // ------------------------------------------------------------------ conexiones
  const envolver = (id, extra) => {
    const L = INTERIOR_LAYOUTS['ed_' + id];
    INTERIOR_LAYOUTS['ed_' + id] = function (kit) {
      const r = L.apply(this, arguments), a = kit.areas && kit.areas.main;
      if (a) { ['exits', 'talkers', 'actors', 'items', 'fx', 'colliders'].forEach(k => (a[k] = a[k] || [])); try { extra(a); } catch (e) { console.warn('[coliseo]', e); } }
      return r;
    };
  };
  envolver(PATIO, a => {
    a.exits.push({ x: 0, y: 200, w: 14, h: 110, key: 'walk', to: 'col_pueblo', hint: '◀ Pueblo Orco' });
    a.exits.push({ x: 186, y: 86, w: 56, h: 14, key: 'walk', to: 'col_fortaleza', hint: '▲ Fortaleza de Grushak' });
    a.talkers.push({ x: 214, y: 110, r: 34, lines: ['La puerta de la fortaleza. Adentro, en el trono, espera Grushak'] });
    a.fx.push({ type: 'ash', x: -40, y: -40, w: 1000, h: 560 });
  });
  envolver(COL, a => { a.fx.push({ type: 'dust', x: 220, y: 300, w: 1000, h: 380 }); });
  const cambiar0 = P.switchInteriorArea;
  P.switchInteriorArea = function (nombre) {
    if (typeof nombre === 'string' && !this._doorTransition) {
      if (nombre === 'c2_fortaleza' && (paso(this.story) >= 6 || (window.CK_LIBRE && CK_LIBRE()))) { this.ckEntrar(PATIO, LLEGA.patio); return; }
      if (nombre === 'col_pueblo') { this.ckEntrar(PUEBLO, LLEGA.pueblo); return; }
      if (nombre === 'col_fortaleza') { this.ckEntrar(FORT, LLEGA.fort); return; }
      if (nombre === 'col_salida') {
        // (15/11, nota 47) se sale afuera del Pueblo Orco con la princesa, que te sigue hasta el castillo
        const s = this.story, f = s && fl(s);
        if (f && col(s).libre && !f.escoltada && window.CK_ESCOLTA) {
          f.escolta = true; if (paso(s) === 7) f.c2 = 8; this.saveStory && this.saveStory();
          this.ckEntrar('tierras_orcas', { x: 900, y: 140 });
          return;
        }
        this.ckEntrar(FORT, LLEGA.fortTrono); return;
      }
    }
    return cambiar0.apply(this, arguments);
  };
  const salir0 = P.exitInterior;
  P.exitInterior = function () {
    const z = zona(this);
    if (!this._doorTransition && z === Z.fort && this.ckEntrar(PATIO, LLEGA.patioPuerta)) return;
    if (!this._doorTransition && z === Z.col) return;         // del coliseo se sale por la reja, cuando se abre
    return salir0.apply(this, arguments);
  };

  // ------------------------------------------------------------------ la fortaleza: Grushak en el trono
  const mostrar0 = P.onAreaShown;
  P.onAreaShown = function () {
    const r = mostrar0 ? mostrar0.apply(this, arguments) : undefined;
    try {
      const s = this.story; if (this._gameMode !== 'campaign' || !s) return r;
      const z = zona(this), c = col(s);
      this._colRey = null;
      if (z === Z.fort && paso(s) === 6 && !fl(s).grushak) {
        this._c2Jefe = true;                                   // ck_capitulo2.js ya no lo hace pelear acá
        const a = this.currentInterior.area;
        // (v6, nota 25) parado delante del trono (antes, sentado: 'ckc_rey_idle'); los pies de sus cuadros están en y = 92 de 100
        const ER = (typeof ENEMY_TYPES !== 'undefined' && ENEMY_TYPES.orc_warlord) || {}, parado = this.textures.exists('orc_warlord_idle');
        // (v7, nota del dueño del 23/11: "Grushak aparece aquí") parado en la alfombra, delante del trono, a la izquierda
        const ry = parado ? GRUSHAK_PARADO.y : TRONO_FORT.y, rx = parado ? GRUSHAK_PARADO.x : TRONO_FORT.x;
        const rey = parado
          ? this.add.sprite(a.x + rx, a.y + ry, 'orc_warlord_idle').setOrigin(0.5, 0.92).setScale(ER.scale || 1.2).setDepth(a.y + ry).setFlipX(true)
          : this.add.sprite(a.x + TRONO_FORT.x, a.y + ry, 'ckc_rey_idle').setOrigin(0.5, 0.9).setScale(0.9).setDepth(a.y + ry);   // (15/11) +20 %
        // (v10, nota 26) los pies de verdad: en estos cuadros de 100 el dibujo termina mucho más arriba que y 92 (a escala 1.7
        // quedaba ~50 px por encima del punto, al lado del trono); se mide el cuadro como CK_ESCENA.actor
        const pies = parado && window.CK_ESCENA && CK_ESCENA.medir ? CK_ESCENA.medir(rey.frame) : null;
        if (pies && pies.pie < 0.97) rey.setOrigin(0.5, pies.pie);
        if (parado && this.anims.exists('orc_warlord_idle')) rey.play('orc_warlord_idle');
        else this.tweens.add({ targets: rey, scaleY: 0.918, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        (a.objs || (a.objs = [])).push(rey);
        this._colRey = rey; this._colHablo = false; this._colEntro = this.time.now;
        // (15/11, nota 45) la guardia de la fortaleza se queda: hay que limpiarla antes de que Grushak hable
      }
      if (z === Z.col) armarColiseo(this);
      if (z === Z.fort) chicaDelTrono(this);
    } catch (e) { console.warn('[coliseo]', e); }
    return r;
  };
  const hist0 = P.updateStory;
  P.updateStory = function () {
    const r = hist0.apply(this, arguments);
    try {
      const s = this.story, rey = this._colRey;
      if (this._gameMode !== 'campaign' || !s || !rey || !rey.active || this._colHablo || this.dialogOpen || this._ckEscena || zona(this) !== Z.fort) return r;
      // (15/11, nota 45) cuando no queda ningún orco de la guardia: Grushak muestra a la princesa y llegan los suyos
      const quedan = guardiaFort(this);
      if (!quedan && this.time.now - (this._colEntro || 0) > 2500) { this._colHablo = true; revelar(this); }
    } catch (e) {}
    return r;
  };
  const guardiaFort = S => (S.enemies ? S.enemies.getChildren().filter(e => vivo(e) && !e._c2Jefe && e.zone === Z.fort).length : 0);
  // (15/11, nota 45) la escena: la cámara al trono, Grushak habla, la cámara a la princesa encadenada, y la captura
  const revelar = S => {
    const E = window.CK_ESCENA, a = S.currentInterior.area, rey = S._colRey;
    const sigue = () => captura(S);
    if (!E || !E.correr) { S.openDialog('Grushak, el Caudillo', ['¿Buscabas a la hija de tu Rey? La tengo yo.'], sigue, 'orc_warlord_idle'); return; }
    E.correr(S, async () => {
      S.player.setVelocity && S.player.setVelocity(0, 0);
      await E.camara(S, TRONO_FORT.x - 40, TRONO_FORT.y + 10, 1000);
      if (rey && rey.active) S.tweens.add({ targets: rey, y: rey.y - 3, duration: 110, yoyo: true, repeat: 3 });
      son('orc_attack', 0.9, { rate: 0.6 });
      await E.dialogo(S, 'Grushak, el Caudillo', [
        'Bien, bien… Rompiste a toda mi guardia. Hacía años que nadie llegaba hasta mi trono.',
        'Ya sé a qué venís. Las caravanas, los quemados… y la hija de tu Rey.'
      ], 'orc_warlord_idle');
      await E.camara(S, SITIO.x, SITIO.y + 10, 900);
      const chica = (a.objs || []).find(o => o && o.active && o.texture && /^(npc8|ck_mira)_villager$/.test(o.texture.key) && Math.abs(o.x - a.x - SITIO.x) < 8);
      // (v8, nota 22: "acá ella no pide ayuda, ya que no quiere ser rescatada; más bien murmura algo pero no le entendemos")
      if (chica && E.globo) E.globo(S, chica, '…mmh… nnh… …', 2200);
      await E.dialogo(S, 'Grushak, el Caudillo', [
        'Mirala bien. La princesa Elia, encadenada a mis pies. Mi trofeo.',
        '¿Creíste que un gusano del castillo iba a llevársela así nomás? ¡JA!',
        '¡CLAN! ¡A ÉL! ¡Lo quiero vivo!'
      ], 'orc_warlord_idle');
      E.seguir(S);
    }).then(sigue).catch(sigue);
  };
  // la legión: orcos que entran por los bordes y cierran el círculo
  // (v9, nota 24) entran por donde se entra (la puerta de abajo, la escalera del trono, el pasillo del este) y caminan por la
  // grilla de caminos, no a través de las paredes; antes salían de un círculo de 420 px alrededor del héroe
  const ENTRAN_FORT = [[140, 506], [176, 498], [640, 258], [656, 246], [884, 440], [866, 462], [110, 500], [628, 272]];
  const captura = S => {
    const s = S.story, c = col(s), p = S.player, a = S.currentInterior.area;
    S._ckEscena = true; S.player.setVelocity(0, 0);
    const pie = { x: p.body ? p.body.center.x : p.x, y: p.body ? p.body.bottom : p.y + 12 };
    if (p.body) p.body.enable = false;
    S.cameras.main.shake(900, 0.006); son('orc_attack', 1, { rate: 0.6 });
    const orcos = [], OFF = 14, VEL = 175;
    let G = null; try { G = S.navGrid ? S.navGrid(false) : null; } catch (e) {}
    let tarda = 0;
    for (let i = 0; i < 16; i++) {
      const an = (i / 16) * Math.PI * 2;
      let gx = pie.x + Math.cos(an) * 56, gy = pie.y + Math.sin(an) * 34;
      if (G && S.navNearestCell) { const cel = S.navNearestCell(G, gx, gy, 6); if (cel) { gx = G.x + cel[0] * 8 + 4; gy = G.y + cel[1] * 8 + 4; } }
      const en = ENTRAN_FORT[i % ENTRAN_FORT.length], sx = a.x + en[0] + (i % 3 - 1) * 6, sy = a.y + en[1];
      let ruta = null; try { ruta = S.navPath ? S.navPath(sx, sy, gx, gy, 9000, false) : null; } catch (e) {}
      if (!ruta) ruta = [[gx, gy]];
      const tipo = ['orc', 'orc_armored', 'orc_elite'][i % 3];
      const o = S.add.sprite(sx, sy - OFF, tipo + '_idle').setScale(1.45).setDepth(sy + 30).setAlpha(0);
      if (S.anims.exists(tipo + '_walk')) o.play(tipo + '_walk');
      orcos.push(o);
      let largo = 0, px0 = sx, py0 = sy; ruta.forEach(([x, y]) => { largo += Math.hypot(x - px0, y - py0); px0 = x; py0 = y; });
      const salida = (i >> 1) * 140;
      tarda = Math.max(tarda, salida + largo / VEL * 1000);
      const paso = k => {
        if (!o.active) return;
        if (k >= ruta.length) { o.setFlipX(pie.x < o.x); if (S.anims.exists(tipo + '_idle')) o.play(tipo + '_idle'); return; }
        const [x, y] = ruta[k], d = Math.hypot(x - o.x, y - OFF - o.y);
        if (Math.abs(x - o.x) > 1) o.setFlipX(x < o.x);
        S.tweens.add({ targets: o, x, y: y - OFF, duration: Math.max(40, d / VEL * 1000), onUpdate: () => o.setDepth(o.y + OFF + 16), onComplete: () => paso(k + 1) });
      };
      S.time.delayedCall(salida, () => { if (!o.active) return; S.tweens.add({ targets: o, alpha: 1, duration: 180 }); paso(0); });
    }
    tarda = Math.min(5200, Math.max(2200, tarda));
    S.time.delayedCall(Math.min(1400, tarda * 0.5), () => S.createFloatingText(p.x, p.y - 50, '¡ESTÁS RODEADO!', 0xff6b6b));
    // (25/11, v10, nota 27: "antes de capturarnos escuchamos sonidos de un golpe") el orco que quedó más cerca, por la espalda,
    // le da un golpe en la nuca: el golpe seco, un destello, el héroe se va de costado y recién ahí se apaga la pantalla
    S.time.delayedCall(tarda + 200, () => {
      const atras = orcos.filter(o => o.active).sort((q, r) => Math.hypot(q.x - pie.x, q.y - pie.y) - Math.hypot(r.x - pie.x, r.y - pie.y))[0];
      if (atras) { atras.setFlipX(pie.x < atras.x); const k = atras.texture.key.replace(/_idle$/, '') + '_attack1'; if (S.anims.exists(k)) atras.play(k); }
      S.time.delayedCall(260, () => {
        son('ck_golpe_nuca', 1) || son('sword_hit', 0.9, { rate: 0.55 });
        try { S.cameras.main.flash(140, 255, 240, 220); S.cameras.main.shake(260, 0.01); } catch (e) {}
        p.setTint(0x8a7a7a);
        S.tweens.add({ targets: p, angle: p.flipX ? -84 : 84, duration: 320, ease: 'Quad.easeIn' });
      });
    });
    S.time.delayedCall(tarda + 1150, () => {
      if (p.body) p.body.enable = true; S._ckEscena = false;
      c.capturado = true; c.ronda = c.ronda || 0; S.saveStory && S.saveStory();
      S._ckColTirado = true;                                   // (v10, nota 27) llega al coliseo tirado en el piso
      S.ckEntrar(COL, LLEGA.col);                              // el fundido y la pantalla de carga los pone ckEntrar
      S.time.delayedCall(300, () => orcos.forEach(o => o.destroy()));
    });
  };

  // ------------------------------------------------------------------ la chica de al lado del trono (nota 127)
  // (14/11) "aca es la princesa q esta aqui": la chica de la fortaleza (el dibujo de la princesa del castillo, npc8) es la
  // princesa Elia hasta que Grushak se la lleva al coliseo. Después de la arena, en ese lugar está Mira, la chica del bosque
  // de la que habla Elia, con otros colores (pelo castaño y vestido verde) para no confundirlas.
  const SITIO = { x: 640, y: 132 };
  const esElia = s => !!s && !col(s).capturado && !fl(s).grushak && paso(s) <= 6;
  const MIRA_COL = { f0e830: [178, 98, 50], b8b028: [122, 64, 36], '6098e8': [104, 166, 86], '4058c0': [56, 104, 64], '98d8f8': [178, 222, 142] };
  const texMira = S => {
    try {
      if (S.textures.exists('ck_mira_villager')) return true;
      if (!S.textures.exists('npc8_villager')) return false;
      const t0 = S.textures.get('npc8_villager'), im = t0.getSourceImage(), f0 = t0.get(0);
      const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height;
      const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
      const d = g.getImageData(0, 0, cv.width, cv.height), px = d.data;
      for (let i = 0; i < px.length; i += 4) {
        if (!px[i + 3]) continue;
        const c = MIRA_COL[((px[i] << 16) | (px[i + 1] << 8) | px[i + 2]).toString(16).padStart(6, '0')];
        if (c) { px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; }
      }
      g.putImageData(d, 0, 0);
      S.textures.addSpriteSheet('ck_mira_villager', cv, { frameWidth: f0.width, frameHeight: f0.height });
      const an = S.anims.get('npc8_idle');
      if (an && !S.anims.exists('ck_mira_idle'))
        S.anims.create({ key: 'ck_mira_idle', frames: an.frames.map(f => ({ key: 'ck_mira_villager', frame: f.textureFrame })), frameRate: an.frameRate, repeat: -1 });
      return S.textures.exists('ck_mira_villager');
    } catch (e) { console.warn('[coliseo] mira', e); return false; }
  };
  // su foto de presentación (ck_presentaciones) con los mismos colores: pelo rubio → castaño rojizo, vestido azul → verde
  // (la piel y el farol no se tocan). El arte de las presentaciones se carga después de este archivo: se hace al terminar
  // de cargar la página y, por las dudas, al entrar a la fortaleza.
  const retratoMira = () => { try {
    const A = window.CK_PRES_ARTE;
    if (A && A.retratos && A.retratos.mira && !A._ckMiraColor) {
      A._ckMiraColor = true;
      const im = new Image();
      im.onload = () => {
        try {
          const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height;
          const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
          const d = g.getImageData(0, 0, cv.width, cv.height), px = d.data;
          for (let i = 0; i < px.length; i += 4) {
            if (!px[i + 3]) continue;
            const r = px[i] / 255, gg = px[i + 1] / 255, b = px[i + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), dd = mx - mn;
            let h = 0, s = mx ? dd / mx : 0, v = mx;
            if (dd) h = 60 * (mx === r ? ((gg - b) / dd) % 6 : mx === gg ? (b - r) / dd + 2 : (r - gg) / dd + 4);
            if (h < 0) h += 360;
            if (h >= 38 && h <= 64 && s > 0.45) { h = 16 + (h - 38) * 0.35; v *= 0.8; }
            else if (h >= 180 && h <= 240 && s > 0.1 && v > 0.32) { h -= 100; s *= 0.72; v *= 0.88; }
            else continue;
            const c = v * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = v - c, k = Math.floor(h / 60) % 6;
            const rgb = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][k];
            px[i] = Math.round((rgb[0] + m) * 255); px[i + 1] = Math.round((rgb[1] + m) * 255); px[i + 2] = Math.round((rgb[2] + m) * 255);
          }
          g.putImageData(d, 0, 0);
          A.retratos.mira = cv.toDataURL();
        } catch (e) { console.warn('[coliseo] retrato mira', e); }
      };
      im.src = A.retratos.mira;
    }
  } catch (e) {} };
  window.addEventListener('load', retratoMira);
  let escena = null;
  const chicaDelTrono = S => {
    escena = S; retratoMira();
    const s = S.story, a = S.currentInterior && S.currentInterior.area; if (!s || !a) return;
    const sp = (a.objs || []).find(o => o && o.active && o.texture && /^(npc8|ck_mira)_villager$/.test(o.texture.key) && Math.abs(o.x - a.x - SITIO.x) < 6 && Math.abs(o.y - a.y - SITIO.y) < 10);
    if (!sp) return;
    if (esElia(s)) return;
    if (texMira(S)) { sp.setTexture('ck_mira_villager'); if (S.anims.exists('ck_mira_idle')) sp.play('ck_mira_idle'); }
  };
  try {
    const M = typeof STORY_NPCS !== 'undefined' && STORY_NPCS.find(n => n.id === 'mira');
    if (M) {
      const l0 = M.lines;
      Object.defineProperty(M, 'name', { configurable: true, get: () => (escena && esElia(escena.story) ? 'Princesa Elia' : 'Mira') });
      Object.defineProperty(M, 'face', { configurable: true, get: () => (escena && !esElia(escena.story) && escena.textures.exists('ck_mira_villager') ? 'ck_mira_villager' : 'npc8_villager') });
      // (v8, nota 22) la princesa no pide que la rescaten: no levanta la vista y murmura algo que no se entiende
      M.lines = (s, hero) => esElia(s) ? [
        '(Está sentada contra la pared, con la mirada en el piso. No levanta la cabeza.)',
        '…mmh… nnh… … …',
        '(Murmura algo, pero no se le entiende nada.)'
      ] : l0(s, hero);
    }
  } catch (e) { console.warn('[coliseo] mira', e); }

  // ------------------------------------------------------------------ el coliseo
  const armarColiseo = S => {
    const s = S.story, c = col(s), a = S.currentInterior.area;
    if (S.enemies) S.enemies.getChildren().forEach(e => { if (vivo(e) && e.zone === Z.col) e.destroy(); });
    const t = CK_COLISEO.tribuna(S, TRIBUNA.x, TRIBUNA.y);
    if (fl(s).grushak) {                                       // ya terminó: la tribuna vacía y la princesa libre abajo
      t.rey.destroy(); t.princesa.destroy();
      liberar(S, false);
      return;
    }
    if (c.ronda >= 3) { S.time.delayedCall(1500, () => final(S)); return; }   // (14/11) sigue en el trono hasta que salta
    // (15/11, nota 46) la primera vez, la bienvenida de Grushak antes de presentar al primero
    if (!c.intro) { tirado(S); S.time.delayedCall(1100, () => bienvenida(S)); return; }
    S.time.delayedCall(1800, () => ronda(S));
  };
  // (25/11, v10, nota 27: "al pasar al coliseo escuchamos el sonido como que nos tiran, estamos acostados y nos levantamos y ahí
  // empieza la animación de Grushak") el héroe llega sin verse; en la escena cae de costado sobre la arena (el golpe del cuerpo,
  // polvo), queda tirado un momento y se levanta despacio (ropa, quejido); recién ahí la cámara va a la tribuna
  const tirado = S => {
    const p = S.player; if (!p) return;
    p._ckTirado = true; p.setVelocity && p.setVelocity(0, 0);
    p.setAngle(p.flipX ? -84 : 84).setAlpha(0).setTint(0x9a8a8a);
    if (p.body) p.body.enable = false;
    S.time.delayedCall(9000, () => levantado(S, true));        // por las dudas: nunca queda tirado
  };
  const levantado = (S, ya) => {
    const p = S.player; if (!p || !p._ckTirado) return;
    p._ckTirado = false;
    if (ya) { S.tweens.killTweensOf(p); p.setAngle(0).setAlpha(1).clearTint(); }
    if (p.body) p.body.enable = true;
  };
  const caerYLevantarse = async (S, E) => {
    const p = S.player; if (!p || !p._ckTirado) return;
    // cae cuando ya se fue la pantalla de carga (si no, el golpe quedaba tapado por el cartel del lugar)
    for (let i = 0; i < 50 && (S._ckCargando || document.querySelector('#ck-carga.on')); i++) await E.esperar(100);
    await E.esperar(450);
    const y0 = p.y;
    p.setAlpha(1); p.y = y0 - 22;
    await new Promise(r => S.tweens.add({ targets: p, y: y0, duration: 230, ease: 'Quad.easeIn', onComplete: r }));
    son('ck_cuerpo_tirado', 1) || son('ck_aterriza', 0.9);
    try { S.cameras.main.shake(220, 0.005); } catch (e) {}
    try { const FX = window.CK_JEFES_FX; if (FX && FX.escombros) FX.escombros(S, p.x, y0 + 10, 18, 6); } catch (e) {}
    for (let i = 0; i < 5; i++) {
      const d = S.add.circle(p.x + R(-18, 18), y0 + 8 + R(-3, 3), R(4, 8), 0xc8a878, 0.5).setDepth(p.depth + 1);
      S.tweens.add({ targets: d, x: d.x + R(-16, 16), y: d.y - R(4, 12), scale: 2, alpha: 0, duration: R(500, 800), onComplete: () => d.destroy() });
    }
    await E.esperar(1400);
    son('ck_levantarse', 0.95) || son('ck_ropa', 0.6);
    S.tweens.add({ targets: p, y: y0 - 3, duration: 380, yoyo: true, ease: 'Sine.easeOut' });
    await new Promise(r => S.tweens.add({ targets: p, angle: 0, duration: 900, ease: 'Sine.easeInOut', onComplete: r }));
    p.clearTint();
    levantado(S, false);
    await E.esperar(500);
  };
  const bienvenida = S => {
    const s = S.story, c = col(s), E = window.CK_ESCENA;
    if (zona(S) !== Z.col) { levantado(S, true); return; }
    const sigue = () => { levantado(S, true); c.intro = true; S.saveStory && S.saveStory(); ronda(S); };
    if (!E || !E.correr) { sigue(); return; }
    E.correr(S, async () => {
      await caerYLevantarse(S, E);
      await E.camara(S, TRIBUNA.x, TRIBUNA.y + 30, 1100);
      try { window.CK_COLISEO_GRADAS && CK_COLISEO_GRADAS.alboroto && CK_COLISEO_GRADAS.alboroto(S, 2, 3000); } catch (e) {}
      son('ck_cuerno_orco', 0.8) || son('orc_attack', 0.9, { rate: 0.6 });
      await E.dialogo(S, 'Grushak, el Caudillo', [
        '¡Despertó el gusano! Bienvenido a MI arena.',
        'Ahora te tengo donde quería. Mi clan quiere ver de qué está hecho un héroe del castillo… y yo también.',
        'Si sobrevivís a mis campeones, quizás hablemos de la chica. ¡Si no, serás comida para las bestias!',
        '¡Que salga mi primer guerrero!'
      ], 'orc_warlord_idle');
    }).then(sigue).catch(sigue);
  };
  // (15/11, nota 46) cómo presenta Grushak a cada uno, cada vez con más ganas (sale por su reja, la cámara lo sigue)
  const PRESENTA = [
    ['¡GORVAK, CAMPEÓN DE LA ARENA! Cien peleas… ¡y ni una derrota!', '¡Que su escudo te parta los dientes!'],
    ['¡ULRAK EL CAZADOR Y COLMILLO, SU HUARGO!', '¡NADIE se escapó NUNCA de esos colmillos! ¡CORRÉ, gusano, CORRÉ!'],
    ['¡¡KRAGMOR!! ¡¡LA BESTIA DE LAS FOSAS!!', '¡TRES DÍAS SIN COMER! ¡¡DESPEDAZALO, KRAGMOR!! ¡¡QUE NO QUEDE NADA!!']
  ];
  const ronda = S => {
    const s = S.story, c = col(s), a = S.currentInterior && S.currentInterior.area;
    if (!a || zona(S) !== Z.col || c.ronda >= 3) return;
    const tipo = RONDAS[c.ronda], [x, y] = PUERTAS[c.ronda], J = CK_COLISEO.JEFES[tipo];
    S.showZoneTitle && S.showZoneTitle('Ronda ' + (c.ronda + 1) + ' de 3', J.nombre);
    S.cameras.main.shake(500, 0.006); son('orc_attack', 0.9, { rate: 0.7 });
    const n = c.ronda;
    S.time.delayedCall(1600, () => {
      if (zona(S) !== Z.col) return;
      const GR = window.CK_COLISEO_GRADAS, E = window.CK_ESCENA;
      // (23/11, notas 22 a 24 del dueño: "de este lado sale grovak" / "de este lado sale el gorila" / "de este lado sale el
      // huargo"): cada uno por su reja, con la cámara encima: Gorvak por la izquierda, Ulrak y su huargo por la derecha y
      // Kragmor por la de arriba (antes salían los tres por la izquierda)
      const lado = REJAS[n] || 'izq';
      if (GR && E && E.correr && GR.PUERTA && GR.PUERTA[lado]) {   // (15/11) con la cámara encima y su presentación
        const pu = GR.PUERTA[lado];
        let e = null;
        const pelea = () => {
          if (!e && zona(S) === Z.col) { e = GR.entrar(S, lado, tipo, q => S.time.delayedCall(300, () => vivo(q) && S.alertEnemy(q))); if (e) e._colRonda = n; return; }
          if (vivo(e)) S.time.delayedCall(200, () => vivo(e) && S.alertEnemy(e));
        };
        E.correr(S, async () => {
          await E.camara(S, pu.a[0] + (lado === 'izq' ? 40 : lado === 'der' ? -40 : 0), pu.a[1] - (lado === 'arr' ? -10 : 20), 900);
          e = GR.entrar(S, lado, tipo, () => {});
          if (e) e._colRonda = n;
          await new Promise(r => setTimeout(r, 1700));
          if (vivo(e)) { if (lado !== 'arr') e.setFlipX(lado === 'der'); S.cameras.main.shake(300, 0.004 + n * 0.003); }
          try { GR.alboroto && GR.alboroto(S, 1.5 + n * 0.5, 2600); } catch (er) {}
          await E.dialogo(S, 'Grushak, el Caudillo', PRESENTA[n], 'orc_warlord_idle');
        }).then(pelea).catch(pelea);
        return;
      }
      if (GR) {                                                    // la reja se levanta y sale caminando de lo oscuro
        const e = GR.entrar(S, REJAS[n], tipo, e => S.time.delayedCall(300, () => vivo(e) && S.alertEnemy(e)));
        if (e) e._colRonda = n;
        return;
      }
      const e = S.spawnEnemy(a.x + x, a.y + y, tipo);
      if (!e) return;
      e.zone = Z.col; e._colRonda = n;
      if (window.CK_ONDAS) CK_ONDAS.estallido(S, 'tierra', e.x, e.y + 30, 40, 500);
      S.time.delayedCall(700, () => vivo(e) && S.alertEnemy(e));
    });
  };
  // (14/11) entre ronda y ronda: Grushak comenta desde la tribuna y presenta al que sigue
  const DICHOS = {
    1: ['¿Gorvak…? ¿Mi campeón, tirado en la arena como un trapo viejo?', 'Muy bien, gusano. Eso fue sólo para abrir el apetito.', '¡Ahora vas a ver lo que es correr!'],
    2: ['¡GRRRAAAH! ¡¿Ni el huargo pudo con vos?!', '¡Se terminaron los juegos! ¡ABRAN LA FOSA!']
  };
  const entreRondas = (S, n) => {
    if (zona(S) !== Z.col) return;
    const E = window.CK_ESCENA, sigue = () => (col(S.story).ronda < 3 ? ronda(S) : final(S));
    const lineas = DICHOS[n];
    if (!lineas || !E || !E.correr) { S.time.delayedCall(1600, sigue); return; }
    E.correr(S, async () => {
      await E.camara(S, TRIBUNA.x, TRIBUNA.y + 30, 900);
      const rey = S._ckcRey;
      if (rey && rey.active) S.tweens.add({ targets: rey, y: rey.y - 3, duration: 120, yoyo: true, repeat: 2 });
      son('orc_attack', 0.7, { rate: 0.7 });
      try { window.CK_COLISEO_GRADAS && CK_COLISEO_GRADAS.alboroto && CK_COLISEO_GRADAS.alboroto(S); } catch (e) {}
      await E.dialogo(S, 'Grushak, el Caudillo', lineas, 'orc_warlord_idle');
    }).then(() => S.time.delayedCall(300, sigue)).catch(() => sigue());
  };
  // al vencer al tercero: se enfurece y salta de la tribuna a la arena
  const final = S => {
    const a = S.currentInterior && S.currentInterior.area; if (!a || zona(S) !== Z.col) return;
    const rey = S._ckcRey, E = window.CK_ESCENA, FX = window.CK_JEFES_FX;
    const tipo = ENEMY_TYPES.orc_warlord ? 'orc_warlord' : 'orc_elite';
    const LANDA = { x: TRIBUNA.x, y: 430 };
    const pelear = () => {
      if (zona(S) !== Z.col || S.enemies.getChildren().some(e => vivo(e) && e._c2Jefe)) return;
      const ya = S._ckPermitirBestias; S._ckPermitirBestias = true;
      let e = null; try { e = S.spawnEnemy(a.x + LANDA.x, a.y + LANDA.y - 26, tipo); } finally { S._ckPermitirBestias = ya; }
      if (e) { e._c2Jefe = true; e.zone = Z.col; S.time.delayedCall(500, () => vivo(e) && S.alertEnemy(e)); }
    };
    const salto = () => new Promise(r => {
      const x0 = rey && rey.active ? rey.x : a.x + TRIBUNA.x, y0 = rey && rey.active ? rey.y - 30 : a.y + TRIBUNA.y, x1 = a.x + LANDA.x, y1 = a.y + LANDA.y;
      if (rey && rey.active) S.tweens.add({ targets: rey, alpha: 0, duration: 250, onComplete: () => rey.setVisible(false) });
      const k = S.textures.exists(tipo + '_idle') ? tipo + '_idle' : null;
      const g = k ? S.add.sprite(x0, y0, k).setScale((ENEMY_TYPES[tipo] && ENEMY_TYPES[tipo].scale) || 1).setDepth(30000) : null;
      if (g && S.anims.exists(tipo + '_attack1')) g.play(tipo + '_attack1');
      const sombra = S.add.ellipse(x1, y1, 10, 4, 0x000000, 0.45).setDepth(y1 - 1);
      S.tweens.add({ targets: sombra, width: 60, height: 18, duration: 900, ease: 'Quad.easeIn' });
      try { FX && FX.sombraCaida && FX.sombraCaida(S, x1, y1, 46, 900); } catch (e) {}
      son('ck_silbido', 0.7, { rate: 0.8 });
      S.tweens.addCounter({ from: 0, to: 1, duration: 900, ease: 'Linear', onUpdate: tw => {
        const t = tw.getValue(); if (!g) return;
        g.x = x0 + (x1 - x0) * t; g.y = y0 + (y1 - 26 - y0) * t - Math.sin(t * Math.PI) * 120; g.angle = t * 20;
      }, onComplete: () => {
        if (g) g.destroy(); sombra.destroy();
        S.cameras.main.shake(700, 0.014); S.cameras.main.flash(250, 160, 60, 20);
        son('ck_pisoton_jefe', 1) || son('ck_derrumbe', 0.8);
        try { if (FX) { FX.grieta && FX.grieta(S, x1, y1, 60); FX.escombros && FX.escombros(S, x1, y1, 50, 14); } } catch (e) {}
        try { window.CK_COLISEO_GRADAS && CK_COLISEO_GRADAS.alboroto && CK_COLISEO_GRADAS.alboroto(S); } catch (e) {}
        r();
      } });
    });
    const escena = async () => {
      await E.camara(S, TRIBUNA.x, TRIBUNA.y + 30, 900);
      if (rey && rey.active) { rey.setTint(0xff7060); S.tweens.add({ targets: rey, x: rey.x + 2, duration: 50, yoyo: true, repeat: 8 }); }
      S.cameras.main.shake(500, 0.004); son('ck_cuerno_orco', 0.8) || son('orc_attack', 1, { rate: 0.6 });
      await E.dialogo(S, 'Grushak, el Caudillo', ['¡BASTA!', '¿Un gusano del castillo humillándome en MI arena, delante de MI clan?', '¡Lo haré yo mismo!'], 'orc_warlord_idle');
      son('orc_attack', 1, { rate: 0.5 });
      await salto();
      E.seguir(S);
    };
    if (E && E.correr) E.correr(S, escena).then(() => pelear()).catch(() => pelear());
    else salto().then(pelear);
  };
  // al caer, Grushak malherido suelta el cristal rojo y dice sus últimas palabras sobre la chica (ck_capitulo3.js);
  // cuando termina esa escena, la princesa queda libre (sin ck_capitulo3.js, a los 9 s)
  const trasCristal = (S, n = 0) => {
    if (zona(S) !== Z.col) return;
    const cr = fl(S.story).cristales || {};
    if ((!cr.rojo && n < 30) || S.dialogOpen || S._ckEscena) { S.time.delayedCall(300, () => trasCristal(S, n + 1)); return; }
    // (15/11, nota 47) Grushak, vencido, cumple la ley de la arena
    const E = window.CK_ESCENA, sigue = () => liberar(S, true);
    const L = ['Grrr… Te vas a arrepentir de tu decisión, humano.', 'Pero ganaste. Y en mi arena manda la ley: la chica es tuya, te la podés llevar.', '¡Abran la reja de abajo! ¡Que se vayan antes de que me arrepienta yo!'];
    // (30/11, v11, nota 33 de notas_para_corregir (11).json: "al derrotar al caudillo y que nos diga eso, llega un contingente de
    // orcos que nos rodea y llega Elia: dice que ganamos en buena ley y nos abren la puerta")
    let elia = null;
    const sigue2 = () => {
      sigue();
      try {
        const pr = S._colPrin, a = S.currentInterior.area;
        if (elia && elia.active && pr && pr.active) {
          pr.setPosition(elia.x, elia.y).setDepth(elia.y);
          (a.talkers || []).forEach(t => { if (t.colPrin) { t.x = elia.x - a.x; t.y = elia.y - a.y - 6; } });
        }
        if (elia) elia.destroy();
      } catch (e) {}
    };
    if (E && E.correr) E.correr(S, async () => {
      await E.dialogo(S, 'Grushak, malherido', L.slice(0, 2), 'orc_warlord_idle');
      const a = S.currentInterior.area, b = S.player.body, hx = (b ? b.center.x : S.player.x) - a.x, hy = (b ? b.bottom : S.player.y) - a.y;
      const k = Math.max(1.2, (window.CK_HUMANA ? CK_HUMANA(S) : Math.abs(S.player.scaleX)) || 1.5);   // (30/11) contra una persona, no contra Urso
      // el contingente: entran por las dos rejas y rodean al héroe
      son('ck_cuerno_orco', 0.9) || son('ck_f_orco_grito', 0.8);
      S.cameras.main.shake(500, 0.004);
      const TIPOS = ['orc', 'orc_armored', 'orc_elite', 'orc', 'orc_armored', 'orc', 'orc_elite', 'orc'];
      const GR = window.CK_COLISEO_GRADAS, PU = (GR && GR.PUERTA) || { izq: { de: [342, 334] }, der: { de: [1093, 328] } };
      const orcos = TIPOS.map((t, i) => {
        const de = (i % 2 ? PU.der : PU.izq).de, key = S.textures.exists(t + '_idle') ? t + '_idle' : 'orc_idle';
        const o = E.actor(S, key, de[0], de[1], { escala: k, anim: S.textures.exists(t + '_idle') ? t : 'orc' }); o._t = t; return o;
      });
      if (GR && GR.abrir) { try { GR.abrir(S, 'izq'); GR.abrir(S, 'der'); } catch (e) {} }
      await E.camara(S, hx, hy - 30, 600);
      await Promise.all(orcos.map((o, i) => { const an = (i / orcos.length) * Math.PI * 2, d = 96 + (i % 2) * 18; return new Promise(r => S.time.delayedCall(i * 140, async () => { await E.caminar(S, o, hx + Math.cos(an) * d, hy + Math.sin(an) * d * 0.6, 150); o.setFlipX(o.x > a.x + hx); r(); })); }));
      son('ck_f_orco_grito', 0.8, { rate: 0.9 }); S.cameras.main.shake(400, 0.006);
      E.globo(S, orcos[2], '¡El humano no sale vivo de acá!', 1900);
      await E.esperar(900);
      E.globo(S, orcos[5], '¡Por el Caudillo!', 1600);
      await E.globo(S, S.player, '…Genial.', 1500);
      // Elia baja a la arena y los frena
      const ek = S.textures.exists('npc8_villager') ? 'npc8_villager' : 'ckc_princesa';
      elia = E.actor(S, ek, 840, 600, { escala: 1.55 });
      E.globo(S, elia, '¡BASTA!', 1400);
      son('ck_grito', 0.5, { rate: 1.5 });
      await E.caminar(S, elia, hx + 36, hy + 6, 120);
      elia.setFlipX(true);
      await E.dialogo(S, 'Princesa Elia', ['¡Bajen las armas!', 'Ganó en buena ley. Su Caudillo lo dijo: en la arena manda la ley.', '¿O ahora los orcos de Grushak no tienen palabra?'], 'npc8_villager');
      await E.dialogo(S, 'Orco de la guardia', ['…', 'La chica tiene razón. La ley es la ley.', '¡Abran la reja de abajo! ¡Que se vayan!'], 'orc_elite_idle');
      // se apartan y se van
      await Promise.all(orcos.map((o, i) => new Promise(r => S.time.delayedCall(i * 90, async () => { const de = (i % 2 ? PU.der : PU.izq).de; await E.caminar(S, o, de[0], de[1], 130); S.tweens.add({ targets: o, alpha: 0, duration: 250, onComplete: () => o.destroy() }); r(); }))));
    }).then(sigue2).catch(sigue2);
    else S.openDialog('Grushak, malherido', L, sigue, 'orc_warlord_idle');
  };
  const liberar = (S, nueva) => {
    const a = S.currentInterior.area, s = S.story, c = col(s);
    c.libre = true;
    // la princesa baja a la arena; la reja de abajo se abre
    const x = a.x + 780, y = a.y + 596;
    if (!S._colPrin || !S._colPrin.active) {
      // (14/11, nota 129) la princesa del castillo del Rey (npc8), no el dibujo chico de antes
      const pr = S.textures.exists('npc8_villager') ? S.add.sprite(x, y, 'npc8_villager').setOrigin(0.5, 1).setScale(1.55).setDepth(y)
        : S.add.image(x, y, 'ckc_princesa').setOrigin(0.5, 1).setScale(0.95).setDepth(y);
      if (pr.play && S.anims.exists('npc8_idle')) pr.play('npc8_idle');
      (a.objs || (a.objs = [])).push(pr); S._colPrin = pr;
    }
    a.talkers = (a.talkers || []).filter(t => !t.colPrin);
    a.talkers.push({ x: 780, y: 590, r: 40, colPrin: true, lines: ['Princesa Elia: ¡Gracias! Pensé que nadie iba a venir a buscarme.',
      'Princesa Elia: Gorak sacó a Mira por las cocinas: ya va camino al bosque, con su padre.',
      'Princesa Elia: Sacame de acá, por favor. Te sigo hasta el castillo.'] });
    const salida = () => { if (!a.exits.some(e => e.to === 'col_salida')) a.exits.push({ x: 660, y: 616, w: 116, h: 26, key: 'walk', to: 'col_salida', hint: '▼ Salir del coliseo' }); };
    const GR = window.CK_COLISEO_GRADAS;
    if (GR && nueva) S.time.delayedCall(2400, () => zona(S) === Z.col && GR.abrir(S, 'aba', salida));
    else if (GR) { GR.abrir(S, 'aba'); salida(); }
    else salida();
    if (nueva) {
      S.time.delayedCall(1200, () => S.createFloatingText(x, y - 50, '¡Gracias, gracias!', 0xbfdbfe));
      S.time.delayedCall(2600, () => S.createFloatingText(a.x + 718, a.y + 660, 'La reja se abre', 0xfde68a));
    }
    S.saveStory && S.saveStory();
  };
  const ven0 = P.onEnemyDefeated;
  P.onEnemyDefeated = function (enemy) {
    const r = ven0.apply(this, arguments);
    try {
      const s = this.story; if (!s || !enemy || enemy.zone !== Z.col) return r;
      const c = col(s);
      if (enemy._colRonda !== undefined && enemy._colRonda === c.ronda) {
        c.ronda++; this.saveStory && this.saveStory(); this.updateObjective && this.updateObjective();
        // (05/12) punto de control de la ronda: si caés en la que sigue, reintentar vuelve acá (la arena vacía, antes de que
        // Grushak presente al próximo) y no al principio del Coliseo ni al medio de una pelea
        try { if (!this.isDead && window.CK_PARTIDAS && CK_PARTIDAS.puntoDeControl) CK_PARTIDAS.puntoDeControl(this); } catch (e2) {}
        this.health = Math.min(this.maxHealth, this.health + 2); this.updateHUD && this.updateHUD();
        this.time.delayedCall(800, () => this.player && this.createFloatingText(this.player.x, this.player.y - 46, '+2 ♥  ¡El público ruge!', 0x86efac));
        this.time.delayedCall(2200, () => entreRondas(this, c.ronda));
      }
      if (enemy._c2Jefe) this.time.delayedCall(2500, () => trasCristal(this));
    } catch (e) { console.warn('[coliseo]', e); }
    return r;
  };

  // ------------------------------------------------------------------ objetivo
  const obj0 = P.updateObjective;
  P.updateObjective = function () {
    const r = obj0.apply(this, arguments);
    try {
      const s = this.story, box = document.getElementById('ck-objective'), el = box && box.querySelector('.ck-obj-text');
      if (!s || !el || paso(s) !== 6 || fl(s).grushak) return r;
      const c = col(s);
      const g = zona(this) === Z.fort ? guardiaFort(this) : 0;
      el.textContent = !c.capturado ? (zona(this) === Z.fort && g ? `Fortaleza Orca: limpiá la guardia de Grushak (quedan ${g})` : 'Fortaleza Orca: cruzá el patio y enfrentá a Grushak en su trono')
        : c.ronda < 3 ? `Coliseo Orco: sobreviví a los campeones de Grushak (${c.ronda}/3)` : 'Coliseo Orco: vencé a Grushak';
    } catch (e) {}
    return r;
  };

  // minimapa: las dos zonas nuevas con su dibujo real (lo arma ck_minimapa al pasar)
  try {
    const MM = window.CK_MINIMAPA;
    if (MM && MM.Z) {
      const G = 'Camino al Castillo';
      if (!MM.Z[Z.patio]) MM.Z[Z.patio] = { img: PATIO, esc: 4, w: 958, h: 534, ext: 1, n: 'Patio de la Fortaleza', g: G };
      if (!MM.Z[Z.col]) MM.Z[Z.col] = { img: COL, esc: 4, w: 1436, h: 758, ext: 1, n: 'Coliseo Orco', g: G };
    }
  } catch (e) {}
  window.CK_COLISEO_HISTORIA = { Z, RONDAS, ronda, final, liberar, captura };
})();
