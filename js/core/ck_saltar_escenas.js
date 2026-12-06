'use strict';
/* Saltar las cinemáticas manteniendo una tecla (05/12, pedido del dueño: "a las cinemáticas ponele un botón de dejar
   presionada una tecla para saltar, por si el usuario quiere").
   - En cada escena (las de CK_ESCENA.correr: la historia, los eventos, las cinemáticas de los capítulos) aparece abajo a la
     derecha, sobre la franja negra, "Mantené ESPACIO para saltar" (con el mando, "Mantené A"). Al apretarla se llena una
     barrita; a 1 segundo, la escena se salta. Soltar antes no hace nada (un toque no salta nada sin querer).
   - Saltar no corta la escena: la adelanta hasta el final debajo de un negro con "Saltando…", así queda hecho todo lo que
     la escena deja (lo que se aprende, a dónde te lleva, las bestias que aparecen, lo que se guarda). Los diálogos se pasan
     solos, los que caminan llegan de una, la cámara salta, las esperas no esperan y el reloj del juego corre 30 veces más
     rápido mientras tanto. Sin sonidos mientras se adelanta.
   - Si en el medio aparece una elección (el cartel de DECISIÓN), se para el adelanto y se elige como siempre; lo que sigue
     de la escena se ve normal (y se puede volver a saltar).
   - El aviso aparece a los 1,2 s de empezar la escena, se apaga un poco a los 5 s y vuelve con cualquier tecla.
   Va después de ck_escenas.js (al final de index.html). Borrar su línea lo saca. */
