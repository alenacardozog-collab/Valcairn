'use strict';
/* Progresión y economía de punta a punta (28/11, pedidos del dueño: "ajustá la economía del juego, que sea acorde al tiempo
   y los precios de las cosas; ajustá también la experiencia del personaje, que a medida que subamos de nivel cada nivel pida
   más experiencia, pero equilibrada, que el jugador no consiga todo de una vez; puede farmear con NPC enemigos pero los
   débiles dan menos experiencia que los más fuertes" y "que a medida que el personaje suba de nivel los enemigos suban
   acorde y aguanten un poco más, pero manejalo con los niveles de dificultad (fácil, medio y difícil), que todo sea íntegro
   y equilibrado para la experiencia del jugador, acorde a lo que dure pasar el juego").
   Lo que había: la curva subía al cuadrado (nivel 10 pedía 1556; el 15, 3401), las bestias daban un 6 % más de experiencia
   por cada nivel del héroe (cazar limos al nivel 10 rendía MÁS que al 1) y crecían igual en las tres dificultades. Medido
   con la partida entera (prólogo, tres capítulos, la mitad de los encargos): se llegaba al 7 al vencer al Nigromante, al 10
   al terminar el capítulo 2 y el capítulo 3 casi no daba niveles (12 al final); en el capítulo 3 no había dónde gastar.
   1. CADA BESTIA TIENE SU NIVEL (NIVEL, abajo): las del capítulo 1 del 1 al 7, las de la Frontera del 7 al 13, las demoníacas
      del 13 al 20 (Azrath 20). Una bestia que aparece en un lugar más difícil sube al nivel del lugar (ZONAS): un orco del
      prólogo es nivel 3, uno de la Fortaleza es nivel 10.
   2. LA EXPERIENCIA DE CADA BESTIA depende de cuánto más fuerte o débil es que el héroe (REL): igual nivel, la de su tabla;
      más fuerte, hasta +50 % (los jefes, hasta +20 %); más débil, cada vez menos: 2 niveles abajo 75 %, 4 abajo 40 %,
      6 abajo 15 %, 7 o más abajo 10 % (siempre al menos 1). Se puede cazar, pero lo que rinde es pelear con lo de tu altura.
      Ya no crece con el nivel del héroe (se quita el +6 % por nivel de ck_balance.js). Las veteranas, +60 %.
      La primera vez que vencés algo muy débil para tu nivel, un aviso lo dice.
   3. LA CURVA: cada nivel pide más que el anterior: 60, 180, 285, 385, 480, 570, 660, 750, 840, 925… (al 10 hacen falta 3.255
      en total; al 15, 7.335). Tope: nivel 25. Jugando de corrido se llega a 3 al terminar el prólogo, a 7 con el
      Nigromante, a 11 con Grushak y a 14 al vencer a Azrath (15–16 haciendo todo): unos 14 puntos para el árbol de
      habilidades de ~25, así que hay que elegir. Las partidas guardadas pasan su experiencia a la curva nueva una vez
      (la parte del nivel que ya tenían hecha se conserva).
   4. LAS BESTIAS CRECEN CON EL HÉROE SEGÚN LA DIFICULTAD (DIF): por cada nivel del héroe después del primero
        FÁCIL    +4 % de vida (tope +60 %), atacan 1 % más seguido (tope 10 %), veteranas 2 % por nivel (tope 12 %)
        NORMAL   +6 % de vida (tope +100 %), 1,8 % (tope 20 %), veteranas 3,5 % (tope 22 %)
        DIFÍCIL  +8 % de vida (tope +140 %), 2,5 % (tope 28 %), veteranas 5 % (tope 32 %)
      Los jefes, la mitad (topes +30 / +45 / +60 %). El daño de sus golpes no cambia (nunca más corazones por golpe). Sigue
      encima lo de cada dificultad de ck_dificultad.js (fácil 30 % menos de vida y más lentas para atacar; difícil 40 % más
      de vida y la mitad de corazones). En difícil las bestias dan 10 % más de experiencia y 15 % más de monedas.
   5. MONEDAS: las bestias dejan más cuanto más alto es su nivel (+10 % por nivel: un demonio de nivel 15 deja 2,4 veces su
      tabla) y menos si son muy débiles para el héroe (hasta un cuarto). Reemplaza los premios por lugar de ck_monedas.js
      (que sólo cubrían la Frontera) para que el capítulo 3 también pague. Los jefes, lo de su tabla.
   6. LOS PRECIOS SIGUEN AL TIEMPO: lo que se gasta seguido sube con los capítulos (poción 12 → 18 → 24, elixir 35 → 50 → 65,
      antorcha 15 → 20 → 25), así las monedas de cada capítulo valen lo mismo. Las mejoras de una vez no cambian.
   7. EL EQUIPO DE NIVEL 3: la Herrería de San Roque vende espada, armadura y talismán hasta el nivel del capítulo
      (capítulo 3: la Hoja, la Armadura y el Talismán de los antiguos, 400 / 420 / 320). Antes nadie los vendía.
   Cuentas: capítulo 1 junta ~1.000 monedas haciendo todo (mejoras de la aldea: ~870 + pociones); capítulo 2 ~1.200 (Tomás:
   ~980 en mejoras); capítulo 3 ~1.150 (equipo de los antiguos: 1.140). Se compra de a poco y no sobra.
   Va al final, después de ck_balance.js, ck_vida_fina.js, ck_dificultad.js, ck_monedas.js, ck_economia*.js,
   ck_equipo_niveles.js y ck_ajustes_juego.js (deshace lo suyo y pone lo nuevo). Borrar su línea de index.html vuelve todo
   como antes. */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;
  const campana = S => !!(S && S._gameMode === 'campaign' && S.story);
  const q = v => Math.round(v * 4) / 4;
  const nota = t => { try { window.CK_SIN_CARTELES_API && CK_SIN_CARTELES_API.nota(t); } catch (e) {} };
  const zona = S => (S && S.currentZoneKey ? S.currentZoneKey() : '');

  // ================================================================== 1. el nivel de cada bestia
  const NIVEL = {
    // capítulo 1
    slime: 1, bat: 1, aranita: 2, orc: 3, skeleton: 3, skeleton_archer: 4, werewolf: 4, skeleton_armored: 5, werebear: 5,
    skeleton_great: 6, werebear_jefe: 6, necromancer: 7,
    // capítulo 2
    warg: 8, boar: 8, orc_corneta: 8, orc_armored: 9, orc_rider: 10, orc_elite: 11,
    orc_campeon: 11, bestia_kragmor: 12, cazador_ulrak: 13, orc_warlord: 13,
    // capítulo 3
    mercenario: 13, demonio_menor: 13, demonio_murcielago: 13, demonio_coagulo: 14, demonio_lava: 14, demonio_garra: 14,
    demonio_sabueso: 15, demonio_arquero: 15, demonio_fuego: 15, demonio_ojo: 15, demonio_tridente: 15, demonio_bruja: 16,
    demonio_sangre: 16, demonio_lancero: 17, demonio_escudo: 17, demonio_bruto: 17, golem_infierno: 18,
    demonio_j_ojo: 15, demonio_j_sabueso: 16, demonio_j_segadora: 17, demonio_j_minotauro: 17, demonio_j_caballero: 17,
    demonio_j_martillo: 18, brujo_sello: 19, demonio_sello: 20
  };
  // en un lugar difícil la bestia sube al nivel del lugar (más o menos según lo fuerte que es dentro del grupo)
  const ZONAS = [
    [/^castle\.road$/, 2], [/^ed_campos_del_roble\./, 2], [/^ed_jardin_real\./, 3], [/^ed_camino_al_castillo\./, 3],
    [/^ed_norte_del_roble\./, 3], [/^ruins\./, 4], [/^ed_camino_brumavieja\./, 4], [/^ed_camino_pantano\./, 4],
    [/^ed_capilla_brumavieja\./, 5], [/^ed_bosque_embrujado\./, 5], [/^ed_cementerio_real\./, 6],
    [/^ed_bosque_de_la_frontera\./, 7], [/^ed_tierras_orcas\./, 8], [/^ed_sendero_orco\./, 8], [/^ed_afueras_orcas\./, 9],
    [/^ed_pueblo_orco\./, 9], [/^ed_(choza_orca|choza_chaman|casa_jefe_orco)\./, 9], [/^ed_claro_de_las_bestias\./, 9],
    [/^ed_cueva_(fosa|galerias)\./, 10], [/^ed_cueva_grutas\./, 11], [/^ed_fortaleza_orca\./, 10],
    [/^ed_patio_fortaleza_orca\./, 11], [/^ed_coliseo_orco\./, 11],
    [/^ed_salon_del_trono_3\./, 14], [/^ed_mazmorra_sello\./, 16]
  ];
  const ENCIMA = { slime: -1, bat: -1, aranita: -1, skeleton_archer: 1, skeleton_armored: 1, orc_armored: 1, werewolf: 1, werebear: 2, orc_rider: 2, orc_elite: 3 };
  const nivelZona = z => { for (const [re, n] of ZONAS) if (re.test(z || '')) return n; return 0; };
  const nivelHeroe = S => Math.max(1, (S && S.story && S.story.level) || 1);
  const nivelDe = (S, e) => {
    if (!e) return 1;
    if (e._ckNv) return e._ckNv;
    let n = NIVEL[e.type];
    if (n === undefined) n = nivelHeroe(S) + (e.def && e.def.boss ? 2 : 0);        // una bestia nueva sin tabla: de tu altura
    const zn = nivelZona(e.zone || zona(S));
    if (zn) n = Math.max(n, zn + (ENCIMA[e.type] || 0));
    return (e._ckNv = Math.max(1, n));
  };

  // ================================================================== 2. la experiencia según la diferencia de nivel
  const REL = { '-6': 0.15, '-5': 0.25, '-4': 0.4, '-3': 0.55, '-2': 0.75, '-1': 0.9, '0': 1, '1': 1.1, '2': 1.2, '3': 1.35 };
  const rel = (dl, jefe) => {
    const f = dl >= 4 ? 1.5 : dl <= -7 ? 0.1 : REL[String(dl)];
    return jefe ? Math.min(1.2, f) : f;
  };

  // ================================================================== 4. cuánto crecen según la dificultad
  const DIF = {
    facil: { vida: 0.04, tope: 0.6, vidaJ: 0.02, topeJ: 0.3, cd: 0.01, topeCd: 0.1, vel: 0.006, topeVel: 0.06, vet: 0.02, topeVet: 0.12, xp: 1, oro: 1 },
    normal: { vida: 0.06, tope: 1, vidaJ: 0.03, topeJ: 0.45, cd: 0.018, topeCd: 0.2, vel: 0.01, topeVel: 0.1, vet: 0.035, topeVet: 0.22, xp: 1, oro: 1 },
    dificil: { vida: 0.08, tope: 1.4, vidaJ: 0.04, topeJ: 0.6, cd: 0.025, topeCd: 0.28, vel: 0.012, topeVel: 0.12, vet: 0.05, topeVet: 0.32, xp: 1.1, oro: 1.15 }
  };
  const dif = () => {
    try { const k = window.CK_DIFICULTAD && CK_DIFICULTAD.actual(); if (DIF[k]) return k; } catch (e) {}
    try { const v = localStorage.getItem('ck_dificultad'); if (DIF[v]) return v; } catch (e) {}
    return 'normal';
  };
  // lo que ya les puso ck_balance.js (se deshace): vida, veteranas, ataque, velocidad y experiencia por "grado"
  const viejo = e => {
    const t = e._ckGrado || 0, jefe = !!(e.def && e.def.boss), m = jefe ? 0.5 : 1;
    return {
      vida: (jefe ? Math.min(1.35, 1 + 0.035 * t) : Math.min(1.7, 1 + 0.07 * t)) * (e._ckVeterana ? 1.5 : 1),
      cd: t ? Math.max(0.78, 1 - 0.025 * t * m) : 1,
      vel: t ? Math.min(1.12, 1 + 0.012 * t * m) : 1,
      xp: t ? (1 + 0.06 * t) * (e._ckVeterana ? 1.6 : 1) : 1
    };
  };
  const escalar = (S, e) => {
    if (!e || !e.def || e._ckProg) return;
    e._ckProg = true;
    const jefe = !!e.def.boss, D = DIF[dif()], g = nivelHeroe(S) - 1, V = viejo(e);
    e._ckXp0 = (e.def.xp || 0) / V.xp;                         // la experiencia de su tabla
    nivelDe(S, e);
    // veteranas: la chance de ck_balance (4 % por nivel, tope 25 %) pasa a la de la dificultad
    const pViejo = !jefe && (e._ckGrado || 0) >= 3 ? Math.min(0.25, 0.04 * e._ckGrado) : 0;
    const pNuevo = !jefe && g >= 3 ? Math.min(D.topeVet, D.vet * g) : 0;
    let vet = !!e._ckVeterana;
    if (vet && pNuevo < pViejo && Math.random() > pNuevo / pViejo) { vet = false; e._ckVeterana = false; e.setScale(e.scaleX / 1.08, e.scaleY / 1.08); }
    else if (!vet && pNuevo > pViejo && Math.random() < (pNuevo - pViejo) / Math.max(0.01, 1 - pViejo)) { vet = true; e._ckVeterana = true; e.setScale(e.scaleX * 1.08, e.scaleY * 1.08); }
    // vida
    const k = jefe ? 1 + Math.min(D.topeJ, D.vidaJ * g) : 1 + Math.min(D.tope, D.vida * g);
    const lleno = e.hp >= e.maxHp;
    const mx = Math.max(0.5, q((e.maxHp || e.hp || 1) / V.vida * k * (vet ? 1.5 : 1)));
    e.maxHp = mx; e.hp = lleno ? mx : Math.min(mx, e.hp);
    if (mx > 2 && !e.hpBar) {
      e.hpBar = S.add.graphics().setDepth(26000);
      e.once('destroy', () => { if (e.hpBar) e.hpBar.destroy(); if (e.nameTag) e.nameTag.destroy(); });
    }
    // ataque y velocidad (lo de la dificultad de ck_dificultad.js queda encima)
    const m = jefe ? 0.5 : 1;
    const cd = 1 - Math.min(D.topeCd, D.cd * g * m), vel = 1 + Math.min(D.topeVel, D.vel * g * m);
    e.def = Object.assign({}, e.def, {
      cd: Math.round((e.def.cd || 1500) / V.cd * cd),
      speed: (e.def.speed || 60) / V.vel * vel,
      xp: Math.round(e._ckXp0 * (vet ? 1.6 : 1))
    });
  };
  const se0 = P.spawnEnemy;
  if (se0)
    P.spawnEnemy = function () {
      const e = se0.apply(this, arguments);
      try { if (e && e.active && campana(this)) escalar(this, e); } catch (er) { if (!P._ckProgAv) { P._ckProgAv = 1; console.warn('[progresion]', er); } }
      return e;
    };

  // ================================================================== 2 y 5. lo que deja cada bestia al caer
  const premio = (S, e, def) => {
    const D = DIF[dif()], jefe = !!def.boss, L = nivelDe(S, e), dl = L - nivelHeroe(S);
    const vet = !!e._ckVeterana;
    const base = e._ckXp0 !== undefined ? e._ckXp0 : (def.xp || 0) / viejo(e).xp;
    const xp = Math.max(1, Math.round(base * rel(dl, jefe) * (vet ? 1.6 : 1) * D.xp));
    const rc = dl >= 0 ? 1 : Math.max(0.25, rel(dl, jefe));
    const c0 = def.coins || 0;
    const oro = c0 ? Math.max(1, Math.round(c0 * (jefe ? 1 : 1 + 0.1 * (L - 1)) * rc * (vet ? 1.5 : 1) * D.oro)) : 0;
    return { xp, oro, dl };
  };
  const ed0 = P.onEnemyDefeated;
  if (ed0)
    P.onEnemyDefeated = function (enemy, def) {
      try {
        if (campana(this) && enemy && def) {
          const r = premio(this, enemy, def);
          // ck_monedas.js multiplica por el lugar: se le pasa ya dividido, así queda lo de acá
          const fz = (window.CK_MONEDAS && CK_MONEDAS.factor) ? CK_MONEDAS.factor(enemy.zone || zona(this)) || 1 : 1;
          arguments[1] = Object.assign({}, def, { xp: r.xp, coins: r.oro ? Math.max(1, r.oro / fz) : 0 });
          const f = this.story.flags = this.story.flags || {};
          if (r.dl <= -4 && !f.prog_aviso_debil && !enemy._ckRiña) {
            f.prog_aviso_debil = true;
            this.time.delayedCall(900, () => nota('Esa bestia es muy débil para tu nivel: da poca experiencia. Las de tu altura rinden más.'));
          }
        }
      } catch (er) {}
      return ed0.apply(this, arguments);
    };

  // ================================================================== 3. la curva y el tope
  const MAX = 25;
  const necesita = n => Math.round((60 + 120 * Math.pow(n, 0.9)) / 5) * 5;          // n = nivel - 1
  const viejaCurva = n => Math.round(60 + 75 * n + 14 * n * n);                         // la de ck_ajustes_juego.js
  const xf0 = P.xpForLevel;
  P.xpForLevel = function (level) {
    if (!campana(this)) return xf0 ? xf0.apply(this, arguments) : 40;
    return necesita(Math.max(0, Math.min(MAX, level || 1) - 1));
  };
  const pasarCurva = S => {
    const s = S.story, f = s.flags = s.flags || {};
    if (f.prog_curva) return;
    f.prog_curva = 1;
    const n = Math.max(0, (s.level || 1) - 1);
    if (s.xp > 0) s.xp = Math.min(necesita(n) - 1, Math.round(s.xp / viejaCurva(n) * necesita(n)));
    if ((s.level || 1) >= MAX) { s.level = MAX; s.xp = 0; }
  };
  const gx0 = P.gainXP;
  P.gainXP = function (amount) {
    try {
      const s = campana(this) && this.story;
      if (s) {
        pasarCurva(this);
        if ((s.level || 1) >= MAX) { s.xp = 0; arguments[0] = 0; }
        else {
          let falta = -(s.xp || 0);
          for (let l = s.level; l < MAX; l++) falta += this.xpForLevel(l);
          if (amount > falta) arguments[0] = falta;
        }
      }
    } catch (e) {}
    return gx0.apply(this, arguments);
  };

  // ================================================================== 6 y 7. precios por capítulo y el equipo de nivel 3
  const capitulo = s => { const f = (s && s.flags) || {}; return f.c3 ? 3 : f.c2 ? 2 : 1; };
  const PRECIO = { potion: [12, 18, 24], elixir: [35, 50, 65], torch: [15, 20, 25] };
  const SR = /^ed_herreria_san_roque\./;
  const tienda = S => {
    if (typeof SHOP_ITEMS === 'undefined' || !campana(S)) return;
    const c = capitulo(S.story);
    SHOP_ITEMS.forEach(it => { if (PRECIO[it.id]) it.price = PRECIO[it.id][c - 1]; });
    const T = window.CK_TIENDAS && CK_TIENDAS.TIENDAS, EQ = window.CK_EQUIPO_NIVELES;
    const h = T && T.find(t => t.zona && String(t.zona) === String(SR));
    if (h && EQ && EQ.TOPE) {
      h.id = h.id || 'herreria_sr';
      ['espada', 'armadura', 'talisman'].forEach(k => { if (h.vende.indexOf(k) < 0) h.vende.push(k); });
      EQ.TOPE.herreria_sr = c;
    }
  };
  ['renderShop', 'buyItem'].forEach(n => {
    const f0 = P[n]; if (!f0) return;
    P[n] = function () { try { tienda(this); } catch (e) {} return f0.apply(this, arguments); };
  });
  // al llegar a San Roque en el capítulo 3, una vez: el herrero tiene el equipo nuevo
  const u0 = P.update;
  P.update = function () {
    const r = u0.apply(this, arguments);
    try {
      if (campana(this) && this.player && !this._ckProgT) {
        this._ckProgT = 30;
        pasarCurva(this);
        const s = this.story, f = s.flags;
        if (capitulo(s) === 3 && !f.prog_herrero && /^ed_san_roque\./.test(zona(this)) && !this._ckEscena && !this.dialogOpen) {
          f.prog_herrero = true;
          this.time.delayedCall(2500, () => nota('El herrero de San Roque forja el equipo de los antiguos: espada, armadura y talismán de nivel 3'));
        }
      } else if (this._ckProgT) this._ckProgT--;
    } catch (e) {}
    return r;
  };

  // los textos de la dificultad, en Opciones
  try {
    const N = window.CK_DIFICULTAD && CK_DIFICULTAD.NIVELES;
    if (N) {
      if (N.facil) N.facil.txt = 'Bestias más débiles y lentas; crecen poco con tu nivel';
      if (N.normal) N.normal.txt = 'Como fue pensado: las bestias crecen con tu nivel';
      if (N.dificil) N.dificil.txt = 'Más vida y ataques, crecen mucho con tu nivel, menos corazones; un poco más de experiencia y monedas';
    }
  } catch (e) {}

  window.CK_PROGRESION = { NIVEL, ZONAS, ENCIMA, REL, DIF, MAX, PRECIO, nivelDe, rel, necesita, dif, capitulo, premio };
})();
