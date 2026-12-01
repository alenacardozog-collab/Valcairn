'use strict';
/* Arreglos de las notas del 25/11 (notas_para_corregir (8).json), tanda 14d. Lo demás de esa tanda está en su propio archivo
   (con su comentario y su ?v= nuevo); acá va lo nuevo:
   - (19) "En el Claro de las Bestias, al darle reintentar, se queda en negro la pantalla": al volver a entrar al mismo mapa
          (Reintentar) algunos efectos se vuelven a armar y borran su textura vieja mientras el dibujo de la visita anterior
          todavía la usa; Phaser se rompe al dibujarlo y la pantalla queda negra. El del Claro (el agua) se arregló en
          ck_notas_visual_2.js v2; como hay otros efectos que hacen lo mismo (el río, los braseros, la frontera, los animales…),
          acá va un seguro para todos: antes de borrar una textura, lo que todavía la usa pasa a una textura vacía (no se ve
          y no rompe nada; si el efecto le vuelve a poner la suya, se ve como siempre).
   Va después de ck_notas_arreglos_11.js. Borrar su línea de index.html lo saca. (Nuevo: v1.) */
(function () {
  if (typeof Phaser === 'undefined' || !Phaser.Textures || !Phaser.Textures.TextureManager) return;
  const TM = Phaser.Textures.TextureManager.prototype;
  if (TM._ck12) return;
  TM._ck12 = true;
  const rm0 = TM.remove;
  TM.remove = function (key) {
    try {
      const tex = typeof key === 'string' ? (this.exists(key) ? this.get(key) : null) : key;
      const game = this.game;
      if (tex && tex.key && tex.key.indexOf('__') !== 0 && game && game.scene && game.scene.scenes) {
        const vaciar = o => {
          if (!o) return;
          if (o.type === 'Container' && o.list) o.list.forEach(vaciar);
          if (o.texture !== tex || !o.setTexture) return;
          try { if (o.anims && o.anims.isPlaying) o.anims.stop(); } catch (e) {}
          try { o.setTexture('__DEFAULT'); } catch (e) {}
        };
        game.scene.scenes.forEach(sc => { try { if (sc.children && sc.children.list) sc.children.list.forEach(vaciar); } catch (e) {} });
      }
    } catch (e) {}
    return rm0.apply(this, arguments);
  };
})();
