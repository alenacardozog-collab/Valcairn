'use strict';
/* El medallón de Gorak y el hombre lobo (24/11, pedido del dueño: "me hace falta la subtrama que nos hace ir a la mazmorra de
   Garra Negra"). Capítulo 2, entre la batalla del Capitán Bruno (paso 4) y el Pueblo Orco (paso 5 → Gorak abre el portón).
   Va en story.flags.lb (el paso de la subtrama), flags.medallon (lo tiene), flags.estandarte, flags.lbc ('fuerza' si se
   eligió ir sin el medallón) y flags.lbl (los lugares limpios por la fuerza).
    1  Bruno cae herido: los soldados lo llevan al castillo y el héroe va con ellos (ck_batalla_orca.js v3 llama a
       CK_LOBO.trasBatalla). En la enfermería del Patio de Armas, el Padre Oswin lo cura; llega GORAK, su informante, y le
       da al héroe el MEDALLÓN de los mensajeros del Caudillo ("con esto los orcos te toman por uno de los suyos").
    2  Salen al patio del castillo con Bruno, que se va a ver al Rey. El héroe: "Necesito un descanso…".
    3  La Taberna del Roble, de noche: los del Capítulo 1 (Juana, Nina, Don Rufino) le agradecen, brindis, payada; en la mesa
       del rincón, un forastero con capucha. A la mañana el medallón no está.
    4  El tabernero: anoche durmió un forastero; Doña Rosa lo vio salir al alba: un lobo en dos patas con algo que brillaba.
    5  Pistas en la aldea y en el Camino (una lavandera y el soldado del puente) y el Capitán Bruno en el patio del castillo:
       noticias de un intruso de los hombres bestia visto en San Roque; "¡esperá, una cosa más!": el ESTANDARTE de la guardia
       de la frontera.
    6  San Roque: un aldeano lo vio pasar recién, con hocico y algo en las patas; se fue para el camino de la frontera.
       (Sin el estandarte, el paso del este del Camino está cerrado desde la batalla.)
    7  El campamento del Bosque de la Frontera: una silueta con capucha camina hacia el portón, se revela (el hombre lobo),
       salta la empalizada; los guardias frenan al héroe hasta ver el estandarte.
    8  Tierras Orcas: el lobo cruza corriendo y se va al norte; seis orcos atacan.
    9  LA ELECCIÓN: al norte, el Claro de las Bestias (la misión del medallón); al este, el Sendero Orco por la fuerza. Antes de
       ir al este sale un aviso: si seguís, no hay misión del medallón.
   10  El Claro: el lobo entra a la cueva; los orcos que te seguían llegan; un rugido y la manada se tira sobre los orcos;
       después la manada va por vos. Limpio → 11.
   11  Las Galerías: el lobo corre y se pierde en la oscuridad → 12: la cueva como siempre (Urso, la llave, Garra Negra).
   12  La Fosa: vencido Garra Negra (y Urso libre), el lobo sale temblando de atrás del nido y devuelve el medallón → 13.
   13  Con el medallón: en el Sendero, las Afueras y el Pueblo los orcos no atacan (te miran, alguno dice algo). Gorak.
   20  Por la fuerza: el Sendero, las Afueras y el Pueblo tienen su tropa y no se sigue hasta limpiar cada uno. Gorak.
   Los dos caminos se juntan en Gorak (paso 5 → 6) y siguen al Patio de la Fortaleza como siempre. Urso se puede liberar
   igual por la fuerza, pero sin el lobo ni el medallón.
   Partidas viejas en el paso 5 (después de la batalla, sin esta subtrama): arrancan en el 1 (volver a la enfermería).
   (24/11, v2, nota 46 de notas_para_corregir (7).json: "acá aparecen más bestias y los hombres oso son más grandes que los
   lobos"): en la escena del Claro salen ocho bestias (tres hombres oso, tres lobos y dos huargos) y los osos se ven más grandes
   que los lobos (también cuando pasan a pelear).
   Inventario (M · Inventario): el medallón y el estandarte. Pruebas: los momentos están en F4 (ck_pruebas_eventos.js v9).
   Va después de ck_final.js. Borrar su línea de index.html lo saca (el capítulo vuelve a ir directo al Pueblo Orco).
   (25/11, v3, nota 8 del dueño: "el orco traidor… arregla su modelo como rojo anaranjado desaturado"): Gorak llega con su piel
   nueva (CK_GORAK, de ck_notas_arreglos_11.js). */
