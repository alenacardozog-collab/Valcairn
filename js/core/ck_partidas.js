'use strict';
/* Partidas guardadas: 3 ranuras con nombre.
   - CONTINUAR en el menú principal (si hay alguna partida): sigue la última, en el lugar donde quedaste.
   - CAMPAÑA abre las ranuras: continuar, empezar una nueva (pide un nombre) o borrar.
   - Se guarda solo: cada avance de la historia, y el lugar y el tiempo jugado cada pocos segundos.
   - Las partidas viejas (una por héroe) pasan solas a las ranuras la primera vez.
   Sacar la línea de index.html vuelve al guardado de antes (las partidas viejas siguen ahí).
   v2 (22/11, pedido del dueño: "necesito tótems de checkpoint para guardar partida… cuando recargo una partida igual me deja
   en un punto avanzado al que dejé guardado o las animaciones no cargan o se bugea; pulí el sistema de guardado acorde al
   mapa y al juego, que carguen las cosas, y para cuando necesitamos reintentar"):
   - YA NO SE GUARDA SOLO. La partida se guarda en los TÓTEMS (ck_totems.js) con CK_PARTIDAS.guardarAqui: la historia
     entera (una copia), el lugar del tótem, el héroe, la vida y las pociones. Al empezar una partida nueva se guarda el
     arranque. Antes se guardaban la historia en cada avance y el lugar cada 5 s por separado: al cargar, el lugar podía ser
     de más adelante que la historia (o de la mitad de una escena) y se rompían cosas.
   - CONTINUAR (y "Reiniciar" en la pausa) vuelve al último guardado: la historia de ese momento y frente a su tótem.
   - LA LLEGADA: mientras se carga el lugar guardado la pantalla queda negra y no arrancan escenas ni charlas de la aldea
     (antes, en el medio segundo en la aldea podía empezar la payada de Don Anselmo y seguir en otro mapa).
   - El tiempo jugado se suma al guardar. CK_PARTIDAS: guardarAqui, activa, ranura, lugarActual, sinGuardar.
   - Sin ck_totems.js (si se borra su línea) se guarda solo como antes (la historia en cada avance y el lugar cada 5 s);
     la llegada con pantalla negra queda igual.
   v3 (01/12, pedidos del dueño: "cuando guardamos partida ya sea en los carteles o durmiendo, nos da a elección en qué
   ranura guardar, más que nada por si alguien quiere volver a otro punto" y "ponle opción de autoguardado, y que ésta pueda
   ser desactivada si el jugador desea hacerlo manual"):
   - GUARDAR EN UNA RANURA: los carteles y las camas muestran las tres ranuras; la de esta partida está marcada y se guarda
     directo; en otra, si tiene algo, pregunta antes de pisarla. La ranura elegida pasa a ser la de la partida (lo próximo
     se guarda ahí). Así se pueden tener puntos distintos de la misma aventura. CK_PARTIDAS.guardarEn(escena, i, lugar),
     pintarGuardar(contenedor, escena, alElegir, o) y elegirYGuardar(escena, lugar, titulo).
   - AUTOGUARDADO (Opciones · Juego · AUTOGUARDADO, prendido de fábrica): guarda solo en su propia ranura (no pisa las tres)
     al avanzar la historia, al llegar a otro lugar y cada 4 minutos, siempre que sea un momento tranquilo (sin escenas, ni
     diálogos, ni bestias encima, ni ventanas abiertas). Avisa abajo a la derecha. En CAMPAÑA sale arriba de las ranuras
     ("Autoguardado") y CONTINUAR del menú sigue lo más nuevo (el autoguardado o una ranura). "Reiniciar" también vuelve a
     lo más nuevo de esta partida. Apagado, sólo se guarda a mano (carteles y camas).
   - El tiempo jugado va con la partida (antes se sumaba en la ranura: al guardar en otra empezaba de cero).
   v9 (03/12, nota 0 de notas_para_corregir (14).json: "hacé guardado automático antes de cada evento por si acaso; siempre
   preguntá en el botón de reintentar a qué guardado quiere regresar el jugador"):
   - CK_PARTIDAS.antesDeEvento(escena): autoguardado justo antes de una escena, un jefe o una batalla (ck_reintentar.js lo
     llama), con el autoguardado prendido; no más de uno cada 8 s.
   - CK_PARTIDAS.cargarDesde(escena, i | 'auto'): carga una ranura o el autoguardado desde el juego (el cartel de CAÍSTE),
     igual que CONTINUAR: todo vuelve a como estaba en ese guardado. lugarTexto y hace, para mostrar los guardados.
   v10 (05/12, chequeo de entrega: "el reiniciar al morir que cargue no directo en la pelea sino antes de eso"):
   - CALMA DE VERDAD: entre oleada y oleada (los limos de la noche: 1,8 s sin bestias) o entre la escena de una emboscada y
     la pelea, el momento parecía tranquilo y podía quedar ahí el autoguardado o la foto segura: reintentar volvía al medio
     del evento. Ahora ni el autoguardado ni la foto segura se toman hasta que pasaron 6 s seguidos sin pelea y 3,5 s sin
     escena. Las oleadas de limos cuentan como pelea de punta a punta (enPelea).
   - CK_PARTIDAS.puntoDeControl(escena): para los eventos por partes que SÍ saben retomar (el Coliseo, ronda por ronda):
     autoguarda en el acto, sin esperar la calma (antes caía entre ronda y ronda sólo si justo daba el tiempo).
   - LA LLEGADA SIEMPRE DEJA SU PUNTO: en los mapas con una bestia quieta a menos de 320 px de la entrada (la Fosa: un huargo
     a 274) el autoguardado de "llegar a otro lugar" no caía nunca, y al morir ahí se volvía al mapa de antes. Recién
     llegado y parado en la entrada, una bestia quieta no cuenta (cargar eso es lo mismo que entrar caminando, con la misma
     protección de llegada); sí cuentan las que persiguen o atacan, las que están encima (200 px), un jefe con barra o una
     escena desde que llegaste. */
