'use strict';
/* Ajustes para la entrega (04/12, pedidos del dueño).
   - EL DAÑO DE LOS HÉROES ("al principio hacemos mucho daño y eso lo hace fácil: bajale un poco el daño de los héroes"):
     en la campaña, lo que el héroe le saca a las bestias se multiplica según su nivel: ×0,75 hasta el nivel 4, después sube
     de a poco (×0,8 al 5, ×0,85 al 6, ×0,9 al 7, ×0,95 al 8) y desde el 9 vuelve a ×1, cuando las bestias ya crecen con el
     héroe (ck_progresion.js). Con la vida en cuartos (ck_vida_fina.js), el golpe básico pasa de 4 puntos a 3: un orco que
     caía en 2 golpes cae en 3. Las piedras de afilar y el equipo suman entero encima (valen más), y los golpes de 10 o más
     (los que matan de una en las escenas) no cambian.
   - LA ECONOMÍA ("que no se pueda comprar todo a la primera: que el jugador explore y luche"): las mejoras de una vez
     cuestan más (piedra de afilar, tónico y amuleto ×1,4; la espada, la armadura y el talismán ×1,35; las de la carreta de
     Tomás también) y lo que se gasta seguido un poco más (poción, elixir y antorcha ×1,2, por capítulo). Con todo lo del
     capítulo 1 hecho se juntan unas 1.000 monedas (de bronce) y las mejoras de la aldea pasan a costar unas 1.100: hay que
     elegir qué comprar primero y salir a cazar para el resto. Lo que dejan las bestias según la dificultad, en
     ck_notas_arreglos_11.js v4.
   - SIN EL DIARIO ("sacá el diario, eso ya no va: el menú de diario que se despliega"): TAB ya no abre la ventana del diario.
     El mapa (M) sigue con sus solapas de objetivos e inventario (I).
   Va al final de index.html (después de ck_prueba_final.js). Borrar su línea deja todo como antes. */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;
  const r5 = v => Math.max(5, Math.round(v / 5) * 5);

  // ================================================================== el daño de los héroes según el nivel
  const DANO = [0.75, 0.75, 0.75, 0.75, 0.8, 0.85, 0.9, 0.95];           // niveles 1 a 8; del 9 en adelante, 1
  const factor = S => {
    if (!S || S._gameMode !== 'campaign' || !S.story) return 1;
    const n = Math.max(1, S.story.level || 1);
    return n <= DANO.length ? DANO[n - 1] : 1;
  };
  const de0 = P.damageEnemy;
  P.damageEnemy = function (enemy, amount) {
    try {
      if (enemy && !enemy.isDead && typeof amount === 'number' && amount > 0 && amount < 10) {
        const k = factor(this);
        if (k !== 1) arguments[1] = Math.max(0.25, amount * k);
      }
    } catch (e) {}
    return de0.apply(this, arguments);
  };

  // ================================================================== los precios
  const MEJORA = 1.4, EQUIPO = 1.35, GASTO = 1.2;
  const subir = () => {
    try {
      if (typeof SHOP_ITEMS !== 'undefined') SHOP_ITEMS.forEach(it => {
        if (it._ckEntrega) return;
        if (['whet', 'tonic', 'heart'].indexOf(it.id) >= 0) { it.price = r5(it.price * MEJORA); it._ckEntrega = true; }
      });
      const E = window.CK_ECONOMIA;
      if (E && E.PRECIOS && !E.PRECIOS._ckEntrega) {
        Object.defineProperty(E.PRECIOS, '_ckEntrega', { value: true });
        ['whet', 'tonic', 'heart'].forEach(k => { if (E.PRECIOS[k]) E.PRECIOS[k] = r5(E.PRECIOS[k] * MEJORA); });
      }
      const F = window.CK_ECONOMIA_FRONTERA;
      if (F && F.EXTRA && !F.EXTRA._ckEntrega) {
        Object.defineProperty(F.EXTRA, '_ckEntrega', { value: true });
        Object.keys(F.EXTRA).forEach(k => { const e = F.EXTRA[k]; if (e && e.precio) e.precio = r5(e.precio * MEJORA); });
      }
      const Q = window.CK_EQUIPO_NIVELES;
      if (Q && Q.PIEZAS && !Q.PIEZAS._ckEntrega) {
        Object.defineProperty(Q.PIEZAS, '_ckEntrega', { value: true });
        Object.keys(Q.PIEZAS).forEach(k => { const p = Q.PIEZAS[k]; if (p && p.precio) p.precio = p.precio.map(v => r5(v * EQUIPO)); });
      }
      const G = window.CK_PROGRESION;
      if (G && G.PRECIO && !G.PRECIO._ckEntrega) {
        Object.defineProperty(G.PRECIO, '_ckEntrega', { value: true });
        Object.keys(G.PRECIO).forEach(k => { G.PRECIO[k] = G.PRECIO[k].map(v => r5(v * GASTO)); });
      }
    } catch (e) { console.warn('[ajustes entrega] precios', e); }
  };
  subir();
  // (por si algún archivo de la tienda todavía no había puesto sus precios: otra vez al terminar de cargar)
  if (document.readyState !== 'complete') window.addEventListener('load', subir);

  // ================================================================== sin el diario
  P.toggleJournal = function () { if (this._overlay === 'ck-journal' && this.closeOverlay) this.closeOverlay(); };

  window.CK_AJUSTES_ENTREGA = { DANO, factor, MEJORA, EQUIPO, GASTO };
})();