(function () {
  if (typeof MainGameScene === 'undefined' || !window.CK_ESCENA) return;
  const P = MainGameScene.prototype, E = window.CK_ESCENA;
  const MANTENER = 1000, RAPIDO = 30, TOPE = 15000;
  let saltando = false, escena = null, t0Salto = 0, guardado = null;

  // ------------------------------------------------------------------ las piezas, en modo adelanto
  const ya = () => E.esperar(0);
  const es0 = E.esperar;
  E.esperar = function (ms) { return es0.call(this, saltando ? 0 : ms); };
  const ca0 = E.caminar;
  E.caminar = function (S, sp, x, y, vel, o) {
    if (!saltando) return ca0.apply(this, arguments);
    try {
      if (sp && sp.active) {
        const a = o && o.mundo ? { x: 0, y: 0 } : E.area(S);
        S.tweens.killTweensOf(sp); sp.setPosition(a.x + x, a.y + y); sp.setDepth(sp.y);
        const b = sp._ckAnim; if (b && S.anims.exists(b + '_idle')) sp.play(b + '_idle', true);
      }
    } catch (e) {}
    return ya();
  };
  const gl0 = E.globo; E.globo = function () { return saltando ? ya() : gl0.apply(this, arguments); };
  const di0 = E.dialogo; E.dialogo = function () { return saltando ? ya() : di0.apply(this, arguments); };
  const cm0 = E.camara;
  E.camara = function (S, x, y) {
    if (!saltando) return cm0.apply(this, arguments);
    try { const a = E.area(S), cam = S.cameras.main; cam.stopFollow(); cam.centerOn(a.x + x, a.y + y); } catch (e) {}
    return ya();
  };

  // ------------------------------------------------------------------ adelantar y volver
  const st0 = window.setTimeout.bind(window);
  const negro = () => {
    let n = document.getElementById('ck-saltando');
    if (!n) { n = document.createElement('div'); n.id = 'ck-saltando'; n.innerHTML = '<span>Saltando…</span>'; }
    const host = document.fullscreenElement || document.getElementById('game-wrapper') || document.body;
    if (n.parentElement !== host) host.appendChild(n);
    return n;
  };
  const empezar = S => {
    if (saltando || !S || !S._ckEscena) return;
    saltando = true; escena = S; t0Salto = performance.now();
    guardado = { ts: S.time.timeScale, tw: S.tweens.timeScale, an: S.anims.globalTimeScale, sfx: window.sfx ? sfx.enabled : true };
    try { S.time.timeScale = RAPIDO; S.tweens.timeScale = RAPIDO; S.anims.globalTimeScale = RAPIDO; } catch (e) {}
    try { if (window.sfx) sfx.enabled = false; } catch (e) {}
    // las esperas con setTimeout (las de cada escena) también se acortan mientras dura
    window.setTimeout = function (fn, ms) { const a = Array.prototype.slice.call(arguments, 2); return st0.apply(window, [fn, Math.min(+ms || 0, 16)].concat(a)); };
    const n = negro(); n.classList.remove('fuera'); requestAnimationFrame(() => n.classList.add('on'));
  };
  const terminar = () => {
    if (!saltando) return;
    saltando = false;
    window.setTimeout = st0;
    const S = escena; escena = null;
    try { if (S && guardado) { S.time.timeScale = guardado.ts; S.tweens.timeScale = guardado.tw; S.anims.globalTimeScale = guardado.an; } } catch (e) {}
    try { if (window.sfx && guardado) sfx.enabled = guardado.sfx; } catch (e) {}
    guardado = null;
    const n = document.getElementById('ck-saltando');
    if (n) { n.classList.remove('on'); n.classList.add('fuera'); }
  };

  // ------------------------------------------------------------------ el aviso
  const css = document.createElement('style');
  css.id = 'ck-saltar-css';
  css.textContent = `
#ck-saltar { position: absolute; right: max(18px, env(safe-area-inset-right, 0px)); bottom: calc(min(7vh, 60px) / 2 - 11px); z-index: 8002; pointer-events: none;
  display: flex; align-items: center; gap: 8px; font: 600 14px var(--ck2-f, 'CK Grenze'), Grenze, Georgia, serif; letter-spacing: .04em; color: #e8dcc0;
  opacity: 0; transition: opacity .35s; text-shadow: 0 1px 0 #000; }
#ck-saltar.on { opacity: .85; } #ck-saltar.on.tenue { opacity: .4; } #ck-saltar.on.apreta { opacity: 1; }
#ck-saltar kbd { display: inline-block; min-width: 22px; padding: 1px 7px 2px; font: 700 12px var(--ck2-f, 'CK Grenze'), Georgia, serif; color: #ffe6a6;
  background: #2b1d16; border: 2px solid #7a5434; box-shadow: inset 0 -2px 0 #120b08; border-radius: 2px; text-align: center; }
#ck-saltar .barra { position: relative; width: 54px; height: 5px; background: rgba(255,255,255,.14); box-shadow: 0 0 0 1px #000; }
#ck-saltar .barra i { position: absolute; left: 0; top: 0; bottom: 0; width: 0; background: linear-gradient(90deg, #c99a3e, #ffe08a); }
#ck-saltando { position: absolute; inset: 0; z-index: 8500; background: #000; opacity: 0; pointer-events: none; transition: opacity .25s;
  display: flex; align-items: flex-end; justify-content: flex-end; }
#ck-saltando.on { opacity: 1; } #ck-saltando.fuera { transition: opacity .6s; }
#ck-saltando span { margin: 0 26px 22px 0; font: 600 15px var(--ck2-f, 'CK Grenze'), Grenze, Georgia, serif; letter-spacing: .1em; color: #b9a882; }`;
  document.head.appendChild(css);
  let aviso = null;
  const armarAviso = () => {
    if (aviso && document.contains(aviso)) return aviso;
    aviso = document.createElement('div'); aviso.id = 'ck-saltar';
    aviso.innerHTML = '<span>Mantené</span><kbd>ESPACIO</kbd><span>para saltar</span><span class="barra"><i></i></span>';
    return aviso;
  };
  const ponerAviso = () => {
    const a = armarAviso(), host = document.fullscreenElement || document.getElementById('game-wrapper') || document.body;
    if (a.parentElement !== host) host.appendChild(a);
    const k = a.querySelector('kbd'), mando = document.body.classList.contains('ck-mando');
    if (k.textContent !== (mando ? 'A' : 'ESPACIO')) k.textContent = mando ? 'A' : 'ESPACIO';
    return a;
  };

  // ------------------------------------------------------------------ mantener apretado
  let tecla = false, desde = 0, inicio = 0, ultTecla = 0, enEscena = false;
  const esTecla = e => e.code === 'Space' || e.key === ' ';
  window.addEventListener('keydown', e => {
    ultTecla = performance.now();
    if (!esTecla(e) || !enEscena || saltando || document.querySelector('#ck-elige-caja')) return;
    if (!tecla) { tecla = true; desde = performance.now(); }
  }, true);
  window.addEventListener('keyup', e => { if (esTecla(e)) tecla = false; }, true);
  window.addEventListener('blur', () => { tecla = false; });
  const mandoA = () => {
    try { const g = navigator.getGamepads ? navigator.getGamepads() : []; for (const p of g) if (p && p.connected && p.buttons[0] && p.buttons[0].pressed) return true; } catch (e) {}
    return false;
  };
  let mandoDesde = 0;

  const u0 = P.update;
  P.update = function () {
    const r = u0.apply(this, arguments);
    try {
      const S = this, now = performance.now();
      const hay = !!S._ckEscena && S._gameMode === 'campaign';
      if (hay && !enEscena) { enEscena = true; inicio = now; tecla = false; mandoDesde = 0; }
      if (!hay && enEscena) { enEscena = false; tecla = false; mandoDesde = 0; }
      // el adelanto termina cuando termina la escena (o si aparece una elección, o por las dudas a los 15 s)
      if (saltando) {
        if (S.dialogOpen && S._dlg && S.advanceDialog) { try { S.advanceDialog(); } catch (e) {} }
        if (!hay || document.querySelector('#ck-elige-caja') || now - t0Salto > TOPE) terminar();
      }
      const a = aviso && document.contains(aviso) ? aviso : null;
      if (!hay || saltando || S.isGamePaused || S._overlay) {
        if (a) a.classList.remove('on', 'apreta');
        return r;
      }
      const el = ponerAviso();
      const visible = now - inicio > 1200;
      el.classList.toggle('on', visible);
      el.classList.toggle('tenue', now - Math.max(inicio + 1200, ultTecla) > 5000 && !tecla);
      // el mando: A mantenida
      if (mandoA()) { if (!mandoDesde) mandoDesde = now; } else mandoDesde = 0;
      const t = Math.max(tecla ? now - desde : 0, mandoDesde ? now - mandoDesde : 0);
      el.classList.toggle('apreta', t > 0);
      const k = Math.min(1, t / MANTENER);
      el.querySelector('.barra i').style.width = Math.round(k * 100) + '%';
      if (t >= MANTENER && visible && !document.querySelector('#ck-elige-caja')) { tecla = false; mandoDesde = 0; el.classList.remove('on', 'apreta'); empezar(S); }
    } catch (e) { if (!P._ckSaltarAv) { P._ckSaltarAv = 1; console.warn('[saltar]', e); } }
    return r;
  };
  // ESPACIO es el dash: durante una escena no hace nada (antes se gastaba aguante y se veía el amague)
  const da0 = P.performDash;
  if (da0) P.performDash = function () { if (this._ckEscena) return; return da0.apply(this, arguments); };
  // si se sale al menú en medio del adelanto, todo vuelve a la normalidad
  const m0 = P.returnToStartMenu;
  if (m0) P.returnToStartMenu = function () { try { terminar(); } catch (e) {} return m0.apply(this, arguments); };

  window.CK_SALTAR = { saltando: () => saltando, empezar: S => empezar(S), terminar, MANTENER };
})();
