'use strict';
/* La presentación antes del menú (03/12, pedido del dueño: "antes de iniciar el juego saldrá en colaboración en pequeño encima
   de este logo de Image, en un fondo negro ... luego saldrá la pantalla de carga del caballo, y luego sí entramos al juego
   directamente, haz que todo cargue bien antes de mostrar el menú principal, o sea música y demás").
   1. Fondo negro: "En colaboración con" en chico y, debajo, el logo de Image Campus (IMAGE y OTRA EDUCACIÓN en blanco);
      aparece, se queda y se apaga (6,6 s; el dibujo y los tiempos están en la cabecera de index.html, #ck-presenta).
   2. El caballero a caballo galopando (la pantalla de carga de siempre) mientras termina de cargar todo.
   3. Un fundido desde negro al título, y recién ahí cae el título letra por letra (v2). El menú, recién cuando está todo: los archivos de la página, el juego arrancado, la portada armada, las letras, la
      música del menú y el video de fondo listos para sonar y verse. La música del menú empieza con el menú (antes podía
      empezar a sonar con la pantalla todavía negra). Si algo no termina de cargar, a los 60 s se muestra igual.
   Mientras tanto ninguna tecla ni clic llega al menú escondido. Con ?ck_zona= (probar un mapa desde el editor), ?pruebas=1,
   ?sinpres=1 o dentro de otra página (iframe) no sale el logo (lo decide la cabecera de index.html: html.ck-pres-rapido).
   Va justo después de audio.js en index.html. Borrar su línea (y #ck-presenta de la cabecera) deja la carga de antes. */
(function () {
  const h = document.documentElement, RAPIDO = h.classList.contains('ck-pres-rapido');
  const CABALLO = RAPIDO ? 0 : 1800, ESPERA_MEDIOS = 15000, MAX = 60000;
  const t = () => performance.now();
  const listoMenu = () => h.classList.contains('ck-lista');
  let cargo = document.readyState === 'complete', desde = 0, hecho = false;
  addEventListener('load', () => { cargo = true; });

  // ------------------------------------------------------------------ nada llega al menú mientras está tapado
  const tapa = e => { if (!listoMenu() && !RAPIDO) { e.stopImmediatePropagation(); if (e.cancelable && e.type !== 'touchstart') e.preventDefault(); } };
  ['keydown', 'keyup', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'touchstart'].forEach(n => addEventListener(n, tapa, { capture: true, passive: false }));

  // ------------------------------------------------------------------ la música del menú espera al menú
  // (se envuelve al terminar de leer la página: editor_loader.js y otros reemplazan music.play después de este archivo, y
  // game.js la llama al mismo momento; este aviso se anotó antes que el de game.js, así que corre primero)
  const M = (typeof music !== 'undefined') ? music : null;
  const envolver = () => {
    if (!M || !M.play || M._ckPres === M.play) return;
    const p0 = M.play;
    M.play = function (track) {
      if (!listoMenu()) { try { this.init(); } catch (e) {} this._ckEspera = track; this._pendingTrack = track; return; }
      return p0.apply(this, arguments);
    };
    M._ckPres = M.play;
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', envolver); else envolver();

  // las letras declaradas (las del título y los carteles) se piden ya, aunque todavía no se vean
  try { document.fonts && document.fonts.forEach(f => { if (f.status === 'unloaded') f.load().catch(() => {}); }); } catch (e) {}

  // ------------------------------------------------------------------ ¿está todo?
  const escena = () => { try { return window.game && game.scene && game.scene.scenes.find(s => s.startCampaign); } catch (e) { return null; } };
  const medioListo = m => !m || m.error || m.readyState >= 3;
  const falta = () => {
    const l = [];
    if (!cargo) l.push('página');
    const S = escena();
    if (!S || !S.sys || S.sys.settings.status < 5) l.push('juego');
    if (!document.querySelector('#start-menu-overlay .ck-tit')) l.push('portada');
    if (document.fonts && document.fonts.status !== 'loaded') l.push('letras');
    if (t() - desde < ESPERA_MEDIOS) {
      const a = M && M.audioElements && M.audioElements.intro;
      if (!medioListo(a)) l.push('música');
      if (!medioListo(document.getElementById('intro-video'))) l.push('video');
    }
    return l;
  };

  // (v2, 03/12, "después de Image Campus dale un par de segundos más, luego la pantalla de carga y luego un fundido hacia el
  // título del juego y que veamos la animación") el menú aparece con un fundido desde negro y la portada (las letras que caen,
  // el golpe de luz, "Presioná cualquier botón") recién arranca ahí: antes corría detrás del negro y ya había terminado.
  const FUNDIDO = 1400, ANIMA = 450;
  const mostrar = () => {
    if (hecho) return; hecho = true;
    clearInterval(reloj);
    const ov = document.getElementById('start-menu-overlay');
    let f = null;
    if (!RAPIDO && document.body) { f = document.createElement('div'); f.id = 'ck-fundido'; document.body.appendChild(f); }
    h.classList.add('ck-pres-fin', 'ck-lista');
    try {
      // los tiempos de la portada corrieron con la pantalla tapada: se vuelven a contar desde que se ve
      const quieto = () => ov && !ov.classList.contains('sm-open');
      if (quieto()) ov.classList.remove('sm-wait', 'ck-port-flota');
      const t0 = RAPIDO ? 0 : ANIMA;
      setTimeout(() => h.classList.add('ck-titulo'), t0);
      setTimeout(() => { if (quieto()) ov.classList.add('sm-wait'); }, t0 + 2500);
      setTimeout(() => { if (ov) ov.classList.add('ck-port-flota'); }, t0 + 3200);
      if (f) { requestAnimationFrame(() => requestAnimationFrame(() => f.classList.add('va'))); setTimeout(() => f.remove(), FUNDIDO + 300); }
    } catch (e) { h.classList.add('ck-titulo'); if (f) f.remove(); }
    try {
      if (M && M._ckEspera) { const k = M._ckEspera; M._ckEspera = null; M.play(k); }
      const v = document.getElementById('intro-video'); if (v && v.paused) { v.muted = true; v.play().catch(() => {}); }
    } catch (e) {}
  };
  const finLogo = () => { if (!h.classList.contains('ck-pres-fin')) { h.classList.add('ck-pres-fin'); desde = t(); } };
  const caja = document.getElementById('ck-presenta');
  if (RAPIDO) finLogo();
  else if (caja) caja.addEventListener('animationend', e => { if (e.target === caja) finLogo(); });
  else finLogo();

  const reloj = setInterval(() => {
    if (listoMenu()) return mostrar();
    if (!h.classList.contains('ck-pres-fin')) { if (t() > 9000) finLogo(); return; }   // por si la animación no avisa
    if (t() > MAX || (t() - desde >= CABALLO && !falta().length)) mostrar();
  }, 120);

  window.CK_PRESENTACION = { falta, mostrar, CABALLO, MAX, FUNDIDO };
})();
