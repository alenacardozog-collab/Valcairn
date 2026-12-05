'use strict';
/* Punto de control antes de cada jefe y "Reintentar" (12/11, de la lista "haz todo eso").
   - Cuando empieza la pelea con un jefe (aparece su barra grande, ck_barras.js) se guarda el punto de control: dónde
     estaba el héroe unos segundos antes, lejos del jefe, y dónde estaba el jefe.
   - Si el héroe cae en esa pelea, en vez de despertar al principio de la zona sale un cartel:
       · REINTENTAR: vuelve al punto de control con la vida llena; el jefe vuelve a su lugar con la vida llena.
       · Volver al inicio de la zona: lo de siempre (con la pérdida de monedas de siempre).
   - Reintentar no cobra monedas: la pelea se repite tal cual.
   Necesita ck_barras.js. Borrar su línea de index.html deja la caída de siempre.
   v2 (22/11, pedido del dueño: "pulí eso para cuando necesitamos reintentar"): la pelea vuelve a quedar como al empezar.
   - EL JEFE: vuelve entero (vida, tamaño, giro, transparencia, color), sin la furia de la segunda mitad (su velocidad y su
     ritmo de antes, sin el velo del Nigromante), sin el golpe ni la habilidad que tenía a medio hacer, quieto y mirándote,
     y te persigue recién al segundo.
   - LOS QUE LLAMÓ durante la pelea (esqueletos, lobos, orcos) se van; los flechazos y hechizos que quedaban volando también
     (antes no se borraban).
   - EL HÉROE: vida y aguante llenos, sin lentitud, raíces ni veneno, sin una animación trabada, y con las pociones y elixires
     que tenía al empezar la pelea (si juntaste más en el medio, te quedás con las que tengas).
   v3 (23/11, nota 3 del dueño: "cuando caemos y reintentamos, volvemos al último checkpoint o se repite la cinemática de las
   cosas; si esto amerita, los personajes vuelven a las posiciones del principio; esto para todas las instancias del juego que
   lo necesiten"): EL PUNTO DE CONTROL DE CADA ZONA.
   - Al entrar a cada mapa (los del Taller, el castillo y las ruinas) se guarda una foto de la historia tal como estaba.
   - Si en esa visita corrió una escena (una cinemática: la marcha de Bruno, Gorvak que salta, Garra Negra, el Gran
     Esqueleto…) o hay una batalla de las de Bruno, al caer el cartel ofrece REINTENTAR: la historia vuelve a como estaba al
     entrar y se entra de nuevo al mapa por donde se había entrado, así la escena se repite y todos (aliados, enemigos,
     el jefe) vuelven a sus lugares del principio. Con la vida y el aguante llenos, sin veneno; las pociones y elixires como
     al entrar (o las que tengas, si juntaste más). No cobra monedas.
   - Si además había un jefe peleando, sigue la opción de antes ("Seguir desde el punto de control": al lado del jefe, sin
     repetir la escena). Sin escena ni batalla, el cartel de jefe es el de antes; sin jefe, la caída de siempre.
   v4 (03/12, nota 0 de notas_para_corregir (14).json, al caer en el Camino al Castillo: "al morir nos lleva al último
   guardado… hacé guardado automático antes de cada evento por si acaso; siempre preguntá en el botón de reintentar a qué
   guardado quiere regresar el jugador; los eventos deben restablecerse hasta ese punto, sin los enemigos ni nada como si
   hubiésemos avanzado"):
   - AUTOGUARDADO ANTES DE CADA EVENTO: justo antes de una escena (CK_ESCENA.correr), al empezar la pelea con un jefe y al
     empezar una batalla de las de Bruno (CK_PARTIDAS.antesDeEvento, con el autoguardado prendido).
   - EL CARTEL SALE SIEMPRE que se cae en la campaña. REINTENTAR pregunta desde dónde:
       · Al entrar a <este lugar>: la historia vuelve a como estaba al llegar y se entra de nuevo (con su escena, si tenía).
       · Junto a <el jefe>: el punto de control de la pelea (si hay un jefe peleando).
       · El autoguardado y las partidas guardadas (las tres ranuras), con su lugar y hace cuánto: se cargan como con
         CONTINUAR, todo como estaba en ese guardado (los eventos, las bestias y la historia de ese momento).
     "Volver al inicio de la zona" sigue siendo la caída de siempre (con la pérdida de monedas). Flechas o Tab para
     moverse, Enter para elegir, Escape para volver.
   v5 (03/12, pedido del dueño: "mejorá el cartel de reintentar, hacelo más acorde a la estética del juego"): el cartel es
   una ventana como la de pausa (marco de piedra y madera con pergamino, la cinta "✦ DERROTA ✦", el título en rojo oscuro y
   botones de piedra) sobre el fondo rojizo de antes. La lista de guardados son filas de pergamino, cada una con su ícono
   (escudo: la entrada del lugar; espada: el jefe; libro: el autoguardado; poción: una partida guardada); la elegida se
   marca en dorado.
   v6 (04/12, pedido del dueño: "al morir quitá lo de volver al inicio de la zona y dejá sólo el reintentar, y éste nos
   llevará al último punto de guardado; poné reintentar para eso o cargar partida por si el jugador quiere ir a otro punto
   en específico"):
   - REINTENTAR vuelve directo al último guardado de esta partida (el autoguardado o la ranura, el más nuevo); el cartel
     dice cuál ("Volvés a: Autoguardado · Camino al Castillo · hace 2 min"). Si todavía no hay ningún guardado, a la entrada
     de este lugar (o junto al jefe).
   - CARGAR PARTIDA abre la lista de antes para elegir otro punto: la entrada de este lugar, junto al jefe, el autoguardado
     y las ranuras.
   - Ya no está "Volver al inicio de la zona" (la caída con pérdida de monedas). Enter o R: reintentar. */
