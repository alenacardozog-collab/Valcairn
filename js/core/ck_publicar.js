'use strict';
/* La versión para publicar (24/11, pedido: "terminarlo entre hoy y mañana"). Este archivo va SÓLO en el index.html de la versión
   que se comparte (la carpeta Valcairn): saca las herramientas de prueba y de desarrollo sin tocar nada del juego.
   - No se ven los botones de PRUEBAS (F4) y de NOTAS (N) ni sus paneles, ni el CREADOR DE MAPA del menú principal.
   - Las teclas de desarrollo no hacen nada: F2 (modo desarrollador), F4 (pruebas), F6 (editor de habilidades), F7 (editor de
     mapas), F8 (panel del clima), F9 (marcar piezas), P (cajas de golpe) y N (notas). Escribiendo en un campo de texto, sí.
   - La pestaña y el pie del menú dicen "Valcairn" (y la versión, 1.0).
   - (v2, 03/12, pedido del dueño: "el modo práctica para la entrega final desactivalo, era sólo para testear") sin PRÁCTICA en
     el menú. Ese botón y el del CREADOR DE MAPA se sacan del menú (quedan guardados fuera de la vista): antes el creador
     sólo se escondía y con las flechas del teclado se podía llegar a él sin verlo y abrirlo con Enter.
   (v3, 04/12, pedido del dueño: "habilitá el modo práctica por ahora de nuevo, así testeo estas cosas") PRÁCTICA vuelve al
   menú mientras CON_PRACTICA sea true; para la entrega, ponerlo en false y queda como en la v2.
   (v4, 04/12, "cuando termines ya podés empaquetar el juego, desactivá el modo práctica, y también la tecla N de notas")
   CON_PRACTICA = false otra vez; la N y el botón de NOTAS ya estaban apagados acá (LETRAS y el CSS de abajo).
   Va PRIMERO entre los scripts (antes que Phaser), para cortar esas teclas antes que nadie. Para volver a la versión de trabajo
   alcanza con sacar su línea de index.html. */
(function () {
  window.CK_PUBLICADO = true;
  const TECLAS = new Set(['F2', 'F4', 'F6', 'F7', 'F8', 'F9']);
  const LETRAS = new Set(['p', 'P', 'n', 'N']);
  const escribiendo = e => { const t = e.target; return !!(t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)); };
  const cortar = e => {
    if (escribiendo(e)) return;
    const f = TECLAS.has(e.key), l = LETRAS.has(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey;
    if (!f && !l) return;
    e.stopImmediatePropagation(); e.stopPropagation();
    if (f) e.preventDefault();
  };
  window.addEventListener('keydown', cortar, true);
  window.addEventListener('keyup', cortar, true);
  const css = document.createElement('style');
  css.textContent = '#ckpp-boton,#ckpp,#cknp-bot,#cknp,#cknp-lista,#cknp-aviso,#cknp-grande,#btn-menu-editor{display:none!important}';
  (document.head || document.documentElement).appendChild(css);
  const nombre = () => {
    try {
      document.title = 'Valcairn';
      const pie = document.querySelector('.sm-bottom span'); if (pie) pie.textContent = 'Valcairn · v1.0';
    } catch (e) {}
  };
  // fuera del menú (no se borran: el resto del juego los sigue encontrando por su id, pero las flechas ya no pasan por ahí)
  const CON_PRACTICA = false;                                  // (v4, 04/12, para empaquetar) sin PRÁCTICA; true: vuelve al menú
  const FUERA = CON_PRACTICA ? ['btn-menu-editor'] : ['btn-menu-play', 'btn-menu-editor'];
  const sacar = () => {
    try {
      let caja = document.getElementById('ck-pub-fuera');
      FUERA.forEach(id => {
        const b = document.getElementById(id); if (!b || !document.body) return;
        if (!caja) { caja = document.createElement('div'); caja.id = 'ck-pub-fuera'; caja.hidden = true; caja.style.display = 'none'; document.body.appendChild(caja); }
        if (b.parentNode !== caja) caja.appendChild(b);
      });
    } catch (e) {}
  };
  const listo = () => { nombre(); sacar(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', listo); else listo();
  window.addEventListener('load', listo);
})();
