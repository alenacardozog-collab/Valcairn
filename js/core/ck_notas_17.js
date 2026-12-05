'use strict';
/* Notas 17: el sonido que faltaba, la música que se pisaba y lo que queda de las notas (04/12, notas_para_corregir (17) y el
   pedido del dueño: "hay cosas que no tienen sonido, necesito que detalles bien el foley de todo, en las animaciones de
   cinemáticas más que todo; también en la música a veces se pisa una con otra o carga una que no debe; todo debe estar bien
   estructurado para los momentos de tensión y drama, que sea épico y nostálgico cuando debe; cada poder, salto o cosa debe
   tener su sonido: rayos, energías, etc.").
   1. LOS SONIDOS QUE NO SONABAN: sfx.fx() con un nombre que no existe devolvía "sí" la primera vez (el archivo todavía no
      había fallado), así que el sonido de repuesto (son('a') || son('b')) nunca sonaba en la primera escena: había ~40
      nombres así (door_open, magic_cast, fireball, ck_rayo, ck_carga, ck_vidrio…). Ahora se sabe de antemano qué archivos hay
      (HAY, la lista de assets/audio/sfx): si no está, devuelve "no" enseguida y suena el de repuesto; y los que no tenían
      repuesto van a uno parecido (ALIAS). Sonidos nuevos de ElevenLabs: magic_cast, ck_vidrio, ck_viento, ck_cristal,
      ck_empujon, ck_salto_aire, ck_bruno_llega, ck_chispas_magia, ck_particulas_portal, ck_runa_pisa, ck_runa_rechazo,
      az_flota, az_estalla, ck_abismo_vuelta.
   2. EL FOLEY DE RESPALDO: un efecto de magia, fuego, hielo, rayo o energía (CK_VFX.fx) que sale sin ningún sonido cerca (ni
      0,12 s antes ni 0,09 s después) suena con el de su familia, bajito; y en las escenas, un temblor de cámara fuerte sin
      sonido suena a golpe o a derrumbe. CK_NOTAS17.mudos guarda cuáles fueron (para seguir completando a mano).
   3. LA MÚSICA:
      - Mientras un tema se carga ya no suena el "tema sintetizado" de repuesto (era la música "que no es" que entraba y al
        rato cambiaba, nota 12): se espera el archivo y entra él.
      - Adentro del castillo sitiado (Capítulo 3, del castillo en guerra hasta el final) nunca la del castillo en paz: la
        tensa (castillo_tension), y en el Gran Salón, si todavía falta lo de Morvane, la de los villanos desde que se entra
        (notas 8, 10 y 12). Las peleas y las escenas siguen con la suya.
      - El Abismo tiene su tema (abismo_azrath, ElevenLabs: coro grave, tambores de guerra, metales distorsionados), y su
        ambiente suma lava que burbujea y rugidos lejos (nota 4).
      - S._n17Musica fija un tema (o 'silencio') desde una escena; 'silencio' calla todo sin tema de repuesto.
   4. NOTA 5: los hechizos que Malakar hace caer (los de la marca verde) son rojos, como sus rayos.
   5. NOTA 7: sobre las baldosas de runas no se puede usar el dash (va acá porque este archivo va al final).
   6. NOTA 1: en el Camino al Castillo, mientras el castillo está en guerra y hasta el final del Capítulo 3, quedan en el campo
      los restos de la batalla: grietas, tierra quemada, lanzas y escudos rotos, soldados caídos, demonios muertos y fuegos.
   Va al final de index.html. Borrar su línea deja todo como antes. */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;
  const R = (a, b) => a + Math.random() * (b - a);
  const zona = S => (S && S.currentZoneKey && S.currentZoneKey()) || '';
  const st = S => (S && S._gameMode === 'campaign' && S.story) || null;
  const fl = S => { const s = st(S); return (s && s.flags) || {}; };
  const ahora = () => (window.performance ? performance.now() : Date.now());

  // ================================================================== 1. los sonidos que no sonaban
  const HAY = new Set('aby_death aby_hurt alert amb_abismo amb_aldea_dia amb_aldea_noche amb_batalla_campo amb_batalla_castillo amb_bosque_frontera amb_caldero amb_campamento amb_campo amb_capilla amb_castillo_asediado amb_cielo_corrupto amb_claro_bestias amb_coliseo amb_courtyard amb_cueva amb_embrujado amb_fiesta amb_fire amb_forest amb_fortaleza_orca amb_fragua amb_granero amb_hall amb_incendio amb_infierno amb_juicio amb_kitchen amb_mazmorra amb_molino amb_pantano amb_pueblo_en_llamas amb_pueblo_orco amb_rio amb_ritual amb_ruinas amb_taberna amb_tierras_orcas amb_tras_batalla amb_viento_muralla anvil_hit at_campana_alarma at_derrumbe_madera at_espadas_lejos at_gemido_herido at_grito_lejano_1 at_grito_lejano_2 at_impacto_lejano at_llanto at_meteoro_lejos at_trueno_corrupto az_alas az_aliento az_dolor az_estalla az_flota az_grunido az_muerte az_risa az_rugido bat_screech beast_death beast_growl beast_hurt bone_death bone_hit book_clasp book_enter book_open bow_shot bridge_move chest_open ck_abismo_vuelta ck_abucheo ck_antorcha_off ck_antorcha_on ck_aranas ck_aterriza ck_aviso_carga ck_barricada ck_barricada_golpe ck_bruno_llega ck_bruno_salto ck_cadenas ck_campana_lejos ck_cepo ck_chispas_magia ck_cristal ck_cuerno_orco ck_cuerno_valcairn ck_cuerpo_tirado ck_dagas ck_demonio_chillido ck_demonio_muere ck_demonio_rugido ck_derrumbe ck_derrumbe_pesado ck_desvio ck_ejercitos_carga ck_embestida ck_empujon ck_explosion ck_f_armadura ck_f_esqueleto_golpe ck_f_garra_aullido ck_f_garra_cae ck_f_garra_rugido ck_f_huesos ck_f_impacto ck_f_lobo ck_f_mordisco ck_f_nigro ck_f_orco_grito ck_f_orco_grunido ck_f_oso_grunido ck_f_paso_jefe ck_f_paso_pesado ck_f_pasos_cueva ck_f_rugido_lejos ck_f_zarpazo ck_f_zarpazo2 ck_fanfarria ck_fantasma_aparece ck_fantasma_susurro ck_fosa ck_garra_bufido ck_garra_paso ck_garra_rugido2 ck_giro_hacha ck_globo_pop ck_golem_salto ck_golem_trepa ck_golpe_drama ck_golpe_nuca ck_grito ck_grito_humano ck_habilidad ck_hachazo ck_hachazo_carne ck_hurra_soldados ck_inicio ck_jarras ck_lanzas ck_latido_abismo ck_levantarse ck_levitacion ck_losa ck_murmullo ck_nova ck_onda_choque ck_orcos_carga ck_ovacion ck_parada_aura ck_parada_campo ck_parada_campo_golpe ck_parada_espada ck_particulas_portal ck_paso ck_paso_armadura ck_perro ck_piedra ck_piedra_pesada ck_pisoton_jefe ck_portal_abre ck_pres_brujo ck_pres_bruno ck_pres_demonio ck_pres_elia ck_pres_eloy ck_pres_esqueleto ck_pres_garra ck_pres_gorak ck_pres_gorvak ck_pres_grushak ck_pres_kragmor ck_pres_mira ck_pres_nigro ck_pres_rc_caballero ck_pres_rc_martillo ck_pres_rc_minotauro ck_pres_rc_ojo ck_pres_rc_sabueso ck_pres_rc_segadora ck_pres_rey ck_pres_ulrak ck_puas ck_puerta_rota ck_refuerzos_grito ck_refuerzos_llegan ck_risas ck_rocas_rodar ck_ropa ck_runa_pisa ck_runa_rechazo ck_salto_aire ck_silbido ck_sting_comico ck_sting_triste ck_suspiro ck_tela ck_vaca ck_veneno ck_vidrio ck_viento ck_voz_espectro coin dash door_gate door_locked fire_cast fire_hit heal hz_hielo_carga hz_meteoro_cae hz_meteoro_llamado hz_rayo_escalon ice_cast knight_death knight_hurt level_up magic_cast necro_cast necro_death orc_attack orc_death orc_hurt page_flip potion_drop potion_pick quest_done shield_block slime_death slime_hit sp_abismo_voz_1 sp_abismo_voz_2 sp_arana_dolor sp_arana_muerte sp_bruto_1 sp_bruto_2 sp_colmillo_aullido sp_colmillo_grunido sp_demonia_risa_1 sp_demonia_risa_2 sp_demonio_muerte_1 sp_demonio_muerte_2 sp_demonio_siseo_1 sp_demonio_siseo_2 sp_diablillo_chillido sp_diablillo_risa sp_esq_acorazado_1 sp_esq_acorazado_2 sp_esq_huesos_1 sp_esq_huesos_2 sp_esq_huesos_3 sp_esq_muerte_1 sp_esq_muerte_2 sp_fantasma_lamento_1 sp_fantasma_lamento_2 sp_fatuo_siseo sp_fauces_grunido sp_fauces_ladrido sp_fauces_muerte sp_garra_dolor sp_garra_muerte sp_golem_rumor sp_golpe_carne_1 sp_golpe_carne_2 sp_golpe_carne_3 sp_golpe_critico sp_golpe_hueso_1 sp_golpe_hueso_2 sp_golpe_hueso_3 sp_golpe_metal_1 sp_golpe_metal_2 sp_golpe_metal_3 sp_golpe_viscoso_1 sp_golpe_viscoso_2 sp_gorvak_dolor sp_gorvak_escudo sp_gorvak_grito sp_gorvak_muerte sp_granesq_bramido sp_granesq_crujido sp_granesq_muerte sp_gromm_martillazo sp_gromm_muerte sp_gromm_rugido sp_grushak_dolor sp_grushak_furia sp_grushak_grito sp_grushak_muerte sp_grushak_risa sp_huargo_ataque_1 sp_huargo_ataque_2 sp_huargo_dolor sp_huargo_galope sp_huargo_muerte sp_jabali_chillido sp_jabali_grunido sp_jabali_pezunas sp_kragmor_dolor sp_kragmor_muerte sp_kragmor_punetazo sp_kragmor_resoplido sp_kragmor_rugido sp_lava_1 sp_lava_2 sp_limo_salto_1 sp_limo_salto_2 sp_lobo_ataque_1 sp_lobo_ataque_2 sp_lobo_aullido sp_lobo_dolor sp_lobo_muerte sp_madre_burbujeo sp_madre_partirse sp_malakar_conjuro sp_malakar_muerte sp_malakar_risa sp_merc_ataque_1 sp_merc_ataque_2 sp_merc_dolor_1 sp_merc_dolor_2 sp_merc_muerte sp_morvane_armadura sp_morvane_muerte sp_morvane_voz sp_murci_ataque_1 sp_murci_ataque_2 sp_murci_dolor sp_murci_muerte sp_nigro_conjuro sp_nigro_muerte sp_nigro_risa sp_ojo_zumbido sp_orbath_chillido sp_orbath_muerte sp_orbath_zumbido sp_orco_acorazado_1 sp_orco_acorazado_2 sp_orco_ataque_1 sp_orco_ataque_2 sp_orco_ataque_3 sp_orco_dolor_1 sp_orco_dolor_2 sp_orco_dolor_3 sp_orco_elite_1 sp_orco_elite_2 sp_orco_jinete sp_orco_muerte_1 sp_orco_muerte_2 sp_orco_muerte_3 sp_orcos_batalla sp_oso_dolor sp_oso_muerte sp_oso_rugido_1 sp_oso_rugido_2 sp_sangre_1 sp_sangre_2 sp_seravel_dolor sp_seravel_guadana sp_seravel_muerte sp_seravel_susurro sp_taurax_bramido sp_taurax_muerte sp_taurax_pezunas sp_ulrak_grito sp_ulrak_silbido sp_zarpazo_1 sp_zarpazo_2 spin step_dirt1 step_grass1 step_grass2 step_stone1 step_wood1 step_wood2 sword_hit sword_swing1 sword_swing2 teleport thunder_epic thunder_hold thunder_strike ui_click ui_hover warg_attack warg_death warg_howl warg_hurt werebear_attack werebear_death werebear_hurt wizard_death wizard_hurt'.split(' '));
  const ALIAS = {
    fireball: ['fire_cast', 1], ck_rayo: ['thunder_strike', 1.05], ck_carga: ['thunder_hold', 1.4], ck_lava: ['sp_lava_1', 1],
    door_open: ['door_gate', 1.25], door_close: ['door_gate', 1.4], ck_puerta: ['door_gate', 1.25], wind: ['ck_viento', 1],
    step_grass: ['step_grass1', 1], grass_step: ['step_grass2', 1], footstep_stone: ['step_stone1', 1], magic: ['magic_cast', 1],
    ck_latido: ['ck_latido_abismo', 1.1], explosion: ['ck_explosion', 1], player_hurt: ['knight_hurt', 1], breath: ['ck_suspiro', 1.1],
    ck_escudo_bloquea: ['shield_block', 1], ck_grito_soldados: ['ck_hurra_soldados', 1], ui_error: ['door_locked', 1.3],
    ui_bloqueo: ['door_locked', 1.3]
  };
  let ultimoSon = 0;
  const marcar = () => { ultimoSon = ahora(); };
  if (typeof sfx !== 'undefined' && sfx.fx && !sfx._n17) {
    const fx0 = sfx.fx;
    sfx._n17 = true;
    sfx.fx = function (name, volume, opts) {
      if (!HAY.has(name)) {
        const al = ALIAS[name];
        if (!al || !HAY.has(al[0])) return false;
        const o = Object.assign({}, opts || {}); o.rate = (o.rate || 1) * al[1];
        const r = fx0.call(this, al[0], volume, o); if (r) marcar(); return r;
      }
      const r = fx0.apply(this, arguments); if (r) marcar(); return r;
    };
  }
  // los sonidos de las habilidades (WebAudio) también cuentan como "algo sonó"
  try {
    const CS = window.CK_SONIDO;
    if (CS && CS.tocar && !CS._n17) { const t0 = CS.tocar; CS._n17 = true; CS.tocar = function () { marcar(); return t0.apply(this, arguments); }; }
  } catch (e) {}
  const son = (k, v, o) => { try { return typeof sfx !== 'undefined' && sfx.fx(k, v, o); } catch (e) { return false; } };

  // ================================================================== 2. el foley de respaldo
  const FAMILIA = [
    [/rayo|trueno|electr|tormenta|relamp/, 'thunder_strike', 0.3, 1.15],
    [/fuego|llama|meteoro|brasa|explos|lava|aliento|inferno|infierno|ascua/, 'fire_hit', 0.35, 1],
    [/hielo|escarcha|congel|ventisca|nieve/, 'ice_cast', 0.35, 1.05],
    [/oscur|necro|sombra|maldi|veneno|manos|alma|siega|espina/, 'necro_cast', 0.3, 1],
    [/curar|heal|santo|bendic|luz/, 'heal', 0.3, 1.1],
    [/runa|portal|magia|carga|nova|arcano|aura|haz|escudo|misil|estrella|energ/, 'magic_cast', 0.3, 1],
    [/onda|pisot|suelo|pinchos|impacto|golpe_tierra/, 'ck_f_impacto', 0.35, 1]
  ];
  // (los de adorno no: llamas, chispas y cargas que decoran, humo, estados; ni los chiquitos ni los que quedan en bucle)
  const NO_AUTO = /^(st_|humo|sangre|golpe$|critico|tajo|garras|giro)|llama|carga_rayo|chispa|brasa|humo|runas/;
  const mudos = {}, ultKey = {};
  const respaldo = (k, S, x, y, o) => {
    if (!k || NO_AUTO.test(k)) return;
    if (o && o.escala && o.escala < 0.45) return;
    try { const H = window.CK_VFX.A && window.CK_VFX.A[k]; if (H && H.loop && !(o && o.unaVez)) return; } catch (e) {}
    try { const v = S.cameras.main.worldView; if (x < v.x - 20 || x > v.right + 20 || y < v.y - 20 || y > v.bottom + 40) return; } catch (e) {}
    if (/crater|lava|burbuja/.test(k)) { if (ahora() - (ultKey[k] || 0) > 900) { ultKey[k] = ahora(); son(Math.random() < 0.5 ? 'sp_lava_1' : 'sp_lava_2', 0.28, { rate: R(0.9, 1.1) }); } return; }
    const fam = FAMILIA.find(f => f[0].test(k)); if (!fam) return;
    const t = ahora();
    if (t - (ultKey[k] || 0) < 4000) return;
    setTimeout(() => {
      if (ultimoSon > t - 120) return;                       // ya sonó algo en ese momento
      ultKey[k] = ahora();
      if (S && (S.isGamePaused || !S.sys || !S.sys.isActive())) return;
      mudos[k] = (mudos[k] || 0) + 1;
      son(fam[1], fam[2], { rate: fam[3] * R(0.94, 1.06), minGap: 140 });
    }, 90);
  };
  const ponerVFX = () => {
    const V = window.CK_VFX; if (!V || !V.fx || V._n17) return !!(V && V._n17);
    const f0 = V.fx; V._n17 = true;
    V.fx = function (S, k, x, y, o) { const r = f0.apply(this, arguments); try { if (r) respaldo(k, S, x, y, o); } catch (e) {} return r; };
    return true;
  };
  if (!ponerVFX()) window.addEventListener('load', ponerVFX);
  // en las escenas, un temblor fuerte sin sonido
  try {
    const CP = Phaser.Cameras.Scene2D.Camera.prototype;
    if (!CP._n17) {
      const sh0 = CP.shake; CP._n17 = true;
      CP.shake = function (dur, int) {
        const r = sh0.apply(this, arguments);
        try {
          const S = this.scene, i = typeof int === 'number' ? int : (int && int.x) || 0.005;
          if (S && S._ckEscena && i >= 0.006 && ahora() - (ultKey.__temblor || 0) > 1500) {
            const t = ahora();
            setTimeout(() => {
              if (ultimoSon > t - 120) return;
              ultKey.__temblor = ahora();
              mudos['temblor'] = (mudos['temblor'] || 0) + 1;
              if ((dur || 0) >= 600) son('ck_derrumbe', 0.3, { rate: 0.75, minGap: 300 }); else son('ck_f_impacto', 0.4, { rate: R(0.9, 1.05), minGap: 200 });
            }, 90);
          }
        } catch (e) {}
        return r;
      };
    }
  } catch (e) {}

  // ================================================================== 3. la música
  // (a) mientras un tema se carga no entra el sintetizado de repuesto: se espera el archivo
  try {
    if (typeof zoneSynth !== 'undefined' && !zoneSynth._n17) {
      const zp0 = zoneSynth.play; zoneSynth._n17 = true;
      zoneSynth.play = function (name) {
        try {
          const el = typeof music !== 'undefined' && music.audioElements && music.audioElements[name];
          if (el) { this.stop && this.stop(); music.play(name); return; }        // hay archivo: que suene él apenas pueda
        } catch (e) {}
        return zp0.apply(this, arguments);
      };
    }
  } catch (e) {}
  const pz0 = P.playZoneMusic;
  P.playZoneMusic = function (name) {
    if (name === 'silencio') {
      try { music.stopAll(); if (typeof zoneSynth !== 'undefined') zoneSynth.stop(); } catch (e) {}
      return;
    }
    return pz0.apply(this, arguments);
  };
  // (b) qué tema va
  const SALON = 'ed_salon_del_trono_3.main', MAZMORRA = 'ed_mazmorra_sello.main';
  const ADENTRO = new Set([SALON, 'ed_aposentos_del_rey.main', 'ed_biblioteca.main', 'ed_cocina_real.main', 'ed_herreria.main',
    'castle.throne', 'castle.kitchen', 'castle.armory', 'castle.kingroom', 'castle.library']);
  const PROPIA = /^(boss|jefe_|cine_|tension|combate|refuerzos|guerra_castillo|castillo_tension|creditos|fiesta|coliseo|practica|abismo|silencio|batalla_orca)/;
  const hay = n => typeof music !== 'undefined' && music.audioElements && music.audioElements[n] !== null;
  const mf0 = P.musicForZone;
  P.musicForZone = function (key) {
    const base = mf0.apply(this, arguments);
    try {
      if (this._n17Musica) return this._n17Musica;
      if (this._gameMode !== 'campaign' || key !== zona(this)) return base;
      const F = fl(this), n = F.c3 || 0;
      // el Abismo, con su tema (hasta que Azrath cae)
      if (key === MAZMORRA && this._ckml && !(F.mz && F.mz.demonio) && hay('abismo_azrath')) return 'abismo_azrath';
      // el castillo sitiado, por dentro
      if (n >= 5 && n <= 8 && !F.cap3_fin && ADENTRO.has(key)) {
        if (/^(boss|jefe_)/.test(base || '')) return base;
        if (key === SALON && n === 5 && !F.gaspar_fin && !this._ccPelea) return 'cine_amenaza';     // lo de Morvane, desde que se entra
        if (PROPIA.test(base || '')) return base;
        return 'castillo_tension';
      }
    } catch (e) {}
    return base;
  };
  // (c) el Abismo suena: lava que burbujea, rugidos lejos, el fuego
  try {
    const AT = window.CK_ATMOSFERAS;
    if (AT && AT.CAPAS && AT.CAPAS.abismo && !AT.CAPAS.abismo._n17) {
      const C = AT.CAPAS.abismo; C._n17 = true;
      C.l = C.l.concat([['amb_fire', 0.28], ['amb_infierno', 0.18]]);
      C.ev = C.ev.concat([[['sp_lava_1', 'sp_lava_2'], 2.5, 6, 0.32], ['ck_f_rugido_lejos', 18, 34, 0.16], ['ck_latido_abismo', 26, 48, 0.14], ['fire_hit', 5, 11, 0.12]]);
    }
  } catch (e) {}

  // (d) nota 3: el cartel de la caída de Azrath sale después de que estalla (ck_mazmorra_final.js lo muestra); el de Malakar,
  // con su nombre (el juego decía "El Nigromante ha caído" para todos los jefes)
  const zt0 = P.showZoneTitle;
  P.showZoneTitle = function (t, sub) {
    try {
      if (t === 'El Nigromante ha caído' && zona(this) === MAZMORRA && this.enemies) {
        const L = this.enemies.getChildren();
        if (L.some(e => e.type === 'demonio_sello' && e.isDead)) { this._mzTituloAz = true; return; }
        if (L.some(e => e.type === 'brujo_sello' && e.isDead)) return zt0.call(this, 'Malakar ha caído', 'El Sello se raja del todo…');
      }
    } catch (e) {}
    return zt0.apply(this, arguments);
  };

  // ================================================================== 4. nota 5: los hechizos de Malakar, rojos
  const BRUJO = 'brujo_sello';
  const rojo = S => {
    const L = S.children && S.children.list; if (!L) return;
    for (let i = L.length - 1; i >= 0; i--) {
      const o = L[i]; if (!o || o._n17r) continue;
      if (o.type === 'Sprite' && o.texture && o.texture.key === 'necro_bolt') {
        o._n17r = true;
        let ok = false;
        try { if (o.preFX) { const cm = o.preFX.addColorMatrix(); cm.hue(-115); cm.saturate(0.4, true); ok = true; } } catch (e) {}
        if (!ok) o.setTint(0xff6a5a);
      } else if (o.type === 'Ellipse' && (o.fillColor === 0x22c55e || o.fillColor === 0x86efac)) {
        o._n17r = true;
        try { o.setFillStyle(o.fillColor === 0x22c55e ? 0xef4444 : 0xfca5a5, o.fillAlpha); if (o.isStroked) o.setStrokeStyle(o.lineWidth || 2, 0xfca5a5, o.strokeAlpha); } catch (e) {}
      }
    }
  };

  // ================================================================== 5. nota 7: sin dash sobre las baldosas
  const enBaldosas = S => {
    const MZ = window.CK_MAZMORRA; if (!MZ || !MZ.BAL || zona(S) !== MAZMORRA || !S._mz || !S.player) return false;
    if (MZ.fl && MZ.fl(S).bal) return false;
    const B = MZ.BAL, a = S._mz.a, b = S.player.body, x = (b ? b.center.x : S.player.x) - a.x, y = (b ? b.bottom : S.player.y) - a.y;
    return x > B.x0 - 24 && x < B.x1 + 24 && y > B.y0 - 18 && y < B.y1 + 40;
  };
  const da0 = P.performDash;
  if (da0) P.performDash = function () {
    try {
      if (enBaldosas(this)) {
        const now = this.time.now;
        if (!this._n17Dash || now - this._n17Dash > 1800) { this._n17Dash = now; this.createFloatingText(this.player.x, this.player.y - 50, 'Sobre las runas no se puede correr', 0xfca5a5); son('ck_runa_rechazo', 0.4, { rate: 1.2 }) || son('door_locked', 0.4); }
        return;
      }
    } catch (e) {}
    return da0.apply(this, arguments);
  };

  // ================================================================== 6. nota 1: lo que quedó de la batalla en el Camino
  const ZCAM = 'ed_camino_al_castillo.main';
  const conRestos = S => { const F = fl(S), n = F.c3 || 0; return zona(S) === ZCAM && n >= 5 && !F.cap3_fin; };
  // al azar, pero siempre igual (con semilla): vuelven a estar donde estaban
  const azar = sem => { let s = sem >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
  const libre = (S, x, y) => {
    try { const t = window.CK_MINIMAPA && CK_MINIMAPA.terreno(ZCAM, x, y); if (t && !/pasto|camino|piedra/.test(t)) return false; } catch (e) {}
    try {
      const a = S.currentInterior.area; if (!S.navIsFree) return true;
      // libre y con aire alrededor (que nada quede sobre las rocas ni contra el borde)
      return [[0, 0], [8, 0], [-8, 0]].every(([dx, dy]) => S.navIsFree(a.x + x + dx, a.y + y + dy));
    } catch (e) {}
    return true;
  };
  const muerto = (S, base) => {
    const k = base + '_death'; if (!S.textures.exists(k)) return null;
    return [k, Math.max(0, S.textures.get(k).frameTotal - 2)];
  };
  const restos = S => {
    const a = S.currentInterior && S.currentInterior.area; if (!a) return;
    if (S._n17Restos && S._n17Restos.a === a) return;
    quitarRestos(S);
    const T = S._n17Restos = { a, objs: [], fuegos: [] }, rnd = azar(1704), RR = (p, q) => p + rnd() * (q - p);
    const add = o => { T.objs.push(o); return o; };
    // (el campo de la nota, junto a la escalera, y la franja de pasto frente al foso)
    const ZON = [[880, 985, 325, 425], [950, 1380, 430, 450]], usados = [];
    // (las manchas y grietas van debajo de todo y pueden tocarse; lo que está parado —caídos, fuegos, restos— se reparte)
    const pts = (n, piso) => { const L = []; for (let k = 0; k < n * 25 && L.length < n; k++) { const Z = ZON[k % 2], x = RR(Z[0], Z[1]), y = RR(Z[2], Z[3]); if (libre(S, x, y) && !(piso ? L : usados.concat(L)).some(q => Math.hypot(q[0] - x, q[1] - y) < (piso ? 30 : 22))) L.push([x, y]); } if (!piso) L.forEach(q => usados.push(q)); return L; };
    // tierra quemada y grietas
    const g = add(S.add.graphics().setDepth(a.y + 2));
    pts(7, true).forEach(([x, y]) => { g.fillStyle(0x1a1008, 0.42).fillEllipse(a.x + x, a.y + y, RR(30, 60), RR(12, 22)); g.fillStyle(0x2a1a0c, 0.35).fillEllipse(a.x + x + RR(-6, 6), a.y + y + RR(-3, 3), RR(16, 30), RR(6, 12)); });
    const gl = add(S.add.graphics().setDepth(a.y + 3).setBlendMode(Phaser.BlendModes.ADD));
    pts(6, true).forEach(([x, y]) => {
      let px = a.x + x, py = a.y + y; const L = [[px, py]];
      for (let k = 0; k < 6; k++) { px += RR(-12, 12); py += RR(-6, 6); L.push([px, py]); }
      g.lineStyle(2, 0x120a06, 0.85).beginPath().moveTo(L[0][0], L[0][1]); L.slice(1).forEach(q => g.lineTo(q[0], q[1])); g.strokePath();
      gl.lineStyle(1, 0xff6a1a, 0.5).beginPath().moveTo(L[0][0], L[0][1]); L.slice(1).forEach(q => gl.lineTo(q[0], q[1])); gl.strokePath();
    });
    S.tweens.add({ targets: gl, alpha: 0.35, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    // lanzas y escudos rotos
    const r = add(S.add.graphics().setDepth(a.y + 4));
    pts(8).forEach(([x, y], i) => {
      const X = a.x + x, Y = a.y + y;
      if (i % 2) { const an = RR(-0.5, 0.5), l = RR(14, 24); r.lineStyle(2, 0x5a3a1e, 1).lineBetween(X, Y, X + Math.cos(an) * l, Y + Math.sin(an) * l * 0.4); r.fillStyle(0x9aa0a8, 1).fillTriangle(X - 3, Y - 1, X + 1, Y - 3, X + 1, Y + 1); }
      else { r.fillStyle(0x6a1a1a, 1).fillEllipse(X, Y, 11, 7); r.lineStyle(1, 0xc8a040, 1).strokeEllipse(X, Y, 11, 7); r.lineStyle(1, 0x2a0a0a, 1).lineBetween(X - 2, Y - 3, X + 2, Y + 3); }
    });
    // los caídos: soldados de Valcairn y algún demonio
    const caidos = [['g_templar', 1], ['g_lancer', 1], ['g_archer', 1], ['g_templar', 1], ['g_lancer', 1], ['demonio_menor', 0], ['demonio_garra', 0], ['demonio_lancero', 0]];
    pts(caidos.length).forEach(([x, y], i) => {
      const [base, humano] = caidos[i], m = muerto(S, base); if (!m) return;
      const sp = add(S.add.sprite(a.x + x, a.y + y, m[0], m[1]).setOrigin(0.5, 0.62).setScale(humano ? 1.2 : 1.1).setFlipX(rnd() < 0.5).setDepth(a.y + y - 8));
      sp.setTint(humano ? 0xa89a92 : 0x7a5a52);
    });
    // los fuegos que todavía arden, con su humo
    const prender = () => {
      if (S._n17Restos !== T) return;
      const LL = window.CK_FUEGOS_VIVOS && CK_FUEGOS_VIVOS.LLAMA; if (!LL || !S.textures.exists(LL)) return;
      pts(4).forEach(([x, y], i) => {
        const s = add(S.add.sprite(a.x + x, a.y + y, LL).setOrigin(0.5, 1).setScale(RR(0.55, 0.9)).setDepth(a.y + y));
        s.play({ key: LL, startFrame: i % 8 }); s.anims.timeScale = RR(0.8, 1.2); T.fuegos.push(s);
      });
    };
    if (window.CK_FUEGOS_VIVOS && CK_FUEGOS_VIVOS.LLAMA && S.textures.exists(CK_FUEGOS_VIVOS.LLAMA)) prender();
    else if (window.CK_FUEGOS_VIVOS && CK_FUEGOS_VIVOS.cargar) CK_FUEGOS_VIVOS.cargar(S).then(prender).catch(() => {});
  };
  const quitarRestos = S => {
    const T = S._n17Restos; if (!T) return;
    T.objs.forEach(o => { try { S.tweens.killTweensOf(o); o.destroy(); } catch (e) {} });
    S._n17Restos = null;
  };
  if (window.CK_LUZ && window.CK_LUZ.fuente) window.CK_LUZ.fuente((S, out) => {
    const T = S._n17Restos; if (!T) return;
    const t = S.time ? S.time.now : 0;
    T.fuegos.forEach((s, i) => { if (s.active) out.push({ x: s.x, y: s.y - 10, c: [255, 120, 50], r: 52, f: 0.8 + 0.2 * Math.sin(t / 150 + i) }); });
  });

  // ================================================================== cada cuadro
  const u0 = P.update;
  P.update = function () {
    const r = u0.apply(this, arguments);
    try {
      const S = this;
      if (!S.player || !S.gameStarted) return r;
      const z = zona(S);
      if (z === MAZMORRA && S.enemies && (S._n17F = (S._n17F || 0) + 1) % 2 === 0 && S.enemies.getChildren().some(e => e.active && !e.isDead && e.type === BRUJO)) rojo(S);
      // (se arman 1 s después de entrar: antes la grilla de lo caminable todavía no está y no encuentra lugar)
      if (conRestos(S)) {
        if (!S._n17Restos || S._n17Restos.a !== (S.currentInterior && S.currentInterior.area)) {
          if (!S._n17RestosT) S._n17RestosT = S.time.now + 1000; else if (S.time.now > S._n17RestosT) { S._n17RestosT = 0; restos(S); }
        }
      } else { S._n17RestosT = 0; if (S._n17Restos) quitarRestos(S); }
      // los humos de los fuegos del campo
      const T = S._n17Restos;
      if (T && T.fuegos.length && S.time.now > (T.humo || 0)) {
        T.humo = S.time.now + R(260, 520);
        const s = T.fuegos[Math.floor(Math.random() * T.fuegos.length)];
        if (s && s.active) {
          const c = S.add.circle(s.x + R(-3, 3), s.y - 16, R(3, 5), 0x3a302c, 0.45).setDepth(s.depth + 1);
          S.tweens.add({ targets: c, y: c.y - R(30, 55), x: c.x + R(4, 16), scale: R(2, 3), alpha: 0, duration: R(1800, 2800), onComplete: () => c.destroy() });
        }
      }
    } catch (e) { if (!P._n17Err) { P._n17Err = 1; console.warn('[notas 17]', e); } }
    return r;
  };

  window.CK_NOTAS17 = { HAY, ALIAS, mudos, musica: (S, t) => { S._n17Musica = t || null; }, restos, quitarRestos, libre };
})();
