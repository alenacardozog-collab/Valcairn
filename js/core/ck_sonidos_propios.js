'use strict';
/* Sonidos propios de cada criatura y cada jefe (26/11, tanda 15, pedido del dueño: eligió TODAS las propuestas de la
   página "Sonidos de Valcairn": F1–F4, J1–J15, G1–G5, O1–O8, B1–B7, C1–C5, D1–D10, M1–M4, H1–H2).
   154 sonidos nuevos de ElevenLabs en assets/audio/sfx/ (los nuevos empiezan con sp_; además werebear_*, warg_*, los
   nueve ck_pres_* que faltaban y potion_drop / potion_pick, que el juego ya pedía y no estaban).
   - VARIAS TOMAS que se alternan: un nombre de GRUPO (por ejemplo sp_orco_ataque) toca una de sus tomas al azar, sin
     repetir la última. Cada enemigo tiene su ataque, su queja y su muerte (TIPOS).
   - GOLPES SEGÚN CONTRA QUÉ PEGÁS: el golpe del héroe ('sword_hit') suena a carne, hueso, metal o viscoso según a quién
     le pegó; un golpe de 3 o más, con el crujido del crítico.
   - JEFES con su voz: el grito al empezar la pelea, la furia a la mitad de la vida, la risa cuando te pega, el golpe
     especial (Kragmor, Gromm, Gorvak), su queja y su muerte; y voces o pasos propios mientras pelean (el silbido de
     Ulrak, el zumbido de Orbath, el ladrido de Fauces, el susurro de Seravel, la armadura de Morvane, las pezuñas de
     Taurax, los huesos del Gran Esqueleto, el resoplido de Kragmor, el burbujeo de la Limo madre).
     (ck_sonidos_jefes.js v2 pregunta acá antes de tocar su rugido genérico: CK_SONIDOS_PROPIOS.jefe / tiene)
   - PASOS: el galope del huargo del jinete, las pezuñas del jabalí, el rumor del gólem; el aullido del hombre lobo al verte.
   - FANTASMAS: a veces, en vez del susurro, un lamento lejano.
   - BATALLAS GRANDES: con muchos orcos peleando cerca, de fondo la multitud orca (sp_orcos_batalla, en bucle).
   API: CK_SONIDOS_PROPIOS = { G (grupos), TIPOS, JEFES, tocar(nombre, vol, o), jefe(e, momento, vol, o), tiene(e, momento),
   material(e) }. Lo usa también el banco de sonidos de PRUEBAS (ck_banco_sonidos.js).
   Borrar su línea de index.html deja los sonidos de antes (los archivos nuevos no molestan). */
