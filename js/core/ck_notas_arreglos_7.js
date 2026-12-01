'use strict';
/* Arreglos de las notas del 24/11, tanda 12a (notas_para_corregir (7).json). El número de la nota del dueño va entre paréntesis.
   Lo que se arregla en su propio archivo (con su comentario) está en: ck_capitulo3.js v10 (11, 12, 13, 15), ck_batalla_orca.js v4
   y ck_batalla_sendero.js v2 (47, 49), ck_coliseo_historia.js v8 (22, 23), ck_cueva_fosa.js v5 (39), ck_pixelfx.js v4 (42) y
   ck_brumavieja_historia.js v4 (51). Acá va lo nuevo:
   (25/11, v2: la (47) ya no cambia la burbuja de pergamino por un cartelito plano, ver parcheGlobo, más abajo; y en la (38)
   Urso llama más serio: "Humano… por aquí.")
   - Sonidos que no existen (ui_error, magic_cast, ck_rayo…): devuelven "no hay" desde el primer llamado, así suena su reemplazo.
   - (7)  Camino al Castillo: arriba a la derecha, detrás del castillo, ya no hay choques invisibles: se pasa.
   - (10) Bosque de la Frontera: el estandarte de la calavera sólo choca en el palo; se pasa por detrás y la tela tapa al héroe.
   - (14) El monolito despierto tiene un aura de luz violeta que titila.
   - (16) Capítulo 3, la noche del campamento y el ritual: suena un tema de tensión (assets/Music/tension.mp3, ElevenLabs).
   - (17) En el claro del monolito no aparecen tocones, canastos ni vasijas que se rompen (estorbaban en el ritual).
   - (31) Las chozas orcas tienen orcos: unos durmiendo en las camas (con sus "z") y uno despierto junto al fuego. El que duerme
          se despierta si te acercás o si hay pelea, y se levanta a pelear (con el medallón, gruñe y se vuelve a dormir).
   - (37) Garra Negra suena al caminar también en las escenas (pasos pesados y la pisada de jefe).
   - (38) En la Fosa, Urso llama desde sus cadenas: "¡Oye! ¡Por aquí!".
   - (40) Cuando se consigue un objeto de la historia (medallón, estandarte, cristales, llaves, libros, reliquias, runas) aparece
          2 segundos sobre la cabeza del héroe, con su sonido.
   - (41) Las Galerías, el botín: los cajones y las bolsas se rompen (en tres partes) y largan monedas que caen al piso; se
          juntan pasando por encima. Debajo queda el piso de verdad (de la capa de suelo vacío del dueño).
   - (43) Las Galerías: la barricada del botín son dos; primero se rompe la de adelante (que ahora choca) y después la de atrás.
   - (44) Las Galerías, el campamento de los cazadores: se sacan del piso el escudo, el fogón de piedras, la lanza y la sangre
          (queda el brasero): encima va ese pedazo del piso sacado de la capa de suelo vacío (ck_notas_arreglos_7_arte.js).
   - (47) Los globitos de diálogo sobre la misma persona ya no se pisan (se apilan), ni con los textos que flotan.
   - (51) Cementerio Real: la voz entre las tumbas es la de un espectro (su sonido en cada línea y las letras verdes que tiemblan).
   Va después de ck_opciones.js (y de todos los mapas), con ck_notas_arreglos_7_arte.js antes. Borrar las dos líneas de index.html lo saca.
   (26/11, v3, tanda 15) werebear_attack sale de la lista de los que faltan: ya está (el ataque de Kragmor).
   */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;
  const zona = S => (S && S.currentZoneKey && S.currentZoneKey()) || '';
  const area = S => (S && S.currentInterior ? S.currentInterior.area : null);
  const st = S => (S && S._gameMode === 'campaign' && S.story) || null;
  const fl = s => (s.flags = s.flags || {});
  const R = (a, b) => a + Math.random() * (b - a);
  const UNO = a => a[Math.floor(Math.random() * a.length)];
  const E = () => window.CK_ESCENA;
  const son = (k, v, o) => { try { return typeof sfx !== 'undefined' && sfx.fx(k, v, o); } catch (e) { return false; } };
  const vivo = e => e && e.active && !e.isDead;
  const pies = S => { const b = S.player && S.player.body; return b ? { x: b.center.x, y: b.bottom } : { x: S.player.x, y: S.player.y }; };
  const ZCAM = 'ed_camino_al_castillo.main', ZBF = 'ed_bosque_de_la_frontera.main', ZGA = 'ed_cueva_galerias.main',
    ZFO = 'ed_cueva_fosa.main', ZCH = 'ed_choza_orca.main', ZCM = 'ed_cementerio_real.main';
  const tras = (S, ms, fn) => { const z = zona(S); S.time.delayedCall(ms, () => { if (zona(S) === z) { try { fn(S); } catch (e) { console.warn('[notas 7]', e); } } }); };

  // ------------------------------------------------------------------ sonidos que no existen
  // sfx.fx devuelve true la primera vez aunque el archivo no exista (todavía no sabe que falta), y el "||" del reemplazo no
  // suena. Estos nombres no están en assets/audio/sfx (revisado el 24/11): devuelven false desde el principio.
  const FALTAN = new Set(('magic_cast door_open fireball hielo_rompe giro garras trueno_ulti salto_golpe runas lluvia_flechas hielo_lanza ' +
    'grito_guerra fuego_bola flecha_cargada danza_filos ck_carga ventisca ulti_impacto ulti_carga ui_error tormenta ' +
    'tajo_cruzado step_grass st_mejora st_congelado rugido_oso relampago puerta_abre player_hurt pisoton paso_sombra onda_corte mordisco ' +
    'misiles meteoro marca_muerte grass_step golpe_escudo frenesi footstep_stone explosion_fuego ev_aullido espiritu escudo_arcano drenaje ' +
    'door_close dagas critico ck_vidrio ck_rayo ck_logro ck_lava ck_latido ck_escudo_bloquea breath avalancha arrow_rain arrow_hit').split(' '));
  const parcheSfx = () => {
    try {
      if (typeof sfx === 'undefined' || !sfx || sfx._ck7 || typeof sfx.fx !== 'function') return;
      const f0 = sfx.fx;
      sfx.fx = function (name) { if (FALTAN.has(name)) return false; return f0.apply(this, arguments); };
      sfx._ck7 = true;
    } catch (e) {}
  };
  parcheSfx(); document.addEventListener('DOMContentLoaded', parcheSfx);

  // ------------------------------------------------------------------ choques (mecanismo de ck_notas_arreglos.js)
  const NA = window.CK_NOTAS_ARREGLOS;
  const mas = (z0, o) => {
    if (!NA || !NA.Z) return;
    const z = NA.Z[z0] = NA.Z[z0] || {};
    Object.keys(o).forEach(k => {
      const v = o[k];
      if (Array.isArray(v)) z[k] = (Array.isArray(z[k]) ? z[k] : []).concat(v);
      else if (v && typeof v === 'object') z[k] = Object.assign({}, z[k] || {}, v);
      else z[k] = v;
    });
  };
  // (7) arriba a la derecha del Camino, detrás del castillo: los choques de los yuyos y piedras cerraban el paso
  const NOTA7 = [[1300, 0, 1392, 48], [1350, 47, 1385, 92]];
  mas(ZCAM, { quitar: NOTA7, sinPiesEn: NOTA7 });
  // los choques que quedan (de las piezas o de otras tandas) y caen enteros adentro de esos rectángulos, afuera
  const abrir = (S, RS) => {
    const a = area(S); if (!a || !S.interiorObstacles) return;
    S.interiorObstacles.getChildren().slice().forEach(z => {
      const b = z.body; if (!b || z.type !== 'Zone') return;
      const x0 = b.x - a.x, y0 = b.y - a.y, x1 = x0 + b.width, y1 = y0 + b.height;
      if (RS.some(r => x0 >= r[0] - 1 && y0 >= r[1] - 1 && x1 <= r[2] + 1 && y1 <= r[3] + 1)) {
        try { b.enable = false; S.interiorObstacles.remove(z); z.destroy(); } catch (e) {}
      }
    });
  };
  const abrir7 = S => abrir(S, NOTA7);
  // (10) el estandarte de la calavera del Bosque (dibujado en el suelo): sólo choca el pie del palo; la tela tapa al que pasa detrás
  const tierra = (r, g, b) => r > 110 && b < r * 0.66 && g > r * 0.68;          // el piso de tierra no se copia en la tapa
  const NOTA10 = [[1298, 380, 1347, 460]];       // (el pie del palo, de 460 para abajo, queda)
  mas(ZBF, { quitar: NOTA10, sinPiesEn: NOTA10, tapa: [{ r: [[1298, 384, 1347, 449], [1317, 449, 1327, 479]], base: 479, sin: tierra }] });

  // ------------------------------------------------------------------ (14) el aura del monolito
  const texAura = S => {
    const k = 'ck7_aura_mono'; if (S.textures.exists(k)) return k;
    const W = 120, H = 176, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.save(); g.translate(W / 2, H / 2); g.scale(1, H / W);
    const gr = g.createRadialGradient(0, 0, 4, 0, 0, W / 2);
    gr.addColorStop(0, 'rgba(210,120,255,0.95)'); gr.addColorStop(0.45, 'rgba(170,70,255,0.55)'); gr.addColorStop(1, 'rgba(120,30,200,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, W / 2, 0, Math.PI * 2); g.fill(); g.restore();
    S.textures.addCanvas(k, c);
    return k;
  };
  const aura = S => {
    const sp = S._ckMono, ok = zona(S) === ZBF && sp && sp.active && sp.texture && sp.texture.key === 'ck_monolito_despierto';
    if (!ok) { if (S._ck7Aura) { S._ck7Aura.forEach(o => o.destroy()); S._ck7Aura = null; } return; }
    if (!S._ck7Aura || !S._ck7Aura[0].active) {
      const k = texAura(S), y = sp.y - sp.displayHeight * 0.5;
      const atras = S.add.image(sp.x, y, k).setDepth(sp.depth - 0.5).setBlendMode(Phaser.BlendModes.ADD).setScale(1.05, 1);
      const frente = S.add.image(sp.x, y, k).setDepth(sp.depth + 0.5).setBlendMode(Phaser.BlendModes.ADD).setScale(0.62, 0.8).setAlpha(0.12);
      S._ck7Aura = [atras, frente]; S._ck7AuraT = 0;
    }
    const now = S.time.now, [atras, frente] = S._ck7Aura;
    if (now > S._ck7AuraT) {        // titila: cambia de golpe cada tanto, sobre un latido lento
      S._ck7AuraT = now + R(50, 140);
      const base = 0.5 + 0.14 * Math.sin(now / 430), chispa = Math.random() < 0.12 ? R(-0.3, -0.12) : R(-0.06, 0.08);
      atras.setAlpha(Math.max(0.12, Math.min(0.85, base + chispa))).setScale(1.05 + R(-0.03, 0.04), 1 + R(-0.02, 0.04));
      frente.setAlpha(Math.max(0.04, 0.12 + chispa * 0.5));
    }
  };

  // ------------------------------------------------------------------ (16) música de tensión en la noche del campamento y el ritual
  const MM = window.CK_MUSICA_MOMENTOS;
  if (MM && MM.NUEVOS && MM.NUEVOS.indexOf('tension') < 0) MM.NUEVOS.push('tension');
  const mz0 = P.musicForZone;
  if (mz0) P.musicForZone = function (key) {
    const r = mz0.apply(this, arguments);
    try {
      if (this._gameMode !== 'campaign' || r === 'boss' || r === 'practica' || r === 'combate' || this._ckMusicaFija) return r;
      const f = (this.story && this.story.flags) || {}, c3 = f.c3 || 0;
      if (String(key || '').indexOf('ed_bosque_de_la_frontera.') === 0 && (c3 === 1 || c3 === 2) && !f.infierno &&
        typeof music !== 'undefined' && music.audioElements && music.audioElements.tension) return 'tension';
    } catch (e) {}
    return r;
  };

  // ------------------------------------------------------------------ (17) nada que se rompa en el claro del monolito
  const CLARO_MONO = [130, 140, 310, 330];
  try {
    const RO = window.CK_ROMPIBLES;
    if (RO && RO.GANCHOS) RO.GANCHOS.poner.push((S, o) => {
      if (!o || o.cofre || zona(S) !== ZBF) return;
      const a = area(S); if (!a) return;
      const x = o.x - a.x, y = o.y - a.y, L = CLARO_MONO;
      if (x > L[0] && x < L[2] && y > L[1] && y < L[3]) {
        try { o.sp.destroy(); } catch (e) {}
        const i = (S._ckRomp || []).indexOf(o); if (i >= 0) S._ckRomp.splice(i, 1);
      }
    });
  } catch (e) {}

  // ------------------------------------------------------------------ (31) orcos en las chozas
  // camas (centro del que duerme y giro: la cabeza hacia la almohada) y el lugar junto al fuego
  const CAMAS = [{ x: 157, y: 88, giro: -55 }, { x: 245, y: 61, giro: -90 }, { x: 322, y: 92, giro: 55 }, { x: 380, y: 249, giro: 100 }];
  const FUEGO = { x: 321, y: 166 };
  const ARMADO = [{ duermen: [0, 2], despierto: true }, { duermen: [1], despierto: true }, { duermen: [1, 3], despierto: false }, { duermen: [0, 3], despierto: true }];
  const tipoOrco = () => (typeof ENEMY_TYPES !== 'undefined' && ENEMY_TYPES.orc_brute ? UNO(['orc', 'orc', 'orc_armored', 'orc_brute']) : UNO(['orc', 'orc_armored']));
  const escalaOrco = t => { try { return (ENEMY_TYPES[t] && ENEMY_TYPES[t].scale) || 1.45; } catch (e) { return 1.45; } };
  const nacer = (S, x, y, t) => {
    let e = null;
    try { e = S.spawnEnemy(x, y - 26, t); } catch (er) { e = null; }
    if (e) { e.zone = zona(S); e._ck7Choza = true; }
    return e;
  };
  const chozas = S => {
    const a = area(S); if (!a || S._ck7Choza) return;
    S._ck7Choza = [];
    const d = S._ckChozaDe || { x: 180, y: 122, orco: false };
    const arm = ARMADO[Math.abs(Math.round(d.x * 7 + d.y)) % ARMADO.length];
    arm.duermen.forEach(i => {
      if (d.orco && i === 3) return;                            // ahí ya está el orco de siempre
      const c = CAMAS[i], t = tipoOrco(), k = t + '_idle';
      if (!S.textures.exists(k)) return;
      const sp = S.add.sprite(a.x + c.x, a.y + c.y, k, 0).setOrigin(0.54, 0.49).setScale(escalaOrco(t)).setAngle(c.giro).setDepth(a.y + c.y + 30);   // (encima de la cama)
      sp.setTint(0xd8d0c8); sp._ck7Tipo = t; sp._ck7Cama = c;
      S._ck7Choza.push({ sp, z: [], prox: S.time.now + R(300, 1500), duerme: true });
    });
    if (arm.despierto && !d.orco) tras(S, 400, () => { const e = nacer(S, a.x + FUEGO.x, a.y + FUEGO.y, tipoOrco()); if (e) e.setFlipX(true); });
  };
  const despertar = (S, o) => {
    if (!o.duerme || o.levantando) return;
    o.levantando = true;
    const sp = o.sp, c = sp._ck7Cama;
    if (E() && E().globo) E().globo(S, sp, UNO(['¡¿Eh?!', '¡¿Quién anda ahí?!', '¡Grrr… humano!']), 1400, 30);
    son('ck_f_orco_grunido', 0.55) || son('orc_attack', 0.5, { rate: 0.7 });
    S.tweens.add({ targets: sp, angle: 0, duration: 380, ease: 'Back.easeOut', onComplete: () => {
      const e = sp.active ? nacer(S, sp.x, sp.y + 12, sp._ck7Tipo) : null;
      if (e) {
        sp.destroy(); o.duerme = false;
        S.time.delayedCall(80, () => { if (vivo(e) && S.alertEnemy) S.alertEnemy(e); });
      } else if (sp.active) {
        // con el medallón (no nace nadie): se vuelve a acostar
        if (E() && E().globo) E().globo(S, sp, UNO(['…un mensajero. Hmpf.', 'Mmm… andá nomás.']), 1600, 30);
        S.tweens.add({ targets: sp, angle: c.giro, delay: 1600, duration: 500, ease: 'Sine.easeInOut', onComplete: () => { o.levantando = false; o.calma = S.time.now + 15000; } });
      }
    } });
  };
  const chozasCada = S => {
    const L = S._ck7Choza; if (!L || !L.length || !S.player) return;
    const now = S.time.now, p = pies(S);
    const pelea = S.enemies && S.enemies.getChildren().some(e => vivo(e) && e.state === 'chase');
    L.forEach(o => {
      const sp = o.sp; if (!sp.active || !o.duerme) return;
      if (now > o.prox && !o.levantando) {          // las "z"
        o.prox = now + R(1300, 2100);
        const z = S.add.text(sp.x + R(-4, 6), sp.y - 14, UNO(['z', 'Z', 'z']), { fontFamily: "'CK Grenze', Georgia, serif", fontSize: '11px', fontStyle: 'bold', color: '#e8e2ff', stroke: '#1b1230', strokeThickness: 3 })
          .setOrigin(0.5).setDepth(sp.depth + 1).setResolution(3).setAlpha(0);
        S.tweens.add({ targets: z, y: z.y - 22, x: z.x + R(4, 12), alpha: { from: 0.95, to: 0 }, duration: 1700, ease: 'Sine.easeOut', onComplete: () => z.destroy() });
      }
      if (o.levantando || now < (o.calma || 0)) return;
      const d = Math.hypot(p.x - sp.x, p.y - sp.y);
      if (d < 58 || (pelea && !o.alerta)) {
        if (d < 58) despertar(S, o);
        else { o.alerta = true; S.time.delayedCall(R(900, 2600), () => sp.active && despertar(S, o)); }
      }
    });
  };

  // ------------------------------------------------------------------ (37) los pasos de Garra Negra, también en las escenas
  const pasosGarra = S => {
    const SF = window.CK_SONIDOS_FUERTES; if (!SF || !SF.PASO || !S.cameras) return;
    const now = S.time.now;
    if (!S._ck7GarraL || now > (S._ck7GarraT || 0)) {
      S._ck7GarraT = now + 900;
      S._ck7GarraL = S.children.list.filter(o => o.active && o.texture && /^werebear_jefe_/.test(o.texture.key));
    }
    if (!S._ck7GarraL.length) return;
    const v = S.cameras.main.worldView;
    S._ck7GarraL.forEach(o => {
      if (!o.active || o.isDead) return;
      const x = o.body ? o.body.center.x : o.x, y = o.body ? o.body.bottom : o.y;
      const q = o._ck7Pos; o._ck7Pos = { x, y, t: now };
      if (!q || now - q.t <= 0 || now - q.t > 300) return;
      const vel = Math.hypot(x - q.x, y - q.y) / (now - q.t) * 1000;
      if (vel < 14 || !Phaser.Geom.Rectangle.Contains(v, o.x, o.y)) return;
      if (now < (o._ckPasoT || 0)) return;
      o._ckPasoT = now + Math.max(300, Math.min(700, 26000 / vel)) * 1.25; o._ckPasoPar = !o._ckPasoPar;
      const k = Math.max(0.25, Math.min(1, 1 - Math.hypot(o.x - v.centerX, o.y - v.centerY) / 420));
      SF.PASO(S, { type: 'werebear_jefe', x: o.x, y: o.y }, k, o._ckPasoPar);
    });
  };

  // ------------------------------------------------------------------ (38) Urso llama desde sus cadenas
  const URSO_DICE = ['Humano… por aquí.', 'Acá, en el fondo.', 'Por aquí. Estas cadenas no se rompen solas.', '¿Hay alguien ahí?'];   // (v2, nota 24: más serio)
  const ursoLlama = S => {
    const O = window.CK_OSO, a = area(S); if (!O || !a || S.playerHero === 'bear' || S._ckEscena || S.dialogOpen) return;
    try { if (O.st(S) >= 3) return; } catch (e) { return; }
    const now = S.time.now; if (now < (S._ck7UrsoT || 0)) return;
    S._ck7UrsoT = now + R(6500, 9500);
    let u = S._ck7Urso;
    if (!u || !u.active) u = S._ck7Urso = S.children.list.find(o => o.active && o.texture && o.texture.key === 'bear_idle' && Math.abs(o.x - (a.x + 214)) < 50 && Math.abs(o.y - (a.y + 600)) < 60) || null;
    if (!u) return;
    const p = pies(S), d = Math.hypot(p.x - u.x, p.y - u.y);
    if (d > 430 || d < 60) return;
    if (S.enemies && S.enemies.getChildren().some(e => vivo(e) && e.state === 'chase' && Math.hypot(e.x - p.x, e.y - p.y) < 300)) return;
    S._ck7UrsoN = ((S._ck7UrsoN || 0) + 1);
    if (E() && E().globo) E().globo(S, u, S._ck7UrsoN === 1 ? URSO_DICE[0] : UNO(URSO_DICE), 2400, 46);
    son('ck_f_oso_grunido', 0.32, { rate: 1.1, minGap: 3000 });
  };

  // ------------------------------------------------------------------ (40) el objeto de la historia sobre la cabeza
  const pix = (S, k, w, h, filas, col) => {
    if (S.textures.exists(k)) return k;
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    filas.forEach((f, y) => { for (let x = 0; x < f.length; x++) { const ch = f[x]; if (col[ch]) { g.fillStyle = col[ch]; g.fillRect(x, y, 1, 1); } } });
    S.textures.addCanvas(k, c); return k;
  };
  const icoGema = (S, k, c1, c2, c3) => pix(S, k, 9, 11, [
    '...o.....', '..oao....', '.oaabo...', 'oaabbbo..', 'oabbbbco.', '.obbbcco.', '..obcco..', '...oco...', '....o....', '.........', '.........'
  ].map(f => f.slice(0, 9)), { o: '#1b1020', a: c1, b: c2, c: c3 });
  const icoLlave = (S, k, c1, c2) => pix(S, k, 13, 7, [
    '.ooo.........', 'oabao........', 'oa.aooooooooo', 'oa.abbbbbbbbo', 'oabao..ob.ob.', '.ooo...oo.oo.', '.............'
  ], { o: '#2a1a08', a: c1, b: c2 });
  const icoLibro = (S, k, c1, c2) => pix(S, k, 10, 12, [
    'oooooooo..', 'oabbbbbbo.', 'oabccccbo.', 'oabcbbcbo.', 'oabccccbo.', 'oabbbbbbo.', 'oabbbbbbo.', 'oabbbbbbo.', 'oabbbbbbo.', 'oaddddddo.', 'ooooooooo.', '..........'
  ], { o: '#1b1008', a: '#e8dcc0', b: c1, c: c2, d: '#d8ccb0' });
  const iconoDe = (S, txt, color) => {
    const T = txt.toUpperCase();
    if (/MEDALL/.test(T) && S.textures.exists('ck_lb_medallon')) return ['ck_lb_medallon', 2.6];
    if (/ESTANDARTE/.test(T) && S.textures.exists('ck_lb_estandarte')) return ['ck_lb_estandarte', 2.2];
    if (/CRISTAL VERDE/.test(T)) return [S.textures.exists('ckc3_cristal_verde') ? 'ckc3_cristal_verde' : icoGema(S, 'ck7_gema_verde', '#d8ffe0', '#3ce08a', '#148a50'), S.textures.exists('ckc3_cristal_verde') ? 1.6 : 2.4];
    if (/CRISTAL ROJO/.test(T)) return [S.textures.exists('ckc3_cristal_rojo') ? 'ckc3_cristal_rojo' : icoGema(S, 'ck7_gema_roja', '#ffd8d0', '#ff5040', '#a01818'), S.textures.exists('ckc3_cristal_rojo') ? 1.6 : 2.4];
    if (/CRISTAL|PORTAL/.test(T)) return [icoGema(S, 'ck7_gema_violeta', '#f0d8ff', '#b060ff', '#5a1aa0'), 2.4];
    if (/LLAVE/.test(T)) return /HUESO|JAULA/.test(T) ? [icoLlave(S, 'ck7_llave_hueso', '#f4ecd8', '#c8bca0'), 2.2] : [icoLlave(S, 'ck7_llave', '#ffe08a', '#c8902c'), 2.2];
    if (/LIBRO|C[ÓO]DICE|DIARIO/.test(T)) return [/C[ÓO]DICE/.test(T) ? icoLibro(S, 'ck7_libro_codice', '#5a3a8a', '#c4b5fd') : icoLibro(S, 'ck7_libro', '#7a2a1a', '#e0b040'), 2.2];
    const hex = '#' + ('000000' + ((color || 0xfde68a) >>> 0).toString(16)).slice(-6);
    return [icoGema(S, 'ck7_gema_' + hex.slice(1), '#fff8e0', hex, '#6a4a10'), 2.4];
  };
  const ES_OBJETO = /^(\+ [A-ZÁÉÍÓÚÑ]|◆ |🗝 ?|📖 ?|¡LA LLAVE )/;
  const NO_OBJETO = /moneda|POCI[ÓO]N|ELIXIR|\bXP\b|EXP|VIDA|NIVEL|OBJETIVO/i;
  const mostrarObjeto = (S, txt, color) => {
    if (!S.player || !S.add) return;
    const now = S.time.now;
    if (S._ck7ObjUlt === txt && now - (S._ck7ObjT || 0) < 1500) return;
    S._ck7ObjUlt = txt; S._ck7ObjT = now;
    if (S._ck7Obj) { try { S._ck7Obj.forEach(o => o.destroy()); } catch (e) {} }
    const [k, esc] = iconoDe(S, txt, color);
    const brillo = S.add.ellipse(0, 0, 30, 30, 0xfff2b0, 0.5).setBlendMode(Phaser.BlendModes.ADD).setDepth(29590);
    const ico = S.add.image(0, 0, k).setScale(0).setDepth(29600);
    const objs = S._ck7Obj = [brillo, ico];
    const pos = () => {
      if (!ico.active || !S.player) return S.events.off('postupdate', pos);
      const p = pies(S), y = p.y - 52 + Math.sin(S.time.now / 180) * 2;
      ico.setPosition(p.x, y); brillo.setPosition(p.x, y);
    };
    pos(); S.events.on('postupdate', pos);
    S.tweens.add({ targets: ico, scale: esc, duration: 260, ease: 'Back.easeOut' });
    S.tweens.add({ targets: brillo, scale: { from: 0.3, to: 1.3 }, alpha: { from: 0.7, to: 0.25 }, duration: 600, ease: 'Sine.easeOut', yoyo: true, repeat: 1 });
    son('quest_done', 0.5, { minGap: 1500 }) || son('coin', 0.6, { rate: 1.2 });
    son('heal', 0.35, { rate: 1.6, minGap: 400 });
    S.time.delayedCall(2000, () => {
      S.tweens.add({ targets: objs, alpha: 0, duration: 250, onComplete: () => { S.events.off('postupdate', pos); objs.forEach(o => o.destroy()); if (S._ck7Obj === objs) S._ck7Obj = null; } });
    });
  };

  // ------------------------------------------------------------------ (47) globitos que no se pisan
  const globoApilado = (S, sp, texto, ms = 2600, alto) => new Promise(r => {
    if (!sp || !sp.active || !S.add) return r();
    const t = S.add.text(0, 0, texto, {
      fontFamily: "'CK Grenze', Georgia, serif", fontSize: '10px', fontStyle: '600', color: '#2b1a0e',
      backgroundColor: 'rgba(243,230,200,0.93)', padding: { x: 4, y: 2 }, wordWrap: { width: 130 }, align: 'center'
    }).setOrigin(0.5, 1).setDepth(29400).setResolution(4).setAlpha(0);
    const L = sp._ck7Globos = (sp._ck7Globos || []).filter(q => q.active);
    const extra = L.reduce((n, q) => n + q.height + 3, 0);
    const h = (alto || (sp.displayHeight ? sp.displayHeight * 0.92 : 40)) + extra;
    L.push(t);
    (S._ck7GlobosAct = (S._ck7GlobosAct || []).filter(q => q.active)).push(t);
    const pos = () => { if (sp.active && t.active) t.setPosition(Math.round(sp.x), Math.round(sp.y - h)); };
    pos();
    const ev = S.time.addEvent({ delay: 30, loop: true, callback: pos });
    S.tweens.add({ targets: t, alpha: 1, duration: 140 });
    S.time.delayedCall(ms, () => {
      S.tweens.add({ targets: t, alpha: 0, duration: 200, onComplete: () => { ev.remove(); t.destroy(); r(); } });
    });
  });
  // (25/11, v2, nota 2 del dueño: "pusiste los textos mal, me gustaban las burbujas de antes"): esto reemplazaba la burbuja de
  // pergamino de ck_globos.js por un cartelito plano (que encima ck_letra_pixel.js pasaba a la letra de píxel ámbar). Ahora la
  // burbuja de siempre queda y los globitos de una misma persona salen uno después del otro (no se pisan).
  const parcheGlobo = () => {
    const X = window.CK_ESCENA;
    if (!X || X._ck7Globo || typeof X.globo !== 'function') return;
    X._ck7Globo = true;
    if (!window.CK_GLOBOS) { X.globo = globoApilado; return; }        // sin ck_globos.js, el apilado de antes
    const g0 = X.globo;
    X.globo = function (S, sp, texto, ms, alto) {
      try {
        if (S && sp && S.time) {
          const now = S.time.now, d = Math.max(0, (sp._ck7Hasta || 0) - now), dur = (ms || 2600) + 250;
          sp._ck7Hasta = Math.max(now, sp._ck7Hasta || 0) + dur;
          if (d > 30) return new Promise(r => S.time.delayedCall(d, () => Promise.resolve(g0.call(this, S, sp, texto, ms, alto)).then(r)));
        }
      } catch (e) {}
      return g0.apply(this, arguments);
    };
  };
  parcheGlobo(); document.addEventListener('DOMContentLoaded', parcheGlobo);
  // los textos que flotan: si caen encima de un globito, salen arriba de él; y los objetos de la historia se muestran (40)
  // (se instala al cargar la página, después de ck_textos.js, que convierte los objetos en un aviso y no sigue la cadena)
  let ft0 = null;
  const instalarTextos = () => {
    if (ft0 || !P.createFloatingText) return;
    ft0 = P.createFloatingText;
    P.createFloatingText = function (x, y, text, color) {
      try {
        const G = (this._ck7GlobosAct || []).filter(q => q.active && q.alpha > 0.2);
        for (const g of G) {
          const b = g.getBounds();
          if (x > b.x - 30 && x < b.right + 30 && y > b.y - 12 && y < b.bottom + 14) { y = b.y - 8; }
        }
        const tx = String(text || '');
        if (ES_OBJETO.test(tx) && !NO_OBJETO.test(tx) && this.player && Math.abs(x - this.player.x) < 40) mostrarObjeto(this, tx, color);
      } catch (e) {}
      return ft0.call(this, x, y, text, color);
    };
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', instalarTextos); else instalarTextos();

  // ------------------------------------------------------------------ el suelo de las Galerías (41, 44): pedazos del piso vacío
  // (24/11, pedido del dueño: "en las cosas que te mandé a quitar no coloques partes blurreadas: buscá la imagen que te pasé por
  // partes y dejá sólo el piso") los pedazos salen de su capa de suelo vacío (ck_notas_arreglos_7_arte.js), con la luz del mapa,
  // y se ponen encima del suelo (debajo de todo lo demás)
  const ARTE7 = window.CK_NOTAS_7_ARTE || {};
  const IMG7 = {};
  Object.keys(ARTE7).forEach(k => { const im = new Image(); im.src = ARTE7[k].img; IMG7[k] = im; });
  const pedazoPiso = (S, k) => {
    const A = ARTE7[k], im = IMG7[k], a = area(S); if (!A || !im || !a) return null;
    const key = 'ck7_piso_' + k;
    if (!S.textures.exists(key)) { if (!im.complete || !im.naturalWidth) { tras(S, 150, S2 => pedazoPiso(S2, k)); return null; } S.textures.addImage(key, im); }
    const o = S.add.image(a.x + A.x, a.y + A.y, key).setOrigin(0, 0).setDepth(7.5);
    (a.objs = a.objs || []).push(o);
    return o;
  };

  // ------------------------------------------------------------------ (41) el botín de las Galerías se rompe y larga monedas
  // tres partes (los cajones de la izquierda, las bolsas del medio, los cajones con bolsas de la derecha), con el mecanismo de
  // "puertas" de ck_terreno_rompible.js: el dibujo sale del suelo y pasa a ser una pieza propia con su choque
  const BOTIN = [
    { borrar: [[919, 129, 1000, 241]], choque: [[920, 166, 1000, 241]], corta: [919, 165, 1000, 242], rellena: 'v', vida: 5, _ck7: 12 },
    { borrar: [[1000, 145, 1064, 212]], choque: [[1000, 166, 1064, 212]], corta: [1000, 165, 1064, 213], rellena: 'v', vida: 4, _ck7: 16 },
    { borrar: [[1064, 127, 1146, 203]], choque: [[1064, 166, 1146, 203]], corta: [1064, 165, 1146, 204], rellena: 'v', vida: 5, _ck7: 12 }
  ];
  const TR = window.CK_TERRENO_ROMPIBLE;
  if (TR && TR.MAPAS) { const MG = TR.MAPAS.cueva_galerias = TR.MAPAS.cueva_galerias || {}; MG.puertas = (MG.puertas || []).concat(BOTIN); }
  const texMoneda = S => pix(S, 'ck7_moneda', 6, 6, ['.oooo.', 'oaabbo', 'oabbbo', 'obbbco', 'obccco', '.oooo.'], { o: '#4a2e08', a: '#fff6c0', b: '#f2c23a', c: '#b8801c' });
  const texTabla = S => pix(S, 'ck7_tabla', 14, 4, ['oooooooooooooo', 'oaababaabaabao', 'obbbbcbbbbcbbo', 'oooooooooooooo'], { o: '#2a1a0c', a: '#a8784a', b: '#8a5e36', c: '#6a4426' });
  const texTrapo = S => pix(S, 'ck7_trapo', 9, 6, ['..ooo....', '.oaabo.o.', 'oaabbboao', 'oabbbcbbo', '.obccco..', '..ooo....'], { o: '#3a2e1c', a: '#efe3c4', b: '#d8c8a0', c: '#a8986c' });
  const restos = (S, r, a) => {
    const [x0, , x1, y1] = r.puerta.corta, n = Math.round((x1 - x0) / 9);
    for (let i = 0; i < n; i++) {
      const x = a.x + R(x0 + 4, x1 - 4), y = a.y + R(y1 - 26, y1 - 2), k = Math.random() < 0.62 ? texTabla(S) : texTrapo(S);
      const o = S.add.image(x, y, k).setAngle(R(-50, 50)).setDepth(a.y + 166).setTint(Phaser.Display.Color.GetColor(200 + R(0, 55), 190 + R(0, 50), 180 + R(0, 50)));
      (a.objs = a.objs || []).push(o);
    }
  };
  const soltarMonedas = (S, r, a) => {
    const [x0, , x1, y1] = r.puerta.corta, cx = (x0 + x1) / 2, n = r.puerta._ck7 + Math.floor(R(0, 5));
    son('coin', 0.7, { rate: 0.8 }); S.time.delayedCall(140, () => son('coin', 0.6, { rate: 1.1 }));
    const L = S._ck7Monedas = (S._ck7Monedas || []).filter(m => m.active);
    for (let i = 0; i < n; i++) {
      const m = S.add.image(a.x + cx + R(-14, 14), a.y + y1 - 24, texMoneda(S)).setDepth(a.y + 300).setScale(1.2);
      const tx = a.x + Math.max(928, Math.min(1138, cx + R(-60, 60))), ty = a.y + Math.max(y1 + 6, Math.min(286, y1 + R(8, 60)));
      const alto = R(18, 40), o = { t: 0 }, sx = m.x, sy = m.y;
      S.tweens.add({ targets: o, t: 1, duration: R(420, 700), ease: 'Linear', onUpdate: () => {
        if (!m.active) return;
        m.setPosition(sx + (tx - sx) * o.t, sy + (ty - sy) * o.t - Math.sin(o.t * Math.PI) * alto);
      }, onComplete: () => { if (m.active) { m.setDepth(ty); m._ck7Lista = true; S.tweens.add({ targets: m, y: m.y - 3, duration: 160, yoyo: true }); } } });
      m._ck7Valor = 1; L.push(m); (a.objs = a.objs || []).push(m);
    }
  };
  const juntarMonedas = S => {
    const L = S._ck7Monedas; if (!L || !L.length || !S.player || !S.story) return;
    const p = pies(S);
    let n = 0;
    L.forEach(m => {
      if (!m.active || !m._ck7Lista || m._ck7Va) return;
      const d = Math.hypot(m.x - p.x, m.y - p.y + 6);
      if (d < 36) {
        m._ck7Va = true;
        S.tweens.add({ targets: m, x: p.x, y: p.y - 20, duration: 160, ease: 'Quad.easeIn', onComplete: () => m.destroy() });
        n += m._ck7Valor || 1;
      }
    });
    if (!n) return;
    S._ck7Monedas = L.filter(m => m.active && !m._ck7Va);
    S.story.coins = (S.story.coins || 0) + n;
    son('coin', 0.45, { rate: R(0.95, 1.15), minGap: 60 });
    S._ck7Junto = (S._ck7Junto || 0) + n;
    if (!S._ck7JuntoEv) S._ck7JuntoEv = S.time.delayedCall(450, () => {
      const k = S._ck7Junto; S._ck7Junto = 0; S._ck7JuntoEv = null;
      if (k && S.player) S.createFloatingText(S.player.x, S.player.y - 50, `+${k} monedas`, 0xfcd34d);
      S.updateObjective && S.updateObjective(); S.saveStory && S.saveStory();
    });
  };
  const botin = S => {
    const a = area(S), L = (S._ckTerr || []).filter(r => r.puerta && r.puerta._ck7);
    if (!a) return;
    L.forEach(r => {
      if (r.sp && r.sp.active) r.sp.setDepth(a.y + 166);      // contra la pared: el héroe siempre pasa por delante
      if (r.roto) restos(S, r, a);
      r._ck7Visto = !!r.roto;
    });
    S._ck7Botin = L;
  };
  const botinCada = S => {
    const L = S._ck7Botin; if (!L) return;
    const a = area(S); if (!a) return;
    L.forEach(r => { if (r.roto && !r._ck7Visto) { r._ck7Visto = true; restos(S, r, a); soltarMonedas(S, r, a); } });
  };

  // ------------------------------------------------------------------ (43) la barricada del botín: dos, de a una
  const AT = window.CK_TRAMPAS_SUELO_ARTE, G = window.CK_GALERIAS;
  let imgBarr = null;
  if (AT && AT.barricada && AT.barricada.img) { imgBarr = new Image(); imgBarr.src = AT.barricada.img; }
  const texBarricadas = S => {
    if (S.textures.exists('ck7_barr_frente') && S.textures.exists('ck7_barr_fondo')) return true;
    if (!imgBarr || !imgBarr.complete || !imgBarr.naturalWidth) return false;
    const W = imgBarr.naturalWidth, H = imgBarr.naturalHeight;
    const parte = (k, adelante) => {
      const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(imgBarr, 0, 0);
      const im = g.getImageData(0, 0, W, H), d = im.data;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const esFrente = x < 102 || (y >= 126 && x < 115);
        if (esFrente !== adelante) d[(y * W + x) * 4 + 3] = 0;
      }
      g.putImageData(im, 0, 0);
      if (!S.textures.exists(k)) S.textures.addCanvas(k, c);
    };
    parte('ck7_barr_frente', true); parte('ck7_barr_fondo', false);
    return true;
  };
  if (G && Array.isArray(G.TRAMPAS)) {
    const i = G.TRAMPAS.findIndex(t => t.tipo === 'barricada' && t.id === 'botin');
    if (i >= 0) {
      const v = G.TRAMPAS[i];
      G.TRAMPAS.splice(i, 1,
        { tipo: 'barricada', id: 'botin_frente', x: v.x, y: v.y, golpes: 4, choque: [924, 374, 70, 54], tex: 'ck7_barr_frente', sinRota: true, astilla: 0x8a6a48, msg: '¡Cayó la primera barricada!' },
        Object.assign({}, v, { choque: [998, 296, 60, 130], tex: 'ck7_barr_fondo' }));
    }
  }
  const barricadas = S => {
    const L = S._ckTSu || [], a = area(S); if (!a) return;
    const f = L.find(t => t.tipo === 'barricada' && /#botin_frente$/.test(t.id || '')), b = L.find(t => t.tipo === 'barricada' && /#botin$/.test(t.id || ''));
    if (b && b.sp && b.sp.active && !b.rota) b.sp.setDepth(a.y + 384);     // la de atrás: se ordena por donde termina su dibujo
    S._ck7Barr = { f, b };
  };
  const barricadasCada = S => {
    const B = S._ck7Barr; if (!B || !B.b) return;
    const frenteEnPie = B.f && !B.f.rota;
    if (frenteEnPie && B.b.caja) { B.b._ck7Caja = B.b.caja; B.b.caja = null; }          // la de atrás no se toca hasta romper la de adelante
    else if (!frenteEnPie && !B.b.caja && B.b._ck7Caja) { B.b.caja = B.b._ck7Caja; B.b._ck7Caja = null; }
  };

  // ------------------------------------------------------------------ (51) la voz del espectro
  const VOZ = /^Una voz entre las tumbas$/;
  const css = () => {
    if (document.getElementById('ck7-css')) return;
    const s = document.createElement('style'); s.id = 'ck7-css';
    s.textContent = `html body #ck-dialog.ck7-espectro .ck-dlg-text, html body.ck-dcine #ck-dialog.ck7-espectro .ck-dlg-text{color:#c8ffd8 !important;text-shadow:0 0 6px #2bff8a,0 0 14px rgba(43,255,138,.5) !important;animation:ck7Tiembla .14s steps(2) infinite}
html body #ck-dialog.ck7-espectro .ck-dlg-name, html body.ck-dcine #ck-dialog.ck7-espectro .ck-dlg-name{color:#8dffb0 !important;text-shadow:0 0 8px #2bff8a !important}
@keyframes ck7Tiembla{0%{transform:translate(0,0)}50%{transform:translate(.6px,-.5px)}100%{transform:translate(-.5px,.4px)}}`;
    document.head.appendChild(s);
  };
  const espectro = (S, si) => {
    const d = document.getElementById('ck-dialog'); if (!d) return;
    if (si) { css(); d.classList.add('ck7-espectro'); } else d.classList.remove('ck7-espectro');
  };
  const od0 = P.openDialog;
  if (od0) P.openDialog = function (name) {
    const r = od0.apply(this, arguments);
    try {
      const es = VOZ.test(String(name || ''));
      espectro(this, es); this._ck7Espectro = es;
      if (es) { son('ck_voz_espectro', 0.75, { rate: R(0.92, 1.02) }); son('ck_fantasma_susurro', 0.35, { rate: 0.8 }); }
    } catch (e) {}
    return r;
  };
  const ad0 = P.advanceDialog;
  if (ad0) P.advanceDialog = function () {
    const i0 = this._dlg ? this._dlg.i : -1;
    const r = ad0.apply(this, arguments);
    try {
      if (this._ck7Espectro && this._dlg && this._dlg.i !== i0 && VOZ.test(this._dlg.name)) son('ck_voz_espectro', 0.65, { rate: R(0.85, 1.05), minGap: 700 });
      if (this._ck7Espectro && !this._dlg) { this._ck7Espectro = false; espectro(this, false); }
    } catch (e) {}
    return r;
  };

  // ------------------------------------------------------------------ enganches
  const a0 = P.onAreaShown;
  P.onAreaShown = function () {
    const S = this, z = zona(S);
    if (z === ZGA) { try { texBarricadas(S); } catch (e) {} }        // (antes de que ck_trampas_suelo.js ponga la barricada)
    const r = a0 ? a0.apply(this, arguments) : undefined;
    try {
      if (S._ck7Aura) { S._ck7Aura.forEach(o => o.destroy()); S._ck7Aura = null; }
      S._ck7Choza = null; S._ck7Monedas = []; S._ck7Botin = null; S._ck7Barr = null; S._ck7Urso = null; S._ck7GarraL = null;
      if (z === ZCAM) { tras(S, 300, abrir7); tras(S, 1200, abrir7); }
      if (z === ZBF) { tras(S, 300, S2 => abrir(S2, NOTA10)); tras(S, 1200, S2 => abrir(S2, NOTA10)); }
      if (z === ZCH && S._gameMode === 'campaign') tras(S, 350, chozas);
      if (z === ZGA) {
        pedazoPiso(S, 'campamento'); pedazoPiso(S, 'botin');      // (el del botín queda debajo de los cajones y las bolsas)
        tras(S, 520, S2 => { botin(S2); barricadas(S2); });
        if (!texBarricadas(S)) tras(S, 200, texBarricadas);
      }
    } catch (e) { console.warn('[notas 7]', e); }
    return r;
  };
  const us0 = P.updateStory;
  P.updateStory = function () {
    const r = us0.apply(this, arguments);
    try {
      const S = this, z = zona(S);
      if (z === ZBF || S._ck7Aura) aura(S);
      if (z === ZCH) chozasCada(S);
      if (z === ZFO) { ursoLlama(S); }
      if (z === ZGA) { botinCada(S); juntarMonedas(S); barricadasCada(S); }
      if (S._ck7Espectro && !S.dialogOpen) { S._ck7Espectro = false; espectro(S, false); }
    } catch (e) {}
    return r;
  };
  const up0 = P.update;
  P.update = function () {
    const r = up0.apply(this, arguments);
    try { const z = zona(this); if (z === ZFO || z === ZGA || /claro_de_las_bestias/.test(z)) pasosGarra(this); } catch (e) {}
    return r;
  };
  window.CK_NOTAS_7 = { mostrarObjeto, CAMAS, BOTIN, NOTA7, pedazoPiso };
})();