(function () {
  if (typeof MainGameScene === 'undefined' || typeof SAVE_KEY === 'undefined') return;
  const P = MainGameScene.prototype;
  const K = 'castleknight_ranuras_v1',
    N = 3;

  // ------------------------------------------------------------------ almacenamiento
  const leer = () => {
    try {
      const a = JSON.parse(localStorage.getItem(K) || 'null');
      if (Array.isArray(a)) return a.concat([null, null, null]).slice(0, N);
    } catch (e) {}
    return [null, null, null];
  };
  let ultEscrito = 0;                     // (05/12) cuándo se escribió el último guardado (ranura o autoguardado)
  const escribir = a => {
    try {
      ultEscrito = performance.now();
      localStorage.setItem(K, JSON.stringify(a));
    } catch (e) {}
  };
  const nombreHeroe = h => {
    const x = (typeof HEROES !== 'undefined' && HEROES[h]) || null;
    return x ? x.name.charAt(0) + x.name.slice(1).toLowerCase() : h || '';
  };
  const llena = r => !!(r && r.story && r.heroe);
  // (v3) el autoguardado va en su propia ranura (así no pisa los puntos que elegiste a mano)
  const KA = 'castleknight_autoguardado_v1';
  const leerAuto = () => { try { const a = JSON.parse(localStorage.getItem(KA) || 'null'); return llena(a) ? a : null; } catch (e) { return null; } };
  const escribirAuto = a => { try { if (a) { ultEscrito = performance.now(); localStorage.setItem(KA, JSON.stringify(a)); } else localStorage.removeItem(KA); } catch (e) {} };
  const autoPrendido = () => { try { const O = window.CK_OPCIONES && CK_OPCIONES.O; return !O || O.autoguardado !== false; } catch (e) { return true; } };
  // la primera vez: las partidas viejas (una por héroe) pasan a las ranuras
  (function migrar() {
    try {
      if (localStorage.getItem(K)) return;
      const v = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}') || {};
      const hs = Object.keys(v)
        .filter(h => h[0] !== '_' && v[h] && typeof v[h] === 'object' && v[h].step !== undefined)
        .sort((a, b) => (v[b].savedAt || 0) - (v[a].savedAt || 0))
        .slice(0, N);
      if (!hs.length) return;
      const r = [null, null, null];
      hs.forEach((h, i) => (r[i] = { nombre: 'Partida de ' + nombreHeroe(h), heroe: h, story: v[h], fecha: v[h].savedAt || Date.now(), tiempo: 0, lugar: null }));
      escribir(r);
    } catch (e) {}
  })();

  let activa = null, // ranura en uso
    nueva = null, // { i, nombre } mientras se elige héroe para una partida nueva
    deAuto = false; // (v3) la partida que arranca sale del autoguardado

  // ------------------------------------------------------------------ el juego guarda en la ranura
  const cargar0 = P.loadSave;
  P.loadSave = function () {
    const o = cargar0.apply(this, arguments);
    if (activa === null || this._ckSinRanuras) return o;
    const r = deAuto ? leerAuto() : leer()[activa],
      out = Object.assign({}, o);
    // con una ranura en uso sólo cuenta lo de esa ranura: antes, al elegir otro héroe en una partida nueva aparecían las
    // partidas viejas de ese héroe (botón "¡CONTINUAR AVENTURA!" y "NUEVA PARTIDA (nivel…)") aunque empezaras de cero
    Object.keys(out).forEach(h => { if (h[0] !== '_') out[h] = undefined; });
    if (!nueva && r && r.heroe && r.story) out[r.heroe] = r.story;
    out[this.playerHero] = !nueva && r && r.heroe === this.playerHero && r.story ? r.story : undefined;
    return out;
  };
  // desbloquear al orco guarda "todo lo de loadSave": que use lo de verdad y no borre las partidas viejas
  const desbloquear0 = P.unlockHero;
  if (desbloquear0)
    P.unlockHero = function () {
      this._ckSinRanuras = true;
      try {
        return desbloquear0.apply(this, arguments);
      } finally {
        this._ckSinRanuras = false;
      }
    };
  const lugarActual = s => {
    if (!s.player || !s.player.body) return null;
    const z = s.currentZoneKey(),
      c = s.currentInterior,
      b = s.player.body,
      x = Math.round(b.center.x),
      y = Math.round(b.bottom);
    if (!c) return { zona: 'village', x, y };
    if (/^(ed_.+\.main|castle\.\w+|ruins\.\w+)$/.test(z)) return { zona: z, x: x - c.area.x, y: y - c.area.y };
    const ret = s._interiorReturn; // casas por dentro: volvés frente a la puerta
    return ret ? { zona: 'village', x: Math.round(ret.x), y: Math.round(ret.y) } : null;
  };
  // sinLugar: guardar la historia sin tocar el lugar (al continuar, el héroe todavía no llegó adonde había quedado)
  const guardar = (s, conHistoria, sinLugar) => {
    if (activa === null || s._gameMode !== 'campaign' || !s.story) return;
    const r = leer();
    let slot = r[activa];
    if (nueva) {
      slot = { nombre: nueva.nombre, heroe: s.playerHero, story: null, fecha: Date.now(), tiempo: 0, lugar: null };
      s._ckNombre = nueva.nombre;
      nueva = null;
    }
    if (!slot) return;
    if (conHistoria || !slot.story) slot.story = Object.assign({}, s.story, { savedAt: Date.now() });
    slot.heroe = s.playerHero;
    slot.fecha = Date.now();
    const l = sinLugar ? null : lugarActual(s);
    if (l) slot.lugar = l;
    slot.tiempo = Math.round((slot.tiempo || 0) + (s._ckJugado || 0));
    s._ckJugado = 0;
    r[activa] = slot;
    escribir(r);
  };
  const guardarHistoria0 = P.saveStory;
  const conTotems = () => !!window.CK_TOTEMS;   // (v2) sin tótems, el guardado de antes
  // (v2) ¿hay algo sin guardar? Se compara lo que importa de la historia (paso, nivel, monedas, pociones, misiones, cofres
  // abiertos...) con lo del último guardado. No cuentan lo que el juego anota solo al llegar o al caminar (dónde van los
  // cofres y las notas, el mapa descubierto, las ayudas vistas): si no, siempre diría que hay cosas sin guardar.
  const AUTO = /(_pos\d*|_rev)$|^(ayudas|hab_vistas|gente|notas_cofre|carga_vistos|terrenoRoto|presentados)$/;
  // (lo vacío tampoco: {} o ceros o false que el juego arma al llegar a un lugar)
  const vacio = v => v == null || v === false || v === 0 || v === '' ||
    (Array.isArray(v) ? v.every(vacio) : typeof v === 'object' ? Object.keys(v).every(k => vacio(v[k])) : false);
  const firma = st => {
    try {
      if (!st) return '';
      const f = {}; Object.keys(st.flags || {}).sort().forEach(k => { if (!AUTO.test(k) && !vacio(st.flags[k])) f[k] = st.flags[k]; });
      return JSON.stringify([st.step, st.count, st.level, st.xp, st.coins, st.maxHealth, st.inv, st.up, f]);
    } catch (e) { return ''; }
  };
  const marcarGuardado = s => { s._ckFirma = firma(s.story); s._ckSinGuardar = false; };
  const sinGuardar = s => !!(s && s.story && (s._ckFirma !== undefined ? firma(s.story) !== s._ckFirma : s._ckSinGuardar));
  P.saveStory = function () {
    if (activa === null) return guardarHistoria0.apply(this, arguments);
    // (v2) no se escribe: la partida se guarda en los tótems. Sólo la partida nueva guarda su arranque.
    if (!conTotems()) { guardar(this, true); return; }
    if (nueva) { guardar(this, true, true); return; }
    this._ckSinGuardar = true;
  };
  // (v2) guardar acá (los tótems): la historia entera (copia), el lugar dado y el resto. true si se guardó.
  // (v3) el tiempo jugado va con la partida (s._ckTotal, en segundos)
  const total = s => Math.round((s._ckTotal || 0));
  const copiaHistoria = s => {
    let c; try { c = JSON.parse(JSON.stringify(s.story)); } catch (e) { return null; }
    c.savedAt = Date.now(); c.maxHealth = s.maxHealth || c.maxHealth; return c;
  };
  // (v3) guardar en la ranura i (0..2): pasa a ser la de la partida. true si quedó guardado.
  const guardarEn = (s, i, lugar) => {
    if (activa === null || !(i >= 0 && i < N) || s._gameMode !== 'campaign' || !s.story) return false;
    const r = leer(), previa = r[activa];
    const copia = copiaHistoria(s); if (!copia) return false;
    const nombre = s._ckNombre || (previa && previa.nombre) || 'Partida ' + (i + 1);
    r[i] = { nombre, heroe: s.playerHero, story: copia, fecha: Date.now(), lugar: lugar || lugarActual(s), hora: s.dayClock || 0, tiempo: total(s) };
    escribir(r);
    // (si una prueba del panel no deja escribir, no quedó guardado)
    const x = leer()[i], ok = !!(x && x.story && x.story.savedAt === copia.savedAt);
    if (ok) { activa = i; s._ckNombre = nombre; s._ckJugado = 0; marcarGuardado(s); ponerContinuar(); }
    return ok;
  };
  const guardarAqui = (s, lugar) => guardarEn(s, activa, lugar);
  const borrar0 = P.deleteSave;
  P.deleteSave = function (hero) {
    if (activa === null) return borrar0.apply(this, arguments);
    const r = leer();
    if (r[activa] && r[activa].heroe === hero) {
      r[activa].story = null;
      escribir(r);
    }
  };

  // al empezar: la ranura queda atada al héroe y, si venías a continuar, vas al lugar donde quedaste
  const iniciar0 = P.initStory;
  P.initStory = function () {
    const r = iniciar0.apply(this, arguments);
    if (activa === null) return r;
    const lugar = this._ckIrA;
    this._ckIrA = null;
    const esNueva = !!nueva;
    if (!conTotems()) guardar(this, true, !!lugar);
    else if (esNueva) guardar(this, true, true);       // (v2) la partida nueva guarda su arranque; al continuar no se escribe nada
    marcarGuardado(this); this._ckJugado = 0;
    const auto = deAuto && !esNueva;
    const slot = auto ? leerAuto() : leer()[activa];
    deAuto = false;
    // (v3) el nombre y el tiempo jugado van con la partida; el autoguardado arranca a contar desde acá
    this._ckNombre = slot ? slot.nombre : this._ckNombre;
    this._ckTotal = esNueva ? 0 : (slot && slot.tiempo) || 0;
    this._ckAuto = { paso: this.story ? this.story.step : 0, zona: null, ult: performance.now(), pend: 0 };
    if (slot && slot.hora && !esNueva) this.dayClock = slot.hora;
    if (slot) this.time.delayedCall(1600, () => this.story && this.showZoneTitle(esNueva ? 'Capítulo 1 · La niebla del norte' : auto ? 'Autoguardado recuperado' : 'Partida recuperada', '«' + slot.nombre + '»'));
    if (lugar && lugar.zona !== 'village' && lugar.zona) { llegada(this, true); this.time.delayedCall(300, () => irA(this, lugar, 0)); }
    else if (lugar) { llegada(this, true); this.time.delayedCall(100, () => {
      if (!this.currentInterior) { this.placePlayerFeetAt(lugar.x, lugar.y - 10); this.cameras.main.centerOn(this.player.x, this.player.y); }
      this.time.delayedCall(500, () => llegada(this, false));
    }); }
    return r;
  };
  const RETORNO = { camino_al_castillo: { x: 540, y: 610 }, taberna_2: { x: 454, y: 435 }, castle: { x: 540, y: 610 }, ruins: { x: 24, y: 168 } };
  // (v2) la llegada a lo guardado: pantalla negra y sin escenas ni charlas hasta estar ahí (y un ratito más)
  let negro = null;
  const llegada = (s, on) => {
    try {
      if (!negro) {
        negro = document.createElement('div'); negro.id = 'ck-llegada';
        negro.style.cssText = 'position:absolute;inset:0;z-index:7990;background:#000;pointer-events:none;opacity:0;transition:opacity .35s';
      }
      const h = document.getElementById('game-wrapper') || document.body; if (negro.parentElement !== h) h.appendChild(negro);
      if (on) { s._ckLlegando = true; negro.style.transition = 'none'; negro.style.opacity = '1'; }
      else { s._ckLlegando = false; negro.style.transition = 'opacity .45s'; negro.style.opacity = '0'; }
    } catch (e) {}
  };
  const llegue = (s, z, intento) => {
    if (!s.story) return llegada(s, false);
    if ((s.currentZoneKey() !== z || s._doorTransition) && intento < 40) { s.time.delayedCall(150, () => llegue(s, z, intento + 1)); return; }
    s.time.delayedCall(450, () => llegada(s, false));
  };
  const engancharEscenas = () => {
    const E = window.CK_ESCENA;
    if (E && E.correr && !E.correr._ckLleg) {
      const c0 = E.correr; E.correr = function (S) { if (S && S._ckLlegando) return Promise.resolve(false); return c0.apply(this, arguments); }; E.correr._ckLleg = true;
    }
  };
  const dlg0 = P.openDialog;
  if (dlg0) P.openDialog = function () { if (this._ckLlegando) return; return dlg0.apply(this, arguments); };
  const irA = (s, l, intento) => {
    if (!s.story || s._gameMode !== 'campaign') return llegada(s, false);
    engancharEscenas();
    if (s._doorTransition) {
      if (intento < 20) s.time.delayedCall(250, () => irA(s, l, intento + 1));
      else llegada(s, false);
      return;
    }
    llegue(s, l.zona, 0);
    let m = /^ed_(.+)\.main$/.exec(l.zona);
    if (m) {
      if (!s.ckEntrar || !s.ckEntrar(m[1], { x: l.x, y: l.y - 10 })) return;
      const ret = RETORNO[m[1]] || (/trono/.test(m[1]) ? RETORNO.castle : null);
      if (ret) s._interiorReturn = { x: ret.x, y: ret.y, zoom: 1.5 };
      return;
    }
    m = /^(castle|ruins)\.(\w+)$/.exec(l.zona);
    if (!m) return;
    const tipo = m[1],
      nombre = m[2];
    if (tipo === 'castle' && nombre === 'road' && window.CK_CAMINO) return irA(s, { zona: 'ed_camino_al_castillo.main', x: 60, y: 444 }, intento);
    s._interiorReturn = { x: RETORNO[tipo].x, y: RETORNO[tipo].y, zoom: 1.5 };
    s.fadeTransition(() => {
      const b = s.buildInterior(tipo === 'castle' ? { _houseName: 'Castle', _interiorIndex: 5, _interiorKind: 'castle', _ck: true } : { _houseName: 'Ruins', _interiorIndex: 7, _interiorKind: 'ruins' }),
        a = b.areas[nombre] || b.areas[b.start];
      s.currentInterior = { building: b, areaName: b.areas[nombre] ? nombre : b.start, area: a };
      s._areaSwitchHold = true;
      s.showInteriorArea(a, b.areas[nombre] ? { x: a.x + l.x, y: a.y + l.y - 10 } : a.spawn);
    });
  };

  // el tiempo jugado se cuenta (se suma al guardar en un tótem). (v2) El lugar ya no se guarda solo.
  const update0 = P.update;
  P.update = function (time, delta) {
    const r = update0.apply(this, arguments);
    if (activa !== null && this._gameMode === 'campaign' && this.story && !this.isGamePaused) {
      this._ckJugado = (this._ckJugado || 0) + (delta || 16) / 1000;
      this._ckTotal = (this._ckTotal || 0) + (delta || 16) / 1000;
      if (conTotems()) try { autoVigilar(this); } catch (e) {}
      // sin tótems: el lugar y el tiempo se guardan solos cada 5 s, como antes
      if (!conTotems()) {
        this._ckGuardaEn = (this._ckGuardaEn || 0) - (delta || 16);
        if (this._ckGuardaEn <= 0 && !this._doorTransition && !this.isDead) { this._ckGuardaEn = 5000; guardar(this, false); }
      }
    }
    return r;
  };
  // (v2) "Reiniciar" (pausa) en la campaña: vuelve al último guardado, frente a su tótem
  const camp0 = P.startCampaign;
  P.startCampaign = function () {
    try {
      if (conTotems() && activa !== null && !nueva && !this._ckIrA && !this._ckPruebaArranca) {
        const x = leer()[activa], a = leerAuto();
        // (v3) si el autoguardado de esta partida es más nuevo, se vuelve a él
        if (a && a.de === activa && (!llena(x) || (a.fecha || 0) > (x.fecha || 0))) { deAuto = true; this.playerHero = a.heroe; this._ckIrA = a.lugar || null; }
        else if (llena(x)) { this.playerHero = x.heroe; this._ckIrA = x.lugar || null; }
      }
    } catch (e) {}
    return camp0.apply(this, arguments);
  };

  // ------------------------------------------------------------------ (v3) autoguardado
  const PRUEBA = () => !!(window.CK_PANEL_PRUEBAS && CK_PANEL_PRUEBAS.st && CK_PANEL_PRUEBAS.st.prueba);
  // un momento tranquilo: sin escenas, diálogos, ventanas, puertas, llegadas ni bestias encima
  const tranquilo = s => {
    if (s._ckEscena || s.dialogOpen || s._overlay || s._doorTransition || s.isDead || s.isGamePaused || s._ckLlegando || s._ckCargando) return false;
    if (document.body.classList.contains('ck-escena') || document.body.classList.contains('ck-telon-on')) return false;
    if (!s.player || !s.player.body) return false;
    try {
      const px = s.player.x, py = s.player.y;
      if (s.enemies && s.enemies.getChildren().some(e => e.active && !e.isDead && !e._ckAliado && (e.state === 'chase' || Math.hypot(e.x - px, e.y - py) < 200))) return false;
    } catch (e) {}
    return true;
  };
  let avisoEl = null;
  const aviso = () => {
    try {
      if (!avisoEl) {
        const st = document.createElement('style'); st.id = 'ck-autoguardado-css';
        st.textContent = `#ck-autoguardado { position: absolute; right: 18px; bottom: 16px; z-index: 7600; display: flex; align-items: center; gap: 8px; pointer-events: none;
  font-family: Pixuf, monospace; font-size: 12px; color: #f2e6cc; background: rgba(15, 10, 6, .78); border: 2px solid #6b4a1c; padding: 6px 10px 5px 8px;
  box-shadow: 0 0 0 2px #0f0a06; opacity: 0; transform: translateY(6px); transition: opacity .35s, transform .35s; }
#ck-autoguardado.on { opacity: 1; transform: none; }
#ck-autoguardado img { width: 16px; height: 16px; image-rendering: pixelated; animation: ckAutoGira 1.1s linear 1; }
@keyframes ckAutoGira { 0% { transform: scale(.6); opacity: .3; } 50% { transform: scale(1.15); opacity: 1; } 100% { transform: scale(1); } }`;
        document.head.appendChild(st);
        avisoEl = document.createElement('div'); avisoEl.id = 'ck-autoguardado';
        avisoEl.innerHTML = '<img src="assets/UI/pix/save.png" alt="">Autoguardado';
      }
      const h = document.fullscreenElement || document.getElementById('game-wrapper') || document.body; if (avisoEl.parentElement !== h) h.appendChild(avisoEl);
      const img = avisoEl.querySelector('img'); img.style.animation = 'none'; void img.offsetWidth; img.style.animation = '';
      avisoEl.classList.add('on'); clearTimeout(avisoEl._t); avisoEl._t = setTimeout(() => avisoEl.classList.remove('on'), 2200);
    } catch (e) {}
  };
  // (05/12, pedido del dueño: "en Brumavieja, cuando me emboscan los esqueletos, si me matan reaparezco peleando si le doy
  // reintentar; al morir y reintentar debo ir hasta el último checkpoint, en todos los mapas y eventos de pelea") el
  // autoguardado nunca se hace con una pelea cerca o empezando: sin jefe con barra, sin batalla de Bruno, sin emboscada en
  // curso, sin bestias persiguiendo, atacando o a menos de 320 px. Y cada 2,5 s, en un momento así, queda una foto segura
  // (la historia y el lugar): el autoguardado de "antes de un evento" usa la de unos segundos antes y lejos de donde
  // empieza, así reintentar arranca antes del evento y no en el medio.
  const enPelea = (s, sinQuietas) => {      // (v10) sinQuietas: no cuentan las bestias quietas cerca (la entrada de un mapa)
    try {
      if (s._ckBat || (s._ckBruma && !s._ckBruma.fin) || (s._cgMuro && s._cgMuro.fase) || s._ccPelea && !s._ccPelea.fin) return true;
      // (v10) las oleadas de limos de la noche, también en la pausa entre una y otra
      const L = s._ckLimos; if (L && !L.terminado && ((L.vivos && L.vivos.some(e => e.active && !e.isDead)) || s.time.now < (L.espera || 0) + 3000)) return true;
      const B = window.CK_BARRAS, j = B && B.activa && B.activa(); if (j && j.active && !j.isDead) return true;
      const px = s.player.x, py = s.player.y;
      const peleando = e => e.state === 'chase' || e.state === 'rising' || e.isAttacking || /^ck/.test(e.state || '');
      return !!(s.enemies && s.enemies.getChildren().some(e => {
        if (!e.active || e.isDead || e._ckAliado || e.state === 'dormant') return false;
        const d = Math.hypot(e.x - px, e.y - py);
        return (!sinQuietas && d < 320) || (d < 700 && peleando(e));
      }));
    } catch (e) { return false; }
  };
  const seguro = s => tranquilo(s) && !enPelea(s);
  // (v10) la calma: cuándo fue la última pelea y la última escena (se mira 5 veces por segundo). Un momento "seguro" suelto
  // no alcanza: puede ser la pausa entre dos oleadas, o el segundo que va de la escena de una emboscada a la pelea
  const CALMA_PELEA = 6000, CALMA_ESCENA = 3500;
  let ultPelea = -1e9, ultViva = -1e9, ultEscena = -1e9, ultMirada = 0;
  const mirarCalma = s => {
    const now = performance.now(); if (now - ultMirada < 200) return; ultMirada = now;
    if (s._ckEscena || document.body.classList.contains('ck-escena')) ultEscena = now;
    if (s.isDead || enPelea(s)) ultPelea = now;
    if (s.isDead || enPelea(s, true)) ultViva = now;
  };
  // (v10) recién llegado a un lugar: parado en la entrada (a menos de 140 px de donde apareció), en los primeros 20 s, sin
  // escena ni pelea de verdad desde que llegó. A = s._ckAuto (lleg = { t, l } lo anota autoVigilar al cambiar de lugar)
  const enLlegada = s => {
    const g = s._ckAuto && s._ckAuto.lleg; if (!g) return false;
    const now = performance.now();
    if (now - g.t > 20000 || ultViva > g.t || ultEscena > g.t || !tranquilo(s) || enPelea(s, true)) return false;
    const l = lugarActual(s); if (!l) return false;
    if (!g.l) g.l = l;                          // dónde quedó parado al destaparse el lugar
    return l.zona === g.l.zona && Math.hypot(l.x - g.l.x, l.y - g.l.y) < 140;
  };
  const enCalma = s => { const now = performance.now(); return seguro(s) && now - ultPelea >= CALMA_PELEA && now - ultEscena >= CALMA_ESCENA; };
  const SEGUROS = []; let ultSeguro = 0;
  const tomarSeguro = s => {
    if (s.isDead) { SEGUROS.length = 0; return; }       // al caer, lo de antes ya no sirve (reintentar carga otra historia)
    const now = performance.now(); if (now - ultSeguro < 2500) return; ultSeguro = now;
    if (activa === null || s._gameMode !== 'campaign' || !s.story || PRUEBA() || nueva || !enCalma(s)) return;
    const l = lugarActual(s); if (!l) return;
    const copia = copiaHistoria(s); if (!copia) return;
    SEGUROS.push({ t: now, ref: s.story, zona: s.currentZoneKey ? s.currentZoneKey() : '', l, copia, heroe: s.playerHero, hora: s.dayClock || 0 });
    if (SEGUROS.length > 24) SEGUROS.shift();
  };
  // la foto segura para un evento que empieza: de esta misma zona y esta misma historia (no de antes de cargar), más nueva
  // que el último guardado, de 1,5 s antes o más; la última que esté a 140 px o más de acá, y si no hay ninguna tan lejos,
  // la más vieja de la zona. Si no hay ninguna, no se autoguarda (reintentar vuelve al guardado de antes, que es anterior
  // al evento)
  const seguroAntes = s => {
    const now = performance.now(), z = s.currentZoneKey ? s.currentZoneKey() : '', l = lugarActual(s);
    const L = SEGUROS.filter(x => x.ref === s.story && x.zona === z && x.t > ultEscrito && now - x.t >= 1500 && now - x.t < 300000);
    if (!L.length) return null;
    const lejos = L.filter(x => !l || Math.hypot(x.l.x - l.x, x.l.y - l.y) >= 140);
    return lejos.length ? lejos[lejos.length - 1] : L[0];
  };
  const autoguardarSeguro = (s, f) => {
    if (!autoPrendido() || activa === null || s._gameMode !== 'campaign' || !s.story || !conTotems() || PRUEBA() || nueva || !f) return false;
    const copia = JSON.parse(JSON.stringify(f.copia)); copia.savedAt = Date.now();
    escribirAuto({ nombre: s._ckNombre || 'Partida', heroe: f.heroe, story: copia, fecha: Date.now(), lugar: f.l, hora: f.hora, tiempo: total(s), de: activa, auto: true, seguro: true });
    const a = leerAuto(), ok = !!(a && a.story && a.story.savedAt === copia.savedAt);
    if (ok) { aviso(); ponerContinuar(); }
    return ok;
  };
  const autoguardar = s => {
    if (!autoPrendido() || activa === null || s._gameMode !== 'campaign' || !s.story || !conTotems() || PRUEBA() || nueva) return false;
    const l = lugarActual(s); if (!l) return false;
    const copia = copiaHistoria(s); if (!copia) return false;
    escribirAuto({ nombre: s._ckNombre || 'Partida', heroe: s.playerHero, story: copia, fecha: Date.now(), lugar: l, hora: s.dayClock || 0, tiempo: total(s), de: activa, auto: true });
    const a = leerAuto(), ok = !!(a && a.story && a.story.savedAt === copia.savedAt);
    if (ok) { marcarGuardado(s); aviso(); ponerContinuar(); }
    return ok;
  };
  // cuándo: al avanzar la historia (2,5 s después), al llegar a otro lugar (3 s) y cada 4 minutos; siempre en un momento tranquilo
  const autoVigilar = s => {
    const A = s._ckAuto; if (!A || !autoPrendido()) return;
    const now = performance.now(), z = s.currentZoneKey ? s.currentZoneKey() : '';
    if (s.story.step !== A.paso) { A.paso = s.story.step; A.pend = Math.max(A.pend, now + 2500); }
    if (z && z !== A.zona && !s._doorTransition) { if (A.zona !== null) { A.pend = Math.max(A.pend, now + 3000); A.lleg = { t: now, l: null }; } A.zona = z; }
    if (!A.pend && now - A.ult > 240000 && sinGuardar(s)) A.pend = now;
    mirarCalma(s);
    tomarSeguro(s);
    if (A.pend && now >= A.pend && (enCalma(s) || enLlegada(s))) { A.pend = 0; A.ult = now; A.lleg = null; autoguardar(s); }
  };

  // ------------------------------------------------------------------ (v3) elegir la ranura al guardar (carteles y camas)
  const cssGuardar = `
.ckg-lista { display: flex; flex-direction: column; gap: 6px; margin: 4px 0 8px; text-align: left; }
.ckg-slot { display: flex; align-items: center; gap: 10px; padding: 7px 8px; background: rgba(255, 244, 214, .55); border: 2px solid rgba(90, 50, 20, .45); }
.ckg-slot.uso { border-color: #b07a2a; background: rgba(255, 226, 150, .55); box-shadow: inset 0 0 0 1px #ffe3a0; }
.ckg-info { flex: 1; min-width: 0; }
.ckg-info b { display: block; font-size: 15px; color: #3a2208; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ckg-info b em { font-style: normal; font-size: 12px; color: #8a5a1c; }
.ckg-info span { display: block; font-size: 12px; color: #6b4a1c; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ckg-acc { display: flex; gap: 6px; flex: none; }
.ckg-acc button, .ckg-volver { padding: 6px 10px; font-family: inherit; font-size: 13px; cursor: pointer; color: #f6ead2;
  background: linear-gradient(180deg, #7a5434, #4f331d); border: 2px solid #2a1606; box-shadow: inset 0 1px 0 rgba(255, 230, 180, .35); }
.ckg-acc button.oro { background: linear-gradient(180deg, #b07a2a, #6e4a12); color: #fff6e2; }
.ckg-acc button.rojo { background: linear-gradient(180deg, #a5432f, #6e2316); color: #fff3ea; }
.ckg-acc button:hover, .ckg-volver:hover { filter: brightness(1.15); }
.ckg-volver { display: block; margin: 0 auto 4px; }
#ck-guardar { position: absolute; inset: 0; z-index: 70; display: none; align-items: center; justify-content: center; background: rgba(8, 6, 4, 0.72); font-family: var(--ui-font); }
#ck-guardar.on { display: flex; }
#ck-guardar .ck-win { width: min(520px, 94%); }
#ck-guardar .ckg-sub { text-align: center; font-size: 13px; color: #6b4a1c; margin: 0 0 8px; }`;
  const cssG = () => { if (!document.getElementById('ck-guardar-css')) { const st = document.createElement('style'); st.id = 'ck-guardar-css'; st.textContent = cssGuardar; document.head.appendChild(st); } };
  /** Pinta las tres ranuras en cont: "GUARDAR AQUÍ" en cada una (pregunta antes de pisar otra). alElegir(i). o.volver: botón para volver. */
  const pintarGuardar = (cont, s, alElegir, o, confirmar) => {
    cssG(); o = o || {};
    const r = leer(), ahora = Date.now();
    cont.innerHTML = '<div class="ckg-lista">' + r.map((x, i) => {
      const uso = i === activa, mismo = llena(x) && x.nombre === s._ckNombre && x.heroe === s.playerHero;
      if (confirmar === i)
        return `<div class="ckg-slot"><div class="ckg-info"><b>Ranura ${i + 1} · ${esc(x.nombre)}</b><span>${mismo ? '¿Guardar encima de este punto?' : '¿Guardar encima? Esa partida se pierde.'}</span></div>` +
          `<div class="ckg-acc"><button type="button" class="rojo" data-g="si" data-i="${i}">SÍ</button><button type="button" data-g="no" data-i="${i}">NO</button></div></div>`;
      const st = (x && x.story) || {};
      const det = llena(x) ? `${esc(nombreHeroe(x.heroe))} · Nivel ${st.level || 1} · ${esc(lugarTexto(x.lugar))} · ${hace(ahora - (x.fecha || ahora))}` : 'Vacía';
      return `<div class="ckg-slot${uso ? ' uso' : ''}"><div class="ckg-info"><b>Ranura ${i + 1}${llena(x) ? ' · ' + esc(x.nombre) : ''}${uso ? ' <em>· la de esta partida</em>' : ''}</b><span>${det}</span></div>` +
        `<div class="ckg-acc"><button type="button" class="oro" data-g="aca" data-i="${i}">GUARDAR AQUÍ</button></div></div>`;
    }).join('') + '</div>' + (o.volver ? '<button type="button" class="ckg-volver">◂ Volver</button>' : '');
    cont.querySelectorAll('[data-g]').forEach(b => b.onclick = e => {
      e.stopPropagation();
      try { sfx.fx('ui_click', 0.6, { minGap: 80 }); } catch (er) {}
      const i = +b.dataset.i, g = b.dataset.g;
      if (g === 'aca') { if (llena(leer()[i]) && i !== activa) return pintarGuardar(cont, s, alElegir, o, i); return alElegir(i); }
      if (g === 'si') return alElegir(i);
      return pintarGuardar(cont, s, alElegir, o, null);
    });
    const v = cont.querySelector('.ckg-volver'); if (v) v.onclick = e => { e.stopPropagation(); o.volver(); };
  };
  /** La ventana para elegir dónde guardar (las camas): se abre cuando se puede y guarda en lugar (o donde está el héroe). */
  const elegirYGuardar = (s, lugar, titulo, n) => {
    n = n || 0;
    if (activa === null || !s.story || s._gameMode !== 'campaign') return;
    if (!s.openOverlay || s._overlay || s.dialogOpen || s._doorTransition || s._ckEscena) { if (n < 40) s.time.delayedCall(250, () => elegirYGuardar(s, lugar, titulo, n + 1)); return; }
    cssG();
    let el = document.getElementById('ck-guardar');
    const host = document.getElementById('game-wrapper') || document.body;
    if (!el) {
      el = document.createElement('div'); el.id = 'ck-guardar';
      el.innerHTML = '<div class="ck-win"><h3></h3><p class="ckg-sub">Elegí la ranura. La de esta partida está marcada; en otra podés guardar otro punto de la aventura.</p><div class="ckg-cont"></div><button class="ck-close">No guardar (Esc)</button></div>';
      host.appendChild(el);
    } else if (el.parentElement !== host) host.appendChild(el);
    el.querySelector('h3').textContent = titulo || 'Guardar la partida';
    if (!s.openOverlay('ck-guardar')) return;
    try { sfx.fx('book_open', 0.4, { rate: 1.3 }); } catch (e) {}
    el.querySelector('.ck-close').onclick = () => s.closeOverlay && s.closeOverlay();
    pintarGuardar(el.querySelector('.ckg-cont'), s, i => {
      const ok = guardarEn(s, i, lugar);
      if (s.closeOverlay) s.closeOverlay();
      try { const J = window.CK_SONIDOS_JEFES; if (!(J && J.tocar && J.tocar('jf_guardado', 0.9))) sfx.fx('quest_done', 0.8); } catch (e) {}
      try { s.createFloatingText(s.player.x, s.player.y - 50, ok ? '✦ GUARDADO EN LA RANURA ' + (i + 1) + ' ✦' : 'No se pudo guardar', ok ? 0xffe2a0 : 0xfca5a5); } catch (e) {}
    });
  };

  // ------------------------------------------------------------------ pantalla de ranuras
  const css = `
#ck-ranuras .modal-card{max-width:760px;width:94%;padding:26px 28px}
.ckr-lista{display:flex;flex-direction:column;gap:12px;margin:14px 0 18px}
.ckr-slot{display:flex;align-items:center;gap:14px;text-align:left;background:linear-gradient(180deg,#4a2a14,#2e180a);border:4px solid #140803;
  box-shadow:inset 0 0 0 2px #7a4a22;padding:10px 12px;color:var(--ui-cream,#f6e6c2);font-family:var(--ui-font,monospace)}
.ckr-slot.vacia{opacity:.85;border-style:dashed}
.ckr-cara{width:56px;height:56px;flex:0 0 56px;image-rendering:pixelated;background:#1b0d06;border:3px solid #140803;object-fit:cover}
.ckr-info{flex:1;min-width:0}
.ckr-nombre{font-size:16px;color:var(--ui-gold,#ffd77a);text-shadow:0 2px 0 #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ckr-det{font-size:11px;line-height:1.5;color:var(--ui-cream-dim,#c9b28a);margin-top:3px}
.ckr-acc{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
.ckr-btn{font-family:var(--ui-font,monospace);font-size:12px;padding:8px 10px;cursor:pointer;color:#ffe6a8;background:linear-gradient(180deg,#7a4a1e,#4a2810);
  border:3px solid #140803;box-shadow:inset 0 0 0 1px #b07a3c;text-shadow:0 1px 0 #000}
.ckr-btn:hover,.ckr-btn:focus{filter:brightness(1.25);outline:none}
.ckr-btn.oro{background:linear-gradient(180deg,#c48a22,#7c5210);color:#fff4cf}
.ckr-btn.rojo{background:linear-gradient(180deg,#8a2a1e,#4e130c)}
.ckr-input{font-family:var(--ui-font,monospace);font-size:14px;width:100%;box-sizing:border-box;padding:8px;margin-top:6px;background:#f3e2bd;color:#2b1206;border:3px solid #140803}
.ckr-pie{display:flex;justify-content:center}
#btn-menu-continuar{border-image-source:url('assets/UI/theme/plank_gold.png') !important}
#btn-hero-newgame{display:none !important}
.ckr-slot.auto{border-style:double;border-color:#6b4a14;box-shadow:inset 0 0 0 2px #c48a22}
.ckr-nombre small{display:inline-block;vertical-align:middle;margin-left:8px;padding:3px 6px 2px;font-family:Pixuf,monospace;font-size:10px;font-weight:400;
  letter-spacing:.5px;color:#fff3cf;background:#6b4a14;border:1px solid #2a1606;text-shadow:none}
/* (v3) con cuatro filas (el autoguardado arriba): el cuadro más ancho y los botones a la derecha (abajo si no entran) */
body #ck-ranuras .modal-card{max-width:min(980px,96vw) !important;width:96% !important;max-height:94vh;overflow-y:auto;box-sizing:border-box}
#ck-ranuras .ckr-slot{flex-wrap:wrap}
#ck-ranuras .ckr-info{flex:1 1 280px}
#ck-ranuras .ckr-acc{flex:0 1 auto;margin-left:auto}
`;
  const estilo = () => {
    if (document.getElementById('ck-ranuras-css')) return;
    const st = document.createElement('style');
    st.id = 'ck-ranuras-css';
    st.textContent = css;
    document.head.appendChild(st);
  };
  const hace = ms => {
    const s = Math.floor(ms / 1000);
    if (s < 60) return 'recién';
    const m = Math.floor(s / 60);
    if (m < 60) return 'hace ' + m + ' min';
    const h = Math.floor(m / 60);
    if (h < 24) return 'hace ' + h + ' h';
    const d = Math.floor(h / 24);
    return d === 1 ? 'ayer' : 'hace ' + d + ' días';
  };
  const duracion = seg => {
    const m = Math.floor((seg || 0) / 60);
    return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + (m % 60) + ' min';
  };
  const lugarTexto = l => {
    if (!l || !l.zona || l.zona === 'village') return 'Aldea del Roble';
    const t = {
      'ed_camino_al_castillo.main': 'Camino al Castillo',
      'ed_taberna_2.main': 'Taberna del Roble',
      'ed_salon_del_trono_3.main': 'Gran Salón del Trono',
      'castle.courtyard': 'Patio del Castillo',
      'castle.training': 'Patio de Armas',
      'castle.library': 'Biblioteca',
      'castle.kingroom': 'Aposentos del Rey',
      'castle.kitchen': 'Cocina Real',
      'castle.armory': 'Armería',
      'castle.garden': 'Jardín Real',
      'castle.walls': 'Adarve'
    }[l.zona];
    // las zonas que conoce el minimapa (también las salas nuevas del editor) tienen su nombre ahí
    const mm = window.CK_MINIMAPA && window.CK_MINIMAPA.Z && window.CK_MINIMAPA.Z[l.zona];
    return t || (mm && mm.n) || (/^ruins\./.test(l.zona) ? 'Aldea en Ruinas' : /^castle\./.test(l.zona) ? 'Castillo' : 'Aldea del Roble');
  };
  const objetivo = st => {
    if (!st || typeof QUESTS === 'undefined') return '';
    const q = QUESTS[Math.min(st.step || 0, QUESTS.length - 1)];
    const p = window.CK_HISTORIA && window.CK_HISTORIA.parte(st);
    return p ? window.CK_HISTORIA.OBJ[p] : q ? q.goal : '';
  };
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  let escena = null;
  const cerrar = () => {
    const m = document.getElementById('ck-ranuras');
    if (m) m.classList.remove('active');
  };
  const abrir = s => {
    escena = s;
    estilo();
    let m = document.getElementById('ck-ranuras');
    if (!m) {
      m = document.createElement('div');
      m.id = 'ck-ranuras';
      m.className = 'modal-overlay';
      m.innerHTML = '<div class="modal-card"><div class="epitaph-header">✦ CAMPAÑA ✦</div><h2 class="modal-title">PARTIDAS GUARDADAS</h2>' +
        '<p class="modal-subtitle">Elegí una ranura para seguir donde quedaste o empezar una aventura nueva</p><div class="ckr-lista"></div>' +
        '<div class="ckr-pie"><button class="ckr-btn" data-acc="volver">◂ VOLVER</button></div></div>';
      (document.getElementById('game-wrapper') || document.body).appendChild(m);
      m.addEventListener('click', e => {
        const b = e.target.closest('[data-acc]');
        if (!b) return;
        if (typeof sfx !== 'undefined') sfx.fx('ui_click', 0.8, { minGap: 120 });
        accion(b.dataset.acc, +b.dataset.i);
      });
      m.addEventListener('keydown', e => {
        e.stopPropagation();
        if (/^Arrow/.test(e.key) && !e.target.classList.contains('ckr-input')) {
          const bs = Array.from(m.querySelectorAll('.ckr-btn')),
            k = bs.indexOf(document.activeElement),
            d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1;
          if (bs.length) bs[(k + d + bs.length) % bs.length].focus();
          e.preventDefault();
        }
        if (e.key === 'Escape') {
          e.stopPropagation();
          cerrar();
        }
        if (e.key === 'Enter' && e.target.classList.contains('ckr-input')) {
          e.preventDefault();
          accion('crear', +e.target.dataset.i);
        }
      });
    }
    activa = null;
    nueva = null; deAuto = false;
    pidiendo = -1;
    confirmando = null;
    pintar();
    m.classList.add('active');
    const f = m.querySelector('.ckr-btn.oro, .ckr-btn');
    if (f) f.focus({ preventScroll: true });
  };
  let pidiendo = -1,
    confirmando = null; // { i, acc }
  const pintar = () => {
    const m = document.getElementById('ck-ranuras');
    if (!m) return;
    const r = leer(),
      ahora = Date.now();
    // (v3) arriba, el autoguardado (si hay)
    const au = leerAuto();
    let filaAuto = '';
    if (au) {
      const st = au.story || {};
      let cara = '';
      try { cara = escena && escena.portraitFor && escena.textures.exists(au.heroe + '_idle') ? escena.portraitFor(au.heroe + '_idle') : ''; } catch (e) {}
      filaAuto = `<div class="ckr-slot auto">${cara ? `<img class="ckr-cara" alt="" src="${cara}">` : '<div class="ckr-cara"></div>'}<div class="ckr-info">
          <div class="ckr-nombre">${esc(au.nombre)}<small>AUTOGUARDADO</small></div>
          <div class="ckr-det">${esc(nombreHeroe(au.heroe))} · Nivel ${st.level || 1} · ${st.coins || 0} monedas · ${esc(lugarTexto(au.lugar))}<br>
          ${esc(objetivo(st))}<br>Jugado ${duracion(au.tiempo)} · ${hace(ahora - (au.fecha || ahora))}</div></div>
          <div class="ckr-acc"><button class="ckr-btn oro" data-acc="auto" data-i="-1">CONTINUAR</button></div></div>`;
    }
    m.querySelector('.ckr-lista').innerHTML = filaAuto + r
      .map((x, i) => {
        if (confirmando && confirmando.i === i)
          return `<div class="ckr-slot"><div class="ckr-info"><div class="ckr-nombre">${esc(x.nombre)}</div>
            <div class="ckr-det">${confirmando.acc === 'borrar' ? '¿Borrar esta partida? No se puede deshacer.' : '¿Empezar una partida nueva acá? Esta se pierde.'}</div></div>
            <div class="ckr-acc"><button class="ckr-btn rojo" data-acc="si" data-i="${i}">SÍ</button><button class="ckr-btn" data-acc="no" data-i="${i}">NO</button></div></div>`;
        if (pidiendo === i)
          return `<div class="ckr-slot"><div class="ckr-info"><div class="ckr-nombre">Ranura ${i + 1} · Nueva partida</div>
            <div class="ckr-det">¿Cómo se llama tu partida?</div><input class="ckr-input" maxlength="24" data-i="${i}" value="${esc(llena(x) ? x.nombre : 'Partida ' + (i + 1))}"></div>
            <div class="ckr-acc"><button class="ckr-btn oro" data-acc="crear" data-i="${i}">EMPEZAR ▸</button><button class="ckr-btn" data-acc="cancelar" data-i="${i}">CANCELAR</button></div></div>`;
        if (!llena(x))
          return `<div class="ckr-slot vacia"><div class="ckr-cara"></div><div class="ckr-info"><div class="ckr-nombre">Ranura ${i + 1} · vacía</div>
            <div class="ckr-det">Sin partida guardada</div></div><div class="ckr-acc"><button class="ckr-btn oro" data-acc="nueva" data-i="${i}">NUEVA PARTIDA</button></div></div>`;
        const st = x.story || {};
        let cara = '';
        try {
          cara = escena && escena.portraitFor && escena.textures.exists(x.heroe + '_idle') ? escena.portraitFor(x.heroe + '_idle') : '';
        } catch (e) {}
        return `<div class="ckr-slot">${cara ? `<img class="ckr-cara" alt="" src="${cara}">` : '<div class="ckr-cara"></div>'}<div class="ckr-info">
          <div class="ckr-nombre">${esc(x.nombre)}</div>
          <div class="ckr-det">${esc(nombreHeroe(x.heroe))} · Nivel ${st.level || 1} · ${st.coins || 0} monedas · ${esc(lugarTexto(x.lugar))}<br>
          ${esc(objetivo(st))}<br>Jugado ${duracion(x.tiempo)} · ${hace(ahora - (x.fecha || ahora))}</div></div>
          <div class="ckr-acc"><button class="ckr-btn oro" data-acc="seguir" data-i="${i}">CONTINUAR</button>
          <button class="ckr-btn" data-acc="nueva" data-i="${i}">NUEVA</button><button class="ckr-btn rojo" data-acc="borrar" data-i="${i}">BORRAR</button></div></div>`;
      })
      .join('');
    const inp = m.querySelector('.ckr-input');
    if (inp) {
      inp.focus();
      inp.select();
    }
  };
  const seguir = i => {
    const x = leer()[i];
    if (!llena(x) || !escena) return;
    cerrar();
    activa = i;
    nueva = null; deAuto = false;
    escena.playerHero = x.heroe;
    escena._ckIrA = x.lugar || null;
    if (typeof escena.closeHeroSelectionModal === 'function') escena.closeHeroSelectionModal();
    escena.startCampaign();
  };
  // (v3) seguir desde el autoguardado: la ranura de la partida es la de donde venía
  const seguirAuto = () => {
    const x = leerAuto();
    if (!x || !escena) return;
    cerrar();
    activa = x.de >= 0 && x.de < N ? x.de : 0;
    nueva = null; deAuto = true;
    escena.playerHero = x.heroe;
    escena._ckIrA = x.lugar || null;
    if (typeof escena.closeHeroSelectionModal === 'function') escena.closeHeroSelectionModal();
    escena.startCampaign();
  };
  const accion = (a, i) => {
    const r = leer();
    if (a === 'volver') return cerrar();
    if (a === 'seguir') return seguir(i);
    if (a === 'auto') return seguirAuto();
    if (a === 'no') {
      confirmando = null;
      return pintar();
    }
    if (a === 'si' && confirmando) {
      const c = confirmando;
      confirmando = null;
      if (c.acc === 'borrar') {
        r[i] = null;
        escribir(r);
        ponerContinuar();
        return pintar();
      }
      pidiendo = i;
      return pintar();
    }
    if (a === 'nueva') {
      if (llena(r[i])) {
        confirmando = { i, acc: 'nueva' };
        return pintar();
      }
      pidiendo = i;
      return pintar();
    }
    if (a === 'cancelar') {
      pidiendo = -1;
      return pintar();
    }
    if (a === 'crear') {
      const inp = document.querySelector('#ck-ranuras .ckr-input');
      const nombre = ((inp && inp.value) || '').trim().slice(0, 24) || 'Partida ' + (i + 1);
      pidiendo = -1;
      cerrar();
      activa = i;
      nueva = { i, nombre }; deAuto = false;
      escena._ckIrA = null;
      escena.openHeroSelectionModal('campaign');
      return;
    }
    if (a === 'borrar' && llena(r[i])) {
      confirmando = { i, acc: 'borrar' };
      pintar();
    }
  };

  // ------------------------------------------------------------------ menú principal
  const ultima = () => {
    const r = leer();
    let mejor = -1;
    r.forEach((x, i) => {
      if (llena(x) && (mejor < 0 || (x.fecha || 0) > (r[mejor].fecha || 0))) mejor = i;
    });
    // (v3) si el autoguardado es lo más nuevo, CONTINUAR sigue desde ahí ('A')
    const a = leerAuto();
    if (a && (mejor < 0 || (a.fecha || 0) > (r[mejor].fecha || 0))) return 'A';
    return mejor;
  };
  const ponerContinuar = () => {
    const camp = document.getElementById('btn-menu-campaign');
    if (!camp) return;
    let b = document.getElementById('btn-menu-continuar');
    const i = ultima();
    if (i < 0) {
      if (b) b.remove();
      return;
    }
    if (!b) {
      b = document.createElement('button');
      b.id = 'btn-menu-continuar';
      b.className = 'start-menu-btn sm-primary';
      camp.parentNode.insertBefore(b, camp);
    }
    const x = i === 'A' ? leerAuto() : leer()[i];
    b.title = 'Seguir «' + x.nombre + '» donde quedaste' + (i === 'A' ? ' (autoguardado)' : '');
    b.innerHTML = '<span><img src="assets/UI/pix/play.png" class="px-ico sm-ico" alt="">CONTINUAR</span>';
  };
  const escenaActual = () => window.activeGameScene || (window.game && game.scene && game.scene.scenes.find(s => s.startCampaign));
  window.addEventListener(
    'click',
    e => {
      const t = e.target && e.target.closest ? e.target : null;
      if (!t) return;
      if (t.closest('#btn-menu-campaign')) {
        const s = escenaActual();
        if (!s) return;
        e.stopPropagation();
        e.preventDefault();
        if (typeof sfx !== 'undefined') {
          sfx.init();
          sfx.fx('ui_click', 0.8, { minGap: 150 });
        }
        abrir(s);
      } else if (t.closest('#btn-menu-continuar')) {
        const s = escenaActual(),
          i = ultima();
        e.stopPropagation();
        e.preventDefault();
        if (!s || i < 0) return;
        if (typeof sfx !== 'undefined') {
          sfx.init();
          sfx.fx('ui_click', 0.8, { minGap: 150 });
        }
        escena = s;
        if (i === 'A') seguirAuto(); else seguir(i);
      }
    },
    true
  );
  // si cancelás la elección de héroe de una partida nueva, no queda nada a medias
  window.addEventListener(
    'click',
    e => {
      if (e.target && e.target.closest && e.target.closest('#btn-hero-cancel') && nueva) {
        nueva = null;
        activa = null;
      }
    },
    true
  );
  const vigilar = () => {
    estilo();
    ponerContinuar();
    const ov = document.getElementById('start-menu-overlay');
    if (ov && window.MutationObserver) new MutationObserver(ponerContinuar).observe(ov, { attributes: true, attributeFilter: ['class', 'style'] });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', vigilar);
  else vigilar();

  // (v2) suma lo de los tótems: guardarAqui, ranura, lugarActual, sinGuardar, llegada
  // (v9) cargar desde el juego (el cartel de CAÍSTE): una ranura (0..2) o 'auto'. false si no hay nada ahí
  const cargarDesde = (s, cual) => {
    if (!s) return false;
    if (cual === 'auto') { if (!leerAuto()) return false; escena = s; seguirAuto(); return true; }
    if (!(cual >= 0 && cual < N) || !llena(leer()[cual])) return false;
    escena = s; seguir(cual); return true;
  };
  // (v9) antes de cada evento (una escena, un jefe, una batalla): autoguardado, por si acaso (uno cada 8 s como mucho)
  let ultEvento = -1e9;
  const antesDeEvento = s => {
    try {
      if (!s || s._gameMode !== 'campaign' || !s.story || s.isDead || s._ckEscena || s._ckLlegando || s._doorTransition || s._ckCargando) return false;
      const now = performance.now(); if (now - ultEvento < 8000) return false;
      // (05/12) la foto de unos segundos antes, lejos de donde empieza el evento (nunca este momento: puede ser el que lo dispara)
      const f = seguroAntes(s);
      if (!f || !autoguardarSeguro(s, f)) return false;
      ultEvento = now; if (s._ckAuto) s._ckAuto.ult = now;
      return true;
    } catch (e) { return false; }
  };
  // (v10) el punto de control de un evento por partes que sabe retomar (el Coliseo, al caer cada campeón): se autoguarda en
  // el acto, sin esperar la calma. El que llama responde de que la historia de este instante se puede cargar
  const puntoDeControl = s => {
    try {
      if (!s || s._gameMode !== 'campaign' || !s.story || s.isDead || s._ckLlegando || s._doorTransition || s._ckCargando) return false;
      if (!autoguardar(s)) return false;
      const now = performance.now(); ultEvento = now; if (s._ckAuto) { s._ckAuto.ult = now; s._ckAuto.pend = 0; }
      return true;
    } catch (e) { return false; }
  };
  window.CK_PARTIDAS = { leer, ultima, activa: () => activa, abrir: () => abrir(escenaActual()),
    guardarAqui, ranura: () => (activa === null ? null : leer()[activa]), lugarActual, sinGuardar, llegada, firma,
    guardarEn, pintarGuardar, elegirYGuardar, autoguardar, leerAuto, autoPrendido, cargarDesde, antesDeEvento, lugarTexto, hace,
    seguro, enPelea, enCalma, puntoDeControl, seguros: () => SEGUROS.length,
    _ranura: i => { activa = i; nueva = null; } };   // (05/12) _ranura: sólo para las pruebas automáticas
})();