(function () {
  if (typeof MainGameScene === 'undefined' || typeof sfx === 'undefined') return;
  const P = MainGameScene.prototype;
  const R = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const vivo = e => e && e.active && !e.isDead;
  const tomas = (base, n) => Array.from({ length: n }, (_, i) => base + '_' + (i + 1));

  // ------------------------------------------------------------------ grupos: { v: tomas, r: × velocidad, g: × volumen, con: [otro, × volumen] }
  const G = {
    // golpes del héroe
    sp_golpe_carne: { v: tomas('sp_golpe_carne', 3) }, sp_golpe_hueso: { v: tomas('sp_golpe_hueso', 3) },
    sp_golpe_metal: { v: tomas('sp_golpe_metal', 3) }, sp_golpe_viscoso: { v: tomas('sp_golpe_viscoso', 2) },
    // orcos
    sp_orco_ataque: { v: tomas('sp_orco_ataque', 3) }, sp_orco_acorazado: { v: tomas('sp_orco_acorazado', 2) },
    sp_orco_elite: { v: tomas('sp_orco_elite', 2), g: 0.9 }, sp_orco_dolor: { v: tomas('sp_orco_dolor', 3) },
    sp_orco_muerte: { v: tomas('sp_orco_muerte', 3) },
    // bestias
    sp_lobo_ataque: { v: tomas('sp_lobo_ataque', 2), g: 0.85 }, sp_oso_rugido: { v: tomas('sp_oso_rugido', 2) },
    sp_huargo_ataque: { v: tomas('sp_huargo_ataque', 2) }, sp_zarpazo: { v: tomas('sp_zarpazo', 2) },
    // criaturas chicas
    sp_murci_ataque: { v: tomas('sp_murci_ataque', 2) }, sp_limo_salto: { v: tomas('sp_limo_salto', 2) },
    sp_g_aranas: { v: ['ck_aranas'], r: 1.5 },
    // demonios
    sp_diablillo: { v: ['sp_diablillo_chillido', 'sp_diablillo_risa'] }, sp_bruto: { v: tomas('sp_bruto', 2) },
    sp_sangre: { v: tomas('sp_sangre', 2) }, sp_lava: { v: tomas('sp_lava', 2) },
    sp_demonia: { v: ['sword_swing1', 'sword_swing1', 'sp_demonia_risa_1', 'sp_demonia_risa_2'] },
    sp_demonio_siseo: { v: tomas('sp_demonio_siseo', 2) }, sp_demonio_muerte: { v: tomas('sp_demonio_muerte', 2) },
    sp_demonio_queja: { v: ['sp_demonio_siseo_1', 'sp_demonio_siseo_2', 'beast_hurt'] },
    sp_tridente: { v: ['sword_swing2'], con: ['sp_demonio_siseo', 0.6] },
    sp_abismo_queja: { v: ['sp_abismo_voz_1', 'sp_abismo_voz_2', 'knight_hurt'] },
    // no-muertos
    sp_esq_huesos: { v: tomas('sp_esq_huesos', 3) }, sp_esq_acorazado: { v: tomas('sp_esq_acorazado', 2) },
    sp_esq_muerte: { v: ['sp_esq_muerte_1', 'sp_esq_muerte_2', 'bone_death'] },
    sp_esq_ataque: { v: ['sword_swing1'], con: ['sp_esq_huesos', 0.65] },
    sp_esq_ataque_acorazado: { v: ['sword_swing2'], con: ['sp_esq_acorazado', 0.7] },
    sp_esq_arco: { v: ['bow_shot'], con: ['sp_esq_huesos', 0.45] },
    sp_fantasma: { v: tomas('sp_fantasma_lamento', 2) },
    // humanos
    sp_merc_ataque: { v: ['sword_swing2'], con: [{ v: tomas('sp_merc_ataque', 2) }, 0.8] },
    sp_merc_dolor: { v: tomas('sp_merc_dolor', 2) },
    // jefes (su queja y su muerte; el ataque de algunos)
    sp_grushak_ataque: { v: ['orc_attack'], r: 0.6 },
    sp_gorvak_ataque: { v: ['orc_attack'], r: 0.75 },
    sp_kragmor_queja: { v: ['werebear_hurt', 'sp_kragmor_dolor'] }, sp_kragmor_fin: { v: ['werebear_death', 'sp_kragmor_muerte'] },
    sp_ulrak_ataque: { v: ['warg_attack', 'warg_attack', 'sp_colmillo_grunido'] },
    sp_garra_ataque: { v: ['beast_growl'], r: 0.7 },
    sp_nigro_queja: { v: ['wizard_hurt'], r: 0.8 }, sp_malakar_queja: { v: ['wizard_hurt'], r: 0.9 },
    sp_orbath_queja: { v: ['slime_hit'], r: 0.7 },
    sp_fauces_queja: { v: ['beast_hurt'], r: 0.7 },
    sp_taurax_ataque: { v: ['ck_hachazo'], r: 0.6 }, sp_taurax_queja: { v: ['beast_hurt'], r: 0.6 },
    sp_gromm_ataque: { v: ['ck_demonio_rugido'], r: 0.8 }, sp_gromm_queja: { v: ['beast_hurt'], r: 0.8 },
    sp_morvane_ataque: { v: ['sword_swing2'], r: 0.75 }, sp_morvane_queja: { v: ['knight_hurt', 'knight_hurt', 'sp_morvane_voz'], r: 0.85 },
    sp_granesq_ataque: { v: ['sword_swing2'], r: 0.7, con: ['sp_granesq_crujido', 0.6] },
    sp_granesq_queja: { v: ['bone_hit'], r: 0.78 }
  };
  // tipo → [ataque, queja, muerte, velocidad]. La velocidad va a 1 porque los sonidos nuevos ya tienen su tono;
  // los viejos que quedan con su tono de antes van por un grupo con r.
  const TIPOS = {
    orc: ['sp_orco_ataque', 'sp_orco_dolor', 'sp_orco_muerte', 1], orc_corneta: ['sp_orco_ataque', 'sp_orco_dolor', 'sp_orco_muerte', 1],
    orc_armored: ['sp_orco_acorazado', 'sp_orco_dolor', 'sp_orco_muerte', 0.94], orc_elite: ['sp_orco_elite', 'sp_orco_dolor', 'sp_orco_muerte', 0.88],
    orc_rider: ['sp_orco_jinete', 'sp_orco_dolor', 'sp_orco_muerte', 0.96],
    werewolf: ['sp_lobo_ataque', 'sp_lobo_dolor', 'sp_lobo_muerte', 1], werebear: ['sp_oso_rugido', 'sp_oso_dolor', 'sp_oso_muerte', 1],
    warg: ['sp_huargo_ataque', 'sp_huargo_dolor', 'sp_huargo_muerte', 1],
    bat: ['sp_murci_ataque', 'sp_murci_dolor', 'sp_murci_muerte', 1], slime: ['sp_limo_salto', 'slime_hit', 'slime_death', 1],
    aranita: ['sp_g_aranas', 'sp_arana_dolor', 'sp_arana_muerte', 1],
    boar: ['sp_jabali_grunido', 'sp_jabali_chillido', { v: ['beast_death'], r: 0.85 }, 1],
    skeleton: ['sp_esq_ataque', 'bone_hit', 'sp_esq_muerte', 1], skeleton_armored: ['sp_esq_ataque_acorazado', { v: ['bone_hit'], r: 0.85 }, 'sp_esq_muerte', 0.92],
    skeleton_archer: ['sp_esq_arco', 'bone_hit', 'sp_esq_muerte', 1],
    mercenario: ['sp_merc_ataque', 'sp_merc_dolor', 'sp_merc_muerte', 1],
    demonio_menor: ['sp_diablillo', 'sp_diablillo_chillido', { v: ['ck_demonio_muere'], r: 1.3 }, 1],
    demonio_bruto: ['sp_bruto', { v: ['beast_hurt'], r: 0.85 }, 'sp_demonio_muerte', 1],
    demonio_sangre: ['sp_sangre', { v: ['slime_hit'], r: 0.7 }, { v: ['slime_death'], r: 0.75, con: ['sp_sangre', 0.6] }, 1],
    demonio_coagulo: [{ v: ['sp_sangre_1', 'sp_sangre_2'], r: 1.25 }, { v: ['slime_hit'], r: 0.6 }, { v: ['slime_death'], r: 0.6 }, 1],
    demonio_lava: ['sp_lava', { v: ['slime_hit'], r: 0.8 }, { v: ['slime_death'], r: 0.85, con: ['sp_lava', 0.6] }, 1],
    demonio_ojo: ['sp_ojo_zumbido', { v: ['slime_hit'], r: 1.4 }, { v: ['slime_death'], r: 1.4 }, 1],
    demonio_bruja: ['sp_demonia', { v: ['wizard_hurt'], r: 1.15 }, { v: ['wizard_death'], r: 1.15 }, 1],
    demonio_garra: ['sp_demonio_siseo', { v: ['beast_hurt'], r: 1.2 }, 'sp_demonio_muerte', 1],
    demonio_tridente: ['sp_tridente', 'sp_demonio_queja', 'sp_demonio_muerte', 1],
    demonio_arquero: [{ v: ['bow_shot'], r: 1.15 }, 'sp_demonio_queja', 'sp_demonio_muerte', 1],
    demonio_fuego: ['sp_fatuo_siseo', { v: ['fire_hit'], r: 1.3 }, { v: ['necro_death'], r: 1.3 }, 1],
    demonio_murcielago: ['sp_murci_ataque', 'sp_murci_dolor', 'sp_murci_muerte', 0.75],
    demonio_lancero: [{ v: ['ck_lanzas'], r: 0.85 }, 'sp_abismo_queja', { v: ['knight_death'], r: 0.9 }, 1],
    demonio_escudo: [{ v: ['ck_hachazo'], r: 0.8 }, 'sp_abismo_queja', { v: ['knight_death'], r: 0.85 }, 1],
    // jefes
    orc_warlord: ['sp_grushak_ataque', 'sp_grushak_dolor', 'sp_grushak_muerte', 1],
    orc_campeon: ['sp_gorvak_ataque', 'sp_gorvak_dolor', 'sp_gorvak_muerte', 1],
    bestia_kragmor: ['werebear_attack', 'sp_kragmor_queja', 'sp_kragmor_fin', 1],
    cazador_ulrak: ['sp_ulrak_ataque', 'warg_hurt', 'warg_death', 1],
    werebear_jefe: ['sp_garra_ataque', 'sp_garra_dolor', 'sp_garra_muerte', 1],
    skeleton_great: ['sp_granesq_ataque', 'sp_granesq_queja', 'sp_granesq_muerte', 1],
    necromancer: ['sp_nigro_conjuro', 'sp_nigro_queja', 'sp_nigro_muerte', 1],
    brujo_sello: ['sp_malakar_conjuro', 'sp_malakar_queja', 'sp_malakar_muerte', 1],
    demonio_j_ojo: ['sp_orbath_chillido', 'sp_orbath_queja', 'sp_orbath_muerte', 1],
    demonio_j_sabueso: ['sp_fauces_grunido', 'sp_fauces_queja', 'sp_fauces_muerte', 1],
    demonio_j_segadora: ['sp_seravel_guadana', 'sp_seravel_dolor', 'sp_seravel_muerte', 1],
    demonio_j_minotauro: ['sp_taurax_ataque', 'sp_taurax_queja', 'sp_taurax_muerte', 1],
    demonio_j_martillo: ['sp_gromm_ataque', 'sp_gromm_queja', 'sp_gromm_muerte', 1],
    demonio_j_caballero: ['sp_morvane_ataque', 'sp_morvane_queja', 'sp_morvane_muerte', 1]
  };
  // los grupos escritos en la tabla (objetos) pasan a tener nombre propio
  let nAnon = 0;
  const nombrar = x => { if (typeof x === 'string') return x; const k = 'sp_t' + (++nAnon); G[k] = x; return k; };
  Object.keys(TIPOS).forEach(t => { TIPOS[t] = TIPOS[t].map((x, i) => (i < 3 ? nombrar(x) : x)); });
  Object.keys(G).forEach(k => { const c = G[k].con; if (c && typeof c[0] !== 'string') c[0] = nombrar(c[0]); });

  // jefes: los momentos con su voz (inicio, furia, risa, golpe especial) y lo que hacen mientras pelean
  //   per: [sonido, volumen, cada (ms) mín, máx, sólo persiguiendo]   mov: [sonido, volumen, cada (ms), velocidad mínima]
  const JEFES = {
    orc_warlord: { inicio: 'sp_grushak_grito', furia: 'sp_grushak_furia', risa: 'sp_grushak_risa' },
    orc_campeon: { inicio: 'sp_gorvak_grito', furia: 'sp_gorvak_grito', golpe: 'sp_gorvak_escudo', bloqueo: 'sp_gorvak_escudo' },
    bestia_kragmor: { inicio: 'sp_kragmor_rugido', furia: 'sp_kragmor_rugido', golpe: 'sp_kragmor_punetazo', per: ['sp_kragmor_resoplido', 0.5, 3500, 6500, true] },
    cazador_ulrak: { inicio: 'sp_ulrak_grito', furia: 'sp_colmillo_aullido', risa: 'sp_ulrak_grito', per: ['sp_ulrak_silbido', 0.5, 7000, 11000, true] },
    werebear_jefe: {},
    skeleton_great: { inicio: 'sp_granesq_bramido', furia: 'sp_granesq_bramido', mov: ['sp_granesq_crujido', 0.35, 1100, 25] },
    necromancer: { inicio: 'sp_nigro_risa', risa: 'sp_nigro_risa', furia: 'sp_nigro_risa' },
    brujo_sello: { inicio: 'sp_malakar_risa', risa: 'sp_malakar_risa', furia: 'sp_malakar_conjuro' },
    demonio_j_ojo: { inicio: 'sp_orbath_chillido', furia: 'sp_orbath_chillido', per: ['sp_orbath_zumbido', 0.45, 2600, 4200, false] },
    demonio_j_sabueso: { inicio: 'sp_fauces_ladrido', furia: 'sp_fauces_ladrido', per: ['sp_fauces_ladrido', 0.5, 4000, 7000, true] },
    demonio_j_segadora: { inicio: 'sp_seravel_susurro', furia: 'sp_seravel_susurro', per: ['sp_seravel_susurro', 0.5, 4500, 8000, true] },
    demonio_j_minotauro: { inicio: 'sp_taurax_bramido', furia: 'sp_taurax_bramido', mov: ['sp_taurax_pezunas', 0.45, 1300, 120] },
    demonio_j_martillo: { inicio: 'sp_gromm_rugido', furia: 'sp_gromm_rugido', golpe: 'sp_gromm_martillazo' },
    demonio_j_caballero: { inicio: 'sp_morvane_voz', furia: 'sp_morvane_voz', per: ['sp_morvane_voz', 0.45, 6000, 9500, true], mov: ['sp_morvane_armadura', 0.32, 650, 25] }
  };
  // lo que se mueve o habla sin ser jefe
  const OTROS = {
    orc_rider: { mov: ['sp_huargo_galope', 0.3, 1400, 70] },
    boar: { mov: ['sp_jabali_pezunas', 0.35, 950, 110] },
    golem_infierno: { mov: ['sp_golem_rumor', 0.32, 1900, 20] },
    werewolf: { vista: ['sp_lobo_aullido', 0.45] }
  };
  const MADRE = { per: ['sp_madre_burbujeo', 0.5, 2400, 4200, false] };
  const datos = e => (e._ckLimoMadre || e._spMadre ? MADRE : JEFES[e.type] || OTROS[e.type]);

  // contra qué se pega
  const HUESO = /^skeleton(?!_armored)|necromancer_esq|esqueleto/;
  const METAL = /armored|orc_elite|escudo|lancero|caballero|mercenario|golem|campeon|warlord/;
  const VISCOSO = /^slime|lava|sangre|coagulo|demonio_j_ojo|limo/;
  const material = e => {
    const t = (e && e.type) || '';
    if (/demonio_fuego/.test(t)) return null;          // (una llama: el golpe de siempre)
    if (VISCOSO.test(t) || (e && (e._ckLimoMadre || e._spMadre))) return 'viscoso';
    if (METAL.test(t)) return 'metal';
    if (HUESO.test(t)) return 'hueso';
    return 'carne';
  };

  // ------------------------------------------------------------------ tocar (con tomas y capas)
  const fx0 = sfx.fx.bind(sfx);
  const M = { ult: {}, gt: {}, ctx: null, golpe: null, log: [] };
  const anotar = k => { M.log.push(k); if (M.log.length > 60) M.log.shift(); };
  function tocar(name, vol, opts) {
    const g = G[name];
    if (!g) { anotar(name); return fx0(name, vol, opts); }
    const now = performance.now();
    if (opts && opts.minGap) { if (now - (M.gt[name] || 0) < opts.minGap) return true; M.gt[name] = now; }
    let k = g.v[0];
    if (g.v.length > 1) { for (let i = 0; i < 6; i++) { k = g.v[Math.floor(Math.random() * g.v.length)]; if (k !== M.ult[name]) break; } }
    M.ult[name] = k;
    const o = Object.assign({}, opts || {}); delete o.minGap;
    if (g.r) o.rate = (o.rate || 1) * g.r;
    const v = Math.min(1, (vol === undefined ? 0.8 : vol) * (g.g || 1));
    const r = tocar(k, v, o);
    if (g.con) try { tocar(g.con[0], v * g.con[1], { rate: opts && opts.rate }); } catch (e) {}
    return r;
  }
  const al = (ms, f) => { if (ms > 0) setTimeout(f, ms); else f(); };

  // ------------------------------------------------------------------ el sfx.fx de todos
  const SUST = {
    ck_fantasma_susurro: () => (Math.random() < 0.4 ? 'sp_fantasma' : null),
    warg_howl: () => (Math.random() < 0.5 ? 'sp_lobo_aullido' : null),
    ck_f_zarpazo: () => (Math.random() < 0.6 ? 'sp_zarpazo' : null)
  };
  sfx.fx = function (name, volume, opts) {
    if (!this.enabled) return true;
    try {
      // el golpe del héroe: según a quién le pegó recién
      if (name === 'sword_hit' && M.golpe && performance.now() - M.golpe.t < 45) {
        const gp = M.golpe; M.golpe = null;
        if (gp.crit) return tocar('sp_golpe_critico', Math.min(1, (volume || 0.8) * 1.05), opts);
        if (gp.mat) return tocar('sp_golpe_' + gp.mat, volume, opts);
      }
      // dentro de un golpe a un enemigo: el escudo de Gorvak, la Limo madre
      const c = M.ctx;
      if (c) {
        if (name === 'shield_block' && JEFES[c.type] && JEFES[c.type].bloqueo) return tocar(JEFES[c.type].bloqueo, Math.min(1, (volume || 0.6) * 1.3), opts);
        if ((c._ckLimoMadre || c._spMadre) && c.def && c.def.sfx) {
          if (name === c.def.sfx[1]) return tocar('sp_madre_burbujeo', volume, Object.assign({}, opts, { rate: R(0.9, 1.05) }));
          if (name === c.def.sfx[2]) { tocar('slime_death', volume * 0.6, { rate: 0.7 }); return tocar('sp_madre_partirse', Math.min(1, volume * 1.15), { rate: 1 }); }
        }
      }
      const s = SUST[name] && SUST[name]();
      if (s) return tocar(s, volume, opts);
      if (G[name]) return tocar(name, volume, opts);
    } catch (e) {}
    anotar(name);
    return fx0(name, volume, opts);
  };

  // ------------------------------------------------------------------ cada tipo con sus sonidos
  const ponerTipo = t => {
    try {
      const d = typeof ENEMY_TYPES !== 'undefined' && ENEMY_TYPES[t], s = TIPOS[t];
      if (!d || !s || d._spSfx) return;
      d._spSfx = d.sfx; d.sfx = s.slice();
    } catch (e) {}
  };
  const ponerTodos = () => Object.keys(TIPOS).forEach(ponerTipo);
  ponerTodos();
  const sp0 = P.spawnEnemy;
  if (sp0) P.spawnEnemy = function (x, y, type) {
    ponerTipo(type);
    return sp0.apply(this, arguments);
  };

  // ------------------------------------------------------------------ golpes: a quién, cómo
  const de0 = P.damageEnemy;
  P.damageEnemy = function (enemy, amount) {
    const antes = M.ctx, vivo0 = vivo(enemy), hp0 = enemy && enemy.hp;
    M.ctx = enemy;
    try { return de0.apply(this, arguments); }
    finally {
      M.ctx = antes;
      try {
        if (vivo0 && !this._ckGolpeAjeno) {
          const now = performance.now();
          if (!M.golpe || now - M.golpe.t > 45) M.golpe = { t: now, mat: null, crit: false };
          if (enemy.hp !== hp0) { M.golpe.mat = M.golpe.mat || material(enemy); if (amount >= 3) M.golpe.crit = true; }
        }
      } catch (e) {}
    }
  };

  // ------------------------------------------------------------------ jefes: sus momentos
  const lugar = (S, e) => {
    if (!S || !S.player || !e) return { k: 1, pan: 0 };
    const d = Math.hypot(e.x - S.player.x, e.y - S.player.y);
    return { k: clamp(1.15 - d / 650, 0.3, 1), pan: 0 };
  };
  /** Toca la voz propia de un jefe para un momento ('inicio' | 'furia' | 'risa' | 'golpe' | 'per' | 'mov'); false si no tiene. */
  function jefe(e, momento, vol, o) {
    const J = e && datos(e); let k = J && J[momento];
    if (Array.isArray(k)) k = k[0];
    if (!k) return false;
    o = o || {};
    al(o.retraso || 0, () => { try { tocar(k, Math.min(1, vol === undefined ? 0.85 : vol), { rate: o.rate || R(0.97, 1.03) }); } catch (er) {} });
    return true;
  }
  /** ¿Tiene sonido propio para ese momento? ('muerte' mira su muerte de TIPOS) */
  function tiene(e, momento) {
    if (!e) return false;
    if (momento === 'muerte') return !!(TIPOS[e.type] && e.def && e.def.sfx && e.def.sfx[2] === TIPOS[e.type][2]);
    const J = datos(e); return !!(J && J[momento]);
  }

  // la risa cuando el jefe te pega
  const dp0 = P.damagePlayer;
  if (dp0) P.damagePlayer = function () {
    const h0 = this.health;
    const r = dp0.apply(this, arguments);
    try {
      if (!this._ckEscena && this.health < h0) {
        const JS = window.CK_SONIDOS_JEFES, b = JS && JS.pelea && JS.pelea(this);
        const now = this.time.now;
        if (b && JEFES[b.type] && JEFES[b.type].risa && now > (b._spRisa || 0) && Math.random() < 0.55) {
          b._spRisa = now + R(7000, 11000);
          jefe(b, 'risa', 0.75 * lugar(this, b).k, { retraso: 260 });
        }
      }
    } catch (e) {}
    return r;
  };
  // el golpe especial al soltar un golpe pesado
  const ag0 = P.ckAvisoGolpe;
  if (ag0) P.ckAvisoGolpe = function (enemy, def, heavy, hitAt, anim, swing) {
    const warn = ag0.apply(this, arguments);
    try {
      const J = JEFES[enemy.type];
      if (heavy && J && J.golpe) {
        const S = this;
        S.time.delayedCall(Math.max(0, (warn || 0) + (hitAt || 0) - 40), () => {
          if (!vivo(enemy) || enemy.swingId !== swing) return;
          jefe(enemy, 'golpe', 0.9 * lugar(S, enemy).k);
        });
      }
    } catch (e) {}
    return warn;
  };

  // ------------------------------------------------------------------ mientras pelean: voces, pasos y la multitud orca
  const bucle = { a: null, vol: 0, meta: 0, t: 0 };
  const multitud = S => {
    let n = 0;
    try {
      S.enemies.getChildren().forEach(e => {
        if (!vivo(e) || e.state === 'dormant' || !/^orc/.test(e.type || '')) return;
        if (Math.hypot(e.x - S.player.x, e.y - S.player.y) < 700) n++;
      });
    } catch (e) {}
    return n >= 12 ? 0.4 : n >= 6 ? 0.28 : 0;
  };
  const ajustarBucle = () => {
    const a = bucle.a; if (!a) return;
    const viejo = performance.now() - bucle.t > 700;   // (pausa o fuera del juego: se apaga)
    const meta = viejo || !sfx.enabled ? 0 : bucle.meta * sfx.level;
    bucle.vol += (meta - bucle.vol) * 0.12;
    if (bucle.vol < 0.01 && meta === 0) { if (!a.paused) a.pause(); bucle.vol = 0; return; }
    a.volume = clamp(bucle.vol, 0, 1);
    if (a.paused) { const p = a.play(); if (p && p.catch) p.catch(() => {}); }
  };
  setInterval(ajustarBucle, 120);

  const ue0 = P.updateEnemies;
  P.updateEnemies = function () {
    const r = ue0.apply(this, arguments);
    try {
      if (!this.enemies || !this.player) return r;
      const now = this.time.now, v = this.cameras.main.worldView;
      // la multitud orca en las batallas grandes (también en las escenas de batalla)
      if (now > (bucle.chequeo || 0)) {
        bucle.chequeo = now + 500;
        bucle.meta = multitud(this);
        if (bucle.meta && !bucle.a) { try { bucle.a = new Audio('assets/audio/sfx/sp_orcos_batalla.mp3'); bucle.a.loop = true; bucle.a.volume = 0; } catch (e) {} }
      }
      bucle.t = performance.now();
      if (this.isDead || this._ckEscena) return r;
      const PR = window.CK_PRESENTACIONES; if (PR && PR.activa && PR.activa()) return r;
      this.enemies.getChildren().forEach(e => {
        if (!vivo(e) || e.state === 'dormant') return;
        const J = datos(e); if (!J) return;
        if (e.x < v.x - 60 || e.x > v.right + 60 || e.y < v.y - 60 || e.y > v.bottom + 60) return;
        const k = lugar(this, e).k;
        if (J.per && now > (e._spPer || 0)) {
          if (!e._spPer) e._spPer = now + R(J.per[2] * 0.4, J.per[2]);
          else if (!J.per[4] || e.state === 'chase') { e._spPer = now + R(J.per[2], J.per[3]); tocar(J.per[0], J.per[1] * k, { rate: R(0.95, 1.05) }); }
        }
        if (J.mov && e.body && now > (e._spMov || 0)) {
          const vel = Math.hypot(e.body.velocity.x, e.body.velocity.y);
          if (vel >= J.mov[3]) { e._spMov = now + J.mov[2]; tocar(J.mov[0], J.mov[1] * k, { rate: R(0.94, 1.06) }); }
        }
        if (J.vista && !e._spVisto && e.state === 'chase') { e._spVisto = true; tocar(J.vista[0], J.vista[1] * k, { rate: R(0.95, 1.05) }); }
      });
    } catch (e) {}
    return r;
  };

  M.bucle = bucle;
  window.CK_SONIDOS_PROPIOS = { G, TIPOS, JEFES, OTROS, tocar, jefe, tiene, material, M, ponerTodos };
})();