(function () {
  if (typeof MainGameScene === 'undefined' || typeof document === 'undefined') return;
  const P = MainGameScene.prototype;
  const LEJOS = 150;
  const jefeActivo = () => { const B = window.CK_BARRAS, j = B && B.activa && B.activa(); return j && j.active && !j.isDead ? j : null; };
  const zona = S => (S.currentZoneKey ? S.currentZoneKey() : '');

  // ------------------------------------------------------------------ el rastro del héroe y el punto de control
  const rastro = (S) => {
    const now = S.time.now;
    if (!S.player || S.isDead || S._ckEscena) return;
    const r = S._ckRastro || (S._ckRastro = []);
    if (!r.length || now - r[r.length - 1].t > 500) {
      r.push({ t: now, x: S.player.x, y: S.player.y, z: zona(S) });
      while (r.length > 16) r.shift();
    }
  };
  const elegirPunto = (S, j) => {
    const z = zona(S), r = (S._ckRastro || []).filter(p => p.z === z);
    // el más reciente que quede lejos del jefe; si ninguno, el más lejano
    let mejor = null;
    for (let i = r.length - 1; i >= 0; i--) if (Math.hypot(r[i].x - j.x, r[i].y - j.y) >= LEJOS) { mejor = r[i]; break; }
    if (!mejor && r.length) mejor = r.reduce((a, b) => (Math.hypot(b.x - j.x, b.y - j.y) > Math.hypot(a.x - j.x, a.y - j.y) ? b : a));
    return mejor ? { x: mejor.x, y: mejor.y } : { x: S.player.x, y: S.player.y };
  };
  // (v2) cómo estaba todo al empezar la pelea
  const foto = (S, j) => {
    const inv = (S.story && S.story.inv) || {};
    return {
      jefe: { def: j.def, rol: j._rol, sx: j.scaleX, sy: j.scaleY, ang: j.angle, flip: j.flipX, fases: j._ckFases ? JSON.parse(JSON.stringify(j._ckFases)) : undefined },
      enemigos: (S.enemies && S.enemies.getChildren ? S.enemies.getChildren() : []).slice(),
      inv: { potion: inv.potion || 0, elixir: inv.elixir || 0 }
    };
  };
  // (v3) la foto de la historia al entrar a cada mapa (antes de que los archivos de la zona toquen nada) y por dónde se entró
  const reentrable = z => /^ed_.+\.main$/.test(z) || /^(castle|ruins)\.\w+$/.test(z);
  // (v4) autoguardado antes de cada evento: una escena, un jefe, una batalla
  const antes = S => { try { const G = window.CK_PARTIDAS; if (G && G.antesDeEvento && !S._ckEntreno) G.antesDeEvento(S); } catch (e) {} };
  (function () {
    const E = window.CK_ESCENA;
    if (!E || !E.correr || E.correr._ckAntes) return;
    const c0 = E.correr;
    E.correr = function (S) { if (S && !S._ckEscena && !S._ckLlegando && S._gameMode === 'campaign') antes(S); return c0.apply(this, arguments); };
    E.correr._ckAntes = true;
  })();
  ['onAreaShown', 'onVillageShown'].forEach(k => {
    const f0 = P[k];
    P[k] = function () {
      let F = null;
      try {
        const S = this; S._ckrZona = null;
        if (S._gameMode === 'campaign' && S.story && k === 'onAreaShown') F = { story: JSON.stringify(S.story), cine: false, batalla: false };
      } catch (e) { F = null; }
      const r = f0 ? f0.apply(this, arguments) : undefined;
      try {
        const S = this, z = zona(S), a = S.currentInterior && S.currentInterior.area;
        if (F && reentrable(z) && a) { F.z = z; F.pos = null; S._ckrZona = F; }      // por dónde se entró: en el primer cuadro
      } catch (e) {}
      return r;
    };
  });
  const ue0 = P.updateEnemies;
  P.updateEnemies = function () {
    const r = ue0.apply(this, arguments);
    try {
      if (this._gameMode !== 'campaign') return r;
      rastro(this);
      const F = this._ckrZona;                                   // (v3) en esta visita hubo escena o batalla
      if (F && F.z === zona(this)) {
        if (this._ckEscena) F.cine = true;
        if (this._ckBat && !F.batalla) { F.batalla = true; antes(this); }      // (v4) autoguardado al empezar la batalla
        const a = this.currentInterior && this.currentInterior.area, b = this.player && this.player.body;
        if (!F.pos && a && b && b.center.x > a.x && b.center.x < a.x + (a.w || 4000) && b.bottom > a.y && b.bottom < a.y + (a.h || 4000))
          F.pos = { x: Math.round(b.center.x - a.x), y: Math.round(b.bottom - a.y) };
      }
      const j = jefeActivo();
      if (j && (!this._ckControl || this._ckControl.jefe !== j)) {
        if (!this._ckControl) antes(this);                                  // (v4) autoguardado al empezar la pelea con el jefe
        this._ckControl = { jefe: j, zona: zona(this), heroe: elegirPunto(this, j), jx: j.x, jy: j.y, foto: foto(this, j) };
      }
      if (this._ckControl && (!this._ckControl.jefe.active || this._ckControl.jefe.isDead || this._ckControl.zona !== zona(this))) this._ckControl = null;
    } catch (e) {}
    return r;
  };

  // ------------------------------------------------------------------ el cartel
  // (v5) la ventana del juego (ck_ui_castillo.js: .ck-win y .ck2-piedra) con sus piezas
  const arte = n => (window.CK_UI2_ARTE && window.CK_UI2_ARTE[n] ? 'url("' + window.CK_UI2_ARTE[n] + '")' : 'none');
  const css = () => `
body.ckr-on #ck-ayuda, body.ckr-on #ck-nota, body.ckr-on #ck-recoge { display: none !important; }
#ck-reintentar { position: absolute; inset: 0; z-index: 90; display: none; align-items: center; justify-content: center; padding: 16px; box-sizing: border-box;
  background: radial-gradient(ellipse at center, rgba(60,6,6,.45), rgba(8,2,2,.9)); font-family: var(--ck2-f, 'CK Grenze'), Grenze, serif; }
#ck-reintentar.on { display: flex; animation: ckrFondo .5s ease-out; }
@keyframes ckrFondo { from { opacity: 0; } to { opacity: 1; } }
@keyframes ckrVentana { from { opacity: 0; transform: translateY(18px) scale(.96); } to { opacity: 1; transform: none; } }
#ck-reintentar .ckr-win { width: min(500px, 100%); max-height: calc(100% - 8px); overflow-y: auto; box-sizing: border-box; text-align: center;
  padding: 12px 30px 16px !important; animation: ckrVentana .45s cubic-bezier(.2,.9,.3,1.15) .1s both; }
#ck-reintentar .ckr-cinta { display: inline-block; font: 700 13px var(--ck2-f, 'CK Grenze'), serif; letter-spacing: 2px; color: #2e1d14; line-height: 1; padding: 0 6px;
  border-style: solid; border-color: transparent; border-width: 8px 40px 8px 16px; border-image: ${arte('cinta')} 4 20 4 8 fill / 8px 40px 8px 16px stretch; image-rendering: pixelated; }
body #ck-reintentar .ckr-win h3 { margin: 6px 0 2px !important; font-size: 40px !important; color: #7a1a10 !important; -webkit-text-fill-color: #7a1a10; letter-spacing: 1px !important; }
body #ck-reintentar .ckr-win h3::after { background: linear-gradient(90deg, transparent, #7a1a10 20%, #7a1a10 80%, transparent) !important; }
body #ck-reintentar .ante { margin: 6px 0 14px !important; font-size: 18px !important; color: #4a3020 !important; }
#ck-reintentar .ante b { color: #7a1a10; }
#ck-reintentar .menu { display: flex; flex-direction: column; align-items: center; gap: 10px; }
body #ck-reintentar .ckr-win button.ck2-piedra { display: block; width: min(340px, 100%); min-height: 46px; margin: 0; padding: 0 8px 2px !important; font-size: 19px !important; letter-spacing: 1px !important; cursor: pointer; }
body #ck-reintentar .ckr-win button.ck2-piedra.chico { width: min(300px, 100%); min-height: 40px; font-size: 16px !important; }
body #ck-reintentar .ckr-win button.ck2-piedra:focus-visible { outline: none; filter: brightness(1.18) drop-shadow(0 3px 0 rgba(0,0,0,.45)) drop-shadow(0 0 8px rgba(255,214,130,.7)) !important; color: #ffe6a6 !important; -webkit-text-fill-color: #ffe6a6; }
#ck-reintentar .tecla { margin-top: 4px; font-size: 13px; font-weight: 600; color: #6b4a1c; }
#ck-reintentar .tecla b { display: inline-block; min-width: 22px; padding: 0 7px 1px; margin-right: 3px; color: #ffe6a6; text-shadow: 0 1px 0 #000; background: #2b1d16; border: 2px solid #7a5434; box-shadow: inset 0 -2px 0 #120b08,0 1px 0 rgba(0,0,0,.4); border-radius: 2px; box-sizing: border-box; }
#ck-reintentar .lista { display: none; flex-direction: column; gap: 6px; text-align: left; padding: 0 2px 2px; }
#ck-reintentar.elegir .lista { display: flex; }
#ck-reintentar.elegir .menu { display: none; }
#ck-reintentar .preg { margin: 0 0 4px; font-size: 19px; font-weight: 700; color: #2e1d14; text-align: center; }
#ck-reintentar .lista .fila { display: flex; align-items: center; gap: 10px; width: 100%; margin: 0; padding: 6px 10px 6px 6px; cursor: pointer; text-align: left;
  font-family: inherit; background: rgba(255, 244, 214, .55); border: 2px solid rgba(90, 50, 20, .45); border-radius: 0; box-shadow: none; transition: background .12s, border-color .12s; }
#ck-reintentar .lista .fila:hover, #ck-reintentar .lista .fila:focus-visible { outline: none; background: rgba(255, 226, 150, .7); border-color: #b07a2a; box-shadow: inset 0 0 0 1px #ffe3a0, 0 0 10px rgba(255, 200, 90, .45); }
#ck-reintentar .lista .fila i { flex: 0 0 auto; width: 42px; height: 42px; box-sizing: border-box; background: #3a2418 center / 32px 31px no-repeat; border: 2px solid #2b1a10;
  box-shadow: inset 0 0 0 2px #7a5434; image-rendering: pixelated; }
#ck-reintentar .lista .fila span { flex: 1; min-width: 0; }
#ck-reintentar .lista .fila b { display: block; font-size: 17px; color: #2e1d14; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#ck-reintentar .lista .fila small { display: block; font-size: 13px; color: #6b4a1c; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#ck-reintentar .lista .volver { align-self: center; margin-top: 8px; }
body:not(.ck-ui2) #ck-reintentar .ckr-win { background: linear-gradient(180deg, #e2c596, #cfab74); border: 4px solid #4a3324; }
`;
  let caja = null;
  const host = () => document.fullscreenElement || document.getElementById('game-wrapper') || document.body;
  const armar = () => {
    if (!caja) {
      const st = document.createElement('style'); st.textContent = css(); document.head.appendChild(st);
      caja = document.createElement('div'); caja.id = 'ck-reintentar';   // (v3) con el botón del punto de control y una nota
      // (v4) REINTENTAR abre la lista de guardados; (v5) en una ventana del juego
      caja.innerHTML = '<div class="ck-win ckr-win"><div class="ckr-cinta">✦ DERROTA ✦</div><h3>Caíste</h3><p class="ante"></p>' +
        '<div class="menu"><button type="button" class="si ck2-piedra">REINTENTAR</button><button type="button" class="cargarp ck2-piedra chico">Cargar partida</button>' +
        '<div class="tecla nota"></div><div class="tecla"><b>Enter</b> reintentar</div></div><div class="lista"></div></div>';
    }
    if (caja.parentElement !== host()) host().appendChild(caja);
    return caja;
  };
  const nombreJefe = () => { const n = document.querySelector('#ckb-jefe .ckb-nom'); return (n && (n.getAttribute('aria-label') || n.textContent || '').trim()) || ''; };

  let abierto = null;
  const cerrar = () => { if (caja) caja.classList.remove('on', 'elegir'); document.body.classList.remove('ckr-on'); document.removeEventListener('keydown', tecla, true); abierto = null; };
  // (v4) en la lista: flechas para moverse, Enter elige, Escape vuelve
  const tecla = e => {
    if (!abierto) return;
    const lista = caja && caja.classList.contains('elegir');
    if (lista) {
      const bs = Array.prototype.slice.call(caja.querySelectorAll('.lista button')), i = bs.indexOf(document.activeElement);
      if (e.code === 'ArrowDown' || e.code === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); const n = bs.length; if (n) bs[((i < 0 ? 0 : i + (e.code === 'ArrowDown' ? 1 : -1)) + n) % n].focus(); return; }
      if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); abierto.menu(); return; }
      if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); e.stopPropagation(); (bs[i] || bs[0]).click(); return; }
      e.stopPropagation(); return;
    }
    if (e.code === 'Enter' || e.code === 'KeyR') { e.preventDefault(); e.stopPropagation(); abierto.si(); }
  };

  // (v3) volver a entrar al mapa de la foto, por donde se había entrado (sin la llegada callada de una partida cargada)
  const volverAEntrar = (S, F) => {
    let m = /^ed_(.+)\.main$/.exec(F.z);
    if (m) return !!(S.ckEntrar && S.ckEntrar(m[1], F.pos ? { x: F.pos.x, y: F.pos.y - 10 } : undefined));
    m = /^(castle|ruins)\.(\w+)$/.exec(F.z);
    if (!m || !S.buildInterior || !S.showInteriorArea) return false;
    const tipo = m[1], nombre = m[2];
    S.fadeTransition(() => {
      if (S.setInteriorVisible) S.setInteriorVisible(null);
      const b = S.buildInterior(tipo === 'castle' ? { _houseName: 'Castle', _interiorIndex: 5, _interiorKind: 'castle', _ck: true } : { _houseName: 'Ruins', _interiorIndex: 7, _interiorKind: 'ruins' }),
        a = b.areas[nombre] || b.areas[b.start];
      S.currentInterior = { building: b, areaName: b.areas[nombre] ? nombre : b.start, area: a };
      S._areaSwitchHold = true;
      S.showInteriorArea(a, b.areas[nombre] && F.pos ? { x: a.x + F.pos.x, y: a.y + F.pos.y - 10 } : a.spawn);
    });
    return true;
  };
  const restaurar = (S, json) => {
    S._ckrPendiente = null;
    try {
      const inv = (S.story && S.story.inv) || {}, pot = inv.potion || 0, eli = inv.elixir || 0;   // las pociones: las de entonces o las que tengas
      const nueva = JSON.parse(json);
      Object.keys(S.story).forEach(k => { delete S.story[k]; });
      Object.assign(S.story, nueva);
      // el mapa se vuelve a armar con el mismo dibujo (el Taller lo guarda) y lo que cada archivo arma "al llegar" a un área
      // se rehace sólo si se fue de ella. Acá no se sale: la batalla de Bruno (ck_batalla_orca.js) se suelta a mano
      try { const B2 = S._ckBat; if (B2) { (B2.extra || []).concat(B2.nombre ? [B2.nombre] : []).forEach(o => { try { o.destroy(); } catch (e) {} }); S._ckBat = null; } } catch (e) {}
      if (S.story.inv) { S.story.inv.potion = Math.max(S.story.inv.potion || 0, pot); S.story.inv.elixir = Math.max(S.story.inv.elixir || 0, eli); }
      S.saveStory && S.saveStory();
      S.updateQuickBar && S.updateQuickBar(); S.updateObjective && S.updateObjective();
    } catch (e) { console.warn('[reintentar] historia', e); }
  };
  const ft0 = P.fadeTransition;
  if (ft0) P.fadeTransition = function (cb) {
    const S = this;
    if (S._ckrPendiente && typeof cb === 'function') {
      const json = S._ckrPendiente, args = Array.prototype.slice.call(arguments);
      args[0] = function () { if (S._ckrPendiente === json) restaurar(S, json); return cb.apply(this, arguments); };
      return ft0.apply(this, args);
    }
    return ft0.apply(this, arguments);
  };
  const revivir = S => {
    S.health = S.maxHealth;
    S.isDead = false; S.isAttacking = false; S.isInvulnerable = false; S.isDashing = false; S.isSpinning = false;
    S.player.setAlpha(1).clearTint();
    S.player.play(`${S.playerHero}_idle`);
    S.player.setVelocity && S.player.setVelocity(0, 0);
  };
  const repetir = (S, F) => {
    const cam = S.cameras.main;
    // (la entrada al mapa ya oscurece y aclara la pantalla: acá no se hace otro fundido)
    {
      revivir(S);
      // la historia como al entrar: se pone justo al cambiar de mapa (en el fundido), así lo que todavía corre en el mapa
      // de ahora (la batalla, sus contadores) no la vuelve a tocar antes de entrar; si no hay fundido, enseguida
      S._ckrPendiente = F.story;
      S.time.delayedCall(1500, () => { if (S._ckrPendiente) restaurar(S, S._ckrPendiente); });
      try { limpiarHeroe(S, null); } catch (e) {}
      ['enemyShots', 'enemyProjectiles'].forEach(k => { try { const g = S[k]; if (g && g.getChildren) g.getChildren().slice().forEach(p => p.destroy()); } catch (e) {} });
      S._ckControl = null; S._ckRastro = [];
      if (S.physics.world.isPaused) S.physics.world.resume();
      if (S.anims.paused) S.anims.resumeAll();
      S.isInvulnerable = true; S.time.delayedCall(2500, () => { S.isInvulnerable = false; });
      S.updateHUD && S.updateHUD(); S.updateQuickBar && S.updateQuickBar();
      let ok = false;
      try { ok = volverAEntrar(S, F); } catch (e) { console.warn('[reintentar] entrar', e); }
      if (!ok) { cam.centerOn(S.player.x, S.player.y); d0.apply(S); }          // no se pudo volver a entrar: la caída de siempre
    }
  };
  const reintentar = (S, c) => {
    const cam = S.cameras.main;
    cam.fadeOut(350, 0, 0, 0);
    cam.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      S.health = S.maxHealth;
      S.isDead = false; S.isAttacking = false; S.isInvulnerable = false; S.isDashing = false; S.isSpinning = false;
      S.player.setAlpha(1).clearTint();
      S.player.play(`${S.playerHero}_idle`);
      S.player.setPosition(c.heroe.x, c.heroe.y); S.player.setVelocity && S.player.setVelocity(0, 0);
      const j = c.jefe;
      if (j && j.active && !j.isDead) {
        j.hp = j.maxHp; j.setPosition(c.jx, c.jy); j.body && j.body.setVelocity(0, 0);
        j.state = 'idle'; j.clearTint && j.clearTint();
        try { limpiarJefe(S, j, c.foto && c.foto.jefe); } catch (e) {}
      }
      // fuera los proyectiles enemigos que quedaron volando ((v2) el grupo se llama enemyShots)
      ['enemyShots', 'enemyProjectiles'].forEach(k => { try { const g = S[k]; if (g && g.getChildren) g.getChildren().slice().forEach(p => p.destroy()); } catch (e) {} });
      // (v2) los que el jefe llamó durante la pelea se van
      try {
        const antes = (c.foto && c.foto.enemigos) || null;
        if (antes && S.enemies) S.enemies.getChildren().slice().forEach(e => {
          if (e === j || antes.indexOf(e) >= 0 || !e.active || e.isDead) return;
          e.destroy();                                   // (su barra y su nombre se van con él)
        });
      } catch (e) {}
      // (v2) el héroe como al empezar
      try { limpiarHeroe(S, c.foto); } catch (e) {}
      S.isInvulnerable = true; S.time.delayedCall(1500, () => { S.isInvulnerable = false; });
      if (S.physics.world.isPaused) S.physics.world.resume();
      if (S.anims.paused) S.anims.resumeAll();
      cam.centerOn(S.player.x, S.player.y);
      S.updateHUD && S.updateHUD();
      cam.fadeIn(450, 0, 0, 0);
    });
  };

  // (v2) el jefe sin nada a medio hacer y sin la furia de la segunda mitad
  const limpiarJefe = (S, j, f) => {
    S.tweens.killTweensOf(j);
    j.swingId = (j.swingId || 0) + 1;                 // cancela el golpe que tenía cargado
    j.isAttacking = false; j.attackCooldown = S.time.now + 1200;
    j._ckAnt = null; j._ckEsp = null; j._ckEspCd = {}; j._ckEspVio = null; j._ckRolHasta = 0;
    j._ckIntangible = false; j._ckVioMuertos = false; j._ckPisoAt = 0;
    if (f) {
      if (f.def) j.def = f.def;
      j._rol = f.rol;
      if (f.fases !== undefined) j._ckFases = JSON.parse(JSON.stringify(f.fases));
      j.setScale(f.sx, f.sy); j.setAngle(f.ang || 0); j.setFlipX(!!f.flip);
    }
    j.setAlpha(1); j.clearTint();
    if (S.anims.exists(j.type + '_idle')) j.play(j.type + '_idle', true);
    S.time.delayedCall(1000, () => { if (j.active && !j.isDead && j.state === 'idle') j.state = 'chase'; });
  };
  const limpiarHeroe = (S, f) => {
    S.stamina = S.maxStamina || S.stamina;
    S._ckAnimFija = 0; S._ckAtrapado = 0; S._ckLentoHasta = 0; S._ckVeneno = null; S._ckVenenoJ = 0;
    S.isCastingThunder = false;
    const inv = S.story && S.story.inv, ant = f && f.inv;
    if (inv && ant) { inv.potion = Math.max(inv.potion || 0, ant.potion); inv.elixir = Math.max(inv.elixir || 0, ant.elixir); }
    if (S.player.anims && S.player.anims.isPaused) S.player.anims.resume();
  };

  // (v4) cargar un guardado (una ranura o el autoguardado): el juego se arma de nuevo como estaba en ese momento
  const cargar = (S, cual) => {
    revivir(S);
    try { limpiarHeroe(S, null); } catch (e) {}
    S._ckControl = null; S._ckRastro = []; S._ckrPendiente = null; S._ckrZona = null;
    S.isGamePaused = false;
    try { if (S.freezeWorld) S.freezeWorld(false); } catch (e) {}
    if (S.physics.world.isPaused) S.physics.world.resume();
    if (S.anims.paused) S.anims.resumeAll();
    let ok = false;
    try { const G = window.CK_PARTIDAS; ok = !!(G && G.cargarDesde && G.cargarDesde(S, cual)); } catch (e) { console.warn('[reintentar] cargar', e); }
    if (!ok) d0.apply(S);
  };
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  // (v4) desde dónde se puede volver: la entrada de este lugar, el jefe, el autoguardado y las partidas guardadas
  const opciones = (S, c, F, hayJefe, hayZona, nom) => {
    const G = window.CK_PARTIDAS, L = [], ahora = Date.now();
    const lugar = l => (G && G.lugarTexto ? G.lugarTexto(l) : '');
    const cuando = f => (G && G.hace ? G.hace(ahora - (f || ahora)) : '');
    if (hayZona) L.push({ ic: 'ic_escudo', t: 'Al entrar a ' + lugar({ zona: F.z }), d: F.cine || F.batalla ? 'Todo como al llegar, con su escena' : 'Todo como al llegar a este lugar', f: () => repetir(S, F) });
    if (hayJefe) L.push({ ic: 'ic_espada', t: 'Junto a ' + (nom || 'el jefe'), d: 'El punto de control de la pelea', f: () => reintentar(S, c) });
    if (G && G.leer) {
      const act = G.activa ? G.activa() : null, g = [];
      const a = G.leerAuto && G.leerAuto();
      if (a && (act === null || a.de === act)) g.push({ ic: 'ic_libro', t: 'Autoguardado', d: lugar(a.lugar) + ' · ' + cuando(a.fecha), fecha: a.fecha || 0, f: () => cargar(S, 'auto') });
      G.leer().forEach((x, i) => {
        if (!x || !x.story || !x.heroe) return;
        g.push({ ic: 'ic_pocion', t: 'Ranura ' + (i + 1) + ' · ' + (x.nombre || 'Partida'), d: lugar(x.lugar) + ' · ' + cuando(x.fecha) + (i === act ? ' · esta partida' : ''), fecha: x.fecha || 0, f: () => cargar(S, i) });
      });
      g.sort((p, q) => q.fecha - p.fecha).forEach(o => L.push(o));
    }
    return L;
  };

  const d0 = P.campaignDefeat;
  P.campaignDefeat = function () {
    const S = this, c = S._ckControl, F = S._ckrZona;
    if (S._ckEntreno) return d0.apply(this, arguments);                 // el entrenamiento (no se cae: ck_notas_arreglos_18.js)
    const hayJefe = !!(c && c.jefe && c.jefe.active && !c.jefe.isDead && c.zona === zona(S));
    const hayZona = !!(F && F.z === zona(S) && F.story);                // (v4) siempre que haya foto de la entrada
    const el = armar();
    let nom = '';
    if (hayJefe) { const d = c.jefe.def || {}; nom = nombreJefe() || (c.jefe.type === 'werebear_jefe' ? 'Garra Negra' : (d.name || d.nombre || '').split(',')[0]); }
    const L = opciones(S, c, F, hayJefe, hayZona, nom);
    if (!L.length) return d0.apply(this, arguments);                    // nada a donde volver: la caída de siempre
    el.querySelector('.ante').innerHTML = nom ? `Caíste ante <b>${esc(nom)}</b>` : 'El reino todavía te necesita…';
    // (v6) REINTENTAR: el último guardado de esta partida (el más nuevo); si no hay, la entrada del lugar o el jefe
    const ult = L.filter(o => o.fecha).sort((p, q) => q.fecha - p.fecha)[0] || L[0];
    const nota = el.querySelector('.nota');
    nota.textContent = 'Volvés a: ' + ult.t + (ult.d ? ' · ' + ult.d : '');
    S.physics.world.pause();
    el.classList.remove('elegir');
    el.classList.add('on'); document.body.classList.add('ckr-on');
    const lista = el.querySelector('.lista');
    const menu = () => { if (!abierto) return; el.classList.remove('elegir'); setTimeout(() => { try { el.querySelector('.si').focus(); } catch (e) {} }, 30); };
    const si = () => { if (!abierto) return; cerrar(); ult.f(); };
    const elegir = () => {
      if (!abierto) return;
      // (v5) filas de pergamino con su ícono
      lista.innerHTML = '<div class="preg">¿Qué partida querés cargar?</div>' +
        L.map((o, i) => `<button type="button" class="fila" data-i="${i}"><i style="background-image:${arte(o.ic).replace(/"/g, "'")}"></i><span><b>${esc(o.t)}</b><small>${esc(o.d)}</small></span></button>`).join('') +
        '<button type="button" class="ck2-piedra chico volver">Volver</button>';
      lista.querySelectorAll('button[data-i]').forEach(b => { b.onclick = () => { if (!abierto) return; const o = L[+b.dataset.i]; cerrar(); o.f(); }; });
      lista.querySelector('.volver').onclick = menu;
      el.classList.add('elegir');
      setTimeout(() => { try { lista.querySelector('button').focus(); } catch (e) {} }, 30);
    };
    abierto = { si, menu, elegir };
    el.querySelector('.si').onclick = si;
    el.querySelector('.cargarp').onclick = elegir;
    document.addEventListener('keydown', tecla, true);
    setTimeout(() => { try { el.querySelector('.si').focus(); } catch (e) {} }, 50);
  };
  // salir al menú con el cartel abierto
  ['returnToStartMenu', 'startCampaign'].forEach(k => {
    const f0 = P[k];
    if (typeof f0 === 'function') P[k] = function () { cerrar(); this._ckControl = null; return f0.apply(this, arguments); };
  });
  window.CK_REINTENTAR = { punto: S => S._ckControl, zona: S => S._ckrZona, repetir, volverAEntrar, cargar, opciones };
})();
