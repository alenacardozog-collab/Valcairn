'use strict';
/* El balance del 04/12 a la noche (pedidos del dueño: "nerfea un poco el daño de los héroes, y que sus upgrades sean más
   equitativos en la rama H acorde a cómo avanza el juego"; "las habilidades de Horos están un poco overpowered, nerfea su
   daño un poco" (nota 14 de notas_para_corregir (17)); "las habilidades fuertes tienen más tiempo de refresco y consumen
   más maná o aguante").
   - DAÑO: todo lo que los héroes le sacan a las bestias, ×0,85 (encima de la rampa por nivel de ck_ajustes_entrega.js: al
     nivel 1 queda ×0,64; del 9 en adelante, ×0,85). Las habilidades de Horos (todo lo que no es su golpe con J), ×0,8 más.
     Los golpes de 10 o más (los que matan de una en las escenas) no cambian; el mínimo sigue siendo un cuarto de corazón.
   - HABILIDADES FUERTES: 35 % más de recarga y 25 % más de costo (aguante, maná o furia): Flecha explosiva, Disparo cargado,
     Salto aplastante, Grito de guerra · Remolino de acero, Slice combo · Anillo de llamas, Meteoro, Ventisca, Prisión de
     hielo, Tormenta eléctrica, Escudo arcano, Drenaje vital · Frenesí, Avalancha, Espíritu del bosque. Su texto en el árbol
     muestra los números nuevos.
   - EL ÁRBOL, PAREJO PARA TODOS: en cada rama la primera habilidad nueva pide 3 puntos gastados en esa rama, la segunda 5 y
     la tercera 7 (si la rama tiene con qué llegar; si no, lo más que se pueda). Antes Horos tenía los Misiles con 1 punto y
     Urso el Pisotón y el Mordisco con 1, y Lancent las suyas recién con 4 y 5: ahora llegan todos a la par, y las más
     fuertes (Meteoro, Prisión, Slice combo, Drenaje) cerca del final del primer capítulo. Lo ya aprendido no se pierde; en
     la práctica no hay candados.
   - EL DASH (Espacio) ya gastaba 50 de la barra de cada héroe (aguante, maná o furia; 8 menos por punto de "Esquiva") y
     avisa cuando no alcanza: queda igual.
   Va al final de index.html. Borrar su línea deja todo como antes. */
(function () {
  if (typeof MainGameScene === 'undefined') return;
  const P = MainGameScene.prototype;
  const HB = () => window.CK_HABILIDADES;
  const DANO = 0.85, HOROS = 0.8;
  const FUERTES = ['explosiva', 'cargado', 'salto', 'grito', 'remolino', 'slice', 'anillo', 'meteoro', 'ventisca', 'prision', 'tormenta',
    'escudo_arcano', 'drenaje', 'frenesi', 'avalancha', 'espiritu'];
  const CD = 1.35, COSTO = 1.25;
  const REQ = [3, 5, 7];

  // ================================================================== el daño
  const de0 = P.damageEnemy;
  P.damageEnemy = function (enemy, amount) {
    try {
      if (enemy && !enemy.isDead && typeof amount === 'number' && amount > 0 && amount < 10 && this._gameMode === 'campaign') {
        let k = DANO;
        if (this.playerHero === 'wizard' && this._ckFuente) k *= HOROS;
        arguments[1] = Math.max(0.25, amount * k);
      }
    } catch (e) {}
    return de0.apply(this, arguments);
  };

  // ================================================================== recarga, costo y candados del árbol
  const r5 = v => Math.max(5, Math.round(v / 5) * 5);
  const seg = ms => (Math.round(ms / 100) / 10).toString().replace('.', ',');
  let hecho = false;
  const ajustar = () => {
    const H = HB(); if (!H || !H.ARBOL || !H.ACTIVAS || hecho) return;
    hecho = true;
    FUERTES.forEach(id => {
      const A = H.ACTIVAS[id]; if (!A || A._ck0412) return;
      A._ck0412 = { cd: A.cd, cost: A.cost };
      A.cd = Math.round(A.cd * CD / 500) * 500; A.cost = r5(A.cost * COSTO);
    });
    Object.keys(H.ARBOL).forEach(h => H.ARBOL[h].ramas.forEach(rama => {
      let antes = 0, k = 0;
      rama.nodos.forEach(n => {
        if (n.tipo === 'a') {
          const quiere = REQ[Math.min(k, REQ.length - 1)];
          n.req = Math.max(n.req || 0, Math.min(quiere, antes));
          k++;
        }
        antes += n.max || 1;
        // el texto con los números nuevos ("40 de aguante, 9 s." → "50 de aguante, 12 s.")
        const A = H.ACTIVAS[n.id];
        if (A && A._ck0412 && typeof n.d === 'function' && !n.d._ck0412) {
          const d0 = n.d, nuevo = function () {
            const t = d0.apply(this, arguments);
            return typeof t === 'string' ? t.replace(/(\d+) de (aguante|maná|furia), (\d+(?:,\d+)?) s/, (m, c, r) => `${A.cost} de ${r}, ${seg(A.cd)} s`) : t;
          };
          nuevo._ck0412 = true; n.d = nuevo;
        }
      });
    }));
  };
  ajustar();
  window.addEventListener('load', () => { hecho = false; ajustar(); });

  window.CK_BALANCE_0412 = { DANO, HOROS, FUERTES, CD, COSTO, REQ, ajustar };
})();