/* (29/11) los soldados son de Valcairn. */
(function () {
  if (typeof MainGameScene === 'undefined' || typeof STORY_NPCS === 'undefined' || !window.CK_ESCENA) return;
  const P = MainGameScene.prototype, E = window.CK_ESCENA;

  // ------------------------------------------------------------------ lugares
  const ZT = 'ed_taberna_2.main', ZC = 'ed_camino_al_castillo.main', ZPC = 'castle.courtyard', ZE = 'castle.training';
  const ZSR = 'ed_san_roque.main', ZB = 'ed_bosque_de_la_frontera.main', ZTI = 'ed_tierras_orcas.main', ZCL = 'ed_claro_de_las_bestias.main';
  const ZGA = 'ed_cueva_galerias.main', ZFO = 'ed_cueva_fosa.main', ZSE = 'ed_sendero_orco.main', ZAF = 'ed_afueras_orcas.main', ZPU = 'ed_pueblo_orco.main';
  const ORCOS_Z = [ZSE, ZAF, ZPU];
  const NOMBRE_Z = { [ZSE]: 'el Sendero Orco', [ZAF]: 'las Afueras', [ZPU]: 'el Pueblo Orco' };
  const LIMPIO_Z = { [ZSE]: 'El Sendero Orco quedó limpio', [ZAF]: 'Las Afueras quedaron limpias', [ZPU]: 'El Pueblo Orco quedó limpio' };
  const GUERRA_Z = { [ZSE]: '¡EL SENDERO EN PIE DE GUERRA!', [ZAF]: '¡LAS AFUERAS EN PIE DE GUERRA!', [ZPU]: '¡EL PUEBLO EN PIE DE GUERRA!' };
  // coordenadas de cada mapa (pies)
  const L = {
    enf: { cama: [462, 472], bruno: [462, 468], oswin: [432, 448], heroe: [506, 470], soldado: [548, 430], gorak0: [880, 300], gorak: [520, 436],
      salida: [[580, 456], [640, 380], [860, 300]] },
    patio: { heroe: [52, 268], bruno: [86, 262], medio: [380, 400], arriba: [462, 196], bruno5: [560, 400] },
    tab: { fiesta: [252, 200], cama: [419, 150] },
    aldea: [530, 505], puente: [1070, 432],
    roque: [628, 700],
    bosque: { heroe: [800, 400], sombra0: [860, 330], sombra: [985, 300], salto0: [1002, 290], salto1: [1112, 282], lejos: [1270, 300], porton: [990, 428] },
    tierras: { lobo: [[300, 470], [560, 470], [700, 380], [740, 200], [762, 40]], orcos: [[880, 140], [760, 112], [620, 72], [870, 252], [700, 300], [470, 64],
      [800, 210], [660, 190], [545, 110], [930, 200]] },   // (v3, nota 17) cuatro más
    claro: { heroe: [1120, 640], lobo: [[1060, 600], [820, 480], [470, 330], [344, 250]], orcos: [[1200, 730], [1262, 718], [1232, 760], [1172, 760], [1292, 752],
      [1140, 722], [1322, 734], [1262, 784]],   // (v3, nota 18) ocho orcos (antes cinco)
      // (v2, nota 46) más bestias: tres hombres oso, tres lobos y dos huargos
      bestias: [[760, 440, 'werewolf'], [690, 470, 'werewolf'], [820, 400, 'werebear'], [640, 420, 'warg'], [740, 490, 'werebear'], [600, 470, 'werewolf'],
        [870, 455, 'werebear'], [705, 385, 'warg']] },
    galerias: { lobo: [[1110, 620], [940, 660]] },
    fosa: { nido: [405, 330], detras: [440, 296] },
    // los que miran (con el medallón) y la tropa (por la fuerza), en cada mapa orco
    orcos: {
      [ZSE]: { mira: [[250, 380], [700, 160], [760, 380]], tropa: [['orc', 250, 380], ['orc', 700, 160], ['orc_armored', 760, 380], ['warg', 330, 150], ['orc', 560, 300], ['orc_armored', 640, 420], ['orc_elite', 840, 250]] },
      [ZAF]: { mira: [[300, 300], [640, 260], [700, 420]], tropa: [['orc', 300, 300], ['orc', 640, 260], ['orc_armored', 700, 420], ['warg', 470, 170], ['orc_elite', 820, 200], ['orc_armored', 560, 360], ['orc', 420, 420], ['orc_rider', 760, 300]] },
      [ZPU]: { mira: [[300, 230], [620, 280], [700, 160]], tropa: [['orc', 300, 230], ['orc', 620, 280], ['orc_armored', 520, 380], ['orc_armored', 700, 160], ['orc_elite', 640, 340], ['orc', 420, 300], ['orc_elite', 760, 260], ['warg', 380, 420], ['orc_armored', 560, 200]] }
    }
  };

  // ------------------------------------------------------------------ utilidades
  const DIA = 300000;
  const st = S => (S && S._gameMode === 'campaign' && S.story) || null;
  const fl = s => (s.flags = s.flags || {});
  const c2 = s => (s && s.flags && s.flags.c2) || 0;
  const lb = s => (s && s.flags && s.flags.lb) || 0;
  const activa = s => !!s && c2(s) === 5 && lb(s) > 0;
  const zona = S => (S && S.currentZoneKey && S.currentZoneKey()) || '';
  const area = S => (S.currentInterior ? S.currentInterior.area : { x: 0, y: 0 });
  const esperar = ms => new Promise(r => setTimeout(r, ms));
  const hasta = async (fn, ms = 8000) => { const t0 = performance.now(); while (!fn() && performance.now() - t0 < ms) await esperar(100); return fn(); };
  const enZona = (S, z) => zona(S) === z && !S._doorTransition;
  const son = (k, v, o) => { try { return typeof sfx !== 'undefined' && sfx.fx(k, v, o); } catch (e) { return false; } };
  const vivo = e => e && e.active && !e.isDead;
  const nombre = S => { const h = (typeof HEROES !== 'undefined' && HEROES[S.playerHero]) || { name: 'forastero' }; return h.name.charAt(0) + h.name.slice(1).toLowerCase(); };
  const ella = S => S.playerHero === 'swordsman';
  const g = (S, m, f) => (ella(S) ? f : m);
  const hora = (S, p, sig) => { const d = S.dayClock || 0; S.dayClock = (Math.floor(d / DIA) + (sig ? 1 : 0)) * DIA + p * DIA; };
  const pies = S => { const b = S.player && S.player.body; return b ? { x: b.center.x, y: b.bottom } : { x: S.player.x, y: S.player.y }; };
  const poner = (S, x, y) => { try { const a = area(S); S._areaSwitchHold = false; if (S.placePlayerFeetAt) S.placePlayerFeetAt(a.x + x, a.y + y); else S.player.body.reset(a.x + x, a.y + y); } catch (e) {} };
  const mirar = (S, izq) => { try { S.player.setFlipX(!!izq); S.facingDirection = izq ? 'left' : 'right'; S.facingV = null; } catch (e) {} };
  const guardar = S => { try { S.saveStory && S.saveStory(); } catch (e) {} };
  const objetivo = S => { try { S.updateObjective && S.updateObjective(); } catch (e) {} };
  const paso = (S, n, aviso) => {
    const s = st(S); if (!s) return;
    fl(s).lb = n; guardar(S); objetivo(S);
    if (aviso && S.player) { son('quest_done', 0.6) || son('book_clasp', 0.6); S.createFloatingText(S.player.x, S.player.y - 64, '✦ NUEVO OBJETIVO ✦', 0xfde68a); }
  };
  /** Un personaje para la escena con los pies en (x, y) del área: las hojas de 100 px tienen los pies al 60 % del cuadro. */
  const act = (S, key, x, y, o = {}) => {
    if (!S.textures.exists(key)) key = o.otra && S.textures.exists(o.otra) ? o.otra : 'npc1_villager';
    const sp = E.actor(S, key, x, y, Object.assign({ escala: 1.3 }, o));
    try { const fr = S.textures.getFrame(key, 0); if (fr && fr.width >= 64) sp.setOrigin(0.5, 0.6); } catch (e) {}
    sp.setDepth(sp.y);
    (S._lbObjs = S._lbObjs || []).push(sp);
    return sp;
  };
  // (se cortan sus tweens antes de borrarlos: un caminar que termina sobre un sprite borrado rompe el juego)
  const limpiarObjs = S => { (S._lbObjs || []).forEach(o => { try { S.tweens.killTweensOf(o); if (o && o.destroy) o.destroy(); } catch (e) {} }); S._lbObjs = []; };
  const hoja = (S, t) => (S.textures.exists(t + '_idle') ? t : 'werewolf');
  /** Correr una escena (franjas, sin HUD); si se corta, devuelve false. */
  const escena = (S, fn) => E.correr(S, async () => { try { await fn(); } catch (e) { console.warn('[lobo]', e); } });
  /** Un salto en arco (de a hasta b, alto h) para un sprite. */
  const salto = (S, sp, bx, by, h, ms) => new Promise(r => {
    const a = area(S), x0 = sp.x, y0 = sp.y, x1 = a.x + bx, y1 = a.y + by, o = { t: 0 };
    S.tweens.add({ targets: o, t: 1, duration: ms, ease: 'Sine.easeInOut', onUpdate: () => { sp.setPosition(x0 + (x1 - x0) * o.t, y0 + (y1 - y0) * o.t - Math.sin(Math.PI * o.t) * h); sp.setDepth(y0 + (y1 - y0) * o.t + 40); }, onComplete: r });
  });
  const temblar = (S, sp, ms) => S.tweens.add({ targets: sp, x: sp.x + 1.5, duration: 60, yoyo: true, repeat: Math.round(ms / 120) });
  const desvanecer = (S, sp, ms = 500) => new Promise(r => { if (!sp || !sp.active) return r(); S.tweens.add({ targets: sp, alpha: 0, duration: ms, onComplete: () => { try { S.tweens.killTweensOf(sp); sp.destroy(); } catch (e) {} r(); } }); });
  const caminos = async (S, sp, pts, vel) => { for (const p of pts) await E.caminar(S, sp, p[0], p[1], vel); };

  // ------------------------------------------------------------------ cartel negro
  const negro = (lineas, ms = 2300) => new Promise(r => {
    let el = document.getElementById('ck-lb-negro');
    if (!el) {
      el = document.createElement('div'); el.id = 'ck-lb-negro';
      el.style.cssText = 'position:fixed;inset:0;z-index:99980;background:#050302;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .9s;pointer-events:none';
      el.innerHTML = '<div style="font-family:\'CK Grenze\',Georgia,serif;color:#e8d8b0;font-size:clamp(18px,2.6vw,30px);text-align:center;line-height:1.5;max-width:80%;text-shadow:0 2px 0 #000;transition:opacity .7s"></div>';
    }
    const host = document.fullscreenElement || document.body; if (el.parentElement !== host) host.appendChild(el);
    const t = el.firstChild; t.textContent = '';
    requestAnimationFrame(() => { el.style.opacity = '1'; });
    (async () => {
      await esperar(900);
      for (const l of lineas) { t.style.opacity = '0'; t.textContent = l; await esperar(60); t.style.opacity = '1'; await esperar(ms); t.style.opacity = '0'; await esperar(700); }
      r(() => { el.style.opacity = '0'; });
    })();
  });

  // ------------------------------------------------------------------ el medallón y el estandarte (dibujos de píxel)
  const pintarMedallon = (g, k) => {
    const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x * k, y * k, w * k, h * k); };
    // la tira de cuero
    r(2, 0, 1, 1, '#4a2e1a'); r(3, 1, 1, 1, '#4a2e1a'); r(4, 2, 1, 1, '#4a2e1a'); r(7, 0, 1, 1, '#4a2e1a'); r(6, 1, 1, 1, '#4a2e1a'); r(5, 2, 1, 1, '#4a2e1a');
    // el disco de bronce con borde
    r(3, 3, 4, 1, '#2a1a08'); r(2, 4, 6, 1, '#2a1a08'); r(1, 5, 8, 4, '#2a1a08'); r(2, 9, 6, 1, '#2a1a08'); r(3, 10, 4, 1, '#2a1a08');
    r(3, 4, 4, 1, '#f0c050'); r(2, 5, 6, 4, '#c8902c'); r(3, 9, 4, 1, '#9a6418'); r(2, 5, 2, 2, '#ffe08a');
    // la piedra roja (el ojo del Caudillo) y un colmillo colgando
    r(4, 6, 2, 2, '#a01818'); r(4, 6, 1, 1, '#ff6a5a');
    r(4, 11, 2, 1, '#e8e0c8'); r(4, 12, 1, 1, '#e8e0c8'); r(5, 11, 1, 1, '#b8ae98');
  };
  const pintarEstandarte = (g, k) => {
    const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x * k, y * k, w * k, h * k); };
    r(1, 0, 1, 18, '#5a3a1e'); r(0, 0, 3, 1, '#d8b050');
    r(2, 1, 9, 10, '#3a0c0c'); r(2, 2, 8, 8, '#8a1c1c'); r(3, 2, 1, 8, '#a8302a');
    r(4, 4, 5, 1, '#e0b040'); r(4, 3, 1, 1, '#e0b040'); r(6, 3, 1, 1, '#e0b040'); r(8, 3, 1, 1, '#e0b040'); r(4, 5, 5, 2, '#c89028');
    r(2, 10, 3, 2, '#8a1c1c'); r(7, 10, 3, 2, '#8a1c1c'); r(2, 12, 2, 1, '#8a1c1c'); r(8, 12, 2, 1, '#8a1c1c');
  };
  const tex = (S, k, w, h, fn) => { if (S.textures.exists(k)) return k; const t = S.textures.createCanvas(k, w, h); fn(t.getContext(), 1); t.refresh(); return k; };
  const texMedallon = S => tex(S, 'ck_lb_medallon', 10, 13, pintarMedallon);
  const texEstandarte = S => tex(S, 'ck_lb_estandarte', 12, 18, pintarEstandarte);
  const icono = (w, h, fn) => { try { const c = document.createElement('canvas'); c.width = w * 4; c.height = h * 4; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; fn(x, 4); return c.toDataURL(); } catch (e) { return ''; } };
  const ICONO = { medallon: icono(10, 13, pintarMedallon), estandarte: icono(12, 18, pintarEstandarte) };
  /** El objeto vuela de (x, y) del mundo al héroe y queda el cartelito. */
  const dar = (S, k, x, y, texto) => new Promise(r => {
    son('chest_open', 0.5) || son('coin', 0.7);
    const o = S.add.image(x, y - 26, k).setScale(2.2).setDepth(29000);
    S.tweens.add({ targets: o, y: y - 46, duration: 360, ease: 'Sine.easeOut', yoyo: false, onComplete: () => {
      S.tweens.add({ targets: o, x: S.player.x, y: S.player.y - 20, scale: 1.2, duration: 520, ease: 'Sine.easeIn', onComplete: () => {
        o.destroy(); son('coin', 0.8, { rate: 1.3 });
        S.createFloatingText(S.player.x, S.player.y - 52, texto, 0xfde68a); r();
      } });
    } });
  });

  // ------------------------------------------------------------------ viajes (con el cartel negro delante)
  const irCastillo = async (S, donde) => {
    S._lbViaje = true;
    try {
      S._doorTransition = false;
      S.ckEntrar('camino_al_castillo', { x: 1189, y: 432 });
      await hasta(() => enZona(S, ZC));
      await esperar(250);
      S.switchInteriorArea('courtyard');
      await hasta(() => enZona(S, ZPC));
      if (donde === 'training') { await esperar(250); S.switchInteriorArea('training'); await hasta(() => enZona(S, ZE)); }
      await esperar(300);
    } finally { S._lbViaje = false; }
  };

  // ================================================================== 1. de la batalla a la enfermería
  const trasBatalla = S => {
    const s = st(S); if (!s) return false;
    (async () => {
      fl(s).lb = 1; guardar(S); objetivo(S);
      await E.dialogo(S, 'Soldado de Valcairn', [
        'Lo sacamos a tiempo. El Capitán va a vivir… pero esa flecha negra no era orca: era de ballesta, de las nuestras.',
        '¡Hay que llevarlo al castillo, ya! ¡Vení con nosotros!'
      ], 'g_templar_idle');
      const soltar = await negro(['Los soldados cargan al Capitán Bruno de vuelta al castillo.', 'Esa noche, en la enfermería del Patio de Armas…']);
      hora(S, 0.7, false);
      await irCastillo(S, 'training');
      soltar();
      if (enZona(S, ZE) && lb(st(S)) === 1) enfermeria(S);
    })();
    return true;
  };
  // el Bruno de siempre (el del Patio de Armas) no está mientras tanto: herido, en el patio o en camino
  const brunoFuera = s => activa(s) && lb(s) >= 1 && lb(s) <= 5;
  const ocultarCapitan = S => {
    const a = area(S);
    const lejos = sp => !sp || Math.hypot(sp.x - (a.x + 548), sp.y - (a.y + 214)) > 40;
    (a.actors || []).forEach(t => { if (t.sprite && /g_knight/.test(t.sprite.texture.key) && !lejos(t.sprite)) { t.sprite.setVisible(false); t._lbOculto = true; t.lines = []; } });
    S.children.list.forEach(o => { if (o.type === 'Sprite' && o.texture && /g_knight/.test(o.texture.key) && !lejos(o) && !(S._lbObjs || []).includes(o)) o.setVisible(false); });
  };

  const enfermeria = S => {
    if (S._lbEsc) return; S._lbEsc = true;
    const h = nombre(S), Q = L.enf;
    escena(S, async () => {
      ocultarCapitan(S);
      poner(S, Q.heroe[0], Q.heroe[1]); mirar(S, true);
      S.cameras.main.fadeIn(900, 0, 0, 0);
      const cama = S.add.rectangle(area(S).x + Q.cama[0], area(S).y + Q.cama[1] - 4, 40, 12, 0x6a4a2a).setDepth(area(S).y + Q.cama[1] - 8); S._lbObjs = [cama];
      const manta = S.add.rectangle(area(S).x + Q.cama[0] + 4, area(S).y + Q.cama[1] - 6, 26, 8, 0xd8cca8).setDepth(area(S).y + Q.cama[1] - 7); S._lbObjs.push(manta);
      const bruno = act(S, 'g_knight_idle', Q.bruno[0], Q.bruno[1], { escala: 1.2, anim: 'g_knight' });
      bruno.setAngle(-84).setTint(0xe8c0b0);
      const oswin = act(S, 'g_priest_idle', Q.oswin[0], Q.oswin[1], { escala: 1.2, anim: 'g_priest', otra: 'npc6_villager' });
      const sold = act(S, 'g_lancer_idle', Q.soldado[0], Q.soldado[1], { escala: 1.2, anim: 'g_lancer', flip: true });
      await E.camara(S, Q.cama[0] + 30, Q.cama[1] - 30, 700);
      await esperar(500);
      await E.dialogo(S, 'Padre Oswin', ['La flecha salió limpia, gracias a los dioses.', 'Con reposo, en unos días vuelve a levantar la espada, Capitán.'], 'g_priest_idle');
      await E.dialogo(S, 'Capitán Bruno', ['Unos días… Grushak no me va a esperar unos días, Padre.'], 'g_knight_idle');
      // llega Gorak
      [0, 380, 760].forEach(t => setTimeout(() => son('step_stone1', 0.6, { rate: 0.8 }), t));
      const GK = window.CK_GORAK;
      const gorak = act(S, GK ? GK.tex(S) : 'orc_idle', Q.gorak0[0], Q.gorak0[1], { escala: 1.45, anim: GK ? GK.anim(S) : 'orc', flip: true });
      gorak.setAlpha(0); S.tweens.add({ targets: gorak, alpha: 1, duration: 400 });
      E.globo(S, sold, '¡Un orco! ¡A las armas!', 1800);
      son('ck_paso_armadura', 0.5);
      await E.caminar(S, gorak, 640, 380, 70);
      await E.camara(S, 500, 430, 600);
      await E.dialogo(S, 'Capitán Bruno', ['¡Quietos! ¡Bajen las lanzas! Gorak es de los míos.'], 'g_knight_idle');
      await E.caminar(S, gorak, Q.gorak[0], Q.gorak[1], 60);
      gorak.setFlipX(true);
      await E.dialogo(S, 'Gorak', ['Me enteré en el camino, Capitán. Una flecha negra… de ballesta humana. Alguien de tu lado te quiere muerto.'], 'orc_idle');
      await E.dialogo(S, 'Capitán Bruno', [
        `${h}, éste es Gorak. Lo echaron de su clan por no querer quemar aldeas.`,
        'Hace meses que me cuenta lo que pasa del otro lado de la frontera. Sin él, esa batalla la perdíamos en el primer día.'
      ], 'g_knight_idle');
      await E.dialogo(S, 'Gorak', [
        'Grushak se encerró en su fortaleza. Por la fuerza no vas a llegar ni al portón: el Sendero y el Pueblo están llenos de guerreros.',
        'Pero con esto, sí. Es el medallón de los mensajeros del Caudillo. El orco que lo ve, te toma por uno de los suyos.'
      ], 'orc_idle');
      await dar(S, texMedallon(S), gorak.x, gorak.y - 20, '+ MEDALLÓN DE GORAK');
      fl(st(S)).medallon = true; guardar(S);
      await E.dialogo(S, 'Gorak', ['No lo pierdas. Y no lo muestres de este lado del muro: acá, un orco con medallón es un orco muerto.', 'Te espero en el Pueblo Orco, al lado del corral. Yo te abro el portón del norte.'], 'orc_idle');
      E.caminar(S, gorak, Q.gorak0[0], Q.gorak0[1], 80).then(() => desvanecer(S, gorak, 300));
      await esperar(900);
      await E.dialogo(S, 'Capitán Bruno', ['Ayudame a salir de esta carpa. Necesito aire… y tengo que ver al Rey.'], 'g_knight_idle');
      S.tweens.add({ targets: bruno, angle: 0, duration: 500 });
      await esperar(600);
      bruno.clearTint().setTint(0xf0d8d0);
      E.globo(S, oswin, 'Despacio, Capitán…', 1600);
      const va = caminos(S, bruno, Q.salida, 46);
      await esperar(1400);
      S.cameras.main.fadeOut(1400, 0, 0, 0);
      await Promise.race([va, esperar(1500)]);
    }).then(async ok => {
      limpiarObjs(S); S._lbEsc = false;
      if (!ok || !st(S)) return;
      paso(S, 2);
      S._lbViaje = true;
      try { S.switchInteriorArea('courtyard'); await hasta(() => enZona(S, ZPC)); await esperar(300); } finally { S._lbViaje = false; }
      if (enZona(S, ZPC) && lb(st(S)) === 2) salida(S);
    });
  };

  // ================================================================== 2. salir del castillo con Bruno
  const salida = S => {
    if (S._lbEsc) return; S._lbEsc = true;
    const h = nombre(S), Q = L.patio;
    escena(S, async () => {
      poner(S, Q.heroe[0], Q.heroe[1]); mirar(S, false);
      S.cameras.main.fadeIn(900, 0, 0, 0);
      const bruno = act(S, 'g_knight_idle', Q.bruno[0], Q.bruno[1], { escala: 1.2, anim: 'g_knight' });
      bruno.setTint(0xf0d8d0);
      await esperar(700);
      E.caminar(S, bruno, Q.medio[0], Q.medio[1], 46);
      await E.camara(S, Q.medio[0], Q.medio[1] - 20, 2200);
      await esperar(1200);
      bruno.setFlipX(true);
      await E.dialogo(S, 'Capitán Bruno', [
        'Hasta acá llego. Voy a ver al Rey: alguien de este castillo disparó esa flecha, y quiero saber quién.',
        'Vos andá a descansar a la taberna de la aldea. Mañana, con el medallón al cuello, cruzás la frontera.',
        `Y ${h}… gracias por no dejarme tirado ahí afuera.`
      ], 'g_knight_idle');
      const sube = E.caminar(S, bruno, Q.arriba[0], Q.arriba[1], 50).then(() => desvanecer(S, bruno, 400));
      await Promise.race([sube, esperar(5000)]);
      await E.camara(S, Q.heroe[0] + 60, Q.heroe[1] - 20, 900);
      await E.globo(S, S.player, 'Necesito un descanso…', 2400, 44);
      S.cameras.main.fadeOut(1300, 0, 0, 0);
      await esperar(1400);
    }).then(async ok => {
      limpiarObjs(S); S._lbEsc = false;
      if (!ok || !st(S)) return;
      paso(S, 3);
      festejo(S, true);
    });
  };

  // ================================================================== 3. la taberna: la fiesta y el medallón que no está
  const GENTE = [
    // [hoja, x, y, mira a la izquierda, quién]
    ['npc7_villager', 222, 178, false, 'mirta'], ['npc6_villager', 278, 150, true, 'anselmo'],
    ['npc14_villager', 198, 122, false, 'juana'], ['npc13_villager', 226, 122, false, 'rufino'], ['npc4_villager', 256, 122, false, 'nina'],
    ['npc12_villager', 284, 122, true, 'd'], ['npc11_villager', 292, 152, true, 'e'], ['npc3_villager', 176, 156, false, 'tabernero'],
    ['npc1_villager', 330, 208, true, 'capucha']
  ];
  const festejo = async (S, viaje) => {
    if (S._lbEsc) return; S._lbEsc = true;
    let soltar = null;
    if (viaje || !enZona(S, ZT)) {
      soltar = await negro(['Esa noche, en la Taberna del Roble…'], 2000);
      S._lbViaje = true;
      try { S._doorTransition = false; S.ckEntrar('taberna_2', { x: L.tab.fiesta[0], y: L.tab.fiesta[1] }); await hasta(() => enZona(S, ZT)); await esperar(300); } finally { S._lbViaje = false; }
    }
    hora(S, 0.72, false);
    try { window.CK_TABERNA_VIVA && CK_TABERNA_VIVA.desarmar(S); } catch (e) {}
    if (S._ckRosa && S._ckRosa.active) S._ckRosa.setVisible(false);
    const quien = {}, todos = [];
    GENTE.forEach(([t, x, y, izq, id]) => { const sp = act(S, t, x, y, { escala: 1.3, flip: izq }); quien[id] = sp; if (id !== 'capucha') todos.push(sp); });
    if (quien.capucha) quien.capucha.setTint(0x30303c);
    const saltito = (sp, d = 0) => S.time.delayedCall(d, () => sp.active && S.tweens.add({ targets: sp, y: sp.y - 4, duration: 120, yoyo: true, ease: 'Sine.easeOut' }));
    const h = nombre(S);
    const ok = await escena(S, async () => {
      poner(S, L.tab.fiesta[0], L.tab.fiesta[1]); mirar(S, false);
      if (soltar) { soltar(); soltar = null; }
      S.cameras.main.fadeIn(1200, 0, 0, 0);
      await E.camara(S, 252, 160, 600);
      son('ck_jarras', 0.5);
      await esperar(700);
      await E.globo(S, quien.mirta, `¡Llegó ${g(S, 'el que nos trajo', 'la que nos trajo')} a los nuestros!`, 2200);
      await E.globo(S, quien.juana, '¡Gracias por sacarme de esa luz verde!', 2200);
      await E.globo(S, quien.rufino, 'Las ovejas también te mandan saludos.', 2100);
      E.globo(S, quien.nina, '¡Yo ya no le tengo miedo a la niebla!', 2000); saltito(quien.nina);
      await esperar(1600);
      await E.dialogo(S, 'Tabernero', [
        '¡Levanten las jarras, que esta noche invita la casa!',
        `Por ${h}, que le sacó la niebla al norte y nos devolvió a Juana, a Nina y a Don Rufino.`,
        'Y vos quedate: la cama de arriba es tuya, que mañana es otro día.'
      ], 'npc3_villager');
      son('ck_jarras', 0.8);
      todos.forEach((sp, i) => { saltito(sp, i * 60); S.time.delayedCall(i * 80, () => E.globo(S, sp, i % 3 === 0 ? '¡Salud!' : i % 3 === 1 ? `¡Por ${h}!` : '¡Salud, salud!', 1700)); });
      S.cameras.main.shake(260, 0.0025);
      await esperar(2300);
      await E.globo(S, quien.anselmo, '¡Silencio, que voy a payar!', 1700);
      await E.globo(S, quien.anselmo, 'Bajó del norte la niebla con su nigromante…', 2600);
      await E.globo(S, quien.anselmo, `…¡y ${h} le dio tal paliza que no volvió ni un instante!`, 2800);
      E.globo(S, quien.mirta, '¡Esa sí rimó, Anselmo!', 1800);
      todos.forEach((sp, i) => saltito(sp, i * 90));
      await esperar(1600);
      // en el rincón, alguien con capucha que no brinda con nadie
      await E.camara(S, 330, 190, 900);
      await esperar(500);
      S.tweens.add({ targets: quien.capucha, y: quien.capucha.y - 2, duration: 300, yoyo: true });
      await E.globo(S, quien.capucha, '…', 1700);
      await E.camara(S, 252, 160, 700);
      S.cameras.main.fadeOut(1400, 0, 0, 0);
      await esperar(1500);
    });
    const soltar2 = await negro(['Esa noche hubo música hasta tarde en la Taberna del Roble.', 'Y a la mañana siguiente…'], 2200);
    limpiarObjs(S);
    if (S._ckRosa && S._ckRosa.active) S._ckRosa.setVisible(true);
    hora(S, 0.08, true);
    const s = st(S);
    if (!s) { soltar2(); S._lbEsc = false; return; }
    fl(s).medallon = false; fl(s).lb = 4; guardar(S); objetivo(S);
    poner(S, L.tab.cama[0], L.tab.cama[1]); mirar(S, true);
    await esperar(300);
    soltar2();
    await escena(S, async () => {
      S.cameras.main.fadeIn(900, 0, 0, 0);
      await esperar(1100);
      son('ck_ropa', 0.6);
      await E.globo(S, S.player, '¿Eh?… ¿Y el medallón?', 2200, 44);
      S.createFloatingText(S.player.x, S.player.y - 52, '− MEDALLÓN DE GORAK', 0xfca5a5);
      son('door_locked', 0.5);
      await esperar(900);
      await E.globo(S, S.player, '¡No está! Anoche lo tenía colgado del cuello…', 2600, 44);
    });
    S._lbEsc = false;
    if (ok !== false) { son('quest_done', 0.5); S.createFloatingText(S.player.x, S.player.y - 64, '✦ NUEVO OBJETIVO ✦', 0xfde68a); }
  };

  // ================================================================== 4 a 6. las pistas, Bruno y San Roque
  const TAB = STORY_NPCS.find(n => n.id === 'tabernero');
  if (TAB && typeof TAB.lines === 'function') {
    const l0 = TAB.lines;
    TAB.lines = (s, hero) => {
      if (activa(s) && lb(s) === 4) return [
        '¿Tu medallón? Uy… Anoche durmió acá un forastero con capucha, el de la mesa del rincón. No habló con nadie.',
        'Doña Rosa lo vio salir al alba y casi se le cae la escoba: no era un hombre. Era un lobo… parado en dos patas.',
        'Llevaba algo que brillaba entre las garras. Salió para el lado del camino del castillo.',
        'Preguntá afuera: a esa hora ya andaba gente.'
      ];
      if (activa(s) && lb(s) >= 5 && lb(s) <= 7) return ['¿Y? ¿Encontraste al lobo? En cuarenta años de taberna, nunca me pagó un lobo… y éste tampoco pagó.'];
      return l0(s, hero);
    };
  }
  // la gente que vio algo (sólo en el paso 5) y el aldeano de San Roque (paso 6)
  const PISTAS = [
    { id: 'lb_lavandera', zona: 'village', x: L.aldea[0], y: L.aldea[1], tex: 'npc5_villager', name: 'La lavandera', cuando: 5,
      lines: ['¿Un lobo en dos patas? ¡Ay, sí! Al alba pasó corriendo por acá, para el lado del camino del castillo.', 'Llevaba algo colgando de la mano. Brillaba como una moneda nueva.'] },
    { id: 'lb_soldado', zona: ZC, x: L.puente[0], y: L.puente[1], tex: 'g_templar_idle', name: 'Soldado del puente', cuando: 5,
      lines: ['¿Algo raro? Al amanecer algo cruzó el puente sin hacer ruido. Pensé que era un perro grande.', 'Pero un perro no corre en dos patas. Subió hacia el castillo… El Capitán Bruno está en el patio: contale a él.'] },
    { id: 'lb_roque', zona: ZSR, x: L.roque[0], y: L.roque[1], tex: 'npc12_villager', name: 'Aldeano de San Roque', cuando: 6,
      lines: ['¡Ey, vos! ¿Viste eso? ¡Recién pasó algo corriendo por acá!', 'Tenía hocico, como un perro… pero corría en dos patas, y llevaba algo en las patas, apretado como un tesoro.',
        'Se fue para allá abajo: por el Camino y después al este, al camino de la frontera.'] }
  ];
  PISTAS.forEach(p => {
    STORY_NPCS.push({ id: p.id, x: p.x, y: p.y + 4, r: 40, name: p.name, face: p.tex, lines: () => p.lines,
      get zone() { const S = window.activeGameScene, s = st(S); return s && activa(s) && lb(s) === p.cuando ? p.zona : '-'; }, set zone(v) {} });
  });
  // el Capitán Bruno en el patio del castillo (paso 5)
  STORY_NPCS.push({ id: 'bruno_lb', x: L.patio.bruno5[0], y: L.patio.bruno5[1] + 4, r: 46, name: 'Capitán Bruno', face: 'g_knight_idle',
    get zone() { const S = window.activeGameScene, s = st(S); return s && activa(s) && lb(s) === 5 ? ZPC : '-'; }, set zone(v) {},
    lines: () => [
      '¿Dormiste algo? Yo tampoco. El hombro me arde como si la flecha siguiera ahí.',
      '(Le contás a Bruno lo del medallón y el lobo que caminaba en dos patas.)',
      '¿Un hombre lobo, robando como un ratero? …Esta mañana me llegaron noticias de un intruso de los hombres bestia.',
      'Lo vieron en el pueblo de arriba, en San Roque del Molle. Se sube por el camino del norte del Camino al Castillo.',
      'Si es el mismo, todavía lo podés alcanzar. Andá.'
    ] });
  const CAP = STORY_NPCS.find(n => n.id === 'captain');
  if (CAP) {
    const d = Object.getOwnPropertyDescriptor(CAP, 'zone'), z0 = d && d.get ? d.get : null;
    let zv = d && !d.get ? d.value : undefined;
    Object.defineProperty(CAP, 'zone', { configurable: true,
      get() { const s = st(window.activeGameScene); if (s && brunoFuera(s)) return '-'; return z0 ? z0.call(CAP) : zv; },
      set(v) { zv = v; } });
  }
  // los que hablan, dibujados
  const ponerPistas = S => {
    const s = st(S), z = zona(S); if (!s) return;
    PISTAS.forEach(p => { if (p.zona === z && activa(s) && lb(s) === p.cuando) { const sp = act(S, p.tex, p.x, p.y, { escala: z === 'village' ? 1.15 : S.currentInterior ? 1.3 : 1.15, anim: p.tex.replace(/_idle$/, '') }); if (p.tex === 'g_templar_idle') sp.setScale(1.2); } });
    if (z === ZPC && activa(s) && lb(s) === 5) { const b = act(S, 'g_knight_idle', L.patio.bruno5[0], L.patio.bruno5[1], { escala: 1.2, anim: 'g_knight', flip: true }); b.setTint(0xf0d8d0); S._lbBruno = b; }
  };
  // Bruno: "¡esperá, una cosa más!" y el estandarte
  const estandarte = S => {
    if (S._lbEsc) return; S._lbEsc = true;
    (async () => {
      const t0 = S.time.now, p0 = pies(S);
      await hasta(() => !S.dialogOpen && (Math.hypot(pies(S).x - p0.x, pies(S).y - p0.y) > 40 || S.time.now - t0 > 1600), 6000);
      const b = S._lbBruno;
      if (!enZona(S, ZPC) || !b || !b.active) { S._lbEsc = false; return; }
      await escena(S, async () => {
        await E.globo(S, b, '¡Esperá!', 1200);
        b.setFlipX(b.x > S.player.x);
        await E.dialogo(S, 'Capitán Bruno', ['Una cosa más.', 'Tomá: el estandarte de la guardia de la frontera. Con esto, los del paso te dejan cruzar sin preguntas.'], 'g_knight_idle');
        await dar(S, texEstandarte(S), b.x, b.y - 10, '+ ESTANDARTE DE LA GUARDIA');
        fl(st(S)).estandarte = true; guardar(S);
        await E.dialogo(S, 'Capitán Bruno', ['Por si acaso. Y buena suerte.'], 'g_knight_idle');
      });
      S._lbEsc = false;
      if (st(S) && fl(st(S)).estandarte) paso(S, 6, true);
    })();
  };

  // ================================================================== 7. el campamento: el lobo salta la empalizada
  const campamento = S => {
    if (S._lbEsc) return; S._lbEsc = true;
    const Q = L.bosque, h = nombre(S);
    escena(S, async () => {
      S.cameras.main.fadeOut(300, 0, 0, 0); await esperar(320);
      poner(S, Q.heroe[0], Q.heroe[1]); mirar(S, false);
      S.cameras.main.fadeIn(800, 0, 0, 0);
      const sombra = act(S, 'npc1_villager', Q.sombra0[0], Q.sombra0[1], { escala: 1.55 });
      sombra.setTint(0x26262e);
      await E.camara(S, 940, 360, 900);   // (el campamento y el portón)
      await E.globo(S, S.player, '…Esa capucha. La del rincón de la taberna.', 2200, 44);
      await E.caminar(S, sombra, Q.sombra[0], Q.sombra[1], 34);
      son('ck_ropa', 0.6);
      await E.globo(S, sombra, '…', 900);
      // se revela
      S.cameras.main.flash(220, 120, 110, 140);
      son('beast_growl', 0.9, { rate: 0.85 });
      const lobo = act(S, 'werewolf_idle', sombra.x - area(S).x, sombra.y - area(S).y, { escala: 1.45, anim: 'werewolf', flip: false });
      try { sombra.destroy(); } catch (e) {}
      S.cameras.main.shake(300, 0.004);
      S.createFloatingText(lobo.x, lobo.y - 50, '¡AÚÚÚ!', 0xfca5a5);
      son('warg_howl', 0.7) || son('ck_f_garra_aullido', 0.6);
      await esperar(700);
      S.createFloatingText(lobo.x - 20, lobo.y - 70, '¡Un lobo! ¡Un hombre lobo!', 0xfde68a);
      await E.globo(S, S.player, `¡El medallón! ¡Lo lleva en la mano!`, 1800, 44);
      await E.caminar(S, lobo, Q.salto0[0], Q.salto0[1], 160);
      son('dash', 0.6) || son('sword_swing1', 0.4);
      await salto(S, lobo, Q.salto1[0], Q.salto1[1], 46, 520);
      son('ck_aterriza', 0.5);
      E.caminar(S, lobo, Q.lejos[0], Q.lejos[1], 180).then(() => desvanecer(S, lobo, 300));
      await esperar(900);
      // el héroe corre al portón y lo frenan
      S.cameras.main.fadeOut(260, 0, 0, 0); await esperar(280);
      poner(S, Q.porton[0], Q.porton[1]); mirar(S, false);
      S.cameras.main.fadeIn(300, 0, 0, 0);
      await E.camara(S, Q.porton[0] + 20, Q.porton[1] - 20, 300);
      await E.dialogo(S, 'Sargento del paso', [
        '¡Alto! ¡Quieto ahí! ¿Viste lo que saltó? Del otro lado de las estacas no hay nada que no quiera comerte.',
        `(Le mostrás el estandarte del Capitán Bruno.)`,
        `…El estandarte de Bruno. Está bien, ${h}: pasá. Pero del otro lado nadie te va a cuidar.`
      ], 'g_templar_idle');
    }).then(ok => {
      limpiarObjs(S); S._lbEsc = false;
      if (ok && st(S)) paso(S, 8, true);
    });
  };

  // ================================================================== 8. Tierras Orcas: el lobo se va al norte y atacan los orcos
  const sacarBestias = (S, z) => {
    const f = () => (S.enemies ? S.enemies.getChildren().slice() : []).forEach(e => { if (vivo(e) && !e._lbTag && (!e.zone || e.zone === z) && !e._ckDelPanel) { try { if (e.hpBar) e.hpBar.destroy(); e.destroy(); } catch (er) {} } });
    f(); S.time.delayedCall(400, f); S.time.delayedCall(1200, f);
  };
  const traer = (S, tipo, x, y, tag, chase) => {
    const a = area(S), ya = S._ckPermitirBestias; S._ckPermitirBestias = true; S._lbSpawn = true;
    let e = null;
    try { e = S.spawnEnemy(a.x + x, a.y + y - 26, tipo); } catch (er) {} finally { S._ckPermitirBestias = ya; S._lbSpawn = false; }
    if (!e) return null;
    try { if (S.placeEnemyClear && !S.placeEnemyClear(e)) { e.destroy(); return null; } } catch (er) {}
    e.zone = zona(S); e._lbTag = tag;
    if (chase) { try { S.alertEnemy ? S.alertEnemy(e) : (e.state = 'chase'); } catch (er) { e.state = 'chase'; } }
    return e;
  };
  const quedan = (S, tag) => (S.enemies ? S.enemies.getChildren().filter(e => vivo(e) && e._lbTag === tag).length : 0);
  const tierras = S => {
    if (S._lbEsc) return; S._lbEsc = true;
    const Q = L.tierras;
    let os = [];
    sacarBestias(S, ZTI);
    escena(S, async () => {
      const lobo = act(S, 'werewolf_idle', Q.lobo[0][0], Q.lobo[0][1], { escala: 1.45, anim: 'werewolf' });
      await E.camara(S, 420, 330, 700);
      await E.globo(S, S.player, '¡Ahí va!', 1100, 44);
      const corre = caminos(S, lobo, Q.lobo.slice(1), 170);
      S.cameras.main.startFollow(lobo, true, 0.06, 0.06);   // (la cámara va con el lobo)
      await corre;
      S.cameras.main.stopFollow();
      await desvanecer(S, lobo, 250);
      await esperar(300);
      son('ck_cuerno_orco', 0.9) || son('orc_attack', 0.8, { rate: 0.6 });
      S.cameras.main.shake(400, 0.004);
      // (25/11, v3, nota 17: "en esta parte deberían haber más orcos y cuando llegamos dirán atrápenlo") diez en vez de seis;
      // aparecen con la cámara encima y gritan antes de venir
      os = L.tierras.orcos.map(([x, y], i) => traer(S, i === 2 || i === 7 ? 'orc_armored' : i === 5 ? 'orc_elite' : 'orc', x, y, 'lb_tierras', false)).filter(Boolean);
      await E.camara(S, 760, 180, 700);
      const v = S.cameras.main.worldView, enVista = os.filter(o => v.contains(o.x, o.y)).sort((p, q) => Math.hypot(p.x - v.centerX, p.y - v.centerY) - Math.hypot(q.x - v.centerX, q.y - v.centerY));
      son('ck_orcos_carga', 0.75) || son('ck_f_orco_grito', 0.8);
      if (enVista[0]) await E.globo(S, enVista[0], '¡Ahí está! ¡Atrápenlo!', 1500);
      if (enVista[1]) await E.globo(S, enVista[1], '¡Que no se escape!', 1200);
    }).then(ok => {
      limpiarObjs(S); S._lbEsc = false;
      if (!ok || !st(S)) return;
      os.forEach(o => { if (vivo(o)) { try { S.alertEnemy ? S.alertEnemy(o) : (o.state = 'chase'); } catch (er) { o.state = 'chase'; } } });
      objetivo(S);
    });
  };
  const tierrasFin = S => {
    paso(S, 9, false);
    son('quest_done', 0.7);
    S.createFloatingText(S.player.x, S.player.y - 64, '✦ ELEGÍ TU CAMINO ✦', 0xfde68a);
    S.time.delayedCall(700, () => S.openDialog && S.openDialog(nombre(S), [
      'El lobo se fue al norte, al Claro de las Bestias, con el medallón.',
      'Al este está el Sendero: por ahí se llega a la fortaleza… pero a los golpes.'
    ], null, null));
  };

  // ================================================================== 9. la elección (aviso antes de ir por la fuerza)
  const aviso = (S, alSeguir) => {
    if (document.getElementById('ck-lb-aviso')) return;
    const d = document.createElement('div'); d.id = 'ck-lb-aviso';
    d.innerHTML = `<div class="c"><h3>¿Seguir por la fuerza?</h3>
      <p>Si seguís por el Sendero Orco, el lobo se pierde con el medallón y <b>no vas a poder hacer la misión del medallón</b>.</p>
      <p>Sin el medallón, los orcos del Sendero, las Afueras y el Pueblo te van a atacar: hay que limpiar cada lugar para pasar.</p>
      <div class="b"><button type="button" data-a="si">Seguir por la fuerza</button><button type="button" data-a="no">Volver</button></div>
      <small>Enter: seguir · Esc: volver</small></div>`;
    if (!document.getElementById('ck-lb-aviso-css')) {
      const c = document.createElement('style'); c.id = 'ck-lb-aviso-css';
      c.textContent = `#ck-lb-aviso{position:fixed;inset:0;z-index:100050;display:flex;align-items:center;justify-content:center;background:rgba(8,5,3,.62)}
#ck-lb-aviso .c{max-width:520px;margin:0 16px;padding:22px 26px 16px;background:linear-gradient(180deg,#f3e4c0,#e2cc9c);border:3px solid #6b4a24;border-radius:8px;box-shadow:0 10px 40px rgba(0,0,0,.6);font:16px 'CK Grenze',Georgia,serif;color:#3a2414;text-align:center}
#ck-lb-aviso h3{margin:0 0 10px;font-size:24px;color:#7a1c10}#ck-lb-aviso p{margin:0 0 10px;line-height:1.45}
#ck-lb-aviso .b{display:flex;gap:12px;justify-content:center;margin-top:14px}#ck-lb-aviso button{font:600 16px 'CK Grenze',Georgia,serif;padding:8px 18px;border-radius:6px;cursor:pointer;border:2px solid #5a3a18;background:linear-gradient(180deg,#ffd77a,#d9a441);color:#2a1a0a}
#ck-lb-aviso button[data-a=no]{background:linear-gradient(180deg,#efe3c8,#cdb88e)}#ck-lb-aviso small{display:block;margin-top:10px;color:#7a5a3a}`;
      document.head.appendChild(c);
    }
    (document.fullscreenElement || document.body).appendChild(d);
    S._lbAviso = true;
    try { S.physics.pause(); } catch (e) {}
    const cerrar = si => {
      document.removeEventListener('keydown', tecla, true); d.remove();
      try { S.physics.resume(); } catch (e) {}
      S._lbAviso = false; S._lbAvisoT = S.time.now;
      if (si) alSeguir(); else rebotar(S, -36, 0);
    };
    const tecla = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); cerrar(true); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cerrar(false); } };
    document.addEventListener('keydown', tecla, true);
    d.querySelectorAll('button').forEach(b => b.onclick = () => cerrar(b.dataset.a === 'si'));
  };
  const rebotar = (S, dx, dy) => { const p = pies(S); try { if (S.placePlayerFeetAt) S.placePlayerFeetAt(p.x + dx, p.y + dy); } catch (e) {} };

  // ================================================================== 10. el Claro: la manada contra los orcos
  const claro = S => {
    if (S._lbEsc) return; S._lbEsc = true;
    const Q = L.claro;
    paso(S, 10);
    sacarBestias(S, ZCL);
    let orcos = [], bestias = [];
    escena(S, async () => {
      S.cameras.main.fadeOut(250, 0, 0, 0); await esperar(270);
      poner(S, Q.heroe[0], Q.heroe[1]); mirar(S, true);
      S.cameras.main.fadeIn(500, 0, 0, 0);
      const lobo = act(S, 'werewolf_idle', Q.lobo[0][0], Q.lobo[0][1], { escala: 1.45, anim: 'werewolf', flip: true });
      await E.camara(S, 1060, 560, 800);
      const corre = caminos(S, lobo, Q.lobo.slice(1), 165);
      S.cameras.main.startFollow(lobo, true, 0.06, 0.06);
      await corre;
      S.cameras.main.stopFollow();
      son('ck_f_pasos_cueva', 0.5);
      await desvanecer(S, lobo, 400);
      await E.globo(S, S.player, 'Se metió en la cueva…', 1400, 44);
      // los orcos que venían detrás
      await E.camara(S, 1230, 680, 900);
      orcos = Q.orcos.map(([x, y], i) => { const t = i === 4 ? 'orc_elite' : i === 2 || i === 6 ? 'orc_armored' : 'orc'; const o = act(S, t + '_idle', x, y + 70, { escala: 1.45, anim: t, flip: true, otra: 'orc_idle' }); o._lb = [x, y, t]; return o; });
      orcos.forEach((o, i) => E.caminar(S, o, o._lb[0], o._lb[1], 70 + i * 6));
      son('ck_f_orco_grito', 0.7) || son('orc_attack', 0.7);
      await esperar(700);
      // (25/11, v3, nota 18: "los orcos dicen ahí está, atrápenlo, y vemos a los hombres bestia llegar; los orcos dicen otra vez
      // esta plaga, aplástenlos, y ambos me ignoran y se pelean entre ellos, pero aun así podemos intervenir")
      await E.globo(S, orcos[0], '¡Ahí está! ¡Atrápenlo!', 1600);
      // el rugido y la manada
      son('ck_f_rugido_lejos', 1); son('beast_growl', 0.8, { rate: 0.6 });
      S.cameras.main.shake(600, 0.006);
      await E.camara(S, 760, 450, 900);
      // (v2, nota 46) los hombres oso, más grandes que los lobos
      bestias = Q.bestias.map(([x, y, t]) => { const k = hoja(S, t); const b = act(S, k + '_idle', x - 90, y - 40, { escala: t === 'werebear' ? 1.95 : 1.45, anim: k }); b._lbT = k; b.setAlpha(0); return b; });
      bestias.forEach((b, i) => { S.tweens.add({ targets: b, alpha: 1, duration: 300, delay: i * 120 }); E.caminar(S, b, Q.bestias[i][0], Q.bestias[i][1], 150); });
      son('warg_howl', 0.6);
      await esperar(1100);
      // (v3, nota 18) los orcos las ven llegar
      await E.camara(S, 1060, 640, 800);
      son('ck_orcos_carga', 0.8) || son('ck_f_orco_grito', 0.8);
      await E.globo(S, orcos[1] || orcos[0], '¡Otra vez esta plaga! ¡Aplástenlos!', 1800);
    }).then(ok => {
      S._lbEsc = false;
      if (!ok || !st(S)) { limpiarObjs(S); return; }
      // (v3, nota 18) los dos bandos pasan a ser enemigos de verdad y se pelean entre ellos sin mirar al héroe; al que el héroe
      // le pega, va por él. Cuando un bando cae entero, el otro se da vuelta contra el héroe
      const a = area(S);
      // (los orcos aguantan más: si no, la manada los barría en unos segundos y no daba tiempo a meterse)
      orcos.forEach(o => { const e = traer(S, o._lb[2], o.x - a.x, o.y - a.y, 'lb_orcos', false); if (e) { e._ckRiña = true; e.hp = e.maxHp = Math.round((e.maxHp || 2) * 2.5); } try { o.destroy(); } catch (er) {} });
      bestias.filter(b => b.active).forEach(b => {
        const e = traer(S, b._lbT, b.x - a.x, b.y - a.y, 'lb_manada', false);
        if (e) { e._ckRiña = true; if (b._lbT === 'werebear') { e.setScale(b.scaleX); e._ckOsoG = true; } }   // (v2, nota 46) del tamaño de la escena
        try { b.destroy(); } catch (er) {}
      });
      S._lbManada = null;
      riña2(S);
    });
  };
  // (v3, nota 18) la riña: cada uno va por el más cercano del otro bando (con el "doble" de ck_claro_orcos.js, el mismo que
  // usan en el Claro de siempre); el héroe no les importa hasta que les pega
  const riña2 = S => {
    const z = zona(S);
    try { S._ckClaro = { area: S.currentInterior.area, prox: 1e15, n0: 0, mando: 0 }; } catch (e) {}   // sin los orcos sueltos del Claro
    let dijo = false;
    const ev = S.time.addEvent({ delay: 300, loop: true, callback: () => {
      if (zona(S) !== z || !S.enemies) { ev.remove(); return; }
      const todos = S.enemies.getChildren().filter(e => vivo(e) && (e._lbTag === 'lb_orcos' || e._lbTag === 'lb_manada'));
      if (!todos.length) { ev.remove(); return; }
      const orcos = todos.filter(e => e._lbTag === 'lb_orcos'), bestias = todos.filter(e => e._lbTag === 'lb_manada');
      if (!orcos.length || !bestias.length) {
        todos.forEach(e => { e._ckRiña = false; e._target = null; e.state = 'chase'; });   // (sin el "!" de cada uno: sonaba trece veces)
        if (!dijo) { dijo = true; const q = todos[0]; if (E.globo) E.globo(S, q, orcos.length ? '¡Ahora vos, humano!' : '¡GRRR! ¡Ahora vos, humano!', 1800); son(orcos.length ? 'ck_f_orco_grito' : 'beast_growl', 0.9, { rate: orcos.length ? 1 : 0.7 }); }
        ev.remove(); return;
      }
      todos.forEach(e => blanco(S, e));
    } });
  };
  /** El enemigo más cercano del otro bando, como blanco (si no tiene uno vivo). */
  const blanco = (S, e) => {
    const D = window.CK_CLARO_ORCOS && CK_CLARO_ORCOS.doble;
    if (!D || !e._ckRiña || e._ckProvocado || !S.enemies) return null;
    const g = e._target; if (g && g.sprite && g.sprite.active && !g.down) return g;
    const otro = e._lbTag === 'lb_orcos' ? 'lb_manada' : 'lb_orcos';
    let m = null, md = 1e9;
    S.enemies.getChildren().forEach(o => { if (vivo(o) && o._lbTag === otro) { const d = Math.hypot(o.x - e.x, o.y - e.y); if (d < md) { md = d; m = o; } } });
    if (!m) return null;
    e._target = D(m);
    if (e.state !== 'chase' && e.state !== 'alerting') e.state = 'chase';
    return e._target;
  };
  // (v3, nota 18) mientras pelean entre ellos no cambian de blanco por tener al héroe cerca (el juego lo hace con los guardias)
  const et0 = P.enemyTarget;
  // (el juego suelta a un "guardia" que está a más de 300 px: si está lejos, se apunta a un punto a 280 px en su dirección,
  // así camina hacia él hasta alcanzarlo)
  if (et0) P.enemyTarget = function (enemy) {
    const g = enemy && enemy._ckRiña && !enemy._ckProvocado ? blanco(this, enemy) : null;
    if (!g || !g.sprite || !g.sprite.active || g.down) return et0.apply(this, arguments);
    enemy._target = g;
    const dx = g.sprite.x - enemy.x, dy = g.sprite.y - 26 - enemy.y, d = Math.hypot(dx, dy), k = d > 280 ? 280 / d : 1;
    const x = enemy.x + dx * k, y = enemy.y + dy * k;
    return { x, y, fx: x, fy: y + 26, npc: g };
  };
  // (v3, nota 18) al que le pega el héroe, se da vuelta contra él
  const de0 = P.damageEnemy;
  if (de0) P.damageEnemy = function (enemy) {
    try { if (enemy && enemy._ckRiña && !this._ckGolpeAjeno && !enemy._ckProvocado) { enemy._ckProvocado = true; enemy._target = null; } } catch (e) {}
    // los golpes entre ellos no muestran el "-1" encima (eran decenas de números flotando que no son del héroe)
    if (this._ckGolpeAjeno && enemy && (enemy._lbTag === 'lb_orcos' || enemy._lbTag === 'lb_manada')) {
      const propio = Object.prototype.hasOwnProperty.call(this, 'createFloatingText'), cf = this.createFloatingText;
      this.createFloatingText = function (x, y, t) { return /^[-+]?\d/.test(String(t)) ? null : cf.apply(this, arguments); };
      try { return de0.apply(this, arguments); } finally { if (propio) this.createFloatingText = cf; else delete this.createFloatingText; }
    }
    return de0.apply(this, arguments);
  };
  // la manada va contra el orco más cercano (paso a paso por el mapa); cuando no quedan orcos, va contra el héroe
  const riña = S => {
    const z = zona(S), nav = new Map();
    const ev = S.time.addEvent({ delay: 60, loop: true, callback: () => {
      if (zona(S) !== z || !S._lbManada) { ev.remove(); return; }
      const orcos = S.enemies.getChildren().filter(e => vivo(e) && e._lbTag === 'lb_orcos');
      if (!orcos.length) { ev.remove(); seVuelven(S); return; }
      const now = S.time.now;
      S._lbManada.forEach(b => {
        if (!b.active) return;
        let o = null, d = 1e9;
        orcos.forEach(e => { const q = Math.hypot(e.x - b.x, e.body.bottom - b.y); if (q < d) { d = q; o = e; } });
        if (!o) return;
        if (d > 22) {
          const st0 = nav.get(b) || {}; nav.set(b, st0);
          const r = S.navFollow ? S.navFollow(st0, b, o.body.center.x, o.body.bottom, 120, 60) : 'stuck';
          if (r === 'stuck') { b.x += Math.sign(o.x - b.x) * 6; b.y += Math.sign(o.body.bottom - b.y) * 6; }
          b.setDepth(b.y); b.setFlipX(o.x < b.x);
          if (b.anims.currentAnim && b.anims.currentAnim.key !== b._lbT + '_walk' && !b._lbPega && S.anims.exists(b._lbT + '_walk')) b.play(b._lbT + '_walk', true);
          return;
        }
        if (now < (b._lbHit || 0)) return;
        b._lbHit = now + 850 + Math.random() * 450;
        b.setFlipX(o.x < b.x);
        const at = b._lbT + '_attack1';
        if (S.anims.exists(at)) { b._lbPega = true; b.play(at, true); b.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => { b._lbPega = false; if (b.active && S.anims.exists(b._lbT + '_idle')) b.play(b._lbT + '_idle', true); }); }
        son(b._lbT === 'warg' ? 'ck_f_mordisco' : 'ck_f_zarpazo', 0.45, { minGap: 120 });
        S.time.delayedCall(220, () => { if (vivo(o) && b.active) S.damageEnemy(o, 1, b.x, b.y); });
      });
    } });
  };
  const seVuelven = S => {
    const m = (S._lbManada || []).filter(b => b.active); S._lbManada = null;
    if (!m.length) { claroFin(S); return; }
    S._lbVolviendo = true;
    son('beast_growl', 1, { rate: 0.7 });
    S.createFloatingText(m[0].x, m[0].y - 50, '¡Ahora vos, humano!', 0xfca5a5);
    const a = area(S);
    m.forEach((b, i) => S.time.delayedCall(500 + i * 120, () => {
      const e = traer(S, b._lbT, b.x - a.x, b.y - a.y, 'lb_manada', true);
      if (e && b._lbT === 'werebear') { e.setScale(b.scaleX); e._ckOsoG = true; }   // (v2, nota 46) del tamaño de la escena
      try { b.destroy(); } catch (er) {}
    }));
    S.time.delayedCall(700 + m.length * 120, () => { S._lbVolviendo = false; objetivo(S); });
  };
  const claroFin = S => { if (lb(st(S)) !== 10) return; limpiarObjs(S); paso(S, 11, true); S.createFloatingText(S.player.x, S.player.y - 80, '✦ EL CLARO QUEDÓ LIMPIO ✦', 0xfde68a); };

  // ================================================================== 11. las Galerías: el lobo se pierde en la oscuridad
  const galerias = S => {
    if (S._lbEsc) return; S._lbEsc = true;
    const Q = L.galerias;
    escena(S, async () => {
      const lobo = act(S, 'werewolf_idle', Q.lobo[0][0], Q.lobo[0][1], { escala: 1.45, anim: 'werewolf', flip: true });
      await E.camara(S, Q.lobo[0][0] + 20, Q.lobo[0][1] - 10, 700);
      await esperar(400);
      lobo.setFlipX(false);
      await esperar(500);
      son('warg_howl', 0.35, { rate: 0.8 });
      lobo.setFlipX(true);
      const corre = E.caminar(S, lobo, Q.lobo[1][0], Q.lobo[1][1], 150);
      S.tweens.add({ targets: lobo, alpha: 0, delay: 500, duration: 900 });
      await corre;
      await E.globo(S, S.player, 'Se metió más adentro… hacia la guarida.', 2000, 44);
    }).then(ok => { limpiarObjs(S); S._lbEsc = false; if (ok && st(S)) paso(S, 12, true); });
  };

  // ================================================================== 12. la Fosa: el lobo devuelve el medallón
  const fosa = S => {
    if (S._lbEsc || S._lbFosaHecha) return; S._lbEsc = true; S._lbFosaHecha = true;
    const Q = L.fosa;
    escena(S, async () => {
      await esperar(400);
      son('ck_ropa', 0.7); son('ck_f_pasos_cueva', 0.5, { rate: 1.3 });
      await E.camara(S, Q.nido[0], Q.nido[1], 900);
      await esperar(500);
      const lobo = act(S, 'werewolf_idle', Q.detras[0], Q.detras[1], { escala: 1.45, anim: 'werewolf', flip: true });
      lobo.setAlpha(0); S.tweens.add({ targets: lobo, alpha: 1, duration: 500 });
      lobo.setDepth(area(S).y + Q.nido[1] - 4);
      temblar(S, lobo, 1800);
      await esperar(1200);
      const p = pies(S), a = area(S);
      const tx = p.x - a.x + (p.x - a.x > Q.detras[0] ? -34 : 34), ty = p.y - a.y;
      await E.camara(S, (Q.detras[0] + tx) / 2, (Q.detras[1] + ty) / 2, 800);
      await E.caminar(S, lobo, tx, ty, 50);
      temblar(S, lobo, 1200);
      await E.dialogo(S, 'Hombre lobo', [
        '¡No! No me pegues… por favor.',
        'Garra Negra mandaba. Todo lo que brilla, al nido. Si no traíamos nada… nos comía.',
        'Anoche olí tu brillo en la aldea de los humanos. Me metí, esperé… y me lo llevé. Perdón.',
        'Tomá. Es tuyo. Ya no hay nadie a quien llevárselo.'
      ], 'werewolf_idle');
      await dar(S, texMedallon(S), lobo.x, lobo.y - 10, '+ MEDALLÓN DE GORAK');
      fl(st(S)).medallon = true; guardar(S);
      await E.globo(S, lobo, 'Gracias… por echarlo.', 1600);
      E.caminar(S, lobo, Q.detras[0] + 300, Q.detras[1] + 260, 170);
      await desvanecer(S, lobo, 900);
    }).then(ok => { limpiarObjs(S); S._lbEsc = false; if (st(S) && fl(st(S)).medallon) paso(S, 13, true); else S._lbFosaHecha = false; });
  };

  // ================================================================== 13. con el medallón: los orcos miran y dejan pasar
  const FRASES = ['…', '¿Mensajero del Caudillo? Pasá.', 'Grrr… pasá rápido.', 'Ese medallón… Pasá, pasá.', '¿Otra vez noticias de la fortaleza?', 'Hmpf.'];
  const conMedallon = S => {
    const z = zona(S), Q = L.orcos[z]; if (!Q) return;
    sacarBestias(S, z);
    const mira = Q.mira.map(([x, y], i) => act(S, i === 2 ? 'orc_armored_idle' : 'orc_idle', x, y, { escala: 1.45, anim: i === 2 ? 'orc_armored' : 'orc', otra: 'orc_idle' }));
    S._lbMira = mira;
    if (!S._lbAvisoMed || S._lbAvisoMed !== z) {
      S._lbAvisoMed = z;
      S.time.delayedCall(900, () => S.player && S.createFloatingText(S.player.x, S.player.y - 60, 'EL MEDALLÓN: LOS ORCOS TE TOMAN POR UN MENSAJERO', 0xfde68a));
    }
    const ev = S.time.addEvent({ delay: 400, loop: true, callback: () => {
      if (zona(S) !== z || !S.player) { ev.remove(); return; }
      const p = pies(S);
      mira.forEach(o => {
        if (!o.active) return;
        const d = Math.hypot(o.x - p.x, o.y - p.y);
        if (d < 160) o.setFlipX(p.x < o.x);
        if (d < 90 && S.time.now > (o._lbDijo || 0)) { o._lbDijo = S.time.now + 9000; E.globo(S, o, FRASES[Math.floor(Math.random() * FRASES.length)], 1700); }
      });
    } });
  };

  // ================================================================== 20. por la fuerza: limpiar cada lugar
  const limpia = (s, z) => !!(s && s.flags && s.flags.lbl && s.flags.lbl[z]);
  const porLaFuerza = S => {
    const z = zona(S), s = st(S), Q = L.orcos[z]; if (!Q || limpia(s, z)) return;
    sacarBestias(S, z);
    S.time.delayedCall(500, () => {
      if (zona(S) !== z) return;
      Q.tropa.forEach(([t, x, y]) => traer(S, t, x, y, 'lb_fuerza', false));
      S.createFloatingText(S.player.x, S.player.y - 60, GUERRA_Z[z], 0xfca5a5);
      objetivo(S);
    });
  };
  const fuerzaFin = (S, z) => {
    const s = st(S); if (!s) return;
    const f = fl(s); f.lbl = f.lbl || {}; f.lbl[z] = 1; guardar(S); objetivo(S);
    son('quest_done', 0.7);
    S.createFloatingText(S.player.x, S.player.y - 64, '✦ ' + LIMPIO_Z[z].toUpperCase() + ' ✦', 0xfde68a);
  };

  // ================================================================== enganches
  // ¿qué escena toca al entrar a cada lugar?
  const alEntrar = S => {
    const s = st(S), z = zona(S); if (!s || c2(s) !== 5) return;
    const f = fl(s);
    // partidas viejas: la batalla ya terminó y no hay subtrama todavía → volver a la enfermería
    if (!f.lb && f.batalla_orca && f.batalla_orca.fin) { f.lb = 1; guardar(S); objetivo(S); }
    const n = lb(s); if (!n) return;
    if (z === ZE && brunoFuera(s)) S.time.delayedCall(60, () => ocultarCapitan(S));
    ponerPistas(S);
    const luego = (ms, fn, cond) => S.time.delayedCall(ms, () => { if (zona(S) === z && !S._lbViaje && !S._ckEscena && st(S) && (!cond || cond())) fn(S); });
    if (z === ZE && n === 1) luego(900, enfermeria, () => lb(st(S)) === 1);
    else if (z === ZPC && n === 2) luego(700, salida, () => lb(st(S)) === 2);
    else if (z === ZT && (n === 2 || n === 3)) luego(500, () => { paso(S, 3); festejo(S, false); });
    else if (z === ZB && (n === 6 || n === 7)) luego(800, campamento, () => lb(st(S)) === 6 || lb(st(S)) === 7);
    else if (z === ZTI && n === 8) luego(900, tierras, () => lb(st(S)) === 8);
    else if (z === ZCL && (n === 9 || n === 10)) luego(900, claro, () => lb(st(S)) === 9 || lb(st(S)) === 10);
    else if (z === ZGA && n === 11) luego(900, galerias, () => lb(st(S)) === 11);
    else if (ORCOS_Z.includes(z) && n === 13 && f.medallon) conMedallon(S);
    else if (ORCOS_Z.includes(z) && n === 20) porLaFuerza(S);
    if (z === ZFO) S._lbFosaHecha = false;
  };
  const ar0 = P.onAreaShown;
  P.onAreaShown = function () {
    const r = ar0 ? ar0.apply(this, arguments) : undefined;
    try {
      this._lbObjs = []; this._lbManada = null; this._lbMira = null; this._lbBruno = null; this._lbVolviendo = false;
      this._lbOrcosT = false; this._lbManadaT = false; this._lbFuerzaT = null;   // (lo de la tanda anterior se fue con el mapa)
      alEntrar(this);
    } catch (e) { console.warn('[lobo]', e); }
    return r;
  };
  // la Fosa (Garra Negra vencido y Urso libre), los orcos de las Tierras, la tropa por la fuerza: se miran cada medio segundo
  const vigilar = S => {
    const s = st(S); if (!s || !activa(s) || S._ckEscena || S._lbEsc || S.dialogOpen) return;
    const z = zona(S), n = lb(s), f = fl(s);
    if (z === ZFO && n === 12 && f.oso_garra && (f.oso || 0) >= 3) fosa(S);
    else if (z === ZTI && n === 8 && S._lbOrcosT && !quedan(S, 'lb_tierras')) { S._lbOrcosT = false; tierrasFin(S); }
    else if (z === ZCL && n === 10 && S._lbManadaT && !S._lbManada && !S._lbVolviendo && !quedan(S, 'lb_orcos') && !quedan(S, 'lb_manada')) { S._lbManadaT = false; claroFin(S); }
    else if (ORCOS_Z.includes(z) && n === 20 && !limpia(s, z) && S._lbFuerzaT === z && !quedan(S, 'lb_fuerza')) { S._lbFuerzaT = null; fuerzaFin(S, z); }
    // marcas: hubo enemigos de esta tanda en el mapa
    if (quedan(S, 'lb_tierras')) S._lbOrcosT = true;
    if (quedan(S, 'lb_manada') || quedan(S, 'lb_orcos')) S._lbManadaT = true;
    if (quedan(S, 'lb_fuerza')) S._lbFuerzaT = z;
  };
  let reloj = null;
  const arrancar = () => { if (reloj) return; reloj = setInterval(() => { try { const S = window.activeGameScene; if (S && S.sys && S.sys.isActive()) vigilar(S); } catch (e) {} }, 500); };
  arrancar();

  // las salidas: cerradas, con aviso o con escena
  const MENSAJE = (S, t) => { if (S._lbTope && S.time.now - S._lbTope < 2500) return; S._lbTope = S.time.now; S.createFloatingText(S.player.x, S.player.y - 46, t, 0xfca5a5); };
  const sw0 = P.switchInteriorArea;
  P.switchInteriorArea = function (nombre) {
    if (this._lbPasa) return;   // (el paso de la frontera: un momento con el cartel antes de cruzar)
    try {
      const S = this, s = st(S);
      if (s && activa(s) && typeof nombre === 'string' && !S._doorTransition && !S._lbViaje) {
        const n = lb(s), z = zona(S);
        // el paso de la frontera (Camino → Bosque): cerrado desde la batalla hasta tener el estandarte
        if (nombre === 'c2_bosque' && n >= 1 && n <= 5) { MENSAJE(S, 'Desde la batalla, el paso está cerrado: sin una orden del Capitán no pasa nadie'); rebotar(S, -30, 0); return; }
        if (nombre === 'c2_bosque' && n >= 6 && n <= 8 && !fl(s).lb_paso) {
          fl(s).lb_paso = 1; guardar(S);
          S.createFloatingText(S.player.x, S.player.y - 50, '«¡El estandarte del Capitán! Adelante.»', 0xfde68a);
          son('door_gate', 0.4);
          S._lbPasa = true; S.time.delayedCall(900, () => { S._lbPasa = false; sw0.call(S, nombre); });
          return;
        }
        // Tierras Orcas
        if (z === ZTI && (nombre === 'c2_pueblo' || nombre === 'cb_claro') && n === 8) { MENSAJE(S, '¡Primero sacate de encima a los orcos!'); rebotar(S, nombre === 'cb_claro' ? 0 : -30, nombre === 'cb_claro' ? 30 : 0); return; }
        if (z === ZTI && nombre === 'c2_pueblo' && n >= 9 && n <= 12) {
          if (S._lbAviso || (S._lbAvisoT && S.time.now - S._lbAvisoT < 1500)) return;
          aviso(S, () => { const f = fl(st(S)); f.lbc = 'fuerza'; f.lb = 20; guardar(S); objetivo(S); sw0.call(S, nombre); });
          return;
        }
        // por la fuerza: no se sigue hasta limpiar
        const adelante = { [ZSE]: 'so_pueblo', [ZAF]: 'af_pueblo', [ZPU]: 'c2_fortaleza' };
        if (n === 20 && adelante[z] === nombre && !limpia(s, z)) {
          const q = quedan(S, 'lb_fuerza');
          MENSAJE(S, q ? `Quedan ${q} orcos: limpiá ${NOMBRE_Z[z]} antes de seguir` : `Limpiá ${NOMBRE_Z[z]} antes de seguir`);
          rebotar(S, nombre === 'c2_fortaleza' ? 0 : -30, nombre === 'c2_fortaleza' ? 30 : 0);
          return;
        }
      }
    } catch (e) { console.warn('[lobo]', e); }
    return sw0.apply(this, arguments);
  };
  // con el medallón (o por la fuerza) no nace nadie más en los mapas orcos que lo de esta subtrama
  const sp0 = P.spawnEnemy;
  P.spawnEnemy = function () {
    try {
      const s = st(this), z = zona(this);
      if (s && activa(s) && !this._lbSpawn && ORCOS_Z.includes(z) && ((lb(s) === 13 && fl(s).medallon) || lb(s) === 20) && !/ck_panel_pruebas/.test(new Error().stack || '')) return null;
    } catch (e) {}
    return sp0.apply(this, arguments);
  };
  // Bruno en el patio: al terminar de hablar, el estandarte
  const ht0 = P.onTalked;
  P.onTalked = function (id) {
    const s = st(this);
    if (s && activa(s)) {
      const n = lb(s);
      if (id === 'tabernero' && n === 4) { paso(this, 5, true); return; }
      if (id === 'bruno_lb' && n === 5) { estandarte(this); return; }
      if (id === 'lb_roque' && n === 6) { paso(this, 7, true); return; }
      if (/^lb_/.test(id)) return;
    }
    return ht0 ? ht0.apply(this, arguments) : undefined;
  };
  // Gorak sabe por dónde viniste
  const GORAK = STORY_NPCS.find(n => n.id === 'gorak');
  if (GORAK && typeof GORAK.lines === 'function') {
    const l0 = GORAK.lines;
    GORAK.lines = (s, hero) => {
      if (activa(s) && lb(s) === 13) return [
        '¡Llegaste! Y con el medallón al cuello: ni un orco te miró dos veces, ¿eh?',
        '¿Te lo robó un lobo? Garra Negra junta todo lo que brilla. Hiciste bien en ir a buscarlo.',
        'El portón del norte se tranca desde adentro. Ya lo abro. Del otro lado está el patio de la fortaleza: ahí el medallón ya no alcanza.',
        'La chica está junto al trono de Grushak. Suerte, humano.'
      ];
      if (activa(s) && lb(s) === 20) return [
        '¡Por los dioses de la ceniza! Entraste a los golpes: medio pueblo te vio llegar.',
        'Sin el medallón no había otra. Te abro el portón del norte antes de que llegue el resto.',
        'Del otro lado está el patio de la fortaleza. La chica está junto al trono de Grushak.'
      ];
      if (activa(s) && lb(s) >= 1 && lb(s) < 13) return ['Todavía no, humano. Volvé cuando tengas el medallón… o cuando hayas elegido tu camino.'];
      return l0(s, hero);
    };
  }
  // Gorak sólo abre cuando llegaste por uno de los dos caminos (con el medallón, o por la fuerza con el pueblo limpio)
  const ht1 = P.onTalked;
  P.onTalked = function (id) {
    const s = st(this);
    if (id === 'gorak' && s && activa(s)) {
      const n = lb(s);
      if (n < 13 || (n === 20 && !limpia(s, ZPU))) return;
    }
    return ht1.apply(this, arguments);
  };

  // ------------------------------------------------------------------ el objetivo
  const ob0 = P.updateObjective;
  P.updateObjective = function () {
    const r = ob0 ? ob0.apply(this, arguments) : undefined;
    try {
      const s = st(this), t = document.querySelector('#ck-objective .ck-obj-text'); if (!s || !t || !activa(s)) return r;
      const n = lb(s), z = zona(this), f = fl(s);
      const q = tag => quedan(this, tag);
      const T = {
        1: 'Volvé al castillo: el Capitán Bruno está en la enfermería del Patio de Armas',
        2: 'Andá a descansar a la Taberna del Roble, en la aldea',
        3: 'Andá a descansar a la Taberna del Roble, en la aldea',
        4: 'El medallón de Gorak desapareció: preguntale al tabernero qué pasó anoche',
        5: 'Seguí el rastro del lobo: preguntá en la aldea y el camino, y buscá al Capitán Bruno en el patio del castillo',
        6: 'San Roque del Molle (por el camino del norte del Camino al Castillo): preguntá por el intruso',
        7: 'Seguí al lobo por el camino de la frontera (salida del este del Camino) hasta el campamento del Bosque',
        8: z === ZTI && q('lb_tierras') ? `Tierras Orcas: los orcos te encontraron (quedan ${q('lb_tierras')})` : 'Tierras Orcas (pasando el portón de la empalizada): seguí al lobo',
        9: 'Elegí: al norte, el lobo y el medallón (Claro de las Bestias) · al este, por la fuerza (Sendero Orco)',
        10: 'Claro de las Bestias: sobreviví a los orcos y a la manada' + (z === ZCL && (q('lb_orcos') + q('lb_manada')) ? ` (quedan ${q('lb_orcos') + q('lb_manada')})` : ''),
        11: 'Entrá a la cueva de Garra Negra detrás del lobo (arriba a la izquierda del Claro)',
        12: 'La cueva de Garra Negra: bajá hasta la guarida (la Fosa), liberá a Urso y vencé a Garra Negra',
        13: 'Con el medallón los orcos no te ven: cruzá el Sendero y las Afueras hasta el Pueblo Orco y hablá con Gorak',
        20: 'Por la fuerza: limpiá el Sendero, las Afueras y el Pueblo Orco, y hablá con Gorak'
      };
      let txt = T[n];
      if (n === 20 && ORCOS_Z.includes(z)) txt = limpia(s, z) ? (z === ZPU ? 'El Pueblo Orco quedó limpio: hablá con Gorak, junto al corral' : `${LIMPIO_Z[z]}: seguí al este`)
        : `Por la fuerza: limpiá ${NOMBRE_Z[z]}` + (q('lb_fuerza') ? ` (quedan ${q('lb_fuerza')})` : '');
      if (n === 13 && z === ZPU) txt = 'Pueblo Orco: hablá con Gorak, junto al corral';
      if (txt) t.textContent = txt;
    } catch (e) {}
    return r;
  };
  // la cuenta de lo que queda se actualiza al caer cada uno
  const ed0 = P.onEnemyDefeated;
  P.onEnemyDefeated = function (enemy) {
    const r = ed0 ? ed0.apply(this, arguments) : undefined;
    try { if (enemy && enemy._lbTag) this.time.delayedCall(50, () => objetivo(this)); } catch (e) {}
    return r;
  };

  // ------------------------------------------------------------------ el inventario (M · Inventario): el medallón y el estandarte
  const ponerInventario = () => {
    const S = window.activeGameScene, s = st(S), box = document.querySelector('#ck-mapa .ckd-inv');
    if (!s || !box || box.querySelector('.ck-lb-inv')) return;
    const f = fl(s), cosas = [];
    const cosa = (ic, nom, txt) => `<div class="ckd-cosa ck-lb-inv"><div class="ic"><img src="${ic}" alt="" style="image-rendering:pixelated"></div><div class="tx"><strong>${nom}</strong><em>${txt}</em></div></div>`;
    if (f.medallon && c2(s) <= 6) cosas.push(cosa(ICONO.medallon, 'Medallón de Gorak', 'Los orcos te toman por un mensajero del Caudillo'));
    if (f.estandarte && c2(s) <= 6) cosas.push(cosa(ICONO.estandarte, 'Estandarte de la guardia', 'Abre el paso de la frontera'));
    if (!cosas.length) return;
    const h4 = [...box.querySelectorAll('h4')].find(x => /Mejoras/.test(x.textContent)); if (!h4) return;
    let sig = h4.nextElementSibling;
    if (sig && sig.classList.contains('ckd-vacio')) { const gr = document.createElement('div'); gr.className = 'ckd-grilla'; sig.replaceWith(gr); sig = gr; }
    if (sig && sig.classList.contains('ckd-grilla')) sig.insertAdjacentHTML('beforeend', cosas.join(''));
  };
  new MutationObserver(() => { try { ponerInventario(); } catch (e) {} }).observe(document.body, { childList: true, subtree: true });

  window.CK_LOBO = { trasBatalla, enfermeria, salida, festejo, estandarte, campamento, tierras, claro, galerias, fosa, L, ICONO };
})();
