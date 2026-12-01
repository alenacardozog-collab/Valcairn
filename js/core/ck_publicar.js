'use strict';
/* La versión para publicar (24/11, pedido: "terminarlo entre hoy y mañana"). Este archivo va SÓLO en el index.html de la versión
   que se comparte (la carpeta Valcairn): saca las herramientas de prueba y de desarrollo sin tocar nada del juego.
   - No se ven los botones de PRUEBAS (F4) y de NOTAS (N) ni sus paneles, ni el CREADOR DE MAPA del menú principal.
   - Las teclas de desarrollo no hacen nada: F2 (modo desarrollador), F4 (pruebas), F6 (editor de habilidades), F7 (editor de
     mapas), F8 (panel del clima), F9 (marcar piezas), P (cajas de golpe) y N (notas). Escribiendo en un campo de texto, sí.
   - La pestaña y el pie del menú dicen "Valcairn" (y la versión, 1.0).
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
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', nombre); else nombre();
  window.addEventListener('load', nombre);
})();
